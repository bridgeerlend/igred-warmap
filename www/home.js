/**
 * igred.org: the institute page.
 *
 * The hero film and the two live previews read today's data from the same repository the
 * map reads, so the front page is never out of date and is never rebuilt for it. If the data
 * cannot be reached the page still reads as a complete institute page; the live parts stay
 * quiet.
 */
import { toView } from './projection.js';
import { startHero } from './hero.js';
import { BRAND } from './brand.js';

const LOCAL = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const DATA = LOCAL ? '../data/' : 'https://raw.githubusercontent.com/erlendbmoe-dev/igred-warmap/main/data/';

const STRINGS = {
  en: {
    tagline: BRAND.tagline.en,
    heroLine: 'Armed conflict and geopolitical risk, with every source shown.',
    productsHeading: 'What we publish',
    mapBody: 'A live map of armed conflict. Open any crisis for the latest reporting, the numbers and every source behind them.',
    briefBody: 'A daily synthesis of geopolitical risk. Each edition is dated and fixed, so it can be cited.',
    reportsBody: 'Longer analyses of geopolitical risk and the economics around it, each with its sources and method.',
    baseBody: 'Books, articles and research worth reading, each with the institute’s own assessment of what it argues and where it holds.',
    aboutHeading: `About ${BRAND.name}`,
    about1: `${BRAND.name} is a small independent project. It tracks armed conflict as it is reported and keeps every source one click away.`,
    ragusaLink: 'Read about the Republic of Ragusa',
    about3: 'The name comes from the Republic of Ragusa, the Adriatic city-state that stayed independent for centuries through trade, diplomacy and good information.',
    about2: 'Everything we publish carries its sources. Each figure names where it came from, when it was collected, and links to the original, so a reader can check the work rather than take it on trust.',
    role: 'Co-founder',
    open: 'Open', read: 'Read', coming: 'Coming', latestReport: 'Latest report',
    switchLang: 'Norsk', dark: 'Dark', light: 'Light',
    reportKicker: 'Half-yearly report', reportEdition: 'First edition', archive: 'Archive picture',
    reportCoverTitle: 'Geopolitical risk', reportPicture: 'A cairn on Molden, Sogn og Fjordane · Øyvind Holmstad, CC BY-SA 4.0 · Wikimedia Commons',
    feedbackHeading: 'Write to us', feedbackName: 'Name', feedbackEmail: 'E-mail, if you would like an answer',
    feedbackMessage: 'Message', feedbackSend: 'Send', feedbackThanks: 'Thank you. Your message has reached us.',
    feedbackFailed: 'That did not go through. Write to contact@igred.org instead.',
    countLede: 'armed incidents reported in the past seven days',
    weekCount: (n) => `${n} incidents this week`,
    playback: 'Thirty days of reported incidents',
    briefToday: (d) => `${BRAND.products.brief}, ${d}`,
    todayHeading: 'The headlines today', crisesHeading: 'Most incidents this week',
    todayNote: (n) => `${n} armed incidents reported in the last seven days. Open the map for every source.`,
    crisesToday: (n) => `${n} crises tracked`,
  },
  nb: {
    tagline: BRAND.tagline.nb,
    heroLine: 'Væpnet konflikt og geopolitisk risiko, med hver kilde synlig.',
    productsHeading: 'Hva vi publiserer',
    mapBody: 'Et levende kart over væpnet konflikt. Åpne en krise for siste nytt, tallene og hver kilde bak dem.',
    briefBody: 'En daglig sammenstilling av geopolitisk risiko. Hver utgave er datert og låst, så den kan siteres.',
    reportsBody: 'Lengre analyser av geopolitisk risiko og økonomien rundt den, med kilder og metode.',
    baseBody: 'Bøker, artikler og forskning verdt å lese, hver med instituttets egen vurdering av hva den hevder og hvor den holder.',
    aboutHeading: `Om ${BRAND.name}`,
    about1: `${BRAND.name} er et lite, uavhengig prosjekt. Det følger væpnet konflikt slik den blir meldt, og hver kilde er ett klikk unna.`,
    ragusaLink: 'Les om republikken Ragusa',
    about3: 'Navnet kommer fra republikken Ragusa, bystaten i Adriaterhavet som holdt seg uavhengig i flere hundre år gjennom handel, diplomati og god informasjon.',
    about2: 'Alt vi publiserer har kilder. Hvert tall sier hvor det kommer fra, når det ble hentet, og lenker til originalen, så leseren kan sjekke arbeidet i stedet for å ta det på tro.',
    role: 'Medgründer',
    open: 'Åpne', read: 'Les', coming: 'Kommer', latestReport: 'Siste rapport',
    switchLang: 'English', dark: 'Mørk', light: 'Lys',
    reportKicker: 'Halvårlig rapport', reportEdition: 'Første utgave', archive: 'Arkivbilde',
    reportCoverTitle: 'Geopolitisk risiko', reportPicture: 'Varde på Molden, Sogn og Fjordane · Øyvind Holmstad, CC BY-SA 4.0 · Wikimedia Commons',
    feedbackHeading: 'Skriv til oss', feedbackName: 'Navn', feedbackEmail: 'E-post, hvis du vil ha svar',
    feedbackMessage: 'Melding', feedbackSend: 'Send', feedbackThanks: 'Takk. Meldingen har kommet fram til oss.',
    feedbackFailed: 'Det gikk ikke. Skriv til contact@igred.org i stedet.',
    countLede: 'væpnede hendelser meldt de siste sju dagene',
    weekCount: (n) => `${n} hendelser denne uken`,
    playback: 'Tretti dager med meldte hendelser',
    briefToday: (d) => `${BRAND.products.brief}, ${d}`,
    todayHeading: 'Overskriftene i dag', crisesHeading: 'Flest hendelser denne uken',
    todayNote: (n) => `${n} væpnede hendelser meldt de siste sju dagene. Åpne kartet for hver kilde.`,
    crisesToday: (n) => `${n} kriser fulgt`,
  },
};

const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

let lang = safeGet('igred-lang') === 'nb' ? 'nb' : safeGet('igred-lang') === 'en' ? 'en' : (navigator.language || '').toLowerCase().match(/^(nb|nn|no)/) ? 'nb' : 'en';
const t = () => STRINGS[lang];
let home = null;
let world = null;
let hero = null;

function paintStrings() {
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const v = t()[node.dataset.i18n];
    if (typeof v === 'string') node.textContent = v;
  }
  $('lang').textContent = t().switchLang;
  $('theme').textContent = document.documentElement.dataset.theme === 'dark' ? t().light : t().dark;
}

/** The map entry's preview: today's crises as rings on the Atlas outline. */
function paintMapPreview() {
  const box = $('preview-map');
  if (!world || !home) return;
  const rings = home.crises.slice(0, 10).map((c, i) => {
    const [x, y] = toView(c.center[0], c.center[1]);
    const r = 4 + 14 * Math.sqrt((c.score || c.last7d / 4) / Math.max(1, home.crises[0].score || 1));
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="currentColor" stroke-width="0.8" vector-effect="non-scaling-stroke"/>` +
      (i < 4 ? `<text x="${(x + r + 4).toFixed(1)}" y="${(y + 3).toFixed(1)}" class="pv-label">${esc(lang === 'nb' ? c.shortNb : c.short).toUpperCase()}</text>` : '');
  }).join('');
  const dots = home.points.filter((p) => p[2] >= home.days.length - 7).map((p) => {
    const [x, y] = toView(p[0] / 10, p[1] / 10);
    return p[4] ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.4" class="pv-dot"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2" class="pv-hollow"/>`;
  }).join('');
  box.innerHTML = `<svg viewBox="40 30 920 420" preserveAspectRatio="xMidYMid slice">
    <defs><pattern id="pv-st" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.5" class="pv-stipple"/></pattern></defs>
    <g>${world.countries.map((c) => `<path d="${c.path}" fill="url(#pv-st)" class="pv-land"/>`).join('')}</g>
    <g>${dots}</g><g class="pv-rings">${rings}</g></svg>`;
}

/**
 * The Brief entry's cover: today's showcased story with its archive picture — the lead if it
 * has one, otherwise the first of the top stories that does — and the headline over it.
 */
function paintBriefPreview() {
  const box = $('preview-brief');
  const credit = $('preview-brief-credit');
  const headlines = home?.brief?.headlines ?? [];
  const lead = headlines[0];
  if (!lead) { box.innerHTML = ''; credit.textContent = ''; return; }
  const date = new Date(`${home.brief.date}T00:00:00Z`).toLocaleDateString(lang === 'nb' ? 'nb-NO' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const pic = null;
  box.classList.toggle('has-picture', !!pic);
  box.innerHTML = (pic ? `<img src="${esc(pic.src)}" alt="${esc(pic.subject)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '') +
    `<div class="cover-band"><p class="meta">${esc(t().briefToday(date))}</p><p class="preview-headline">${esc(lead.headline)}</p><p class="meta">${esc(lead.publisher)}</p></div>`;
  // Plain text: the whole entry is already a link, and links cannot nest.
  credit.textContent = pic
    ? `${t().archive}: ${pic.subject}${[pic.author, pic.license].filter(Boolean).length ? ` · ${[pic.author, pic.license].filter(Boolean).join(', ')}` : ''} · Wikimedia Commons`
    : '';
}

/** Today's headlines from the Brief, each linked to its outlet, and the week's busiest crises. */
function paintToday() {
  const heads = home?.brief?.headlines ?? [];
  const crises = (home?.crises ?? []).filter((c) => c.last7d > 0).sort((a, b) => b.last7d - a.last7d).slice(0, 8);
  if (!heads.length && !crises.length) return;
  $('today').hidden = false;
  $('today-list').innerHTML = heads.slice(0, 8).map((h, i) => `<li><span class="today-n">${i + 1}</span><a href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(h.headline)}</a><span class="today-pub">${esc(h.publisher)}</span></li>`).join('');
  const max = Math.max(1, ...crises.map((c) => c.last7d));
  $('today-bars').innerHTML = crises.map((c) => `<li><a href="https://map.igred.org/#crisis=${encodeURIComponent(c.id)}"><span class="tb-k">${esc(lang === 'nb' ? c.shortNb : c.short)}</span><span class="tb-v">${c.last7d}</span><span class="tb-bar" style="width:${(c.last7d / max) * 100}%"></span></a></li>`).join('');
  $('today-note').textContent = home.incidents7d ? t().todayNote(new Intl.NumberFormat(lang === 'nb' ? 'nb-NO' : 'en-GB').format(home.incidents7d)) : '';
}

function setupToggles() {
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'nb' : 'en';
    safeSet('igred-lang', lang);
    paintStrings(); paintMapPreview(); paintBriefPreview(); paintToday();
    restartHero();
  });
  $('theme').addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    safeSet('igred-theme-v3', root.dataset.theme);
    paintStrings();
  });
}

function restartHero() {
  // The hero is now a film; the old data-drawn canvas only runs where a page still has one.
  if (!home || !world || !$('hero-canvas')) return;
  hero?.stop();
  $('hero-scene').replaceChildren();
  const q = new URLSearchParams(location.search);
  const at = q.has('at') ? Number(q.get('at')) : null;
  hero = startHero({ canvas: $('hero-canvas'), scene: $('hero-scene'), data: home, world, strings: t(), lang, freezeAt: Number.isFinite(at) ? at : null });
}

/** The top bar is clear over the film and takes the page's colours once the film is passed. */
function watchTopbar() {
  const bar = $('topbar');
  new IntersectionObserver(([entry]) => bar.classList.toggle('is-solid', !entry.isIntersecting), {
    rootMargin: `-${bar.offsetHeight}px 0px 0px 0px`,
  }).observe($('hero'));
}

/** The Knowledge base entry becomes a link the moment www/knowledge.json lists a work. */
async function enableKnowledgeBase() {
  try {
    const kb = await fetch('knowledge.json', { cache: 'no-cache' }).then((r) => r.json());
    if (!(kb.works ?? []).length) return;
    const entry = document.querySelector('[data-entry="knowledge"]');
    if (!entry) return;
    const link = document.createElement('a');
    link.className = 'entry';
    link.href = 'knowledge/';
    link.innerHTML = entry.innerHTML.replace(/<span class="coming"[^>]*>[\s\S]*?<\/span>/g, '');
    entry.replaceWith(link);
  } catch {
    // stays as coming
  }
}

/** Sends the form to Netlify without leaving the page, and says plainly whether it arrived. */
function setupFeedback() {
  const form = $('feedback');
  const status = $('feedback-status');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = new URLSearchParams(new FormData(form)).toString();
    try {
      const response = await fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      status.textContent = t().feedbackThanks;
    } catch {
      status.textContent = t().feedbackFailed;
    }
  });
}

async function start() {
  paintStrings();
  setupToggles();
  watchTopbar();
  setupFeedback();
  try {
    [home, world] = await Promise.all([
      fetch(`${DATA}home.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
      fetch('world.json').then((r) => r.json()),
    ]);
  } catch {
    return; // the page stands without the live parts
  }
  paintMapPreview();
  paintBriefPreview();
  paintToday();
  enableKnowledgeBase();
  // After the page has painted, so the film never competes with the first render.
  (window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200)))(restartHero);
}

start();

