/**
 * Shared by the map and the crisis pages: language, theme, formatting, the incident model
 * and the small DOM helper all of them use. Every number on screen is counted here from the
 * published incident file; nothing is estimated.
 */
import { dataBaseUrl } from './config.js';
import { BRAND } from './brand.js';
import { placeName } from './places-nb.js';

export { BRAND };
/** The map's name over two lines: the first word, then the rest in italic. */
const [MONITOR_1, ...MONITOR_REST] = BRAND.products.monitor.split(' ');

export const STRINGS = {
  en: {
    brief: 'Brief', wire: 'Wire', methodNav: 'Method', map: 'Map',
    switchLang: 'Norsk', switchLangLabel: 'Bytt til norsk',
    dark: 'Dark', light: 'Light',
    titleLine1: MONITOR_1, titleLine2: MONITOR_REST.join(' '),
    search: 'Search a crisis, country or place',
    win: { 1: '24 hours', 7: '7 days', 30: '30 days' },
    standfirst: (n, c, span) => `<b>${n}</b> armed ${n === '1' ? 'incident' : 'incidents'} reported ${span}, across <b>${c}</b> ${c === '1' ? 'crisis' : 'crises'}.`,
    span: (w, asOf) => asOf
      ? (w === 1 ? `on ${asOf}` : `in the ${w === 7 ? 'seven' : '30'} days to ${asOf}`)
      : (w === 1 ? 'in the past 24 hours' : w === 7 ? 'in the past seven days' : 'in the past 30 days'),
    prevSpan: (w) => (w === 1 ? 'the day before' : w === 7 ? 'the week before' : 'the 30 days before'),
    status: (n, span, change, where) =>
      `<b>${n}</b> armed ${n === '1' ? 'incident' : 'incidents'} reported ${span}${change}${where}.`,
    statusNone: (span) => `No armed incidents reported ${span}.`,
    more: (pct, prev) => `, <b>${pct}%</b> more than ${prev}`,
    fewer: (pct, prev) => `, <b>${pct}%</b> fewer than ${prev}`,
    where: (list) => `, most of them in ${list}`,
    and: 'and',
    allCrises: 'All crises',
    filter: 'Filter and key', filterAll: 'All types',
    tradeLayer: 'Trade and energy',
    electionsLayer: 'Elections, next 90 days', upcomingElections: 'Upcoming elections', electionRisk: 'Election risk',
    electionType: { president: 'presidential election', parliament: 'parliamentary election', referendum: 'referendum' },
    electionRound: (n) => (n === 2 ? 'second round' : 'first round'),
    riskLevel: { low: 'low', elevated: 'elevated', high: 'high' },
    seeElection: 'See the election', noScore: 'too little data for a score', electionsPage: 'Elections',
    methodLink: 'Method and corrections', howItWorks: 'How this is written and checked',
    share: 'Share', follow: 'Follow', copy: 'Copy', copied: 'Copied',
    followTitle: (name) => `Follow ${name}`,
    followBody: 'New summaries and incidents confirmed by several sources, as an RSS feed. Paste the address into a feed reader (Feedly, Inoreader, NetNewsWire, or Outlook and Slack, which read RSS).',
    followAll: 'Every crisis in one feed:',
    downloadCsv: 'Download data (CSV)', downloadAll: 'Download all crises (CSV)',
    csvNote: 'The past 30 days: date, place, coordinates, type, intensity, number of sources and every source URL.',
    licence: 'Our own data: CC BY 4.0. UCDP and World Bank data under their own licences:',
    routeKind: { chokepoint: 'Chokepoint', pipeline: 'Pipeline', port: 'Port' },
    nearIncidents: (n, c, km) => `${n} incidents within ${km} km in the past seven days, ${c} of them confirmed by several sources.`,
    noNearIncidents: (km) => `No incidents within ${km} km in the past seven days.`,
    stake: 'What is at stake',
    nearestRoute: (name, km) => `${name}, ${km} km from where the incidents are`,
    types: { air: 'Air and drone strikes', artillery: 'Artillery and shelling', clash: 'Armed clashes', bomb: 'Bombings and suicide attacks', civilians: 'Attacks on civilians', killings: 'Killings and abductions', other: 'Other' },
    listNote: 'Ranked by incidents confirmed by several sources',
    sourcesToggle: 'Sources',
    overview: 'Overview', news: 'News', places: 'Places and sources',
    summaryLabel: 'Machine-written from the linked sources below, checked for figures not in them.',
    englishOnly: 'English only', skip: 'Skip to the list of crises',
    summarySources: 'Written from',
    background: 'Background',
    fromWikipedia: (t) => `Wikipedia, “${t}”, CC BY-SA 4.0`,
    readMore: 'Read the full article',
    conflicts: 'Armed conflicts on the UCDP register',
    since: (y) => `since ${y}`,
    deaths: (n, y) => `${n} deaths${y ? ` in ${y}` : ''}`,
    ucdpBattle: (n, y) => `UCDP counted <b>${n}</b> battle-related deaths here in ${y}, a count of fatalities rather than of reports.`,
    ucdpOther: (n, k, y) => `Its register adds <b>${n}</b> deaths${y ? ` in ${y}` : ''} from ${k === 1 ? 'one conflict' : `${k} conflicts`} of non-state or one-sided violence.`,
    ucdpOtherOnly: (n, k, y) => `UCDP’s register records <b>${n}</b> deaths${y ? ` in ${y}` : ''} from ${k === 1 ? 'one conflict' : `${k} conflicts`} of non-state or one-sided violence here; it gives no figure for state-based wars.`,
    type: { state_based: 'State-based', non_state: 'Non-state', one_sided: 'One-sided violence' },
    figures: 'Country figures',
    picture: 'Picture',
    topStories: 'Most covered',
    archive: 'Archive picture',
    outletsN: (n) => `${n} ${n === 1 ? 'outlet' : 'outlets'}`,
    inBrief: 'In the Brief',
    latest: 'Latest',
    video: 'Video',
    playVideo: 'Play',
    gallery: 'Wikimedia Commons',
    hotspots: 'Most reported places',
    incidents: 'Incidents',
    outlets: 'Every outlet',
    rawData: 'Raw data',
    noNews: 'No reporting found in the past four days.',
    reportsN: (n) => `${n} ${n === 1 ? 'report' : 'reports'}`,
    oneSource: 'One source',
    corroborated: (n) => `${n} independent outlets`,
    verified: BRAND.verified.en,
    verify: 'Verify',
    sources: 'Sources',
    fromLink: 'from the link',
    relatedReporting: 'Reporting that names this place',
    readMore: (place) => `More news on ${place}`,
    openCrisis: 'Open crisis',
    source: 'Source',
    region: { Europe: 'Europe', 'Middle East': 'Middle East', Africa: 'Africa', Asia: 'Asia', Americas: 'Americas' },
    country: 'Country',
    countryConflicts: 'Active conflicts on the UCDP register',
    noConflicts: 'UCDP lists no active armed conflict here.',
    partOf: 'Part of',
    countryNone: (span) => `No armed incidents reported here ${span}.`,
    recent: 'Latest incidents',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset', basemapDay: 'Day', basemapNight: 'Night',
    play: 'Play', pause: 'Pause', now: 'Now',
    keyEmber: 'Reported incident, by intensity',
    keyHex: 'Incidents in an area: a larger circle, more incidents',
    keyZoom: 'Zoom in or click an area to see single incidents:',
    keyHollow: 'One source',
    keyFilled: 'Two or more outlets',
    keyVerified: BRAND.verified.en,
    noResults: 'Nothing matches that.',
    kindCrisis: 'Crisis', kindCountry: 'Country', kindPlace: 'Place',
    updated: 'Data updated',
    stale: (h) => `These figures are ${h} hours old. A source may be down; the map shows the last good data.`,
    loadError: 'The map data could not be loaded. Check the connection and reload the page.',
    method: 'Incidents are counted from the GDELT news stream, each shown with the outlet that reported it; a hollow mark rests on a single source. Conflicts and fatalities: UCDP. Background: Wikipedia. Figures: World Bank. Pictures: Wikimedia Commons. Borders: Natural Earth.',
    ranking: 'Crises are ranked by incidents carried by two or more independent outlets, weighted by severity, not by raw counts.',
    close: 'Close',
    onMap: 'Open on the map',
    contact: 'Contact',
    ago: (m) => (m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`),
  },
  nb: {
    brief: 'Brief', wire: 'Wire', methodNav: 'Metode', map: 'Kart',
    switchLang: 'English', switchLangLabel: 'Switch to English',
    dark: 'Mørk', light: 'Lys',
    titleLine1: MONITOR_1, titleLine2: MONITOR_REST.join(' '),
    search: 'Søk etter krise, land eller sted',
    win: { 1: '24 timer', 7: '7 dager', 30: '30 dager' },
    standfirst: (n, c, span) => `<b>${n}</b> ${n === '1' ? 'væpnet hendelse' : 'væpnede hendelser'} meldt ${span}, i <b>${c}</b> ${c === '1' ? 'krise' : 'kriser'}.`,
    span: (w, asOf) => asOf
      ? (w === 1 ? `${asOf}` : `de ${w === 7 ? 'sju' : '30'} dagene fram til ${asOf}`)
      : (w === 1 ? 'det siste døgnet' : w === 7 ? 'de siste sju dagene' : 'de siste 30 dagene'),
    prevSpan: (w) => (w === 1 ? 'døgnet før' : w === 7 ? 'uken før' : 'de 30 dagene før'),
    status: (n, span, change, where) =>
      `<b>${n}</b> ${n === '1' ? 'væpnet hendelse' : 'væpnede hendelser'} meldt ${span}${change}${where}.`,
    statusNone: (span) => `Ingen væpnede hendelser meldt ${span}.`,
    more: (pct, prev) => `, <b>${pct} prosent</b> flere enn ${prev}`,
    fewer: (pct, prev) => `, <b>${pct} prosent</b> færre enn ${prev}`,
    where: (list) => `, flest i ${list}`,
    and: 'og',
    allCrises: 'Alle kriser',
    filter: 'Filter og forklaring', filterAll: 'Alle typer',
    tradeLayer: 'Handel og energi',
    electionsLayer: 'Valg neste 90 dager', upcomingElections: 'Kommende valg', electionRisk: 'Valgrisiko',
    electionType: { president: 'presidentvalg', parliament: 'parlamentsvalg', referendum: 'folkeavstemning' },
    electionRound: (n) => (n === 2 ? '2. runde' : '1. runde'),
    riskLevel: { low: 'lav', elevated: 'forhøyet', high: 'høy' },
    seeElection: 'Se valget', noScore: 'for lite data til en score', electionsPage: 'Valg',
    methodLink: 'Metode og rettelser', howItWorks: 'Slik skrives og kontrolleres teksten',
    share: 'Del', follow: 'Følg', copy: 'Kopier', copied: 'Kopiert',
    followTitle: (name) => `Følg ${name}`,
    followBody: 'Nye sammendrag og hendelser bekreftet av flere kilder, som RSS-feed. Lim adressen inn i en feedleser (Feedly, Inoreader, NetNewsWire, eller Outlook og Slack, som leser RSS).',
    followAll: 'Alle kriser i én feed:',
    downloadCsv: 'Last ned data (CSV)', downloadAll: 'Last ned alle kriser (CSV)',
    csvNote: 'De siste 30 dagene: dato, sted, koordinater, type, intensitet, antall kilder og alle kilde-URL-er.',
    licence: 'Våre egne data: CC BY 4.0. Data fra UCDP og Verdensbanken har egne lisenser:',
    routeKind: { chokepoint: 'Flaskehals', pipeline: 'Rørledning', port: 'Havn' },
    nearIncidents: (n, c, km) => `${n} hendelser innen ${km} km de siste sju dagene, ${c} av dem bekreftet av flere kilder.`,
    noNearIncidents: (km) => `Ingen hendelser innen ${km} km de siste sju dagene.`,
    stake: 'Hva står på spill',
    nearestRoute: (name, km) => `${name}, ${km} km fra der hendelsene er`,
    types: { air: 'Luftangrep og droner', artillery: 'Artilleri og beskytning', clash: 'Væpnede sammenstøt', bomb: 'Bomber og selvmordsangrep', civilians: 'Angrep på sivile', killings: 'Drap og bortføringer', other: 'Annet' },
    listNote: 'Rangert etter hendelser bekreftet av flere kilder',
    sourcesToggle: 'Kilder',
    overview: 'Oversikt', news: 'Nyheter', places: 'Steder og kilder',
    summaryLabel: 'Maskinskrevet fra de lenkede kildene under, kontrollert for tall som ikke står i dem.',
    englishOnly: 'Kun på engelsk', skip: 'Hopp til listen over kriser',
    summarySources: 'Skrevet fra',
    background: 'Bakgrunn',
    fromWikipedia: (t) => `Wikipedia, «${t}», CC BY-SA 4.0`,
    readMore: 'Les hele artikkelen',
    conflicts: 'Væpnede konflikter i UCDP-registeret',
    since: (y) => `siden ${y}`,
    deaths: (n, y) => `${n} drepte${y ? ` i ${y}` : ''}`,
    ucdpBattle: (n, y) => `UCDP talte <b>${n}</b> kamprelaterte dødsfall her i ${y}, en telling av dødsfall, ikke av meldinger.`,
    ucdpOther: (n, k, y) => `Registeret legger til <b>${n}</b> drepte${y ? ` i ${y}` : ''} i ${k === 1 ? 'én konflikt' : `${k} konflikter`} med ikke-statlig eller ensidig vold.`,
    ucdpOtherOnly: (n, k, y) => `UCDP-registeret fører <b>${n}</b> drepte${y ? ` i ${y}` : ''} i ${k === 1 ? 'én konflikt' : `${k} konflikter`} med ikke-statlig eller ensidig vold her; det gir ingen tall for statlige kriger.`,
    type: { state_based: 'Statlig', non_state: 'Ikke-statlig', one_sided: 'Ensidig vold' },
    figures: 'Landtall',
    picture: 'Bilde',
    topStories: 'Mest omtalt',
    archive: 'Arkivbilde',
    outletsN: (n) => `${n} ${n === 1 ? 'medium' : 'medier'}`,
    inBrief: 'I Briefen',
    latest: 'Siste nytt',
    video: 'Video',
    playVideo: 'Spill av',
    gallery: 'Wikimedia Commons',
    hotspots: 'Mest omtalte steder',
    incidents: 'Hendelser',
    outlets: 'Alle medier',
    rawData: 'Rådata',
    noNews: 'Fant ingen dekning de siste fire dagene.',
    reportsN: (n) => `${n} ${n === 1 ? 'melding' : 'meldinger'}`,
    oneSource: 'Én kilde',
    corroborated: (n) => `${n} uavhengige medier`,
    verified: BRAND.verified.nb,
    verify: 'Verifiser',
    sources: 'Kilder',
    fromLink: 'fra lenken',
    relatedReporting: 'Dekning som nevner stedet',
    readMore: (place) => `Mer nytt om ${place}`,
    openCrisis: 'Åpne krisen',
    source: 'Kilde',
    region: { Europe: 'Europa', 'Middle East': 'Midtøsten', Africa: 'Afrika', Asia: 'Asia', Americas: 'Amerika' },
    country: 'Land',
    countryConflicts: 'Aktive konflikter i UCDP-registeret',
    noConflicts: 'UCDP fører ingen aktiv væpnet konflikt her.',
    partOf: 'Del av',
    countryNone: (span) => `Ingen væpnede hendelser meldt her ${span}.`,
    recent: 'Siste hendelser',
    zoomIn: 'Zoom inn', zoomOut: 'Zoom ut', reset: 'Nullstill', basemapDay: 'Dag', basemapNight: 'Natt',
    play: 'Spill av', pause: 'Pause', now: 'Nå',
    keyEmber: 'Meldt hendelse, etter intensitet',
    keyHex: 'Hendelser i et område: større sirkel, flere hendelser',
    keyZoom: 'Zoom inn eller klikk på et område for å se enkelthendelser:',
    keyHollow: 'Én kilde',
    keyFilled: 'To eller flere medier',
    keyVerified: BRAND.verified.nb,
    noResults: 'Ingen treff.',
    kindCrisis: 'Krise', kindCountry: 'Land', kindPlace: 'Sted',
    updated: 'Data oppdatert',
    stale: (h) => `Tallene er ${h} timer gamle. En kilde kan være nede; kartet viser siste gode data.`,
    loadError: 'Kartdataene kunne ikke lastes. Sjekk tilkoblingen og last siden på nytt.',
    method: 'Hendelsene telles fra nyhetsstrømmen GDELT og vises med mediet som meldte dem; et hult merke hviler på én kilde. Konflikter og dødstall: UCDP. Bakgrunn: Wikipedia. Landtall: Verdensbanken. Bilder: Wikimedia Commons. Grenser: Natural Earth.',
    ranking: 'Krisene rangeres etter hendelser meldt av to eller flere uavhengige medier, vektet etter alvorlighet, ikke etter rå antall.',
    close: 'Lukk',
    onMap: 'Åpne på kartet',
    contact: 'Kontakt',
    ago: (m) => (m < 60 ? `${Math.max(1, m)} min siden` : m < 1440 ? `${Math.round(m / 60)} t siden` : `${Math.round(m / 1440)} d siden`),
  },
};

export const CATEGORY = {
  en: {
    armed_clash: 'Armed clash', armed_assault: 'Armed assault', aerial_strike: 'Aerial or missile strike',
    mass_violence: 'Mass violence', violent_repression: 'Violent repression', violent_unrest: 'Violent unrest',
    siege_blockade: 'Siege or blockade',
  },
  nb: {
    armed_clash: 'Væpnet sammenstøt', armed_assault: 'Væpnet angrep', aerial_strike: 'Luft- eller missilangrep',
    mass_violence: 'Massevold', violent_repression: 'Voldelig undertrykking', violent_unrest: 'Voldelige uroligheter',
    siege_blockade: 'Beleiring eller blokade',
  },
};

/* ---------- preferences ----------------------------------------------- */

export const prefs = {
  lang: 'en',
  get t() { return STRINGS[this.lang]; },
};

export function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
export function safeSet(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } }

/**
 * Language and theme. Dark is the default whatever the system says; light is kept only once
 * the reader has chosen it in the footer. The key is new with the dark default: the old map
 * saved "light" for anyone who had ever pressed its switch, which would otherwise hide the
 * new default from exactly the returning readers.
 */
export function setupPrefs({ langButton, themeButton, onChange }) {
  const root = document.documentElement;
  const storedLang = safeGet('igred-lang');
  prefs.lang = storedLang === 'nb' || storedLang === 'en'
    ? storedLang
    : (navigator.language || '').toLowerCase().match(/^(nb|nn|no)/) ? 'nb' : 'en';
  root.dataset.theme = safeGet('igred-theme-v3') === 'dark' ? 'dark' : 'light';

  const paint = () => {
    root.lang = prefs.lang;
    if (langButton) {
      langButton.textContent = prefs.t.switchLang;
      langButton.setAttribute('aria-label', prefs.t.switchLangLabel);
    }
    if (themeButton) themeButton.textContent = root.dataset.theme === 'dark' ? prefs.t.light : prefs.t.dark;
  };
  langButton?.addEventListener('click', () => {
    prefs.lang = prefs.lang === 'en' ? 'nb' : 'en';
    safeSet('igred-lang', prefs.lang);
    paint();
    onChange?.('lang');
  });
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    safeSet('igred-theme-v3', root.dataset.theme);
    paint();
    onChange?.('theme');
  });
  paint();
}

/* ---------- DOM and formatting ---------------------------------------- */

/** Tiny element builder: h('a.cls', { href }, child, 'text'). */
export function h(tag, attrs, ...children) {
  const [name, ...classes] = tag.split('.');
  const node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children.flat(Infinity)) {
    if (c === undefined || c === null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export const $ = (id) => document.getElementById(id);

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

const locale = () => (prefs.lang === 'nb' ? 'nb-NO' : 'en-GB');

export function fmtNum(n) {
  return Number(n).toLocaleString(locale()).replace(/ /g, ' ');
}

export function fmtBig(n, unit) {
  if (unit === 'pct') return prefs.lang === 'nb' ? `${n.toLocaleString(locale(), { maximumFractionDigits: 1 })} prosent` : `${n.toLocaleString(locale(), { maximumFractionDigits: 1 })}%`;
  if (unit === 'usd') return prefs.lang === 'nb' ? `${Math.round(n).toLocaleString(locale())} USD` : `$${Math.round(n).toLocaleString(locale())}`;
  if (Math.abs(n) >= 1e6) {
    const m = (n / 1e6).toLocaleString(locale(), { maximumFractionDigits: n >= 1e8 ? 0 : 1 });
    return prefs.lang === 'nb' ? `${m} mill.` : `${m} million`;
  }
  return Math.round(n).toLocaleString(locale());
}

export function ago(iso) {
  return prefs.t.ago(Math.round((Date.now() - Date.parse(iso)) / 60000));
}

export function fmtDay(iso) {
  return new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

export function fmtShortDay(iso) {
  return new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('.', '');
}

export function fmtStamp(iso) {
  return `${new Date(iso).toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function joinNames(names) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} ${prefs.t.and} ${names[names.length - 1]}`;
}

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

export const crisisName = (c) => (prefs.lang === 'nb' ? c.nameNb : c.name);
export const shortName = (c) => (prefs.lang === 'nb' ? c.shortNb : c.short);
export const regionName = (c) => prefs.t.region[c.region] ?? (prefs.lang === 'nb' ? c.regionNb : c.region);

/**
 * The long name as a two-line monument, the way the page title is set: "Sudan's / civil war".
 * The break falls after the first word or possessive, which is where the names turn.
 */
export function monumentLines(name) {
  const words = name.split(' ');
  if (words.length < 2) return [name, ''];
  let cut = words.findIndex((w) => /['’]s$/.test(w));
  if (cut === -1 || cut > 2) cut = words.length > 3 ? 1 : 0;
  return [words.slice(0, cut + 1).join(' '), words.slice(cut + 1).join(' ')];
}

/* ---------- data ------------------------------------------------------- */

export async function getJson(file) {
  const response = await fetch(`${dataBaseUrl()}${file}`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}

export const MIN = 60_000;
export const DAY = 86_400_000;

/** The incident file, with the indexes the views need built once. */
export class Incidents {
  constructor(payload) {
    this.p = payload;
    this.rows = payload.events;
    this.generatedAt = payload.generatedAt;
    this.now = Date.parse(payload.generatedAt);
    // Today is the last day on the timeline; the 29 before it make the month.
    this.today = new Date(this.now).toISOString().slice(0, 10);
    this.days = [];
    for (let i = 29; i >= 0; i--) this.days.push(new Date(Date.parse(`${this.today}T00:00:00Z`) - i * DAY).toISOString().slice(0, 10));
  }

  at(r) { return r[0] * MIN; }
  lon(r) { return r[1] / 100; }
  lat(r) { return r[2] / 100; }
  category(r) { return this.p.categories[r[3]]; }
  crisis(r) { return r[6] >= 0 ? this.p.crises[r[6]] : null; }
  outlets(r) { return r[7]; }
  publisher(r) { return this.p.publishers[r[11]]; }
  country(r) { return this.p.countries[r[12]]; }
  id(r) { return r[13]; }
  type(r) { return this.p.types?.[r[14]] ?? 'other'; }

  /** Types the reader has chosen; null is all of them. Every count on the page follows it. */
  setTypes(types) { this.typeIdx = types && this.p.types ? new Set(types.map((t) => this.p.types.indexOf(t)).filter((i) => i >= 0)) : null; }
  passes(r) { return !this.typeIdx || this.typeIdx.has(r[14]); }
  verified(r) { return this.p.verified?.[r[13]] ?? null; }

  /** [from, to) in ms for a window of `w` days ending at the end of day `asOf` (or now). */
  range(w, asOf) {
    const end = asOf && asOf !== this.today ? Date.parse(`${asOf}T00:00:00Z`) + DAY : this.now;
    return [end - w * DAY, end];
  }

  select(filter, from, to) {
    const out = [];
    for (const r of this.rows) {
      const t = r[0] * MIN;
      if (t >= from && t < to && this.passes(r) && filter(r)) out.push(r);
    }
    return out;
  }

  daily(filter) {
    const index = new Map(this.days.map((d, i) => [d, i]));
    const counts = this.days.map(() => 0);
    for (const r of this.rows) {
      if (!this.passes(r) || !filter(r)) continue;
      const i = index.get(new Date(r[0] * MIN).toISOString().slice(0, 10));
      if (i !== undefined) counts[i] += 1;
    }
    return counts;
  }
}

/** The ranking weight: severity summed over incidents carried by two or more outlets. */
export function scoreOf(rows) {
  let s = 0;
  for (const r of rows) if (r[7] >= 2) s += r[5];
  return s;
}

/** Change against the previous window, shown only where it means something. */
export function changeOf(now, before) {
  if (before < 5) return null;
  const pct = Math.round(((now - before) / before) * 100);
  return Math.abs(pct) >= 15 ? pct : null;
}

export function topPlaces(rows, exclude = new Set(), n = 3) {
  const counts = new Map();
  for (const r of rows) {
    const name = r[9].split(',')[0].trim();
    if (!name || exclude.has(name) || /\(general\)/i.test(r[9])) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** The status sentence over a set of incidents in the chosen window, figures in bold. */
export function statusSentence(inc, rows, prevRows, w, asOf, exclude) {
  const t = prefs.t;
  const span = t.span(w, asOf && asOf !== inc.today ? fmtDay(asOf) : null);
  if (rows.length === 0) return t.statusNone(span);
  const pct = w === 30 ? null : changeOf(rows.length, prevRows.length);
  const change = pct === null ? '' : pct > 0 ? t.more(pct, t.prevSpan(w)) : t.fewer(Math.abs(pct), t.prevSpan(w));
  const places = topPlaces(rows, exclude).map(([name]) => esc(placeName(name, prefs.lang)));
  return t.status(fmtNum(rows.length), span, change, places.length ? t.where(joinNames(places)) : '');
}

/**
 * Thirty days as flat bars. The chosen window is drawn at full strength, the rest faintly;
 * dates sit underneath in small capitals. No line, no area, no gradient.
 */
export function barChart(counts, days, { from = days.length - 7, to = days.length, cls = 'bars' } = {}) {
  const max = Math.max(1, ...counts);
  const W = 300, H = 64, gap = 2;
  const bw = (W - gap * (counts.length - 1)) / counts.length;
  const bars = counts.map((v, i) => {
    const hgt = v === 0 ? 1 : Math.max(2, (v / max) * H);
    const on = i >= from && i < to;
    return `<rect x="${(i * (bw + gap)).toFixed(2)}" y="${(H - hgt).toFixed(2)}" width="${bw.toFixed(2)}" height="${hgt.toFixed(2)}" class="${on ? 'on' : 'off'}"><title>${esc(fmtShortDay(days[i]))}: ${v}</title></rect>`;
  }).join('');
  const label = (i, anchor) => `<span style="${anchor}">${esc(fmtShortDay(days[i]))}</span>`;
  return `<figure class="${cls}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(counts.join(', '))}">${bars}</svg>` +
    `<figcaption class="meta">${label(0, 'left:0')}${label(Math.floor(days.length / 2), 'left:50%;transform:translateX(-50%)')}${label(days.length - 1, 'right:0')}</figcaption></figure>`;
}

/** Hours since the incident stream was published, for the staleness line. */
export function hoursOld(iso) {
  return Math.floor((Date.now() - Date.parse(iso)) / 3_600_000);
}

/**
 * A file from data/ saved under its own name. Fetched and handed over as a blob: the data
 * lives on another host, where the download attribute alone would only open the text.
 */
export async function downloadData(file, name) {
  const response = await fetch(`${dataBaseUrl()}${file}`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  const url = URL.createObjectURL(new Blob([await response.text()], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const FEED_BASE = 'https://map.igred.org/feed/';

/** Copies text and says so on the button for a moment. */
export async function copyText(text, button, done) {
  try { await navigator.clipboard.writeText(text); } catch { /* the field stays selectable */ }
  const was = button.textContent;
  button.textContent = done;
  setTimeout(() => { button.textContent = was; }, 1600);
}

/** "Presidential and parliamentary election, second round", from an election in data/elections.json. */
export function electionKind(e) {
  const t = prefs.t;
  const names = e.types.map((k) => t.electionType[k] ?? k);
  const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} ${prefs.lang === 'nb' ? 'og' : 'and'} ${names.at(-1)}` : names[0] ?? '';
  const text = joined.charAt(0).toUpperCase() + joined.slice(1);
  return e.round ? `${text}, ${t.electionRound(e.round)}` : text;
}

export const ELECTIONS_URL = 'https://map.igred.org/valg/';
