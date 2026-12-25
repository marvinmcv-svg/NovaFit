/* Shared layout + motion for every page. Pages set <body data-page="...">. */
(() => {
const D = window.NF;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const img = f => 'assets/img/' + f;
const days = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const page = document.body.dataset.page || 'home';

/* ---------- Santa Cruz time + open status ---------- */
function scNow() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  return { wd: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')), min: (+g('hour') % 24) * 60 + +g('minute') };
}
const toMin = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
function status(b) {
  if (!b.hours) return null;
  const { wd, min } = scNow();
  const today = b.hours.find(h => wd >= h[0] && wd <= h[1]);
  if (today && min >= toMin(today[2]) && min < toMin(today[3])) return { open: true, text: 'Abierto ahora · cierra ' + today[3] };
  for (let i = 0; i < 8; i++) {
    const d = (wd + i) % 7, h = b.hours.find(x => d >= x[0] && d <= x[1]);
    if (!h) continue;
    if (i === 0 && min >= toMin(h[2])) continue;
    return { open: false, text: 'Cerrado · abre ' + (i === 0 ? 'hoy' : i === 1 ? 'mañana' : days[d].toLowerCase()) + ' ' + h[2] };
  }
  return { open: false, text: 'Cerrado' };
}
function hoursRows(b) {
  const label = h => h[0] === h[1] ? days[h[0]] : (h[0] === 1 && h[1] === 5 ? 'Lunes a viernes' : days[h[0]] + ' a ' + days[h[1]]);
  const rows = b.hours.filter(h => h[0] !== 0).map(h => [label(h), h[2] + ' – ' + h[3]]);
  rows.push(['Domingos y feriados', b.holidays.replace(/^Domingos( y feriados)?:? ?/, '').replace(/^\w/, c => c.toUpperCase())]);
  return rows;
}
const wa = (n, txt) => `https://wa.me/${n || D.mainWa}${txt ? '?text=' + encodeURIComponent(txt) : ''}`;

/* ---------- Icons ---------- */
const ICON = {
  Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3.1c-1.4.1-2.7-.3-3.9-1.1v6.1c0 3.9-3.3 6.3-6.6 5.4-4.5-1.3-4.9-7.9.2-8.9.6-.1 1.2-.1 1.8 0v3.3c-.4-.1-.8-.2-1.3-.1-1.8.3-2.3 2.6-.8 3.5 1.3.8 3.3 0 3.3-2.1V3h3.4z"/></svg>',
  Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8.5V6.8c0-.8.5-1 1-1h2.4V2.1L14.2 2C10.9 2 10 4.4 10 6.3v2.2H7.6v3.8H10V22h4v-9.7h3l.5-3.8H14z"/></svg>',
  WhatsApp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>'
};

/* ---------- Chrome: nav, footer, chat ---------- */
const NAV = [['disciplinas.html', 'Disciplinas', 'disciplinas'], ['horarios.html', 'Horarios', 'horarios'], ['planes.html', 'Planes', 'planes'], ['sucursales.html', 'Sucursales', 'sucursales'], ['index.html#comunidad', 'Comunidad', 'comunidad']];
document.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main">Saltar al contenido</a>
${page === 'home' ? `<div class="loader" id="loader" aria-hidden="true">
  <div class="loader-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/></svg><img src="assets/img/logo.jpg" alt=""></div>
  <div class="loader-count"><span id="loadNum">0</span>%</div></div>` : ''}
<div class="wipe" id="wipe" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="progress" id="progress"></div>
<div class="cursor" id="cursor" aria-hidden="true"><span></span></div>
<header class="nav" id="nav">
  <a href="index.html" class="brand" aria-label="NovaFit Premium, inicio"><img src="assets/img/logo.jpg" alt="Logo NovaFit Premium"><span class="brand-lock"><b>NOVAFIT</b><em>PREMIUM</em></span></a>
  <nav class="links" id="links" aria-label="Principal">
    ${NAV.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
    <a class="links-cta" href="reservar.html">Reservar por WhatsApp</a>
  </nav>
  <a class="btn btn-gold magnetic nav-cta" href="reservar.html"><span>Reservá tu clase</span></a>
  <button class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="links"><i></i><i></i></button>
</header>`);

const socialsByNet = ['Instagram', 'TikTok', 'Facebook'].map(n => [n, D.socials.filter(s => s.net === n)]);
document.body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <div class="foot-cta wrap">
    <h2 class="foot-big"><span>Seguinos</span> <span class="gold">@novafit</span></h2>
    <div class="social-row">
      ${D.socials.map(s => `<a class="soc" href="${s.url}" target="_blank" rel="noopener" aria-label="${s.net} ${esc(s.who)} (@${esc(s.handle)})">${ICON[s.net]}<span><b>${s.net}</b><small>${esc(s.who)}</small></span></a>`).join('')}
      <a class="soc soc-wa" href="${wa()}" target="_blank" rel="noopener" aria-label="WhatsApp central">${ICON.WhatsApp}<span><b>WhatsApp</b><small>+591 77880898</small></span></a>
    </div>
  </div>
  <div class="wrap foot-grid">
    <div class="foot-brand"><img src="assets/img/logo.jpg" alt=""><p>${esc(D.tagline)}</p></div>
    <div><h4>Explorá</h4><ul>${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="reservar.html">Reservar</a></li></ul></div>
    <div><h4>Sucursales</h4><ul>${D.branches.map(b => `<li><a href="sucursales.html#${b.id}">${esc(b.name)}</a></li>`).join('')}</ul></div>
    <div><h4>Redes</h4><ul>${socialsByNet.map(([n, l]) => l.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${n} · @${esc(s.handle)}</a></li>`).join('')).join('')}</ul></div>
    <div><h4>Contacto</h4><ul>
      <li><a href="${wa()}" target="_blank" rel="noopener">WhatsApp +591 77880898</a></li>
      <li><a href="mailto:${D.email}">${D.email}</a></li>
      <li>Santa Cruz de la Sierra, Bolivia</li></ul></div>
  </div>
  <div class="wordmark foot-word" aria-hidden="true"><span>NOVAFIT</span></div>
  <p class="wrap foot-copy">© <span id="year"></span> NovaFit. Todos los derechos reservados.</p>
</footer>
<button class="chat-fab magnetic" id="chatFab" aria-label="Abrir chat con Nova AI" aria-expanded="false">
  <img src="assets/img/logo.jpg" alt=""><span class="chat-ai">AI</span><span class="chat-dot"></span>
</button>
<section class="chat" id="chat" aria-label="Nova AI, recepcionista virtual" hidden>
  <header class="chat-head"><span class="chat-logo"><img src="assets/img/logo.jpg" alt="Logo NovaFit"><i></i></span><div><b>Nova <span class="ai-tag">AI</span></b><span>Recepcionista virtual · en línea</span></div><button id="chatClose" aria-label="Cerrar chat">×</button></header>
  <div class="chat-log" id="chatLog" aria-live="polite"></div>
  <div class="chat-chips" id="chatChips"></div>
  <form class="chat-form" id="chatForm" autocomplete="off">
    <input id="chatInput" type="text" placeholder="Preguntá por precios, horarios, sucursales…" aria-label="Escribí tu pregunta">
    <button aria-label="Enviar"><svg viewBox="0 0 24 24"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg></button>
  </form>
</section>`);
$('#year').textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const burger = $('#burger'), links = $('#links');
function menu(o) {
  burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
  links.classList.toggle('open', o); document.body.classList.toggle('lock', o);
  o ? lenis && lenis.stop() : lenis && lenis.start();
  if (o && !reduce) gsap.fromTo($$('a', links), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .6, ease: 'expo.out' });
}
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
links.addEventListener('click', e => { if (e.target.closest('a') && links.classList.contains('open')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) menu(false); });

/* ---------- Motion base ---------- */
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: .1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function scrollToHash(h, immediate) {
  const t = h && h.length > 1 && document.getElementById(decodeURIComponent(h.slice(1)));
  if (!t) return false;
  if (lenis) { lenis.resize(); lenis.scrollTo(t, { offset: -150, duration: 1.3, immediate, force: true }); } else window.scrollTo(0, t.getBoundingClientRect().top + scrollY - 150);
  return true;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  const norm = p => p.replace(/\.html$/, '').replace(/\/index$/, '/');
  const samePage = norm(url.pathname) === norm(location.pathname);
  if (samePage && url.hash) { if (scrollToHash(url.hash)) { e.preventDefault(); history.replaceState(null, '', url.hash); } return; }
  if (samePage) return;
  // page transition
  if (reduce) return;
  e.preventDefault();
  const w = $('#wipe'); w.classList.add('on');
  gsap.fromTo('#wipe i', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .45, stagger: .06, ease: 'power3.inOut', onComplete: () => { location.href = url.href; } });
});
// enter transition
if (!reduce && page !== 'home') {
  const w = $('#wipe'); w.classList.add('on');
  gsap.set('#wipe i', { scaleY: 1 });
  gsap.to('#wipe i', { scaleY: 0, transformOrigin: '50% 0%', duration: .6, stagger: .06, ease: 'power3.inOut', delay: .05, onComplete: () => w.classList.remove('on') });
}
addEventListener('pageshow', e => { if (e.persisted) { $('#wipe').classList.remove('on'); gsap.set('#wipe i', { scaleY: 0 }); } });

// nav + progress
let lastY = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
  const y = s.scroll();
  $('#nav').classList.toggle('solid', y > 40);
  $('#nav').classList.toggle('hide', y > 500 && y > lastY + 2 && !links.classList.contains('open'));
  if (y < lastY - 2) $('#nav').classList.remove('hide');
  lastY = y;
  $('#progress').style.transform = `scaleX(${s.progress})`;
}});

/* ---------- Reusable reveals (call after rendering) ---------- */
function splitTitle(t) {
  if (t.dataset.split) return; t.dataset.split = 1;
  const walk = n => [...n.childNodes].map(c => c.nodeType === 3
    ? c.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : w ? `<span class="wd">${[...w].map(ch => `<span class="ch">${esc(ch)}</span>`).join('')}</span>` : '').join('')
    : c.nodeName === 'BR' ? '<br>' : `<${c.nodeName.toLowerCase()}${c.className ? ` class="${c.className}"` : ''}>${walk(c)}</${c.nodeName.toLowerCase()}>`).join('');
  t.innerHTML = walk(t);
}
function reveals(root = document) {
  if (reduce) return;
  $$('.section-title, [data-split]', root).forEach(t => {
    if (t.dataset.revealed) return; t.dataset.revealed = 1;
    splitTitle(t);
    gsap.from($$('.ch', t), { yPercent: 110, opacity: 0, rotate: 8, stagger: .022, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 90%' } });
  });
  $$('[data-reveal]', root).forEach(el => {
    if (el.dataset.revealed) return; el.dataset.revealed = 1;
    const k = el.dataset.reveal;
    const from = k === 'clip' ? { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 } : k === 'left' ? { x: -60, opacity: 0 } : k === 'right' ? { x: 60, opacity: 0 } : k === 'scale' ? { scale: .85, opacity: 0 } : { y: 50, opacity: 0 };
    const to = k === 'clip' ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : { x: 0, y: 0, scale: 1, opacity: 1 };
    gsap.fromTo(el, from, { ...to, duration: 1.1, ease: 'expo.out', delay: +(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-stagger]', root).forEach(el => {
    if (el.dataset.revealed) return; el.dataset.revealed = 1;
    gsap.fromTo(el.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-parallax]', root).forEach(el => {
    if (el.dataset.revealed) return; el.dataset.revealed = 1;
    gsap.fromTo(el, { yPercent: -+el.dataset.parallax }, { yPercent: +el.dataset.parallax, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-count]', root).forEach(el => {
    if (el.dataset.counted) return; el.dataset.counted = 1;
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.count, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v), scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}
function interactive(root = document) {
  if (reduce || !fine) return;
  $$('.tilt, .tilt-card', root).forEach(el => {
    if (el.dataset.tilt) return; el.dataset.tilt = 1;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      gsap.to(el, { rotateY: (x - .5) * 14, rotateX: (.5 - y) * 12, transformPerspective: 900, duration: .5, ease: 'power2.out' });
      el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
  });
  $$('.magnetic', root).forEach(b => {
    if (b.dataset.mag) return; b.dataset.mag = 1;
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
  });
}
if (!reduce && fine) {
  const cur = $('#cursor'), qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
  document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.dcard,label')));
}

// Footer wordmark slide + social row stagger
if (!reduce) {
  gsap.fromTo('.foot-word span', { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.fromTo('.social-row .soc', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.social-row', start: 'top 92%', once: true } });
}

addEventListener('load', () => {
  ScrollTrigger.refresh();
  if (location.hash) setTimeout(() => { ScrollTrigger.refresh(); scrollToHash(location.hash, true); }, 120);
});

window.NFX = { D, $, $$, esc, reduce, fine, img, days, status, hoursRows, toMin, wa, ICON, reveals, interactive, splitTitle, page, get lenis() { return lenis; }, scrollToHash };
window.NFlenis = lenis;
})();
