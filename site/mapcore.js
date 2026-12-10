/**
 * The Atlas map in MapLibre: black sea, stippled land, fine coastlines, incidents in ember.
 * Drawn from Natural Earth 1:50m shipped in vendor/ — no third-party tiles, no style server.
 *
 * Uncertainty is visible in the mark itself: an incident resting on a single source is a
 * hollow ring; one carried by two or more independent outlets is filled. Incidents an
 * analyst of ours has verified are magenta, and nothing else ever is.
 */
import { FIPS_TO_ISO_N, ISO_N_TO_FIPS, NAME_TO_FIPS } from './countries.js';

const maplibregl = window.maplibregl;
const topojson = window.topojson;

export const WORLD = [[-160, -50], [178, 72]];
/** Where the map opens: the belt where nearly all reported fighting is, not the whole globe. */
export const ACTIVE = [[-92, -12], [128, 50]];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let cssRoot = null;
function css(name) {
  return getComputedStyle(cssRoot ?? document.documentElement).getPropertyValue(name).trim();
}

function palette() {
  return {
    bg: css('--bg'), fg: css('--fg'), land: css('--land'), landFill: css('--land-fill'), coast: css('--coast'), stipple: Number(css('--stipple-opacity')) || 0.2,
    s: [css('--s1'), css('--s2'), css('--s3'), css('--s4'), css('--s5')],
    verified: css('--verified'), pick: css('--pick'),
  };
}

/** Two dots per tile, offset, as the SVG Atlas map drew its land. */
function stippleImage(p) {
  const ratio = 2;
  const size = 5 * ratio;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  g.fillStyle = p.land;
  g.globalAlpha = p.stipple * 1.35;
  g.beginPath(); g.arc(1.5 * ratio, 1.5 * ratio, 0.62 * ratio, 0, Math.PI * 2); g.fill();
  g.globalAlpha = p.stipple * 0.9;
  g.beginPath(); g.arc(4 * ratio, 4 * ratio, 0.42 * ratio, 0, Math.PI * 2); g.fill();
  return { image: g.getImageData(0, 0, size, size), ratio };
}

const HEX_MAX = 6;
const hexColor = (p) => p.s[4];
const bubble = (px) => ['min', px * 0.62, ['+', 2.5, ['*', 2.6, ['sqrt', ['get', 'n']]]]];
const toMerc = ([lon, lat]) => [(lon + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)) / Math.PI) / 2];
const fromMerc = ([x, y]) => [x * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * y))) - 90];
/** Incidents gathered on a hexagonal grid in Web Mercator, `px` pixels apart at zoom `z`; each cell is drawn as one circle sized by its count. */
function hexbin(features, z, px = 26) {
  const size = px / 2 / (512 * 2 ** z);
  const cells = new Map();
  for (const f of features) {
    const [x, y] = toMerc(f.geometry.coordinates);
    const q = ((Math.sqrt(3) / 3) * x - y / 3) / size, r = ((2 / 3) * y) / size;
    let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
    const dx = Math.abs(rx - q), dz = Math.abs(rz - r), dy = Math.abs(ry + q + r);
    if (dx > dy && dx > dz) rx = -ry - rz; else if (dy <= dz) rz = -rx - ry;
    const key = rx + ',' + rz;
    let c = cells.get(key);
    if (!c) { c = { q: rx, r: rz, n: 0, crises: new Map() }; cells.set(key, c); }
    c.n += 1;
    const cid = f.properties.c ?? '';
    c.crises.set(cid, (c.crises.get(cid) ?? 0) + 1);
  }
  const out = [];
  for (const c of cells.values()) {
    const cx = size * Math.sqrt(3) * (c.q + c.r / 2), cy = size * 1.5 * c.r;
    const top = [...c.crises.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const at = fromMerc([cx, cy]);
    out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: at }, properties: { n: c.n, c: top, cx: at[0], cy: at[1] } });
  }
  return out;
}

const ember = (p) => ['match', ['get', 'k'], 1, p.s[0], 2, p.s[1], 3, p.s[2], 4, p.s[3], p.s[4]];
const radius = (base) => ['interpolate', ['linear'], ['zoom'],
  1, ['+', base, ['*', 0.5, ['get', 'k']]],
  5, ['+', base + 1.4, ['*', 0.95, ['get', 'k']]],
  9, ['+', base + 3, ['*', 1.5, ['get', 'k']]]];

/** Rings that cross the antimeridian are unwrapped past 180°, or they draw across the map. */
function loadWorld(topo) {
  const world = topojson.feature(topo, topo.objects.countries);
  world.features = world.features.filter((f) => f.id !== '010');
  const boxes = new Map();
  for (const f of world.features) {
    const polys = f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    for (const poly of polys) for (const ring of poly) {
      let jumps = false;
      for (let i = 1; i < ring.length; i++) if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) { jumps = true; break; }
      if (jumps) for (const pt of ring) if (pt[0] < 0) pt[0] += 360;
    }
    const name = f.properties?.name ?? '';
    const fips = ISO_N_TO_FIPS[String(f.id ?? '')] ?? NAME_TO_FIPS[name] ?? null;
    f.properties = { iso: String(f.id ?? name), name, fips: fips ?? `n${f.id ?? name}` };
    // Bounds from the largest polygon only: France's are otherwise in South America.
    let best = null, bestArea = -1;
    for (const poly of polys) {
      let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
      for (const [x, y] of poly[0]) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
      const area = (e - w) * (n - s);
      if (area > bestArea) { bestArea = area; best = [w, s, e, n]; }
    }
    if (best) boxes.set(f.properties.fips, best);
  }
  return { world, boxes };
}

/** The satellite pictures under the map. Night: NASA's Black Marble from last night, gap-filled,
 *  over the 2016 composite where a tile is missing. Day: the Sentinel-2 cloudless mosaic by EOX. */
const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';
function lastNight() {
  const d = new Date(Date.now() - 36 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

export async function createMap(container, options = {}) {
  cssRoot = typeof container === 'string' ? document.getElementById(container) : container;
  const topo = await fetch(options.vendor ?? 'vendor/countries-50m.json').then((r) => r.json());
  const { world, boxes } = loadWorld(topo);
  const names = new Map(world.features.map((f) => [f.properties.fips, f.properties.name]));
  const p = palette();

  const map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {
        countries: { type: 'geojson', data: world },
        marble: { type: 'raster', tileSize: 256, maxzoom: 8, tiles: [`${GIBS}/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png`],
          attribution: 'NASA Black Marble (VIIRS)' },
        night: { type: 'raster', tileSize: 256, maxzoom: 8, tiles: [`${GIBS}/VIIRS_NOAA20_GapFilled_BRDF_Corrected_DayNightBand_Radiance/default/${lastNight()}/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png`] },
        day: { type: 'raster', tileSize: 256, maxzoom: 14, tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'],
          attribution: 'Sentinel-2 cloudless by EOX IT Services (contains modified Copernicus Sentinel data 2020)' },
        events: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
        hex: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
        pulse: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
        economy: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
        elections: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
      },
      layers: [
        { id: 'sea', type: 'background', paint: { 'background-color': p.bg } },
        { id: 'marble', type: 'raster', source: 'marble', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.95, 4.5, 0.35], 'raster-saturation': -0.7 } },
        { id: 'night', type: 'raster', source: 'night', minzoom: 3, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0, 4.5, 0.9], 'raster-contrast': 0.15 } },
        { id: 'day', type: 'raster', source: 'day', layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.15, 'raster-brightness-max': 0.8 } },
        { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': p.landFill, 'fill-opacity': 0 } },
        { id: 'land-hit', type: 'fill', source: 'countries', paint: { 'fill-color': '#000', 'fill-opacity': 0 } },
        { id: 'coast', type: 'line', source: 'countries', paint: { 'line-color': p.coast, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.35, 6, 0.9] } },
        { id: 'crisis-line', type: 'line', source: 'countries', filter: ['in', ['get', 'fips'], ['literal', ['-']]], paint: { 'line-color': p.pick, 'line-opacity': 0.45, 'line-width': 0.8 } },
        { id: 'pick-line', type: 'line', source: 'countries', filter: ['==', ['get', 'fips'], '-'], paint: { 'line-color': p.pick, 'line-width': 1.2 } },
        // Hexagons: incidents counted per cell, so dense places read as places and not as a pile of
        // dots. Single incidents take over once the reader has zoomed in far enough to tell them apart.
        { id: 'hex-fill', type: 'circle', source: 'hex', maxzoom: HEX_MAX,
          paint: { 'circle-color': hexColor(p), 'circle-opacity': 0.82, 'circle-radius': bubble(window.innerWidth < 700 ? 22 : 34), 'circle-stroke-color': p.bg, 'circle-stroke-width': 0, 'circle-blur': 0.08 } },
        {
          id: 'ev-hollow', type: 'circle', source: 'events', minzoom: HEX_MAX - 0.5, filter: ['all', ['==', ['get', 'o'], 0], ['==', ['get', 'v'], 0]],
          layout: { 'circle-sort-key': ['get', 'k'] },
          paint: { 'circle-radius': radius(1.1), 'circle-color': p.bg, 'circle-opacity': 0, 'circle-stroke-color': ember(p), 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 1, 0.8, 6, 1.2], 'circle-stroke-opacity': 0.72 },
        },
        {
          id: 'ev-filled', type: 'circle', source: 'events', minzoom: HEX_MAX - 0.5, filter: ['all', ['==', ['get', 'o'], 1], ['==', ['get', 'v'], 0]],
          layout: { 'circle-sort-key': ['get', 'k'] },
          paint: { 'circle-radius': radius(1.3), 'circle-color': ember(p), 'circle-opacity': 0.95, 'circle-stroke-color': p.bg, 'circle-stroke-width': 0.6 },
        },
        {
          id: 'ev-verified', type: 'circle', source: 'events', minzoom: HEX_MAX - 0.5, filter: ['==', ['get', 'v'], 1],
          paint: { 'circle-radius': radius(1.8), 'circle-color': p.verified, 'circle-stroke-color': p.verified, 'circle-stroke-width': 1, 'circle-stroke-opacity': 0.5 },
        },
        // Trade and energy: thin rings in the reader's blue, never mistaken for an incident.
        {
          id: 'econ', type: 'circle', source: 'economy', layout: { visibility: 'none' },
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 6, 6, 11], 'circle-color': p.bg, 'circle-opacity': 0, 'circle-stroke-color': p.pick, 'circle-stroke-width': 1.3 },
        },
        {
          id: 'econ-core', type: 'circle', source: 'economy', layout: { visibility: 'none' },
          paint: { 'circle-radius': 1.6, 'circle-color': p.pick },
        },
        // Elections in the next 90 days: a small thin ring with a dot, in the text colour, at the
        // country's centre; smaller than a crisis marker and never filled like an incident.
        {
          id: 'elec', type: 'circle', source: 'elections', layout: { visibility: 'none' },
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 4.5, 6, 8], 'circle-color': p.bg, 'circle-opacity': 0, 'circle-stroke-color': p.fg, 'circle-stroke-width': 0.9, 'circle-stroke-opacity': 0.9 },
        },
        {
          id: 'elec-dot', type: 'circle', source: 'elections', layout: { visibility: 'none' },
          paint: { 'circle-radius': 1.2, 'circle-color': p.fg },
        },
        { id: 'pulse', type: 'circle', source: 'pulse', paint: { 'circle-radius': 4, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': p.s[2], 'circle-stroke-width': 1, 'circle-stroke-opacity': 0 } },
      ],
    },
    bounds: options.bounds ?? ACTIVE,
    fitBoundsOptions: { padding: options.padding ?? 16 },
    minZoom: 0,
    maxZoom: 10,
    renderWorldCopies: false,
    attributionControl: { compact: true },
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    interactive: options.interactive !== false,
    cooperativeGestures: !!options.cooperative,
    locale: options.locale,
  });
  map.touchZoomRotate.disableRotation();
  map.on('styleimagemissing', (e) => {
    if (e.id === 'stipple' && !map.hasImage('stipple')) {
      const { image, ratio } = stippleImage(palette());
      map.addImage('stipple', image, { pixelRatio: ratio });
    }
  });
  await new Promise((resolve) => map.on('load', resolve));
  if (!options.bounds) map.fitBounds(ACTIVE, { padding: options.padding ?? 16, duration: 0 });

  const EVENT_LAYERS = ['ev-verified', 'ev-filled', 'ev-hollow'];
  const markers = new Map();
  let openCrisis = null;
  let lastEvents = [], binnedAt = -1, binnedFrom = null;

  const api = {
    map, names, boxes, world,

    repaint() {
      const q = palette();
      map.setPaintProperty('sea', 'background-color', q.bg);
      map.setPaintProperty('coast', 'line-color', q.coast);
      map.setPaintProperty('crisis-line', 'line-color', q.pick);
      map.setPaintProperty('pick-line', 'line-color', q.pick);
      map.setPaintProperty('ev-hollow', 'circle-stroke-color', ember(q));
      map.setPaintProperty('ev-filled', 'circle-color', ember(q));
      map.setPaintProperty('ev-filled', 'circle-stroke-color', q.bg);
      map.setPaintProperty('ev-verified', 'circle-color', q.verified);
      map.setPaintProperty('ev-verified', 'circle-stroke-color', q.verified);
      map.setPaintProperty('pulse', 'circle-stroke-color', q.s[2]);
      map.setPaintProperty('econ', 'circle-stroke-color', q.pick);
      map.setPaintProperty('econ-core', 'circle-color', q.pick);
      map.setPaintProperty('elec', 'circle-stroke-color', q.fg);
      map.setPaintProperty('elec-dot', 'circle-color', q.fg);
      map.setPaintProperty('land', 'fill-color', q.landFill);
      map.setPaintProperty('hex-fill', 'circle-color', hexColor(q));
      map.setPaintProperty('hex-fill', 'circle-stroke-color', q.bg);
      map.setPaintProperty('coast', 'line-color', q.coast);
    },

    /** 'night' or 'day': which satellite picture lies under the map. */
    setBasemap(kind) {
      const day = kind === 'day';
      map.setLayoutProperty('day', 'visibility', day ? 'visible' : 'none');
      map.setLayoutProperty('night', 'visibility', day ? 'none' : 'visible');
      map.setLayoutProperty('marble', 'visibility', day ? 'none' : 'visible');
    },

    setEconomy(points, visible) {
      map.getSource('economy').setData({ type: 'FeatureCollection', features: (points ?? []).map((pt, i) => ({
        type: 'Feature', geometry: { type: 'Point', coordinates: [pt.lon, pt.lat] }, properties: { i },
      })) });
      for (const id of ['econ', 'econ-core']) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    },

    setElections(list, visible) {
      map.getSource('elections').setData({ type: 'FeatureCollection', features: (list ?? []).filter((e) => e.center).map((e) => ({
        type: 'Feature', geometry: { type: 'Point', coordinates: e.center }, properties: { id: e.id },
      })) });
      for (const id of ['elec', 'elec-dot']) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    },

    setEvents(features) {
      lastEvents = features;
      map.getSource('events').setData({ type: 'FeatureCollection', features });
      api.rebin();
    },

    rebin() {
      const z = Math.max(0, Math.floor(map.getZoom() * 2) / 2);
      if (z === binnedAt && lastEvents === binnedFrom) return;
      binnedAt = z; binnedFrom = lastEvents;
      map.getSource('hex').setData({ type: 'FeatureCollection', features: hexbin(lastEvents, z, map.getContainer().clientWidth < 700 ? 22 : 34) });
    },

    /** Others fade back while a crisis is open, so its own incidents read first. */
    setOpenCrisis(id, fips = []) {
      openCrisis = id;
      map.setFilter('crisis-line', ['in', ['get', 'fips'], ['literal', fips.length ? fips : ['-']]]);
      const dim = id === null ? 1 : ['case', ['==', ['get', 'c'], id], 1, 0.22];
      map.setPaintProperty('ev-filled', 'circle-opacity', id === null ? 0.95 : ['case', ['==', ['get', 'c'], id], 0.95, 0.2]);
      map.setPaintProperty('ev-hollow', 'circle-stroke-opacity', id === null ? 0.72 : ['case', ['==', ['get', 'c'], id], 0.8, 0.16]);
      map.setPaintProperty('ev-verified', 'circle-opacity', dim);
      map.setPaintProperty('hex-fill', 'circle-opacity', id === null ? 0.78 : ['case', ['==', ['get', 'c'], id], 0.9, 0.12]);
      for (const m of markers.values()) m.el.classList.toggle('is-open', m.id === id);
    },

    setPickedCountry(fips) {
      map.setFilter('pick-line', ['==', ['get', 'fips'], fips ?? '-']);
    },

    fit(bounds, padding) {
      map.fitBounds(bounds, { padding, maxZoom: 6.4, duration: reduced() ? 0 : 1100, essential: false, curve: 1.2 });
    },

    flyTo(center, zoom) {
      map.flyTo({ center, zoom, duration: reduced() ? 0 : 1100, curve: 1.2 });
    },

    countryBounds(fips) { return boxes.get(fips) ?? null; },

    /** Crisis markers: a thin ring, and a name in tracked capitals where there is room. */
    setMarkers(list, onClick) {
      for (const m of markers.values()) m.marker.remove();
      markers.clear();
      for (const item of list) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'cm';
        el.setAttribute('aria-label', item.label);
        el.innerHTML = '<span class="cm-ring" aria-hidden="true"></span><span class="cm-label"></span>';
        el.querySelector('.cm-label').textContent = item.label;
        el.addEventListener('click', (ev) => { ev.stopPropagation(); onClick(item.id); });
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(item.center).addTo(map);
        markers.set(item.id, { ...item, el, marker });
      }
      api.layoutMarkers();
    },

    updateMarkers(sizes) {
      for (const [id, m] of markers) {
        const s = sizes.get(id) ?? { size: 0, rank: 999 };
        m.size = s.size; m.rank = s.rank;
        m.el.hidden = s.size === 0 && id !== openCrisis;
        m.el.style.setProperty('--size', `${Math.max(10, s.size)}px`);
      }
      api.layoutMarkers();
    },

    /**
     * Names never collide and the largest crisis claims its place first. In the overview
     * only the six largest are named; zoomed in, any that fit.
     */
    layoutMarkers() {
      const zoom = map.getZoom();
      const placed = [];
      const ranked = [...markers.values()].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
      for (const m of ranked) {
        if (m.el.hidden) continue;
        const pt = map.project(m.marker.getLngLat());
        const r = Math.max(10, m.size ?? 10) / 2;
        const w = 8.2 * m.label.length + 12;
        const flip = pt.x + r + 2 + w > map.getContainer().clientWidth - 8;
        m.el.classList.toggle('label-left', flip);
        const box = flip ? { x0: pt.x - r - 2 - w, x1: pt.x - r - 2, y0: pt.y - 10, y1: pt.y + 10 } : { x0: pt.x + r + 2, x1: pt.x + r + 2 + w, y0: pt.y - 10, y1: pt.y + 10 };
        const allowed = m.id === openCrisis || (openCrisis === null && (m.rank < 6 || zoom >= 3.2));
        const clash = placed.some((b) => !(box.x1 < b.x0 || box.x0 > b.x1 || box.y1 < b.y0 || box.y0 > b.y1));
        const show = allowed && (!clash || m.id === openCrisis);
        m.el.classList.toggle('show-label', show);
        if (show) placed.push(box);
      }
    },

    /** One short pulse where new incidents came in since the last look. */
    pulse(coords) {
      if (reduced() || coords.length === 0) return;
      map.getSource('pulse').setData({ type: 'FeatureCollection', features: coords.map((c) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: {} })) });
      const start = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - start) / 1600);
        map.setPaintProperty('pulse', 'circle-radius', 3 + 18 * k);
        map.setPaintProperty('pulse', 'circle-stroke-opacity', 0.8 * (1 - k));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    onEventClick(handler) {
      map.on('click', (ev) => {
        const pad = 6;
        const box = [[ev.point.x - pad, ev.point.y - pad], [ev.point.x + pad, ev.point.y + pad]];
        const route = map.getLayer('econ') && map.getLayoutProperty('econ', 'visibility') === 'visible'
          ? map.queryRenderedFeatures(box, { layers: ['econ'] })[0] : null;
        if (route) { handler({ kind: 'route', feature: route }); return; }
        const election = map.getLayer('elec') && map.getLayoutProperty('elec', 'visibility') === 'visible'
          ? map.queryRenderedFeatures(box, { layers: ['elec'] })[0] : null;
        if (election) { handler({ kind: 'election', feature: election }); return; }
        const cell = map.getZoom() < HEX_MAX ? map.queryRenderedFeatures(ev.point, { layers: ['hex-fill'] })[0] : null;
        if (cell) { map.flyTo({ center: [cell.properties.cx, cell.properties.cy], zoom: Math.min(HEX_MAX + 0.5, map.getZoom() + 2), duration: reduced() ? 0 : 800 }); return; }
        const hits = map.queryRenderedFeatures([[ev.point.x - pad, ev.point.y - pad], [ev.point.x + pad, ev.point.y + pad]], { layers: EVENT_LAYERS });
        if (hits.length) {
          // The brightest incident under the pointer, not merely the topmost.
          const f = hits.sort((a, b) => (b.properties.v - a.properties.v) || (b.properties.k - a.properties.k))[0];
          handler({ kind: 'event', feature: f });
          return;
        }
        const land = map.queryRenderedFeatures(ev.point, { layers: ['land-hit'] })[0];
        if (land) handler({ kind: 'country', fips: land.properties.fips, name: land.properties.name });
      });
      for (const id of [...EVENT_LAYERS, 'hex-fill', 'econ', 'elec']) {
        map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
      }
    },
  };

  map.on('move', () => api.layoutMarkers());
  map.on('zoomend', () => api.rebin());
  return api;
}

export function isoOf(fips) { return FIPS_TO_ISO_N[fips] ?? null; }
