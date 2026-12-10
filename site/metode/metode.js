/**
 * The method page: two languages written out in the page, and the corrections log read from
 * data/corrections.json, so a correction appears without a site build.
 */
import { prefs, setupPrefs, $, getJson, esc, fmtDay, BRAND } from '../common.js';

const LABEL = {
  en: { wrong: 'What was wrong', fixed: 'What was done', none: 'No corrections yet.' },
  nb: { wrong: 'Hva som var feil', fixed: 'Hva som ble gjort', none: 'Ingen rettelser ennå.' },
};
let corrections = [];
let crises = [];

function render() {
  const lang = prefs.lang;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const v = prefs.t[node.dataset.i18n];
    if (typeof v === 'string') node.textContent = v;
  }
  for (const art of document.querySelectorAll('article[data-lang]')) art.hidden = art.dataset.lang !== lang;
  document.title = `${lang === 'nb' ? 'Metode og rettelser' : 'Method and corrections'} · ${BRAND.products.monitor}`;
  const name = (id) => { const c = crises.find((x) => x.id === id); return c ? (lang === 'nb' ? c.nameNb : c.name) : id; };
  for (const list of document.querySelectorAll('[data-corrections]')) {
    list.innerHTML = corrections.length
      ? corrections.map((c) => `<li><p class="meta">${esc(fmtDay(`${c.date}T00:00:00Z`))} · <a href="../#crisis=${encodeURIComponent(c.crisis)}">${esc(name(c.crisis))}</a></p>` +
        `<p class="label">${esc(LABEL[lang].wrong)}</p><p>${esc(c.wrong[lang] ?? c.wrong.en)}</p>` +
        `<p class="label">${esc(LABEL[lang].fixed)}</p><p>${esc(c.fixed[lang] ?? c.fixed.en)}</p></li>`).join('')
      : `<li><p>${esc(LABEL[lang].none)}</p></li>`;
  }
}

setupPrefs({ langButton: $('lang'), themeButton: $('theme'), onChange: () => { render(); renderLive(); } });
render();
Promise.all([getJson('corrections.json').catch(() => ({ corrections: [] })), getJson('crises.json').catch(() => ({ crises: [] }))])
  .then(([c, i]) => { corrections = c.corrections ?? []; crises = i.crises ?? []; render(); });

/* ---------- the figures behind the method, read live from the same files as the map ---------- */
const CAT = {
  armed_clash: ['Armed clashes', 'Væpnede sammenstøt'],
  armed_assault: ['Armed assaults', 'Væpnede angrep'],
  aerial_strike: ['Air and drone strikes', 'Luft- og droneangrep'],
  siege_blockade: ['Sieges and blockades', 'Beleiringer og blokader'],
  violent_repression: ['Violent repression', 'Voldelig undertrykkelse'],
  violent_unrest: ['Violent unrest', 'Voldelig uro'],
  mass_violence: ['Mass violence', 'Massevold'],
};
const STEPS = [
  ['GDELT reads news reports from around the world', 'GDELT leser nyhetsmeldinger fra hele verden', 'every 15 minutes', 'hvert 15. minutt'],
  ['Only violent event types are kept', 'Bare voldelige hendelsestyper beholdes', '7 categories', '7 kategorier'],
  ['Reports of the same day and place become one incident', 'Meldinger om samme dag og sted blir én hendelse', 'grouped', 'slått sammen'],
  ['Shown only where UCDP lists an active armed conflict', 'Vises bare der UCDP har en aktiv væpnet konflikt', 'UCDP register', 'UCDP-registeret'],
  ['On the map, with a link to every report', 'På kartet, med lenke til hver melding', null, null],
];
var live = null;
const n = (v) => new Intl.NumberFormat(prefs.lang === 'nb' ? 'nb-NO' : 'en-GB').format(v);

function renderLive() {
  if (!live) return;
  const nb = prefs.lang === 'nb';
  const i = nb ? 1 : 0;
  const { events, single, outlets, crises: tracked, cats, days, updated, ok, sources } = live;
  const max = Math.max(...cats.map((c) => c[1]));
  const html = `
  <div class="m-live">
    <div class="m-figs">
      <p><b>${n(events)}</b>${nb ? `hendelser på kartet, de siste ${days} dagene` : `incidents on the map, the last ${days} days`}</p>
      <p><b class="m-red">${Math.round((single / events) * 100)} %</b>${nb ? 'er meldt av bare én kilde og vises som tom ring' : 'are carried by one outlet only and drawn as a hollow ring'}</p>
      <p><b>${n(outlets)}</b>${nb ? 'redaksjoner står bak meldingene' : 'outlets behind the reports'}</p>
      <p><b>${n(tracked)}</b>${nb ? 'kriser følges og rangeres' : 'crises tracked and ranked'}</p>
    </div>
    <div class="m-two">
      <div>
        <h2 class="m-h">${nb ? 'Hva hendelsene er' : 'What the incidents are'}</h2>
        <ol class="m-cats">${cats.map(([k, v]) => `<li><span class="m-cat-k">${esc(CAT[k]?.[i] ?? k)}</span><span class="m-cat-v">${n(v)}</span><span class="m-cat-bar" style="width:${(v / max) * 100}%"></span></li>`).join('')}</ol>
      </div>
      <div>
        <h2 class="m-h">${nb ? 'Én kilde eller flere' : 'One source or several'}</h2>
        <svg class="m-rings" viewBox="0 0 420 150" role="img" aria-label="${nb ? 'Tom ring: én kilde. Fylt sirkel: to eller flere.' : 'Hollow ring: one outlet. Filled circle: two or more.'}">
          <circle cx="70" cy="62" r="40" fill="none" stroke="#E5322D" stroke-width="7"/>
          <circle cx="300" cy="62" r="40" fill="#E5322D"/>
          <text x="70" y="140" text-anchor="middle">${nb ? 'Én kilde' : 'One outlet'}</text>
          <text x="300" y="140" text-anchor="middle">${nb ? 'To eller flere' : 'Two or more'}</text>
        </svg>
        <p class="m-note">${nb ? `${n(events - single)} hendelser er bekreftet av flere redaksjoner. Bare de teller i rangeringen.` : `${n(events - single)} incidents are carried by several outlets. Only those count in the ranking.`}</p>
      </div>
    </div>
    <h2 class="m-h">${nb ? 'Fra melding til kart' : 'From report to map'}</h2>
    <ol class="m-steps">${STEPS.map((s, k) => `<li><span class="m-step-n">${k + 1}</span><span class="m-step-t">${esc(s[i])}</span>${s[2 + i] ? `<span class="m-step-s">${esc(s[2 + i])}</span>` : `<span class="m-step-s">${n(events)} ${nb ? 'hendelser nå' : 'incidents now'}</span>`}</li>`).join('')}</ol>
    <p class="m-status">${nb ? 'Sist oppdatert' : 'Last updated'} ${esc(updated)} UTC. ${ok === sources ? (nb ? `Alle ${sources} kildene svarte.` : `All ${sources} sources answered.`) : (nb ? `${ok} av ${sources} kilder svarte.` : `${ok} of ${sources} sources answered.`)}</p>
  </div>`;
  for (const art of document.querySelectorAll('article[data-lang]')) {
    art.querySelector('.m-live')?.remove();
    if (art.dataset.lang === prefs.lang) art.querySelector('.standfirst')?.insertAdjacentHTML('afterend', html);
  }
}

Promise.all([getJson('map-events.json'), getJson('home.json').catch(() => null), getJson('health.json').catch(() => null)])
  .then(([m, home, health]) => {
    const ev = m.events;
    const cats = new Map();
    for (const e of ev) { const k = m.categories[e[3]]; cats.set(k, (cats.get(k) ?? 0) + 1); }
    const times = ev.map((e) => e[0]);
    const pubs = new Set(ev.map((e) => e[11]));
    live = {
      events: ev.length,
      single: ev.filter((e) => e[7] <= 1).length,
      outlets: pubs.size,
      crises: home?.crisesTracked ?? m.crises.length,
      cats: [...cats.entries()].sort((a, b) => b[1] - a[1]),
      days: Math.max(1, Math.round((Math.max(...times) - Math.min(...times)) / 1440)),
      updated: String(m.generatedAt).slice(0, 16).replace('T', ' '),
      ok: (health?.sources ?? []).filter((s) => s.status === 'ok').length,
      sources: (health?.sources ?? []).length,
    };
    renderLive();
  }).catch(() => {});
