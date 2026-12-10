/**
 * The one menu on every page of both sites, in this order, with the language and light
 * switches after it. `npm run brand` stamps it into the static pages; the crisis pages and the
 * reports are built with it. The labels are in both languages in the markup, and nav.js shows
 * the one the page is in.
 */
export type NavKey = 'map' | 'brief' | 'wire' | 'reports' | 'knowledge' | 'elections' | 'method';

export const NAV: { key: NavKey; href: string; en: string; nb: string; den: string; dnb: string }[] = [
  { key: 'map', href: 'https://map.igred.org/', en: 'Map', nb: 'Kart', den: 'Every reported attack, with its source', dnb: 'Hvert rapporterte angrep, med kilde' },
  { key: 'brief', href: 'https://map.igred.org/brief/', en: 'Brief', nb: 'Brief', den: 'What changed today', dnb: 'Hva som endret seg i dag' },
  { key: 'wire', href: 'https://map.igred.org/stream/', en: 'Wire', nb: 'Wire', den: 'Every report as it comes in', dnb: 'Hver melding etter hvert som den kommer' },
  { key: 'reports', href: 'https://igred.org/reports/', en: 'Reports', nb: 'Rapporter', den: 'The half-year reports', dnb: 'Halvårsrapportene' },
  { key: 'knowledge', href: 'https://igred.org/knowledge/', en: 'Knowledge base', nb: 'Kunnskapsbase', den: 'Books and research worth reading', dnb: 'Bøker og forskning verdt å lese' },
  { key: 'elections', href: 'https://map.igred.org/valg/', en: 'Elections', nb: 'Valg', den: 'Elections ahead and their risk', dnb: 'Kommende valg og risikoen rundt dem' },
  { key: 'method', href: 'https://map.igred.org/metode/', en: 'Method', nb: 'Metode', den: 'How we count, and what we leave out', dnb: 'Hvordan vi teller, og hva vi utelater' },
];

/** The menu: two bars that turn into a cross and open a full page of links, with a footer line. */
export function navHtml(active: NavKey | null, indent = '  '): string {
  const i = `${indent}  `;
  const items = NAV.map((n, k) => `${i}  <a class="link-button nav-big" style="--i:${k}" href="${n.href}"${n.key === active ? ' aria-current="true"' : ''}><span class="nav-word" data-en="${n.en}" data-nb="${n.nb}">${n.en}</span><span class="nav-desc" data-en="${n.den}" data-nb="${n.dnb}">${n.den}</span></a>`);
  return [
    `<nav class="controls site-nav" aria-label="Menu">`,
    `${i}<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-items" aria-label="Menu"><span></span><span></span></button>`,
    `${i}<div class="nav-items" id="nav-items">`,
    ...items,
    `${i}  <div class="nav-foot">`,
    `${i}    <a href="https://www.linkedin.com/company/ragusa-research/" target="_blank" rel="noopener">LinkedIn</a>`,
    `${i}    <button type="button" class="link-button" id="lang">Norsk</button>`,
    `${i}    <button type="button" class="link-button" id="theme">Dark</button>`,
    `${i}  </div>`,
    `${i}</div>`,
    `${indent}</nav>`,
  ].join('\n');
}
