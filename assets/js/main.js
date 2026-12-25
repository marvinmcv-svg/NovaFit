{
const D = window.NF;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const img = f => 'assets/img/' + f;
const days = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

/* ---------- Santa Cruz time + open status ---------- */
function scNow() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'));
  return { wd, min: (+g('hour') % 24) * 60 + +g('minute') };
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

/* ---------- Render ---------- */
const words = D.disciplines.map(d => d.n).concat(['Aparatos', 'Cardio']);
$('#marquee').innerHTML = [...words, ...words].map(w => `<span>${esc(w)}</span>`).join('');
$('#finalTrack').innerHTML = Array(4).fill('<span>NovaFit</span>').join('');

$('#discTrack').innerHTML = D.disciplines.map((d, i) => `
  <article class="dcard tilt-card">
    <img src="${img(d.img)}" alt="" loading="lazy">
    <div class="dc-body"><span class="dc-n">${String(i + 1).padStart(2, '0')} / ${String(D.disciplines.length).padStart(2, '0')}</span>
    <h3>${esc(d.n)}</h3><p>${esc(d.d)}</p></div><div class="glare"></div>
  </article>`).join('');

// schedule tabs
const shifts = Object.keys(D.schedule);
$('#tabs').innerHTML = shifts.map((s, i) => `<button role="tab" aria-selected="${i === 0}" data-s="${s}">Turno ${s.toLowerCase()}</button>`).join('');
function renderSched(s) {
  const span = [300, 1380]; // 05:00–23:00
  $('#schedList').innerHTML = D.schedule[s].map(([n, a, b]) => {
    const l = (toMin(a) - span[0]) / (span[1] - span[0]) * 100, w = (toMin(b) - toMin(a)) / (span[1] - span[0]) * 100;
    return `<div class="srow"><time>${a} – ${b}</time><b>${esc(n)}</b><div class="bar" title="Ubicación en el día"><i style="left:${l}%;width:${w}%"></i></div></div>`;
  }).join('');
  if (!reduce) gsap.from('#schedList .srow', { y: 24, opacity: 0, stagger: .06, duration: .6, ease: 'power3.out' });
}
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  renderSched(b.dataset.s);
});

// plans
function renderPlans(v) {
  const list = D.plans[v];
  $('#planGrid').innerHTML = list.map(p => `
    <div class="pcard${p.hot ? ' hot' : ''}">${p.hot ? '<span class="tag">Más elegido</span>' : ''}
      <h3>${esc(p.n)}</h3>
      <div class="price"><small>Bs</small><b data-to="${p.p}">${p.p}</b>${v === 'group' ? '<small>c/u</small>' : ''}</div>
      <p>${esc(p.inc)}</p></div>`).join('');
  if (!reduce) {
    gsap.from('#planGrid .pcard', { y: 30, opacity: 0, rotateX: -12, stagger: .05, duration: .7, ease: 'power3.out' });
    $$('#planGrid b[data-to]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.to, duration: 1.1, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v) }); });
  }
}
const tog = $('#planToggle'), pill = $('.toggle-pill');
function movePill(b) { pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; }
tog.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', tog).forEach(x => x.setAttribute('aria-selected', x === b));
  movePill(b); renderPlans(b.dataset.v);
});

// branches
const br = D.branches;
let sel = 0;
function renderBranchList() {
  $('#branchList').innerHTML = br.map((b, i) => {
    const s = status(b);
    return `<li><button role="tab" aria-selected="${i === sel}" data-i="${i}"><i class="dot${s && s.open ? ' on' : ''}"></i><span class="bn">${esc(b.name)}</span><span class="bt">${esc(b.tier)}</span></button></li>`;
  }).join('');
}
function showBranch(i) {
  const b = br[i], s = status(b), v = $('#branchView');
  v.innerHTML = `<div class="bv-img"><img src="${img(b.img)}" alt="Fachada de NovaFit ${esc(b.name)}"></div>
    <div class="bv-body">
      ${s ? `<span class="status"><i class="dot${s.open ? ' on' : ''}"></i>${esc(s.text)}</span>` : ''}
      <h3>${esc(b.name)}</h3>
      ${b.addr ? `<p class="bv-addr">${esc(b.addr)}</p>` : `<p class="bv-addr">Dirección y horarios: consultá por WhatsApp a la central.</p>`}
      ${b.hours ? `<ul class="bv-hours">${hoursRows(b).map(r => `<li><span>${esc(r[0])}</span><span>${esc(r[1])}</span></li>`).join('')}</ul>` : ''}
      <div class="bv-actions">
        <a class="btn btn-gold" href="https://wa.me/${b.wa || D.mainWa}" target="_blank" rel="noopener"><span>WhatsApp${b.wa ? ' +591 ' + b.wa.slice(3) : ''}</span></a>
        ${b.maps ? `<a class="btn btn-ghost" href="${b.maps}" target="_blank" rel="noopener"><span>Cómo llegar</span></a>` : ''}
        ${b.ig ? `<a class="btn btn-ghost" href="https://www.instagram.com/${b.ig}/" target="_blank" rel="noopener"><span>@${esc(b.ig)}</span></a>` : ''}
      </div>
    </div>`;
  if (!reduce) {
    gsap.fromTo('#branchView .bv-img img', { scale: 1.2, clipPath: 'inset(0 0 100% 0)' }, { scale: 1, clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'expo.out' });
    gsap.from('#branchView .bv-body > *', { y: 16, opacity: 0, stagger: .05, duration: .5, ease: 'power2.out' });
  }
}
$('#branchList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#branchList button').forEach(x => x.setAttribute('aria-selected', x === b));
  sel = +b.dataset.i; showBranch(sel);
});

$('#moments').innerHTML = D.moments.map(m => `<li><time>${esc(m.date)}</time><div><b>${esc(m.t)}</b><span>${esc(m.d)}</span></div></li>`).join('');
$('#footBranches').innerHTML = br.map(b => `<li>${esc(b.name)}</li>`).join('');
$('#year').textContent = new Date().getFullYear();

function heroBadge() {
  const withH = br.filter(b => b.hours), open = withH.filter(b => status(b).open).length, el = $('#openBadge');
  el.classList.toggle('on', open > 0);
  el.querySelector('span').textContent = open ? `${open} de ${withH.length} sucursales abiertas ahora` : 'Abrimos de lunes a viernes a las 05:00';
}
function refreshStatus() { renderBranchList(); heroBadge(); }

renderSched(shifts[0]);
renderPlans('solo');
renderBranchList();
showBranch(0);
heroBadge();
setInterval(refreshStatus, 60000);
requestAnimationFrame(() => movePill($('button', tog)));
addEventListener('resize', () => movePill($('[aria-selected=true]', tog)));

/* ---------- Mobile menu ---------- */
const burger = $('#burger'), links = $('#links');
burger.addEventListener('click', () => {
  const o = burger.getAttribute('aria-expanded') !== 'true';
  burger.setAttribute('aria-expanded', o); links.classList.toggle('open', o); document.body.classList.toggle('lock', o);
});
links.addEventListener('click', e => { if (e.target.tagName === 'A') burger.click(); });

/* ---------- Motion ---------- */
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: .09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = a.getAttribute('href'); if (t.length < 2) return;
    e.preventDefault(); lenis.scrollTo(t === '#top' ? 0 : t, { offset: -70, duration: 1.4 });
  }));
}

// nav + progress
let lastY = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
  const y = s.scroll();
  $('#nav').classList.toggle('solid', y > 40);
  $('#nav').classList.toggle('hide', y > 500 && y > lastY && !links.classList.contains('open'));
  lastY = y;
  $('#progress').style.transform = `scaleX(${s.progress})`;
}});

// Preloader → intro
function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('#loader', { yPercent: -100, duration: 1, ease: 'expo.inOut' })
    .set('#loader', { display: 'none' })
    .from('.hero-title .split', { yPercent: 115, rotate: 4, duration: 1.2, stagger: .09 }, '-=.45')
    .from('.reveal-up', { y: 30, opacity: 0, duration: 1, stagger: .1 }, '-=.9')
    .from('.c-mid', { y: 160, rotateX: 35, opacity: 0, duration: 1.4 }, '-=1.2')
    .from('.c-left', { x: 120, rotate: 0, opacity: 0, duration: 1.3 }, '-=1.1')
    .from('.c-right', { x: -120, rotate: 0, opacity: 0, duration: 1.3 }, '<')
    .from('.badge-open', { y: 20, opacity: 0, duration: .8 }, '-=.8')
    .from('.wordmark span', { yPercent: 60, opacity: 0, duration: 1.6 }, '-=1.4');
  $$('[data-count]').forEach(el => {
    const o = { v: 0 }; tl.to(o, { v: +el.dataset.count, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v) }, 1.2);
  });
}
if (reduce) { $('#loader').remove(); $$('[data-count]').forEach(el => el.textContent = el.dataset.count); }
else {
  const o = { v: 0 }, circ = $('.loader-ring circle');
  gsap.to(o, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { $('#loadNum').textContent = Math.round(o.v); circ.style.strokeDashoffset = 340 - 3.4 * o.v; }, onComplete: intro });
}

/* Hero arcs canvas: the brand's gold arcs, slowly orbiting */
const cv = $('#arcs'), cx = cv.getContext('2d');
let W, H, mx = .5, my = .5, t0 = 0;
function size() { const r = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
size(); addEventListener('resize', size);
addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });
const arcs = [
  { x: .92, y: .15, r: .55, w: .11, a: 2.2, s: .05, o: .9 },
  { x: .05, y: 1.05, r: .42, w: .07, a: 4.9, s: -.07, o: .55 },
  { x: .7, y: .95, r: .3, w: .015, a: 1, s: .12, o: .5 }
];
let heroVisible = true;
ScrollTrigger.create({ trigger: '#hero', start: 'top bottom', end: 'bottom top', onToggle: s => heroVisible = s.isActive });
function draw(t) {
  requestAnimationFrame(draw);
  if (!heroVisible) return;
  const dt = reduce ? 0 : (t - t0) / 1000; t0 = t;
  cx.clearRect(0, 0, W, H);
  const m = Math.max(W, H);
  arcs.forEach((a, i) => {
    a.a += a.s * dt;
    const px = (a.x + (mx - .5) * .04 * (i + 1)) * W, py = (a.y + (my - .5) * .04 * (i + 1)) * H;
    const g = cx.createLinearGradient(px - a.r * m, py, px + a.r * m, py);
    g.addColorStop(0, `rgba(246,181,0,${a.o})`); g.addColorStop(1, `rgba(185,134,0,${a.o * .4})`);
    cx.strokeStyle = g; cx.lineWidth = a.w * m * .5; cx.lineCap = 'round';
    cx.beginPath(); cx.arc(px, py, a.r * m * .6, a.a, a.a + Math.PI * .9); cx.stroke();
  });
}
requestAnimationFrame(t => { t0 = t; draw(t); });

if (!reduce) {
  // hero card parallax on pointer
  const cards = $$('.card3d');
  if (fine) $('#hero').addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    cards.forEach(c => { const d = +c.dataset.depth; gsap.to(c, { rotateY: x * 18 * d, rotateX: -y * 14 * d, x: x * 30 * d, y: y * 20 * d, duration: .9, ease: 'power3.out' }); });
  });
  // hero scroll: cards spread, wordmark slides
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.c-left', { xPercent: -30, yPercent: 20, rotate: -14 }, 0)
    .to('.c-right', { xPercent: 30, yPercent: 10, rotate: 14 }, 0)
    .to('.c-mid', { yPercent: -18, scale: .92 }, 0)
    .to('.wordmark span', { xPercent: -18 }, 0)
    .to('.hero-copy', { yPercent: -25, opacity: .2 }, 0);

  // marquee reacting to scroll velocity
  const mq = gsap.to('#marquee', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  gsap.to('#finalTrack', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: s => {
    const v = s.getVelocity() / 300;
    gsap.to(mq, { timeScale: Math.max(1, Math.abs(v)) * (v < 0 ? -1 : 1), duration: .3, overwrite: true });
    gsap.to(mq, { timeScale: 1, duration: 1.2, delay: .3 });
  }});

  // manifesto word scrub
  const st = $('#scrubText');
  st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  gsap.to('#scrubText .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // clip-path zoom reveal
  gsap.timeline({ scrollTrigger: { trigger: '#zoom', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('#zoomMedia', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }, 0)
    .to('#zoomMedia img', { scale: 1, ease: 'none', duration: 1 }, 0)
    .to('#zoomCopy', { opacity: 1, y: 0, duration: .4 }, .55)
    .from('#zoomCopy h2', { scale: .85, duration: .4 }, .55);

  // section titles: letter rise
  $$('.section-title').forEach(t => {
    t.innerHTML = t.textContent.split(' ').map(w => `<span class="wd">${[...w].map(c => `<span style="display:inline-block">${esc(c)}</span>`).join('')}</span>`).join(' ');
    gsap.from(t.querySelectorAll('.wd > span'), { yPercent: 100, opacity: 0, rotate: 8, stagger: .025, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
  });

  // horizontal disciplines (desktop)
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const tr = $('#discTrack');
      const tw = gsap.to(tr, { x: () => -(tr.scrollWidth - innerWidth), ease: 'none',
        scrollTrigger: { trigger: '#disciplinas', pin: '.disc-pin', start: 'top top', end: () => '+=' + (tr.scrollWidth - innerWidth), scrub: 1, invalidateOnRefresh: true } });
      $$('.dcard', tr).forEach(c => gsap.from(c, { rotateY: -25, opacity: .3, scale: .9, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left 100%', end: 'left 60%', scrub: true } }));
    }
  });

  // batch reveals
  ScrollTrigger.batch('.moments li, .newsite, .branch-list li, .foot-grid > div', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.from(els, { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'expo.out' })
  });
  gsap.from('.comm-photo', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.comm-photo', start: 'top 80%' } });
  gsap.from('.mega', { y: 80, rotateY: -30, rotateX: 15, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.mega', start: 'top 85%' } });
  gsap.from('.final h2', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.final', start: 'top 70%' } });

  // 3D tilt + glare
  if (fine) $$('.tilt, .tilt-card').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      gsap.to(el, { rotateY: (x - .5) * 16, rotateX: (.5 - y) * 14, transformPerspective: 900, duration: .5, ease: 'power2.out' });
      el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
  });

  // cursor + magnetic buttons
  if (fine) {
    const cur = $('#cursor'), qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.dcard')));
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4 }); });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
    });
  }
}
addEventListener('load', () => ScrollTrigger.refresh());
window.NFlenis = lenis;
}
