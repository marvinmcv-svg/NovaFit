(() => {
const { D, $, $$, esc, reduce, fine, img, status, toMin, ICON, reveals, interactive } = window.NFX;
const pad = n => String(n).padStart(2, '0');

/* ---------- Render ---------- */
const words = D.disciplines.map(d => d.n).concat(['Aparatos', 'Cardio']);
$('#marquee').innerHTML = [...words, ...words].map(w => `<span>${esc(w)}</span>`).join('');
$('#finalTrack').innerHTML = Array(4).fill('<span>NovaFit</span>').join('');

// Seven doors mosaic: 3×3 of real NovaFit photos, the new flagship in the centre
const tiles = [
  ['branch-santos-dumont.jpg', 'Premium Santos Dumont'], ['branch-express-sd.jpg', 'Express Santos Dumont'], ['branch-moscu.jpg', 'Moscú'],
  ['gym-floor.jpg', 'Sala de máquinas'], ['building-new.jpg', 'Nueva Premium Doble Vía'], ['branch-plan-3000.jpg', 'Plan 3000'],
  ['team.jpg', 'Equipo NovaFit'], ['branch-express-asp.jpg', 'Express Alto San Pedro'], ['building-old.jpg', 'Premium Doble Vía']
];
$('#doorsGrid').innerHTML = tiles.map(([f, n], i) => `<figure class="door${i === 4 ? ' door-c' : ''}"><img src="${img(f)}" alt="NovaFit ${esc(n)}" ${i === 4 ? '' : 'loading="lazy"'}><figcaption>${esc(n)}</figcaption></figure>`).join('');

// Disciplines
$('#discTrack').innerHTML = D.disciplines.map((d, i) => `
  <a class="dcard tilt-card" href="disciplinas.html#${d.id}" style="--i:${i}">
    <img src="${img(d.img)}" alt="" loading="lazy">
    <div class="dc-body"><span class="dc-n">${pad(i + 1)} / ${pad(D.disciplines.length)}</span>
    <h3>${esc(d.n)}</h3><p>${esc(d.d)}</p><span class="dc-more">Ver disciplina ${ICON.arrow}</span></div><div class="glare"></div>
  </a>`).join('');

// Today
function renderToday() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const now = (+p.find(x => x.type === 'hour').value % 24) * 60 + +p.find(x => x.type === 'minute').value;
  const all = Object.entries(D.schedule).flatMap(([s, l]) => l.map(r => ({ s, n: r[0], a: r[1], b: r[2] }))).sort((x, y) => toMin(x.a) - toMin(y.a));
  let next = all.filter(c => toMin(c.b) > now).slice(0, 4), tomorrow = false;
  if (!next.length) { next = all.slice(0, 4); tomorrow = true; }
  $('#todayList').innerHTML = next.map(c => {
    const live = !tomorrow && toMin(c.a) <= now && now < toMin(c.b);
    const d = D.disciplines.find(x => x.n === c.n);
    const inMin = toMin(c.a) - now;
    const when = tomorrow ? 'Próximo turno' : live ? 'En curso' : inMin < 60 ? `En ${inMin} min` : `Turno ${c.s.toLowerCase()}`;
    return `<a class="tcard${live ? ' live' : ''}" href="reservar.html?goal=trial&d=${d.id}&b=doble-via">
      <span class="t-when">${live ? '<i></i>' : ''}${when}</span>
      <time>${c.a}<small>–${c.b}</small></time>
      <b>${esc(c.n)}</b>
      <span class="t-cta">Reservar ${ICON.arrow}</span></a>`;
  }).join('');
}

// Plans teaser
const pick = [D.plans.solo[0], D.plans.solo.find(p => p.hot), D.plans.meganova];
$('#ptGrid').innerHTML = pick.map((p, i) => `
  <article class="ptc${p.hot ? ' hot' : ''}${i === 2 ? ' mega-mini' : ''} tilt">
    ${p.hot ? '<span class="tag">Más elegido</span>' : i === 2 ? '<span class="tag dark">Todas las sedes</span>' : ''}
    <h3>${esc(p.n)}</h3>
    <div class="price"><small>Bs</small><b data-count="${p.p}">${p.p}</b>${i === 0 ? '<small>/día</small>' : '<small>/mes</small>'}</div>
    <p>${esc(p.inc)}</p>
    <a class="btn ${i === 2 ? 'btn-dark' : 'btn-gold'}" href="reservar.html?plan=${encodeURIComponent(p.n)}"><span>Lo quiero</span></a>
  </article>`).join('');

// Branches teaser
function renderBranches() {
  $('#brtList').innerHTML = D.branches.map(b => {
    const s = status(b);
    return `<a class="brt" href="sucursales.html#${b.id}" data-img="${img(b.img)}">
      <i class="dot${s && s.open ? ' on' : ''}"></i>
      <span class="brt-n">${esc(b.name)}</span>
      <span class="brt-a">${esc(b.addr || 'Consultá dirección por WhatsApp')}</span>
      <span class="brt-s">${s ? esc(s.text) : b.tier}</span>
      <span class="brt-go">${ICON.arrow}</span></a>`;
  }).join('') + '<div class="brt-float" id="brtFloat" aria-hidden="true"><img alt=""></div>';
}

$('#moments').innerHTML = D.moments.map(m => `<li><time>${esc(m.date)}</time><div><b>${esc(m.t)}</b><span>${esc(m.d)}</span></div></li>`).join('');

renderToday(); renderBranches();
setInterval(renderToday, 60000);

if (!reduce) {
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

  // seven doors: start inside the flagship, pull back to reveal all branches
  const grid = $('#doorsGrid'), centre = $('.door-c');
  const startScale = () => Math.max(innerWidth / centre.offsetWidth, innerHeight / centre.offsetHeight) * 1.02;
  gsap.timeline({ scrollTrigger: { trigger: '#puertas', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
    .fromTo(grid, { scale: startScale }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('.door:not(.door-c) img', { scale: 1.4 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0)
    .fromTo('.door figcaption', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: .02, duration: .2 }, .55)
    .fromTo('#doorsCopy', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .3 }, .7)
    .fromTo('.doors-pin', { '--shade': 0 }, { '--shade': .62, duration: .3 }, .68);

  // horizontal disciplines on desktop; stacked sticky cards on mobile
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const tr = $('#discTrack'), dist = () => Math.max(0, tr.scrollWidth - innerWidth);
      const tw = gsap.to(tr, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '#disciplinas', pin: '.disc-pin', start: 'top top', end: () => '+=' + dist(), scrub: .8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: s => { const n = Math.min(D.disciplines.length, 1 + Math.floor(s.progress * D.disciplines.length * .999)); $('#discNow').textContent = pad(n); $('#discBar').style.transform = `scaleX(${s.progress})`; } } });
      $$('.dcard', tr).forEach(c => gsap.from(c, { rotateY: -22, opacity: .35, scale: .92, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left 100%', end: 'left 65%', scrub: true } }));
    },
    '(max-width: 900px)': () => {
      const cs = $$('.dcard');
      cs.forEach((c, i) => {
        if (i === cs.length - 1) return;
        gsap.to(c, { scale: .92, filter: 'brightness(.4)', ease: 'none', scrollTrigger: { trigger: cs[i + 1], start: 'top 70%', end: 'top 15%', scrub: true } });
      });
    }
  });

  // floating image preview on branch rows (desktop)
  if (fine) {
    const fl = $('#brtFloat'), fimg = $('img', fl);
    const qx = gsap.quickTo(fl, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(fl, 'y', { duration: .5, ease: 'power3' });
    $('#brtList').addEventListener('pointermove', e => { const r = $('#brtList').getBoundingClientRect(); qx(e.clientX - r.left); qy(e.clientY - r.top); });
    $('#brtList').addEventListener('pointerover', e => { const a = e.target.closest('.brt'); if (a) { fimg.src = a.dataset.img; fl.classList.add('on'); } });
    $('#brtList').addEventListener('pointerleave', () => fl.classList.remove('on'));
  }
  gsap.fromTo('.brt', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '#brtList', start: 'top 85%', once: true } });
  gsap.fromTo('.tcard', { y: 40, opacity: 0, rotateX: -20 }, { y: 0, opacity: 1, rotateX: 0, stagger: .08, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '#todayList', start: 'top 88%', once: true } });
  gsap.fromTo('.booking', { y: 80, opacity: 0, rotateX: 12 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 75%', once: true } });
}
reveals(); interactive();
})();
