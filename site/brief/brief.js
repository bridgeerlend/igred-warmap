/**
 * The Brief, one dated edition each morning.
 *
 * An edition is fetched at view time, like the map's data, so publishing one never rebuilds
 * the site. Editions are immutable once written: the URL you cite today shows the same words
 * next year.
 *
 * Nothing on this page is authored by us except the chrome. Headlines are the publishers'
 * own, carried verbatim and attributed. Where a drafted paragraph appears it is labelled as
 * such and appears only because a human approved it.
 */
import { dataBaseUrl, repoUrl, CONFIG } from '../config.js';
import { BRAND } from '../brand.js';

const STRINGS = {
  en: {
    archive: 'Earlier editions',
    onMap: (name) => `${name} on the map`,
    line: (first, day, others) => others ? `First reported by ${first} on ${day}, then by ${others}.` : `Reported by ${first} on ${day}.`, more: (n) => ` and ${n} more`, and: ' and ',
    archive: 'Archive picture',
    searchLabel: 'Search the edition',
    searchPlaceholder: 'Search headlines, outlets, themes…',
    sortCoverage: 'By coverage',
    sortNewest: 'Newest first',
    allThemes: 'All',
    showing: (shown, total) => `Showing ${shown} of ${total}`,
    clear: 'Clear',
    noMatch: 'Nothing in this edition matches that.',
    older: 'Older', newer: 'Newer', oldest: 'Oldest edition', newest: 'Latest edition',
    stories: (n) => `${n} ${n === 1 ? 'story' : 'stories'}`,
    outlets: (n) => `${n} ${n === 1 ? 'outlet' : 'outlets'}`,
    standfirst: (stories, outlets, articles, feeds) =>
      `<b>${stories}</b> ${stories === 1 ? 'story' : 'stories'} in geopolitical risk, drawn from <b>${articles}</b> articles across <b>${feeds}</b> feeds and grouped by coverage. <span class="quiet">Every story lists the outlets that reported it.</span>`,
    drafted: 'Drafted from the sources above, approved before publication',
    inField: 'in field',
    citeAs: (title, date, url) => `Cite as: ${title}, ${date}. ${url}`,
    colophon:
      'Stories are grouped from published reporting by this project, without any language model deciding what belongs together. Headlines are the publishers’ own words. A paragraph appears under a story only where one was drafted from the listed sources and approved by hand; every figure in it was checked against those sources in code. Full history is kept in the repository; older editions are available on request at',
    updated: 'Edition published',
    empty: 'No edition has been published yet.',
    emptyBody: 'The first Brief appears the morning after the pipeline has run for a full day.',
    errorTitle: 'The edition could not be loaded.',
    errorBody: (url) => `Tried <code>${url}</code>. Nothing is shown rather than something unverified.`,
    noProse: 'This edition carries no drafted prose.',
    skip: 'Skip to the briefing',
    noProseBody: 'Either none was drafted, or none was approved. The stories below are unaffected. They were never dependent on it.',
  },
  nb: {
    archive: 'Tidligere utgaver',
    onMap: (name) => `${name} på kartet`,
    line: (first, day, others) => others ? `Først meldt av ${first} ${day}, deretter av ${others}.` : `Meldt av ${first} ${day}.`, more: (n) => ` og ${n} til`, and: ' og ',
    archive: 'Arkivbilde',
    searchLabel: 'Søk i utgaven',
    searchPlaceholder: 'Søk i overskrifter, kilder, temaer …',
    sortCoverage: 'Etter dekning',
    sortNewest: 'Nyeste først',
    allThemes: 'Alle',
    showing: (shown, total) => `Viser ${shown} av ${total}`,
    clear: 'Nullstill',
    noMatch: 'Ingenting i denne utgaven treffer det søket.',
    older: 'Eldre', newer: 'Nyere', oldest: 'Eldste utgave', newest: 'Nyeste utgave',
    stories: (n) => `${n} ${n === 1 ? 'sak' : 'saker'}`,
    outlets: (n) => `${n} ${n === 1 ? 'kilde' : 'kilder'}`,
    standfirst: (stories, outlets, articles, feeds) =>
      `<b>${stories}</b> ${stories === 1 ? 'sak' : 'saker'} innen geopolitisk risiko, hentet fra <b>${articles}</b> artikler i <b>${feeds}</b> kilder og gruppert etter dekning. <span class="quiet">Hver sak viser redaksjonene som meldte den.</span>`,
    drafted: 'Skrevet ut fra kildene over, godkjent før publisering',
    inField: 'i feltet',
    citeAs: (title, date, url) => `Siteres som: ${title}, ${date}. ${url}`,
    colophon:
      'Sakene er gruppert fra publisert journalistikk av dette prosjektet, uten at noen språkmodell avgjør hva som hører sammen. Overskriftene er redaksjonenes egne ord. Et avsnitt står under en sak bare der det er skrevet ut fra kildene som er listet, og godkjent for hånd; hvert tall i det er kontrollert mot de kildene i kode. Full historikk ligger i repoet; eldre utgaver fås ved henvendelse til',
    updated: 'Utgave publisert',
    empty: 'Ingen utgave er publisert ennå.',
    emptyBody: 'Den første Briefen kommer morgenen etter at pipelinen har gått et helt døgn.',
    errorTitle: 'Utgaven kunne ikke lastes.',
    errorBody: (url) => `Forsøkte <code>${url}</code>. Ingenting vises heller enn noe ubekreftet.`,
    noProse: 'Denne utgaven har ingen utskrevne avsnitt.',
    skip: 'Hopp til orienteringen',
    noProseBody: 'Enten ble ingen skrevet, eller ingen godkjent. Sakene under er upåvirket. De var aldri avhengige av det.',
  },
};

const FIELD_LABEL = {
  en: { geopolitical_risk: 'Geopolitical risk', economic_development: 'Economic development' },
  nb: { geopolitical_risk: 'Georisiko', economic_development: 'Økonomisk utvikling' },
};

const state = {
  lang: 'en',
  edition: null,
  summaries: new Map(),
  index: [],
  // Browsing state. None of it touches the data — an edition is fixed once published;
  // these only change which parts of it are on screen.
  query: '',
  theme: null,
  sort: 'coverage',
  crises: [],
  pictures: {},
  // Which banner is showing, by key rather than by rendered text, so switching language
  // re-renders it instead of leaving it in the language it was raised in.
  banner: null,
};

/** Theme names come from config in both languages, so the page never holds a translation. */
const themeLabel = (theme) => (state.lang === 'nb' ? theme.labelNb ?? theme.label : theme.label);

const $ = (id) => document.getElementById(id);
const t = () => STRINGS[state.lang];
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function showBanner(titleKey, bodyKey, arg) {
  state.banner = { titleKey, bodyKey, arg };
  renderBanner();
}

function renderBanner() {
  const banner = $('banner');
  if (!state.banner) {
    banner.hidden = true;
    return;
  }
  const strings = t();
  const value = (key) => (typeof strings[key] === 'function' ? strings[key](state.banner.arg) : strings[key]);
  banner.hidden = false;
  banner.innerHTML = `<strong>${escapeHtml(value(state.banner.titleKey))}</strong> ${value(state.banner.bodyKey)}`;
}

/* ---------- loading ---------------------------------------------------- */

async function loadJson(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

function requestedDate() {
  const value = new URLSearchParams(location.search).get('edition');
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

async function load() {
  const base = `${dataBaseUrl()}editions/`;
  const index = await loadJson(`${base}index.json`);
  state.index = index.editions ?? [];

  if (state.index.length === 0) {
    showBanner('empty', 'emptyBody');
    return;
  }

  const date = requestedDate() ?? state.index[0].date;
  const [edition, crises, pictures] = await Promise.all([
    loadJson(`${base}${date}.json`),
    // Which crisis on the map a story belongs to, by country. Optional: the Brief reads
    // without it.
    loadJson(`${dataBaseUrl()}crises.json`).catch(() => null),
    // Archive pictures of who or what a story is about, kept apart from the edition so the
    // edition itself stays exactly as published.
    loadJson(`${dataBaseUrl()}story-pictures.json`).catch(() => null),
  ]);
  state.edition = edition;
  state.crises = crises?.crises ?? [];
  state.pictures = pictures?.stories ?? {};

  // Prose is optional by design: it lives in its own file and only exists once approved.
  try {
    const summaries = await loadJson(`${base}${date}.summaries.json`);
    for (const entry of summaries.summaries ?? []) state.summaries.set(entry.storyId, entry);
  } catch {
    state.summaries.clear();
  }
}

/* ---------- rendering --------------------------------------------------- */

function renderDateline() {
  const edition = state.edition;
  const date = new Date(`${edition.date}T00:00:00Z`);
  const locale = state.lang === 'nb' ? 'nb-NO' : 'en-GB';
  const weekday = date.toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' });
  const rest = date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  $('edition-date').innerHTML =
    `<span class="weekday">${escapeHtml(weekday)}</span><span>${escapeHtml(rest)}</span>`;

  const outlets = new Set(edition.stories.flatMap((story) => story.articles.map((a) => a.publisher))).size;
  const nb = state.lang === 'nb';
  const stat = (n, label) => `<span class="stat"><b>${n}</b>${escapeHtml(label)}</span>`;
  $('standfirst').innerHTML =
    stat(edition.stories.length, nb ? 'saker' : 'stories') +
    stat(outlets, nb ? 'medier' : 'outlets') +
    stat(edition.articlesConsidered, nb ? 'artikler lest' : 'articles read');
}

/**
 * Matching is over what a reader can actually see: the headline, the outlets, and the theme
 * labels. Searching hidden fields would return results the page cannot explain.
 */
function matchesQuery(story, query) {
  if (!query) return true;
  const haystack = [
    story.headline,
    ...story.articles.map((article) => `${article.publisher} ${article.title}`),
    ...story.themes.map((theme) => theme.label),
    ...story.countries.map((country) => country.name),
  ]
    .join(' ')
    .toLowerCase();
  // Every word must appear somewhere, so extra words narrow rather than widen.
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function passesFilters(story) {
  if (state.theme && story.themes[0]?.id !== state.theme) return false;
  return matchesQuery(story, state.query);
}

function sortStories(stories) {
  const ordered = [...stories];
  if (state.sort === 'newest') ordered.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
  else ordered.sort((a, b) => b.prominence - a.prominence || b.lastSeenAt.localeCompare(a.lastSeenAt));
  return ordered;
}

/** The crisis on the map a story is about, matched on the countries the story names. */
function crisisOf(story) {
  const fips = new Set((story.countries ?? []).map((c) => c.fips));
  return state.crises.find((c) => c.fips.some((f) => fips.has(f))) ?? null;
}

/** A satellite picture of the place: four Sentinel-2 tiles (EOX, cloudless 2020) around a point. */
function satellite(lon, lat, z = 7, layer = 'day') {
  const n = 2 ** z;
  const fx = ((lon + 180) / 360) * n;
  const r = (lat * Math.PI) / 180;
  const fy = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
  const x0 = Math.round(fx) - 1, y0 = Math.round(fy) - 1;
  const tiles = [];
  for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
    const url = layer === 'night'
      ? `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/${z}/${y0 + dy}/${x0 + dx}.png`
      : `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${z}/${y0 + dy}/${x0 + dx}.jpg`;
    tiles.push(`<img src="${url}" alt="" loading="lazy" decoding="async">`);
  }
  const dot = layer === 'night' ? `<i class="story-dot" style="left:${((fx - x0) / 2) * 100}%;top:${((fy - y0) / 2) * 100}%"></i>` : '';
  return tiles.join('') + dot;
}

/** The last 30 days of incidents in a crisis as bars, the last week in red. */
function spark(daily) {
  const max = Math.max(1, ...daily);
  const w = 3, gap = 1.5, h = 40;
  const bars = daily.map((v, i) => {
    const bh = Math.max(1, (v / max) * h);
    return `<rect x="${i * (w + gap)}" y="${h - bh}" width="${w}" height="${bh}"${i >= daily.length - 7 ? ' class="wk"' : ''}/>`;
  }).join('');
  return `<svg class="spark" viewBox="0 0 ${daily.length * (w + gap)} ${h}" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

/** Who reported a story, as one sentence: the first outlet, then the others by name, the rest counted. */
function storyLine(story) {
  const s = t();
  const link = (a) => `<a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(a.publisher)}</a>`;
  const byOutlet = [...new Map(story.articles.map((a) => [a.publisher, a])).values()];
  const first = byOutlet.find((a) => a.publisher === story.headlineFrom.publisher) ?? byOutlet[0];
  const rest = byOutlet.filter((a) => a !== first);
  const named = rest.slice(0, 4).map(link);
  let others = '';
  if (named.length) {
    others = rest.length > 4 ? `${named.join(', ')}${s.more(rest.length - 4)}` : named.length === 1 ? named[0] : `${named.slice(0, -1).join(', ')}${s.and}${named.at(-1)}`;
  }
  const day = new Date(story.lastSeenAt).toLocaleDateString(state.lang === 'nb' ? 'nb-NO' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return s.line(link(first), escapeHtml(day), others);
}

function renderStory(story, underThemeId, index = 0) {
  const summary = state.summaries.get(story.id);
  // The section heading already names the primary theme; repeating it in the meta line
  // just adds noise. Only the secondary themes tell the reader something new.
  const themes = story.themes
    .filter((theme) => theme.id !== underThemeId)
    .slice(0, 2)
    .map((theme) => escapeHtml(themeLabel(theme)))
    .join(' · ');

  const sources = [...new Map(story.articles.map((a) => [a.publisher, a])).values()]
    .map(
      (article) =>
        `<li><a href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(article.publisher)}</a></li>`,
    )
    .join('');

  const crisis = crisisOf(story);
  const crisisLink = crisis
    ? `<a class="story-crisis" href="../#crisis=${encodeURIComponent(crisis.id)}">${escapeHtml(t().onMap(state.lang === 'nb' ? crisis.shortNb : crisis.short))}</a>`
    : '';

  // An archive picture of who or what the story is about, from Wikimedia Commons, labelled
  // as such so it is never taken for a picture of the event.
  const pic = state.pictures[story.id];
  const credit = pic ? `${t().archive}: ${pic.subject}${[pic.author, pic.license].filter(Boolean).length ? ` · ${[pic.author, pic.license].filter(Boolean).join(', ')}` : ''} · Wikimedia Commons` : '';
  const nb = state.lang === 'nb';
  const place = crisis ? (nb ? crisis.shortNb : crisis.short) : (story.countries?.[0]?.name ?? ((story.themes ?? []).find((x) => x.id !== underThemeId) ? themeLabel(story.themes.find((x) => x.id !== underThemeId)) : ''));
  // The picture varies down a section so it never becomes a wall of the same kind: a Commons
  // picture where there is one; otherwise the lead gets the place from space by day, and the
  // stories after it take turns between the week's number, the place at night and by day.
  let picture = '';
  let kind = 'none';
  let hsh = 0; for (const ch of story.id) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  const box = crisis && Array.isArray(crisis.bbox) ? crisis.bbox : crisis && Array.isArray(crisis.center) ? [crisis.center[0] - 2, crisis.center[1] - 2, crisis.center[0] + 2, crisis.center[1] + 2] : null;
  const pt = box ? [box[0] + ((hsh % 1000) / 1000) * (box[2] - box[0]), box[1] + (((hsh >>> 10) % 1000) / 1000) * (box[3] - box[1])] : null;
  if (pic) {
    kind = 'photo';
    picture = `<a class="story-pic" href="${escapeHtml(pic.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(credit)}"><img src="${escapeHtml(pic.thumb)}" alt="${escapeHtml(pic.subject)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.story-pic').remove()"></a>`;
  } else if (pt && (index === 0 || index % 3 === 0)) {
    kind = 'day';
    picture = `<div class="story-sat" title="Sentinel-2 cloudless 2020, EOX">${satellite(pt[0], pt[1], 7 + (hsh % 2))}<span class="story-place">${escapeHtml(place)}</span></div>`;
  } else if (crisis && index % 3 === 1) {
    kind = 'number';
    const ch = Number(crisis.change7dPct);
    const big = Number.isFinite(ch) && ch !== 0 ? `${ch > 0 ? '+' : '−'}${Math.abs(ch)} %` : String(crisis.last7d);
    const what = Number.isFinite(ch) && ch !== 0
      ? (nb ? `hendelser i ${place} denne uka mot uka før` : `incidents in ${place} this week against the week before`)
      : (nb ? `hendelser i ${place} siste sju dager` : `incidents in ${place} in the past seven days`);
    picture = `<div class="story-number ${ch > 0 ? 'is-up' : 'is-down'}"><b>${escapeHtml(big)}</b><span>${escapeHtml(what)}</span>${Array.isArray(crisis.daily) ? spark(crisis.daily) : ''}</div>`;
  } else if (pt) {
    kind = 'night';
    picture = `<div class="story-sat story-night" title="NASA Black Marble">${satellite(pt[0], pt[1], 4 + (hsh % 2), 'night')}<span class="story-place">${escapeHtml(place)}</span></div>`;
  } else if (place) {
    kind = 'block';
    picture = `<div class="story-block story-block-${hsh % 3}"><span class="story-place">${escapeHtml(place)}</span></div>`;
  }
  const chart = kind !== 'number' && crisis && Array.isArray(crisis.daily)
    ? `<div class="story-chart">${spark(crisis.daily)}<p>${nb ? `<b>${crisis.last7d}</b> hendelser i ${escapeHtml(place)} siste sju dager` : `<b>${crisis.last7d}</b> incidents in ${escapeHtml(place)} in the past seven days`}</p></div>`
    : '';
  return (
    `<li class="story${pic ? ' has-pic' : ''}" id="${escapeHtml(story.id)}">` +
    picture +
    `<h3 class="story-headline"><a href="${escapeHtml(story.headlineFrom.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(story.headline)}</a></h3>` +
    `<p class="story-line">${storyLine(story)}${crisisLink ? ` ${crisisLink}.` : ''}</p>` +
    chart +
    (summary
      ? `<div class="story-summary">${escapeHtml(summary.text)}<span class="attribution">${escapeHtml(t().drafted)}</span></div>`
      : '') +
    (pic ? `<p class="story-pic-credit">${escapeHtml(credit)}</p>` : '') +
    `</li>`
  );
}

/*
 * More photographs: for a story with no archive picture, the lead image of the Wikipedia article
 * on a name in its headline (a city, a person, an institution). Only files on Wikimedia Commons
 * are used, so only freely licensed pictures, and never maps, flags, logos or drawings. The
 * picture replaces the satellite picture or the block of colour; the week's number stays.
 */
const photoCache = new Map();
const STOP = new Set(['The', 'A', 'An', 'In', 'On', 'At', 'Of', 'For', 'To', 'And', 'As', 'By', 'With', 'After', 'Before', 'Over', 'From', 'Says', 'Say', 'New', 'First', 'Why', 'How', 'What', 'Who', 'Is', 'Are', 'Was', 'Will', 'Could', 'Thursday', 'Wednesday', 'Tuesday', 'Monday', 'Friday', 'Saturday', 'Sunday', 'Party', 'War']);
/* A country's article opens on a flag or a map, so a country is pictured by its capital. */
const PLACE = {
  Iran: 'Tehran', Germany: 'Berlin', Ukraine: 'Kyiv', Russia: 'Moscow', Pakistan: 'Islamabad', Afghanistan: 'Kabul', Norway: 'Oslo',
  EU: 'Berlaymont building', 'European Commission': 'Berlaymont building', 'European Union': 'Berlaymont building', UN: 'Headquarters of the United Nations',
  Israel: 'Jerusalem', Gaza: 'Gaza City', Lebanon: 'Beirut', Syria: 'Damascus', Sudan: 'Khartoum', Nigeria: 'Abuja', US: 'United States Capitol',
  China: 'Beijing', India: 'New Delhi', Turkey: 'Ankara', 'Saudi Arabia': 'Riyadh', Yemen: 'Sanaa', Somalia: 'Mogadishu', Ethiopia: 'Addis Ababa',
  Venezuela: 'Caracas', Colombia: 'Bogotá', Mexico: 'Mexico City', Haiti: 'Port-au-Prince', Myanmar: 'Yangon', Iraq: 'Baghdad', Libya: 'Tripoli',
  Japan: 'Tokyo', France: 'Paris', UK: 'London', Britain: 'London', Cyprus: 'Nicosia', Taiwan: 'Taipei', Philippines: 'Manila', Thailand: 'Bangkok',
  Cameroon: 'Yaoundé', Mozambique: 'Maputo', Congo: 'Kinshasa', Kremlin: 'Moscow Kremlin', Pentagon: 'The Pentagon', NATO: 'NATO headquarters',
  'South Korea': 'Seoul', 'North Korea': 'Pyongyang', Egypt: 'Cairo', Qatar: 'Doha', Poland: 'Warsaw', Serbia: 'Belgrade', Georgia: 'Tbilisi',
};
function candidates(headline, countries = []) {
  const words = headline.replace(/[‘’'"“”:;,.?!()]/g, ' ').split(/\s+/).filter(Boolean);
  const runs = [];
  let run = [];
  for (const w of words) {
    if (/^[A-ZÆØÅÄÖÜ][\p{L}-]+$/u.test(w) && !STOP.has(w)) run.push(w);
    else { if (run.length) runs.push(run.join(' ')); run = []; }
  }
  if (run.length) runs.push(run.join(' '));
  const names = [...runs.sort((a, b) => b.split(' ').length - a.split(' ').length), ...countries];
  // A name in the place list becomes its picture; a run of words that contains one is split.
  const out = [];
  for (const n of names) {
    out.push(PLACE[n] ?? n);
    for (const word of n.split(' ')) if (PLACE[word]) out.push(PLACE[word]);
  }
  return [...new Set(out)].slice(0, 6);
}
async function wikiPhoto(title) {
  if (photoCache.has(title)) return photoCache.get(title);
  const job = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const src = d?.thumbnail?.source;
      if (!src || d.type === 'disambiguation') return null;
      if (!src.includes('/wikipedia/commons/')) return null;
      if (/\.svg|flag|map|logo|coat_of_arms|emblem|locator|seal_of/i.test(src)) return null;
      const file = decodeURIComponent(src.split('/').slice(-2, -1)[0] ?? '');
      return { src: src.replace(/\/\d+px-/, '/800px-'), page: `https://commons.wikimedia.org/wiki/File:${file}`, subject: d.title };
    })
    .catch(() => null);
  photoCache.set(title, job);
  return job;
}
async function addPhotos(byId) {
  const items = [...document.querySelectorAll('#sections .story')].filter((li) => li.querySelector('.story-sat, .story-block'));
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      const li = items[i++];
      const story = byId.get(li.id);
      if (!story) continue;
      for (const name of candidates(story.headline, (story.countries ?? []).map((c) => c.name))) {
        const photo = await wikiPhoto(name);
        if (!photo) continue;
        const media = li.querySelector('.story-sat, .story-block');
        if (!media) break;
        const a = document.createElement('a');
        a.className = 'story-pic';
        a.href = photo.page; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.title = `${photo.subject}, Wikimedia Commons`;
        a.innerHTML = `<img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.subject)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="story-place">${escapeHtml(photo.subject)}</span>`;
        a.querySelector('img').addEventListener('error', () => a.replaceWith(media));
        media.replaceWith(a);
        break;
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

function renderSections() {
  const edition = state.edition;
  const byId = new Map(edition.stories.map((story) => [story.id, story]));
  const labels = FIELD_LABEL[state.lang];
  let shown = 0;

  const html = edition.sections
    .map((section) => {
      const themes = section.themes
        .map((theme) => {
          const stories = sortStories(
            theme.storyIds.map((id) => byId.get(id)).filter(Boolean).filter(passesFilters),
          );
          if (stories.length === 0) return '';
          shown += stories.length;
          return (
            `<h3 class="theme-heading">${escapeHtml(themeLabel(theme))}</h3>` +
            `<ul class="stories">${stories.map((story, i) => renderStory(story, theme.id, i)).join('')}</ul>`
          );
        })
        .join('');

      // A field with nothing left in it prints no heading rather than an empty one.
      if (themes === '') return '';
      const count = section.themes
        .flatMap((theme) => theme.storyIds.map((id) => byId.get(id)))
        .filter((story) => story && passesFilters(story)).length;

      return (
        `<section class="field">` +
        `<h2 class="field-heading">${escapeHtml(labels[section.field] ?? section.fieldLabel)}</h2>` +
        `<p class="field-count">${escapeHtml(t().stories(count))}</p>` +
        themes +
        `</section>`
      );
    })
    .join('');

  $('sections').innerHTML = html || `<p class="empty">${escapeHtml(t().noMatch)}</p>`;
  addPhotos(byId);
  renderBrowseStatus(shown);
}

/* ---------- the browsing controls -------------------------------------- */

function renderThemes() {
  const counts = new Map();
  for (const story of state.edition.stories) {
    const top = story.themes[0];
    if (!top) continue;
    const entry = counts.get(top.id) ?? { label: themeLabel(top), total: 0 };
    entry.total += 1;
    counts.set(top.id, entry);
  }

  const button = (id, label, total) =>
    `<button type="button" class="opt${state.theme === id ? ' is-on' : ''}" data-theme="${id ?? ''}">` +
    `${escapeHtml(label)}${total === null ? '' : `<span class="count">${total}</span>`}</button>`;

  $('themes').innerHTML =
    button(null, t().allThemes, state.edition.stories.length) +
    [...counts.entries()]
      .sort((a, b) => b[1].total - a[1].total || a[1].label.localeCompare(b[1].label))
      .map(([id, entry]) => button(id, entry.label, entry.total))
      .join('');

  for (const node of $('themes').querySelectorAll('button')) {
    node.addEventListener('click', () => {
      const value = node.dataset.theme || null;
      state.theme = state.theme === value ? null : value;
      renderThemes();
      renderSections();
    });
  }
}

function renderBrowseStatus(shown) {
  const total = state.edition.stories.length;
  const filtered = state.theme !== null || state.query !== '';
  $('browse-status').innerHTML = filtered
    ? `${escapeHtml(t().showing(shown, total))}<button type="button" id="clear">${escapeHtml(t().clear)}</button>`
    : '';

  $('clear')?.addEventListener('click', () => {
    state.theme = null;
    state.query = '';
    $('search').value = '';
    renderThemes();
    renderSections();
  });
}

/**
 * Stepping through the archive. Editions are immutable and dated, so moving between them is
 * a plain link with the date in the URL — shareable, and it survives a reload.
 */
function renderEditionNav() {
  const dates = state.index.map((entry) => entry.date);
  const position = dates.indexOf(state.edition?.date ?? '');
  const older = position >= 0 ? dates[position + 1] : undefined;
  const newer = position > 0 ? dates[position - 1] : undefined;

  const link = (date, label, spentLabel) =>
    date
      ? `<a href="?edition=${date}">${escapeHtml(label)}</a>`
      : `<span class="spent">${escapeHtml(spentLabel)}</span>`;

  $('edition-nav').innerHTML =
    link(older, `← ${t().older}`, t().oldest) + link(newer, `${t().newer} →`, t().newest);
}

function renderArchive() {
  const current = state.edition?.date;
  $('archive-list').innerHTML = state.index
    .slice(0, 60)
    .map((entry) => {
      const date = new Date(`${entry.date}T00:00:00Z`).toLocaleDateString(
        state.lang === 'nb' ? 'nb-NO' : 'en-GB',
        { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' },
      );
      return (
        `<a href="?edition=${entry.date}"${entry.date === current ? ' aria-current="page"' : ''}>` +
        `<span class="when">${escapeHtml(date)}</span>` +
        `<span class="lead-headline">${escapeHtml(entry.leadHeadline)}</span>` +
        `<span class="count">${entry.storyCount}</span>` +
        `</a>`
      );
    })
    .join('');
}

function renderColophon() {
  const edition = state.edition;
  const repo = repoUrl();

  if (edition) {
    const url = `${CONFIG.briefBaseUrl}?edition=${edition.date}`;
    $('cite').textContent = t().citeAs(BRAND.products.brief, edition.date, url);
    $('colophon-meta').textContent =
      `${t().updated}: ${new Date(edition.generatedAt).toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }

  $('colophon-text').innerHTML =
    `${escapeHtml(t().colophon)} <a href="mailto:${escapeHtml(CONFIG.contactEmail)}">${escapeHtml(CONFIG.contactEmail)}</a>.` +
    (repo ? ` <a href="${escapeHtml(repo)}" target="_blank" rel="noopener">${state.lang === 'nb' ? 'Kildekode' : 'Source'}</a>.` : '');
}

function applyStaticStrings() {
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const value = t()[node.dataset.i18n];
    if (typeof value === 'string') node.textContent = value;
  }
  $('search').placeholder = t().searchPlaceholder;

  document.documentElement.lang = state.lang;
  $('lang').textContent = state.lang === 'en' ? 'NO' : 'EN';
  $('lang').setAttribute('aria-label', state.lang === 'en' ? 'Bytt til norsk' : 'Switch to English');
  $('theme').textContent = document.documentElement.dataset.theme === 'dark' ? (state.lang === 'nb' ? 'Lys' : 'Light') : (state.lang === 'nb' ? 'Mørk' : 'Dark');
}

function render() {
  applyStaticStrings();
  renderBanner();
  if (state.edition) {
    renderDateline();
    renderEditionNav();
    renderThemes();
    renderSections();
  }
  renderArchive();
  renderColophon();
}

/* ---------- chrome ------------------------------------------------------ */

function wireBrowsing() {
  const search = $('search');

  // Rendering on every keystroke is fine at this size — an edition is tens of stories, not
  // thousands — and debouncing would make the page feel laggier, not faster.
  search.addEventListener('input', () => {
    state.query = search.value.trim();
    renderSections();
  });

  // Escape clears, which is what a search field is expected to do.
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      search.value = '';
      state.query = '';
      renderSections();
    }
  });

  for (const button of document.querySelectorAll('.sort .opt')) {
    button.addEventListener('click', () => {
      state.sort = button.dataset.sort ?? 'coverage';
      for (const other of document.querySelectorAll('.sort .opt')) {
        other.classList.toggle('is-on', other === button);
      }
      renderSections();
    });
  }
}

function wireChrome() {
  const root = document.documentElement;
  const stored = localStorage.getItem('igred-theme-v3');
  // Light by default across every page; dark only once the reader has chosen it.
  root.dataset.theme = stored === 'dark' ? 'dark' : 'light';
  const syncTheme = () => { $('theme').textContent = root.dataset.theme === 'dark' ? (state.lang === 'nb' ? 'Lys' : 'Light') : (state.lang === 'nb' ? 'Mørk' : 'Dark'); };
  syncTheme();
  $('theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('igred-theme-v3', root.dataset.theme);
    syncTheme();
  });

  const storedLang = localStorage.getItem('igred-lang');
  if (storedLang === 'nb' || storedLang === 'en') state.lang = storedLang;
  $('lang').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'nb' : 'en';
    localStorage.setItem('igred-lang', state.lang);
    render();

  // A link from a crisis names a story by its id; bring it into view once it is drawn.
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: 'start' });
  });
}

async function boot() {
  wireChrome();
  wireBrowsing();
  applyStaticStrings();

  try {
    await load();
  } catch (error) {
    showBanner('errorTitle', 'errorBody', escapeHtml(`${dataBaseUrl()}editions/`));
    console.error(error);
  }

  render();

  if (state.edition && state.edition.leadStoryIds.length > 0 && state.summaries.size === 0) {
    // No drafted prose is the normal case for some editions; the page says nothing about it.
  }
}

boot();
