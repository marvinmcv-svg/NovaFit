/* Shared helpers for the hero mockups: live La Paz time, branch status, next classes, header, switcher. */
(() => {
const D = window.NF;
const IMG = f => '../../assets/img/' + f;
const toMin = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
function now() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  const h = +g('hour') % 24, m = +g('minute'), s = +g('second');
  return { day, h, m, s, min: h * 60 + m };
}
function today(b, n = now()) { return b.hours && b.hours.find(r => n.day >= r[0] && n.day <= r[1]); }
function isOpen(b, n = now()) { const t = today(b, n); return !!t && n.min >= toMin(t[2]) && n.min < toMin(t[3]); }
const withHours = () => D.branches.filter(b => b.hours);
const openCount = () => withHours().filter(b => isOpen(b)).length;
function classes() {
  return Object.values(D.schedule).flat().map(r => ({ n: r[0], a: r[1], b: r[2] })).sort((x, y) => toMin(x.a) - toMin(y.a));
}
function upcoming(k = 5) {
  const n = now().min, all = classes();
  const live = all.filter(c => toMin(c.a) <= n && n < toMin(c.b)).map(c => ({ ...c, live: true }));
  const next = all.filter(c => toMin(c.a) > n);
  const rest = next.length < k ? all.filter(c => toMin(c.a) <= n && !(toMin(c.a) <= n && n < toMin(c.b))).map(c => ({ ...c, tomorrow: true })) : [];
  return [...live, ...next, ...rest].slice(0, k);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wa = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>';

// header
const light = document.body.dataset.nav === 'light';
document.body.insertAdjacentHTML('afterbegin', `<header class="mk-nav${light ? ' light' : ''}">
  <a class="mk-brand" href="../../index.html" aria-label="NovaFit Premium, inicio"><img src="${IMG('logo.jpg')}" alt=""><span><b>NOVAFIT</b><em>PREMIUM</em></span></a>
  <nav class="mk-links" aria-label="Principal"><a href="../../disciplinas.html">Disciplinas</a><a href="../../horarios.html">Horarios</a><a href="../../planes.html">Planes</a><a href="../../sucursales.html">Sucursales</a></nav>
</header>`);

// switcher between mockups
const n = +document.body.dataset.mock, T = 10, pad = x => String(x).padStart(2, '0');
const SETS = {
  heroes: ['01-oro', '02-tablero', '03-indice', '04-columnas', '05-linterna', '06-anillos', '07-pase', '08-elastico', '09-bento', '10-duotono'],
  marca: ['01-credencial', '02-app', '03-redes', '04-valla', '05-senaletica', '06-merch', '07-papeleria', '08-pantalla', '09-sistema', '10-campana'],
  secciones: ['01-dia', '02-incluye', '03-buscador', '04-horas', '05-planes', '06-sedes', '07-comunidad', '08-chat', '09-preguntas', '10-cierre']
};
const files = SETS[document.body.dataset.set || 'heroes'];
if (n) document.body.insertAdjacentHTML('beforeend', `<nav class="mk-switch" aria-label="Mockups">
  <a href="${files[(n + T - 2) % T]}.html" aria-label="Anterior"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m15 6-6 6 6 6"/></svg></a>
  <a href="index.html"><i class="gl">Galería · </i>${pad(n)}/${T}</a>
  <a href="${files[n % T]}.html" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m9 6 6 6-6 6"/></svg></a></nav>`);

window.MK = { D, IMG, toMin, now, today, isOpen, withHours, openCount, classes, upcoming, esc, wa, reduce, fine, ARROW, files };
})();
