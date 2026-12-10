/**
 * The latest lines, under the Brief's front page.
 *
 * This used to be its own page, the Wire. It is the same two published files merged by URL,
 * newest first, so it now sits beneath the stories it feeds. Every line keeps its outlet,
 * its time and a link to the original.
 */
import { dataBaseUrl } from '../config.js';

const STEP = 48;
let items = [];
let shown = STEP;

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const lang = () => (localStorage.getItem('igred-lang') === 'nb' ? 'nb' : 'en');
const short = (place) => {
  const parts = String(place ?? '').split(',').map((x) => x.replace(/\s*\(general\)/i, '').trim()).filter(Boolean);
  const out = [...new Set([parts[0], parts[parts.length - 1]])].filter(Boolean);
  return out.join(', ');
};
const TYPE = {
  air: ['Air strike', 'Luftangrep'], artillery: ['Shelling', 'Artilleri'], clash: ['Clash', 'Sammenstøt'],
  bomb: ['Bombing', 'Bombeangrep'], civilians: ['Attack on civilians', 'Angrep på sivile'], killings: ['Killing', 'Drap'],
  other: ['Incident', 'Hendelse'],
};
let typeByUrl = new Map();
const label = (i, nb) => {
  const t = TYPE[typeByUrl.get(i.url)] ?? TYPE.other;
  return `${t[nb ? 1 : 0]}${i.place ? `, ${i.place}` : ''}`;
};
const clock = (iso) => (String(iso).length > 10 ? String(iso).slice(11, 16) : '');

async function json(file) {
  const r = await fetch(`${dataBaseUrl()}${file}`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(file);
  return r.json();
}

function fromWire(p) {
  return (p.items ?? []).map((row) => ({
    url: row[1], outlet: p.publishers[row[2]], at: new Date(row[0] * 60000).toISOString(),
    place: short(p.places[row[3]]), headline: null,
  }));
}

function fromStories(p) {
  return (p.stories ?? []).flatMap((s) => s.articles.map((a) => ({
    url: a.url, outlet: a.publisher, at: a.publishedAt ?? s.lastSeenAt,
    place: s.countries.map((c) => c.name).join(', ') || null, headline: a.title,
  })));
}

function merge(lists) {
  const by = new Map();
  for (const i of lists.flat()) {
    if (!i.url || !i.outlet) continue;
    const e = by.get(i.url);
    if (!e || (!e.headline && i.headline)) by.set(i.url, i);
  }
  return [...by.values()].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

function render() {
  const el = document.getElementById('latest');
  if (!el || items.length === 0) return;
  const nb = lang() === 'nb';
  const now = Date.now();
  const hours = Array.from({ length: 48 }, () => 0);
  for (const i of items) {
    const ago = Math.floor((now - Date.parse(i.at)) / 3600000);
    if (ago >= 0 && ago < 48) hours[47 - ago] += 1;
  }
  const day = items.filter((i) => now - Date.parse(i.at) < 86400000).length;
  const max = Math.max(1, ...hours);
  const page = items.slice(0, shown);
  const left = items.length - page.length;
  el.innerHTML = `
    <div class="latest-head">
      <h2 class="latest-h">${nb ? 'Siste meldinger' : 'Latest reports'}</h2>
      <p class="latest-count"><b>${day}</b> ${nb ? 'de siste 24 timene, nyeste først' : 'in the last 24 hours, newest first'}</p>
      <div class="latest-hours" role="img" aria-label="${nb ? 'Meldinger per time, siste 48 timer' : 'Reports per hour, last 48 hours'}">${hours.map((v) => `<span style="height:${Math.max(3, (v / max) * 100)}%"></span>`).join('')}</div>
    </div>
    <ol class="latest-list">${page.map((i) => `
      <li><span class="latest-time">${esc(clock(i.at) || String(i.at).slice(0, 10))}</span><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.headline ?? label(i, nb))}</a><span class="latest-meta">${esc(i.outlet)}${i.headline && i.place ? `, ${esc(i.place)}` : ''}</span></li>`).join('')}
    </ol>
    ${left > 0 ? `<button type="button" class="latest-more">${nb ? 'Eldre meldinger' : 'Older reports'} (${left})</button>` : ''}`;
  el.querySelector('.latest-more')?.addEventListener('click', () => { shown += STEP * 2; render(); });
}

async function boot() {
  const [w, s, m] = await Promise.all([json('wire.json').catch(() => null), json('stories.json').catch(() => null), json('map-events.json').catch(() => null)]);
  if (m) typeByUrl = new Map(m.events.map((e) => [e[10], m.types[e[14]]]));
  items = merge([w ? fromWire(w) : [], s ? fromStories(s) : []]);
  render();
  document.getElementById('lang')?.addEventListener('click', () => setTimeout(render, 0));
}

boot();
