/* Inner pages: disciplinas, horarios, planes, sucursales, reservar */
(() => {
const { D, $, $$, esc, reduce, img, status, hoursRows, toMin, wa, ICON, reveals, interactive, page, days } = window.NFX;
const pad = n => String(n).padStart(2, '0');
const timesOf = n => Object.entries(D.schedule).flatMap(([s, l]) => l.filter(r => r[0] === n).map(r => [s, r[1], r[2]]));

/* ---------- Disciplinas ---------- */
if (page === 'disciplinas') {
  $('#chipnav').innerHTML = D.disciplines.map(d => `<a href="#${d.id}">${esc(d.n)}</a>`).join('');
  $('#dlist').innerHTML = D.disciplines.map((d, i) => {
    const t = timesOf(d.n);
    return `<article class="dsec" id="${d.id}">
      <div class="dmedia" data-reveal="clip"><img src="${img(d.img)}" alt="Clase de ${esc(d.n)} en NovaFit" loading="lazy" data-parallax="8"><span class="dnum">${pad(i + 1)}</span></div>
      <div class="dbody">
        <h2 data-split>${esc(d.n)}</h2>
        <p class="dlong" data-reveal>${esc(d.long)}</p>
        <div class="tags" data-stagger>${d.focus.map(f => `<span>${esc(f)}</span>`).join('')}</div>
        <div class="dmeta" data-stagger>
          <div><h4>Intensidad</h4><div class="lvl" aria-label="Intensidad ${d.lvl} de 5">${[1,2,3,4,5].map(n => `<i class="${n <= d.lvl ? 'on' : ''}"></i>`).join('')}</div></div>
          <div><h4>Ideal para</h4><p>${esc(d.for)}</p></div>
          <div><h4>Qué llevar</h4><p>${esc(d.bring)}</p></div>
          <div><h4>Incluida en</h4><p>Todos los planes por periodo</p></div>
        </div>
        <div class="dtimes"><h4>Horarios en Premium Doble Vía</h4>
          ${t.length ? `<ul>${t.map(([s, a, b]) => `<li><small>${esc(s)}</small>${a}–${b}</li>`).join('')}</ul>` : '<p class="fine">Consultá horarios por WhatsApp.</p>'}</div>
        <div class="dactions">
          <a class="btn btn-gold magnetic" href="reservar.html?goal=trial&d=${d.id}"><span>Reservar clase de prueba</span></a>
          <a class="btn btn-ghost" href="horarios.html?d=${d.id}"><span>Ver en el horario</span></a>
        </div>
      </div></article>`;
  }).join('');
  // highlight active chip
  $$('.dsec').forEach(sec => ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => {
    if (!s.isActive) return;
    $$('#chipnav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id));
    const on = $('#chipnav a.on'); on && on.parentElement.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' });
  } }));
}

/* ---------- Horarios ---------- */
if (page === 'horarios') {
  const shifts = Object.keys(D.schedule);
  const params = new URLSearchParams(location.search);
  let shift = 'all', disc = (D.disciplines.find(d => d.id === params.get('d')) || {}).n || 'all';
  $('#tabs').innerHTML = [['all', 'Todo el día'], ...shifts.map(s => [s, 'Turno ' + s.toLowerCase()])].map(([v, t]) => `<button role="tab" aria-selected="${v === shift}" data-s="${v}">${t}</button>`).join('');
  $('#discSel').innerHTML = `<option value="all">Todas las disciplinas</option>` + D.disciplines.map(d => `<option value="${esc(d.n)}"${d.n === disc ? ' selected' : ''}>${esc(d.n)}</option>`).join('');
  const span = [300, 1380];
  const pos = m => (m - span[0]) / (span[1] - span[0]) * 100;
  function nowMin() { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()); return (+p.find(x => x.type === 'hour').value % 24) * 60 + +p.find(x => x.type === 'minute').value; }
  function render() {
    const rows = Object.entries(D.schedule).flatMap(([s, l]) => l.map(r => ({ s, n: r[0], a: r[1], b: r[2] })))
      .filter(r => (shift === 'all' || r.s === shift) && (disc === 'all' || r.n === disc)).sort((x, y) => toMin(x.a) - toMin(y.a));
    // timeline (all disciplines in view, filtered)
    const names = [...new Set(rows.map(r => r.n))];
    const now = nowMin();
    $('#timeline').innerHTML = `<div class="tl-axis">${[5,7,9,11,13,15,17,19,21,23].map(h => `<span style="left:${pos(h * 60)}%">${pad(h)}:00</span>`).join('')}</div>
      <div class="tl-rows">${names.map(n => `<div class="tl-row"><b>${esc(n)}</b><div class="tl-lane">${rows.filter(r => r.n === n).map(r => `<i style="left:${pos(toMin(r.a))}%;width:${pos(toMin(r.b)) - pos(toMin(r.a))}%" title="${esc(n)} ${r.a}–${r.b}">${r.a}</i>`).join('')}</div></div>`).join('')}</div>
      ${now >= span[0] && now <= span[1] ? `<div class="tl-now" style="left:calc(24px + 150px + (100% - 48px - 150px) * ${pos(now) / 100})"></div>` : ''}`;
    $('#schedList').innerHTML = rows.length ? rows.map(r => {
      const d = D.disciplines.find(x => x.n === r.n);
      return `<div class="srow"><time>${r.a} – ${r.b}</time><b>${esc(r.n)}<small>Turno ${r.s.toLowerCase()}</small></b><a class="btn btn-gold" href="reservar.html?goal=trial&d=${d.id}&b=doble-via"><span>Reservar</span></a></div>`;
    }).join('') : '<p class="empty">No hay clases con ese filtro. Probá otro turno.</p>';
    if (!reduce) {
      gsap.from('#schedList .srow', { y: 24, opacity: 0, stagger: .04, duration: .6, ease: 'power3.out' });
      gsap.from('.tl-lane i', { scaleX: 0, duration: .8, stagger: .03, ease: 'expo.out' });
    }
  }
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; shift = b.dataset.s; $$('#tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); render(); });
  $('#discSel').addEventListener('change', e => { disc = e.target.value; render(); });
  render();
}

/* ---------- Planes ---------- */
if (page === 'planes') {
  const months = { Diario: null, Semanal: .25, Quincenal: .5, Mensual: 1, Trimestral: 3, Semestral: 6, Anual: 12 };
  function renderPlans(v) {
    $('#planGrid').innerHTML = D.plans[v].map(p => {
      const m = months[p.n], per = m && m > 1 ? `≈ ${Math.round(p.p / m)} Bs por mes` : v === 'group' ? `${p.n.includes('Mejor') ? 2 : 3} × ${p.p} = ${p.p * (p.n.includes('Mejor') ? 2 : 3)} Bs en total` : '';
      return `<div class="pcard${p.hot ? ' hot' : ''}">${p.hot ? '<span class="tag">Más elegido</span>' : ''}
        <h3>${esc(p.n)}</h3>
        <div class="price"><small>Bs</small><b data-to="${p.p}">${p.p}</b>${v === 'group' ? '<small>c/u</small>' : ''}</div>
        <div class="per">${per}</div>
        <p>${esc(p.inc)}</p>
        <a class="btn btn-gold" href="reservar.html?plan=${encodeURIComponent(p.n)}"><span>Elegir</span></a></div>`;
    }).join('');
    if (!reduce) {
      gsap.from('#planGrid .pcard', { y: 30, opacity: 0, rotateX: -14, stagger: .05, duration: .7, ease: 'power3.out' });
      $$('#planGrid b[data-to]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.to, duration: 1.1, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v) }); });
    }
  }
  const tog = $('#planToggle'), pill = $('.toggle-pill');
  const movePill = b => { pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; };
  tog.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', tog).forEach(x => x.setAttribute('aria-selected', x === b)); movePill(b); renderPlans(b.dataset.v); });
  renderPlans('solo');
  requestAnimationFrame(() => movePill($('button', tog)));
  addEventListener('resize', () => movePill($('[aria-selected=true]', tog)));

  // savings calculator: how long will you train?
  const r = $('#calcRange'), out = $('#calcOut'), val = $('#calcVal');
  const opts = [['Mensual', 1, 290], ['Trimestral', 3, 750], ['Semestral', 6, 1200], ['Anual', 12, 2200]];
  function calc() {
    const m = +r.value; val.textContent = m + (m === 1 ? ' mes' : ' meses');
    const combos = opts.filter(o => o[1] <= m).map(([n, mm, p]) => {
      const k = Math.floor(m / mm), rest = m - k * mm, cost = k * p + rest * 290;
      return { n: k > 1 ? `${k} × ${n}${rest ? ` + ${rest} mensual${rest > 1 ? 'es' : ''}` : ''}` : `${n}${rest ? ` + ${rest} mensual${rest > 1 ? 'es' : ''}` : ''}`, cost };
    }).sort((a, b) => a.cost - b.cost);
    const base = m * 290, best = combos[0];
    out.innerHTML = `<div class="calc-row best"><span>${esc(best.n)}<em>Mejor opción</em></span><b>${best.cost} Bs</b></div>
      <div class="calc-row"><span>Pagando mes a mes</span><b>${base} Bs</b></div>
      <div class="calc-row"><span>Ahorrás</span><b class="gold">${base - best.cost} Bs</b></div>`;
  }
  r.addEventListener('input', calc); calc();
  $('#faqList').innerHTML = D.faq.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
}

/* ---------- Sucursales ---------- */
if (page === 'sucursales') {
  let filter = 'all';
  function render() {
    const { wd } = (() => { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', weekday: 'short' }).formatToParts(new Date()); return { wd: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.find(x => x.type === 'weekday').value) }; })();
    const list = D.branches.filter(b => filter === 'all' || (filter === 'open' ? status(b) && status(b).open : b.tier === filter));
    $('#bcards').innerHTML = list.length ? list.map(b => {
      const s = status(b);
      const rows = b.hours ? hoursRows(b) : [];
      const todayIdx = wd === 0 ? rows.length - 1 : wd === 6 ? rows.findIndex(r => r[0] === 'Sábado') : 0;
      return `<article class="bcard" id="${b.id}">
        <div class="bcard-img"><img src="${img(b.img)}" alt="Fachada de NovaFit ${esc(b.name)}" loading="lazy"><span class="tier${b.tier === 'Premium' ? ' premium' : ''}">${esc(b.tier)}</span></div>
        <div class="bcard-body">
          ${s ? `<span class="status${s.open ? ' on' : ''}"><i class="dot${s.open ? ' on' : ''}"></i>${esc(s.text)}</span>` : '<span class="status">Horario: consultá por WhatsApp</span>'}
          <h2>${esc(b.name)}</h2>
          <p class="bv-addr">${b.addr ? esc(b.addr) : 'Dirección y horarios: consultá por WhatsApp a la central.'}</p>
          ${rows.length ? `<ul class="bv-hours">${rows.map((r, i) => `<li class="${i === todayIdx ? 'today' : ''}"><span>${esc(r[0])}${i === todayIdx ? ' · hoy' : ''}</span><span>${esc(r[1])}</span></li>`).join('')}</ul>` : ''}
          <div class="bv-actions">
            <a class="btn btn-gold" href="reservar.html?b=${b.id}"><span>Reservar aquí</span></a>
            <a class="btn btn-ghost" href="${wa(b.wa)}" target="_blank" rel="noopener"><span>WhatsApp${b.wa ? ' +591 ' + b.wa.slice(3) : ''}</span></a>
            ${b.maps ? `<a class="btn btn-ghost" href="${b.maps}" target="_blank" rel="noopener"><span>Cómo llegar</span></a>` : ''}
            ${b.ig ? `<a class="btn btn-ghost" href="https://www.instagram.com/${b.ig}/" target="_blank" rel="noopener" aria-label="Instagram @${esc(b.ig)}"><span>@${esc(b.ig)}</span></a>` : ''}
          </div>
        </div></article>`;
    }).join('') : '<p class="empty">Ninguna sucursal abierta en este momento. Mirá los horarios de cada sede.</p>';
    if (!reduce) gsap.from('.bcard', { y: 50, opacity: 0, stagger: .07, duration: .9, ease: 'expo.out' });
    interactive($('#bcards'));
  }
  const tiers = [['all', 'Todas'], ['open', 'Abiertas ahora'], ['Premium', 'Premium'], ['Sucursal', 'Sucursal'], ['Express', 'Express']];
  $('#bfilters').innerHTML = tiers.map(([v, t]) => `<button role="tab" aria-selected="${v === filter}" data-f="${v}">${t}</button>`).join('');
  $('#bfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#bfilters button').forEach(x => x.setAttribute('aria-selected', x === b)); render(); ScrollTrigger.refresh(); });
  $('#openCount').textContent = D.branches.filter(b => status(b) && status(b).open).length;
  render();
}

/* ---------- Reservar ---------- */
if (page === 'reservar') {
  $('#rBranches').innerHTML = D.branches.map(b => `<li><a href="${wa(b.wa)}" target="_blank" rel="noopener">${esc(b.name)}<span>${b.wa ? '+591 ' + b.wa.slice(3) : 'Central'}</span></a></li>`).join('');
}

reveals(); interactive();
})();
