/* Hero v2: editorial arch. Headline split around an arch slideshow; the arch clips an outline copy
   of the headline so letters turn into gold outlines where they cross the photo. */
(() => {
const { D, $, $$, esc, reduce, fine, img, status, toMin } = window.NFX;
const pad = n => String(n).padStart(2, '0');
const stage = $('#hxStage');

/* ---------- Slideshow ---------- */
const slides = D.disciplines;
$('#hxSlides').innerHTML = slides.map((d, i) => `<img src="${img(d.img)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('');
const imgs = $$('#hxSlides img');
const DUR = 3.6;
let cur = -1, barTw = null, paused = false;
function show(i) {
  cur = (i + slides.length) % slides.length;
  imgs.forEach((im, j) => im.classList.toggle('on', j === cur));
  const d = slides[cur];
  $('#hxArch').href = 'disciplinas.html#' + d.id;
  $('#hxArch').setAttribute('aria-label', 'Ver disciplina ' + d.n);
  const name = $('#hxName');
  if (reduce) { name.textContent = d.n; $('#hxIdx').textContent = pad(cur + 1); return; }
  gsap.timeline()
    .to(name, { yPercent: -100, opacity: 0, duration: .25, ease: 'power2.in' })
    .add(() => { name.textContent = d.n; $('#hxIdx').textContent = pad(cur + 1); })
    .fromTo(name, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'expo.out' });
  barTw && barTw.kill();
  barTw = gsap.fromTo('#hxBar', { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: 'none', onComplete: () => { if (!paused) show(cur + 1); } });
}
$('#hxArch').addEventListener('pointerenter', () => { paused = true; barTw && barTw.pause(); });
$('#hxArch').addEventListener('pointerleave', () => { paused = false; barTw && barTw.resume(); });
document.addEventListener('visibilitychange', () => { if (!barTw) return; document.hidden ? barTw.pause() : !paused && barTw.resume(); });

/* ---------- Ticker + live card ---------- */
const facts = [['7', 'sucursales en Santa Cruz'], ['05:00', 'abrimos de lunes a viernes'], ['7', 'disciplinas'], ['50 Bs', 'pase diario'], ['350 Bs', 'Plan Meganova, todas las sedes'], ['1', 'disciplina incluida en cada plan']];
const tk = facts.map(([b, t]) => `<span><b>${esc(b)}</b>${esc(t)}</span>`).join('');
$('#hxTicker').innerHTML = tk + tk;

function live() {
  const withH = D.branches.filter(b => b.hours), open = withH.filter(b => status(b).open).length;
  $('#hxDot').classList.toggle('on', open > 0);
  $('#hxOpen').textContent = open ? `${open} de ${withH.length} sucursales abiertas ahora` : 'Abrimos de lunes a viernes a las 05:00';
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const now = (+p.find(x => x.type === 'hour').value % 24) * 60 + +p.find(x => x.type === 'minute').value;
  const all = Object.values(D.schedule).flat().map(r => ({ n: r[0], a: r[1], b: r[2] })).sort((x, y) => toMin(x.a) - toMin(y.a));
  const next = all.find(c => toMin(c.a) >= now) || all.find(c => toMin(c.b) > now) || all[0];
  const liveNow = toMin(next.a) <= now && now < toMin(next.b);
  $('#hxNext').innerHTML = `${esc(next.n)} <em>${liveNow ? 'ahora' : next.a}</em>`;
}
live(); setInterval(live, 60000);

/* ---------- Intro ---------- */
function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => show(0) });
  tl.fromTo('.hx-in', { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: { each: .08, from: 'start' } }, 0)
    .fromTo(stage, { '--k': .35 }, { '--k': 1, duration: 1.6, ease: 'expo.inOut' }, 0)
    .fromTo('.hx-arch', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, .1)
    .fromTo('.hx-seal', { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'back.out(1.6)' }, .9)
    .fromTo('.hx-foot > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .12 }, .8)
    .fromTo('.hx-ticker', { opacity: 0 }, { opacity: 1, duration: .8 }, 1.1)
    .fromTo('.hx-grid', { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 2 }, 0);
  imgs[0].classList.add('on');
}

const loader = $('#loader');
if (reduce) { loader && loader.remove(); show(0); }
else if (sessionStorage.getItem('nf-seen')) { loader && loader.remove(); intro(); }
else {
  sessionStorage.setItem('nf-seen', 1);
  const o = { v: 0 }, circ = $('.loader-ring circle');
  gsap.to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { $('#loadNum').textContent = Math.round(o.v); circ.style.strokeDashoffset = 340 - 3.4 * o.v; },
    onComplete: () => { gsap.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', onComplete: () => loader.remove() }); gsap.delayedCall(.45, intro); } });
}

if (reduce) return;

/* ---------- Pointer: headline drifts, seal follows, arch tilts ---------- */
if (fine) {
  const l1 = $$('.hx-l1 .hx-in'), l2 = $$('.hx-l2 .hx-in');
  const q = (els, prop) => els.map(e => gsap.quickTo(e, prop, { duration: 1, ease: 'power3' }));
  const x1 = q(l1, 'x'), x2 = q(l2, 'x');
  const sx = gsap.quickTo('.hx-seal', 'x', { duration: 1.2, ease: 'power3' }), sy = gsap.quickTo('.hx-seal', 'y', { duration: 1.2, ease: 'power3' });
  const glowX = gsap.quickTo('.hx-glow', 'x', { duration: 2, ease: 'power3' }), glowY = gsap.quickTo('.hx-glow', 'y', { duration: 2, ease: 'power3' });
  $('#hero').addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    x1.forEach(f => f(x * -40)); x2.forEach(f => f(x * 40));
    sx(x * 24); sy(y * 18); glowX(x * 120); glowY(y * 80);
    gsap.to('.hx-slides', { x: x * -14, y: y * -10, duration: 1, ease: 'power3' });
  });
}

/* ---------- Scroll: arch opens up, headline splits apart ---------- */
gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6 } })
  .to(stage, { '--k': 1.55, ease: 'none' }, 0)
  .to('.hx-l1', { xPercent: -30, ease: 'none' }, 0)
  .to('.hx-l2', { xPercent: 30, ease: 'none' }, 0)
  .to('.hx-title', { opacity: .25, ease: 'none' }, 0)
  .to('.hx-seal', { rotate: 220, yPercent: -60, ease: 'none' }, 0)
  .to('.hx-foot', { yPercent: -30, opacity: 0, ease: 'none' }, 0)
  .to('.hx-glow', { opacity: 0, ease: 'none' }, 0);

// pause the slideshow when the hero is off screen
ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onLeave: () => barTw && barTw.pause(), onEnterBack: () => !paused && barTw && barTw.resume() });
})();
