/* Hero v3: split photo card on desktop, full-screen photo "stories" on phones.
   One headline, one line of copy, one main action. v1 and v2 live in archive/. */
(() => {
const { D, $, $$, esc, reduce, fine, img, status, toMin } = window.NFX;
const pad = n => String(n).padStart(2, '0');
const media = $('#hzMedia');

/* ---------- Stories slideshow: one photo per discipline ---------- */
const slides = D.disciplines;
$('#hzSlides').innerHTML = slides.map((d, i) => `<img src="${img(d.img)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('');
$('#hzSegs').innerHTML = slides.map(() => '<i><b></b></i>').join('');
const imgs = $$('#hzSlides img'), segs = $$('#hzSegs b');
const DUR = 5;
let cur = -1, segTw = null, paused = false, offscreen = false;

function show(i) {
  cur = (i + slides.length) % slides.length;
  const d = slides[cur];
  imgs.forEach((im, j) => im.classList.toggle('on', j === cur));
  segs.forEach((s, j) => gsap.set(s, { scaleX: j < cur ? 1 : 0 }));
  media.href = 'disciplinas.html#' + d.id;
  media.setAttribute('aria-label', 'Ver disciplina ' + d.n);
  const name = $('#hzName'), idx = $('#hzIdx');
  const set = () => { name.textContent = d.n; idx.textContent = `${pad(cur + 1)} / ${pad(slides.length)}`; };
  if (reduce) { set(); return; }
  gsap.timeline()
    .to(name, { yPercent: -110, opacity: 0, duration: .25, ease: 'power2.in' })
    .add(set)
    .fromTo(name, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'expo.out' });
  segTw && segTw.kill();
  segTw = gsap.fromTo(segs[cur], { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: 'none', onComplete: () => show(cur + 1) });
  if (paused || offscreen) segTw.pause();
}
const sync = () => segTw && (paused || offscreen || document.hidden ? segTw.pause() : segTw.resume());
if (fine) {
  media.addEventListener('pointerenter', () => { paused = true; sync(); });
  media.addEventListener('pointerleave', () => { paused = false; sync(); });
}
document.addEventListener('visibilitychange', sync);

/* ---------- Live status + next class ---------- */
function live() {
  const withH = D.branches.filter(b => b.hours), open = withH.filter(b => status(b).open).length;
  $('#hzDot').classList.toggle('on', open > 0);
  $('#hzOpen').textContent = open ? `${open} de ${withH.length} sucursales abiertas ahora` : 'Abrimos de lunes a viernes a las 05:00';
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const now = (+p.find(x => x.type === 'hour').value % 24) * 60 + +p.find(x => x.type === 'minute').value;
  const all = Object.values(D.schedule).flat().map(r => ({ n: r[0], a: r[1], b: r[2] })).sort((x, y) => toMin(x.a) - toMin(y.a));
  const next = all.find(c => toMin(c.a) >= now) || all.find(c => toMin(c.b) > now) || all[0];
  const liveNow = toMin(next.a) <= now && now < toMin(next.b);
  $('#hzNext').innerHTML = `${esc(next.n)} <em>${liveNow ? 'ahora' : next.a}</em>`;
}
live(); setInterval(live, 60000);

/* ---------- Intro ---------- */
const desktop = () => matchMedia('(min-width:901px)').matches;
function intro() {
  imgs[0].classList.add('on');
  const r = desktop() ? 28 : 0;
  gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => show(0) })
    .fromTo(media, { clipPath: `inset(100% 0% 0% 0% round ${r}px)` }, { clipPath: `inset(0% 0% 0% 0% round ${r}px)`, duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
    .fromTo('.hz-slides', { scale: 1.25 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, .2)
    .fromTo('.hz-in', { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: .1 }, .35)
    .fromTo(['.hz-eyebrow', '.hz-lead', '.hz-cta', '.hz-stats'], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .09 }, .6)
    .fromTo('.hz-next', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 1.1)
    .fromTo(['.hz-segs', '.hz-cap'], { opacity: 0 }, { opacity: 1, duration: .8 }, 1.1);
}

const loader = $('#loader');
if (reduce) { loader && loader.remove(); imgs[0].classList.add('on'); show(0); }
else if (sessionStorage.getItem('nf-seen')) { loader && loader.remove(); intro(); }
else {
  sessionStorage.setItem('nf-seen', 1);
  const o = { v: 0 }, circ = $('.loader-ring circle');
  gsap.to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { $('#loadNum').textContent = Math.round(o.v); circ.style.strokeDashoffset = 340 - 3.4 * o.v; },
    onComplete: () => { gsap.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', onComplete: () => loader.remove() }); gsap.delayedCall(.45, intro); } });
}

// pause the stories while the hero is off screen
ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top',
  onLeave: () => { offscreen = true; sync(); }, onEnterBack: () => { offscreen = false; sync(); } });

if (reduce) return;

/* ---------- Pointer: the card tilts gently toward the cursor (desktop only) ---------- */
if (fine) {
  const rx = gsap.quickTo(media, 'rotationX', { duration: .9, ease: 'power3' }), ry = gsap.quickTo(media, 'rotationY', { duration: .9, ease: 'power3' });
  const nx = gsap.quickTo('.hz-next', 'x', { duration: 1.1, ease: 'power3' }), ny = gsap.quickTo('.hz-next', 'y', { duration: 1.1, ease: 'power3' });
  $('#hero').addEventListener('pointermove', e => {
    if (!desktop()) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    ry(x * 7); rx(y * -6); nx(x * -16); ny(y * -12);
  });
  $('#hero').addEventListener('pointerleave', () => { rx(0); ry(0); nx(0); ny(0); });
}

/* ---------- Scroll: photo drifts, copy lifts away (transforms only, layout never changes) ---------- */
gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .5 } })
  .to('.hz-slides', { yPercent: 8, ease: 'none' }, 0)
  .to('.hz-copy', { y: -60, opacity: 0, ease: 'none' }, 0)
  .to('.hz-visual', { y: () => desktop() ? -40 : 0, ease: 'none' }, 0);
})();
