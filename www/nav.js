/**
 * The menu (src/core/nav.ts): its labels follow the page's language, read from <html lang>
 * as each page sets it, and the "Menu" button opens and closes it where the header is narrow.
 * Mirrored byte for byte into www/.
 */
const nav = document.querySelector('.site-nav');
if (nav) {
  const header = nav.closest('.has-nav') ?? nav.parentElement;
  const toggle = nav.querySelector('.nav-toggle');
  const label = () => {
    const nb = document.documentElement.lang === 'nb';
    for (const el of nav.querySelectorAll('[data-en][data-nb]')) el.textContent = nb ? el.dataset.nb : el.dataset.en;
  };
  const setOpen = (open) => {
    header.classList.toggle('nav-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', (ev) => { ev.stopPropagation(); setOpen(!header.classList.contains('nav-open')); });
  document.addEventListener('click', (ev) => { if (!nav.contains(ev.target)) setOpen(false); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && header.classList.contains('nav-open')) { setOpen(false); toggle?.focus(); } });
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  label();
}

// The footer, the same on every page but the map itself: a closing line over the earth at night,
// the links, and the name across the whole width.
if (!document.getElementById('app') && !document.querySelector('.rr-foot')) {
  const night = new URL('img/night.jpg', import.meta.url).href;
  const film = new URL('img/night-day.mp4', import.meta.url).href;
  const arrowUp = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20V5M5 11l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  const arrowRight = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  const foot = document.createElement('footer');
  foot.className = 'rr-foot';
  foot.style.setProperty('--night', `url("${night}")`);
  foot.innerHTML = `
  <video class="rr-foot-film" muted playsinline preload="none" poster="${night}" aria-hidden="true"></video>
  <div class="rr-foot-inner">
    <div class="rr-foot-top">
      <a class="rr-foot-cta" href="https://map.igred.org/"><span data-en="Open the map" data-nb="Åpne kartet">Open the map</span>${arrowRight}</a>
    </div>
    <div class="rr-foot-cols">
      <p class="rr-foot-about" data-en="A student project that maps reported armed conflict. Every incident links to the outlet that reported it." data-nb="Et studentprosjekt som kartlegger rapportert væpnet konflikt. Hver hendelse lenker til mediet som meldte den.">A student project that maps reported armed conflict. Every incident links to the outlet that reported it.</p>
      <ul>
        <li><a href="https://map.igred.org/" data-en="Map" data-nb="Kart">Map</a></li>
        <li><a href="https://map.igred.org/brief/">Brief</a></li>
        <li><a href="https://igred.org/reports/" data-en="Reports" data-nb="Rapporter">Reports</a></li>
        <li><a href="https://map.igred.org/valg/" data-en="Elections" data-nb="Valg">Elections</a></li>
        <li><a href="https://map.igred.org/metode/" data-en="Method" data-nb="Metode">Method</a></li>
      </ul>
      <ul>
        <li><a href="https://igred.org/ragusa/" data-en="Why Ragusa" data-nb="Hvorfor Ragusa">Why Ragusa</a></li>
        <li><a href="https://igred.org/knowledge/" data-en="Knowledge base" data-nb="Kunnskapsbase">Knowledge base</a></li>
        <li><a href="mailto:contact@igred.org">contact@igred.org</a></li>
        <li><a href="https://www.linkedin.com/company/ragusa-research/" target="_blank" rel="noopener">LinkedIn</a></li>
      </ul>
    </div>
    <p class="rr-foot-word" aria-hidden="true">Ragusa Research</p>
    <div class="rr-foot-bottom">
      <p><span>© ${new Date().getFullYear()} Ragusa Research</span> · <span data-en="Satellite: NOAA GOES-West via NASA GIBS, the last 24 hours" data-nb="Satellitt: NOAA GOES-West via NASA GIBS, siste døgn">Satellite: NOAA GOES-West via NASA GIBS, the last 24 hours</span></p>
      <a class="rr-foot-up" href="#top"><span data-en="Back to top" data-nb="Til toppen">Back to top</span>${arrowUp}</a>
    </div>
  </div>`;
  foot.querySelector('.rr-foot-up').addEventListener('click', (ev) => { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  // A colophon that only repeated the name and the address gives way to the footer.
  for (const old of document.querySelectorAll('footer.colophon')) if (!old.querySelector('[id]')) old.remove();
  document.body.appendChild(foot);
  // The film loads only when the footer comes into view, and not at all for readers who ask for less motion.
  new IntersectionObserver(([e]) => document.body.classList.toggle('foot-in', e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] }).observe(foot);
  const video = foot.querySelector('.rr-foot-film');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      video.src = film; video.play().catch(() => {}); obs.disconnect();
    }, { rootMargin: '300px' }).observe(foot);
    /*
     * The film runs 24 hours of satellite pictures, so its last frame is not its first. Instead of
     * the browser's loop, which jumps and stutters, it fades into the still behind it, starts over
     * out of sight and fades back in.
     */
    video.addEventListener('timeupdate', () => { if (video.duration && video.duration - video.currentTime < 0.6) video.classList.add('is-fading'); });
    video.addEventListener('ended', () => { video.currentTime = 0; video.play().catch(() => {}); });
    video.addEventListener('playing', () => { if (video.currentTime < 0.5) setTimeout(() => video.classList.remove('is-fading'), 120); });
  }
  const nb = () => document.documentElement.lang === 'nb';
  const labelFoot = () => { for (const el of foot.querySelectorAll('[data-en][data-nb]')) el.textContent = nb() ? el.dataset.nb : el.dataset.en; };
  new MutationObserver(labelFoot).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  labelFoot();
}
