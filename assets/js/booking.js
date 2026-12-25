/* Booking funnel → WhatsApp. Mounts into every [data-booking] element.
   Deep links: reservar.html?goal=trial&d=zumba&b=moscu&plan=Mensual */
(() => {
const { D, $, $$, esc, reduce, wa, ICON, toMin } = window.NFX;
const KEY = 'nf-booking';

const GOALS = [
  { id: 'trial', t: 'Probar una clase', s: 'Elegí disciplina y turno', e: '🔥' },
  { id: 'plan', t: 'Inscribirme a un plan', s: 'Mensual, trimestral, con amigos…', e: '💳' },
  { id: 'visit', t: 'Conocer la sucursal', s: 'Pasá a ver las instalaciones', e: '📍' },
  { id: 'other', t: 'Otra consulta', s: 'Precios, horarios, lo que necesites', e: '💬' }
];
const SHIFTS = [['Mañana', '05:00 – 12:00'], ['Tarde', '12:00 – 19:00'], ['Noche', '19:00 – 23:00']];
const WHEN = ['Hoy', 'Mañana', 'Esta semana', 'Fin de semana'];
const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];
const allPlans = [...D.plans.solo.map(p => ({ ...p, k: 'solo' })), ...D.plans.group.map(p => ({ ...p, k: 'group' })), { ...D.plans.meganova, k: 'mega' }];

function steps(s) {
  const l = ['goal', 'branch'];
  if (s.goal === 'trial') l.push('disc', 'when');
  if (s.goal === 'plan') l.push('plan', 'disc');
  if (s.goal === 'visit') l.push('when');
  if (s.goal === 'other') l.push('note');
  l.push('you', 'done');
  return l;
}
const LABEL = { goal: 'Objetivo', branch: 'Sucursal', disc: 'Disciplina', plan: 'Plan', when: 'Cuándo', note: 'Consulta', you: 'Tus datos', done: 'Enviar' };
const branchOf = s => D.branches.find(b => b.id === s.branch);

function message(s) {
  const b = branchOf(s), g = GOALS.find(x => x.id === s.goal);
  const L = [];
  L.push(`Hola NovaFit${b ? ' ' + b.name : ''} 👋 Soy ${s.name.trim()}.`);
  if (s.goal === 'trial') L.push(`Quiero probar una clase de ${s.disc}.`);
  else if (s.goal === 'plan') L.push(`Quiero inscribirme al ${s.plan.startsWith('Plan') ? s.plan : 'plan ' + s.plan}.`);
  else if (s.goal === 'visit') L.push('Quiero pasar a conocer la sucursal.');
  else L.push('Tengo una consulta:');
  if (s.goal === 'other' && s.note) L.push(s.note.trim());
  L.push('');
  L.push(`• Sucursal: ${b ? b.name : 'Me pueden recomendar una'}`);
  if (s.goal === 'plan' && s.disc) L.push(`• Disciplina: ${s.disc}`);
  if (s.shift) L.push(`• Turno: ${s.shift}${s.slot ? ' (' + s.slot + ')' : ''}`);
  if (s.when) L.push(`• Día: ${s.when}`);
  if (s.level) L.push(`• Nivel: ${s.level}`);
  L.push('');
  L.push(s.goal === 'plan' ? '¿Me confirman el precio y cómo me inscribo?' : s.goal === 'other' ? '¡Gracias!' : '¿Me confirman disponibilidad?');
  return L.join('\n');
}
const targetWa = s => (branchOf(s) && branchOf(s).wa) || D.mainWa;

function mount(root) {
  const params = new URLSearchParams(location.search);
  let s = {};
  try { s = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) {}
  s = { goal: '', branch: '', disc: '', plan: '', shift: '', slot: '', when: '', note: '', name: '', level: '', ...s };
  if (root.dataset.bookingDeeplink !== undefined) {
    const g = params.get('goal'), d = params.get('d'), b = params.get('b'), p = params.get('plan');
    if (g && GOALS.some(x => x.id === g)) s.goal = g;
    if (d) { const x = D.disciplines.find(x => x.id === d); if (x) { s.disc = x.n; s.goal = s.goal || 'trial'; } }
    if (b && D.branches.some(x => x.id === b)) s.branch = b;
    if (p) { const x = allPlans.find(x => x.n === p); if (x) { s.plan = x.n; s.goal = 'plan'; } }
  }
  let i = 0;
  // resume at first incomplete step
  const filled = k => ({ goal: s.goal, branch: s.branch, disc: s.disc, plan: s.plan, when: s.shift || s.when, note: s.note, you: s.name.trim() })[k];
  if (params.toString()) { const l = steps(s); i = Math.max(0, l.findIndex(k => !filled(k))); if (i < 0) i = 0; }

  root.innerHTML = `
    <div class="bk-head">
      <div class="bk-bar"><i id="bkFill"></i></div>
      <ol class="bk-steps" aria-hidden="true"></ol>
    </div>
    <div class="bk-stage" aria-live="polite"><div class="bk-step"></div></div>
    <div class="bk-nav"><button type="button" class="bk-back">← Atrás</button><span class="bk-count"></span></div>`;
  const stage = $('.bk-step', root), fill = $('#bkFill', root), back = $('.bk-back', root), stepsEl = $('.bk-steps', root), count = $('.bk-count', root);
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };

  const opt = (key, val, title, sub, extra = '') => `<button type="button" class="bk-opt${s[key] === val ? ' sel' : ''}" data-k="${key}" data-v="${esc(val)}" aria-pressed="${s[key] === val}">${extra}<span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><i class="bk-tick" aria-hidden="true">${ICON.arrow}</i></button>`;

  function view(k) {
    const b = branchOf(s);
    if (k === 'goal') return `<h3 class="bk-q">¿Qué querés hacer?</h3><div class="bk-grid g2">${GOALS.map(g => opt('goal', g.id, g.t, g.s, `<em class="bk-emoji" aria-hidden="true">${g.e}</em>`)).join('')}</div>`;
    if (k === 'branch') return `<h3 class="bk-q">¿En qué sucursal?</h3><div class="bk-grid g2">${D.branches.map(x => {
      const st = window.NFX.status(x);
      return opt('branch', x.id, x.name, x.addr ? x.addr : 'Te atiende la central', `<span class="bk-dot${st && st.open ? ' on' : ''}" aria-hidden="true"></span>`);
    }).join('')}${opt('branch', 'any', 'No sé, recomendame', 'Te ayudamos a elegir la más cercana', '<span class="bk-dot" aria-hidden="true"></span>')}</div>`;
    if (k === 'disc') return `<h3 class="bk-q">${s.goal === 'plan' ? '¿Qué disciplina sumás a tu plan?' : '¿Qué clase querés probar?'}</h3><div class="bk-grid g3">${D.disciplines.map(d => opt('disc', d.n, d.n, d.focus.join(' · '), `<img src="assets/img/${d.img}" alt="" aria-hidden="true" loading="lazy">`)).join('')}${s.goal === 'plan' ? opt('disc', 'Todavía no sé', 'Todavía no sé', 'Lo decido después') : ''}</div>`;
    if (k === 'plan') return `<h3 class="bk-q">¿Qué plan te interesa?</h3><div class="bk-grid g3">${allPlans.map(p => opt('plan', p.n, p.n, `${p.p} Bs${p.k === 'group' ? ' c/u' : ''}${p.k === 'mega' ? ' · todas las sedes' : ''}`)).join('')}</div><p class="bk-fine">Precios de Premium Doble Vía; pueden variar por sucursal. Te los confirman por WhatsApp.</p>`;
    if (k === 'when') {
      const slots = s.goal === 'trial' && s.branch === 'doble-via' && s.disc ? Object.entries(D.schedule).flatMap(([sh, l]) => l.filter(r => r[0] === s.disc).map(r => [sh, r[1] + '–' + r[2]])) : [];
      return `<h3 class="bk-q">¿Cuándo te queda mejor?</h3>
        ${slots.length ? `<p class="bk-sub">Horarios de ${esc(s.disc)} en Premium Doble Vía:</p><div class="bk-chips">${slots.map(([sh, t]) => `<button type="button" class="bk-chip${s.slot === t ? ' sel' : ''}" data-slot="${t}" data-shift="${sh}" aria-pressed="${s.slot === t}">${sh} · ${t}</button>`).join('')}</div>` : ''}
        <p class="bk-sub">Turno</p><div class="bk-grid g3">${SHIFTS.map(([n, h]) => opt('shift', n, n, h)).join('')}</div>
        <p class="bk-sub">Día</p><div class="bk-chips">${WHEN.map(w => `<button type="button" class="bk-chip${s.when === w ? ' sel' : ''}" data-when="${w}" aria-pressed="${s.when === w}">${w}</button>`).join('')}</div>
        <button type="button" class="btn btn-gold bk-next" ${s.shift && s.when ? '' : 'disabled'}><span>Continuar</span></button>`;
    }
    if (k === 'note') return `<h3 class="bk-q">Contanos tu consulta</h3><label class="bk-field"><span>Tu consulta</span><textarea id="bkNote" rows="4" maxlength="400" placeholder="Ej.: ¿Tienen estacionamiento? ¿Hay promo para estudiantes?">${esc(s.note)}</textarea></label><button type="button" class="btn btn-gold bk-next" ${s.note.trim() ? '' : 'disabled'}><span>Continuar</span></button>`;
    if (k === 'you') return `<h3 class="bk-q">¿Cómo te llamás?</h3>
      <label class="bk-field"><span>Nombre</span><input id="bkName" type="text" autocomplete="given-name" maxlength="40" placeholder="Tu nombre" value="${esc(s.name)}" required></label>
      ${s.goal === 'trial' || s.goal === 'plan' ? `<p class="bk-sub">Tu nivel (opcional)</p><div class="bk-chips">${LEVELS.map(l => `<button type="button" class="bk-chip${s.level === l ? ' sel' : ''}" data-level="${l}" aria-pressed="${s.level === l}">${l}</button>`).join('')}</div>` : ''}
      <button type="button" class="btn btn-gold bk-next" ${s.name.trim() ? '' : 'disabled'}><span>Ver mi mensaje</span></button>`;
    if (k === 'done') {
      const n = targetWa(s), m = message(s);
      return `<h3 class="bk-q">¡Listo, ${esc(s.name.trim())}! 🎉</h3>
        <p class="bk-sub">Este es el mensaje que se enviará a ${b ? 'NovaFit ' + esc(b.name) : 'la central de NovaFit'} (+591 ${n.slice(3)}):</p>
        <div class="bk-preview"><div class="bk-bubble">${esc(m).replace(/\n/g, '<br>')}<span class="bk-time">✓✓</span></div></div>
        <div class="bk-actions">
          <a class="btn btn-wa btn-xl bk-send" href="${wa(n, m)}" target="_blank" rel="noopener">${ICON.WhatsApp}<span>Enviar por WhatsApp</span></a>
          <button type="button" class="btn btn-ghost bk-restart"><span>Empezar de nuevo</span></button>
        </div>`;
    }
  }

  function render(dir = 1) {
    const l = steps(s); i = Math.min(i, l.length - 1);
    const k = l[i];
    stepsEl.innerHTML = l.map((x, j) => `<li class="${j < i ? 'ok' : j === i ? 'now' : ''}">${LABEL[x]}</li>`).join('');
    fill.style.width = (i / (l.length - 1) * 100) + '%';
    count.textContent = `Paso ${i + 1} de ${l.length}`;
    back.style.visibility = i ? 'visible' : 'hidden';
    root.dataset.step = k;
    const swap = () => {
      stage.innerHTML = view(k);
      if (!reduce) gsap.fromTo(stage.children, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, stagger: .04, duration: .5, ease: 'expo.out' });
      const f = $('#bkName, #bkNote', stage); if (f && root.dataset.focus) f.focus({ preventScroll: true });
      if (k === 'done' && !reduce) gsap.from($('.bk-bubble', stage), { scale: .6, transformOrigin: '0 0', duration: .7, ease: 'back.out(1.7)' });
    };
    if (reduce || !stage.innerHTML) swap();
    else gsap.to(stage.children, { x: -30 * dir, opacity: 0, duration: .2, stagger: .02, ease: 'power2.in', onComplete: swap });
    save();
  }
  const go = d => { i += d; root.dataset.focus = 1; render(d); };

  root.addEventListener('click', e => {
    const o = e.target.closest('.bk-opt');
    if (o) {
      const k = o.dataset.k, v = o.dataset.v;
      if (k === 'goal' && s.goal !== v) { s.disc = s.plan = s.shift = s.slot = s.when = s.note = ''; }
      if (k === 'branch' && s.branch !== v) s.slot = '';
      if (k === 'disc' && s.disc !== v) s.slot = '';
      s[k] = v;
      $$('.bk-opt[data-k="' + k + '"]', root).forEach(x => { x.classList.toggle('sel', x === o); x.setAttribute('aria-pressed', x === o); });
      if (k === 'shift') { s.slot = ''; $$('[data-slot]', root).forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', false); }); updNext(); save(); return; }
      setTimeout(() => go(1), reduce ? 0 : 220);
      return;
    }
    const c = e.target.closest('.bk-chip');
    if (c) {
      const grp = c.dataset.slot ? 'slot' : c.dataset.when ? 'when' : 'level';
      if (grp === 'slot') { s.slot = c.dataset.slot; s.shift = c.dataset.shift; $$('.bk-opt[data-k="shift"]', root).forEach(x => { const on = x.dataset.v === s.shift; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); }); }
      else s[grp] = s[grp] === c.dataset[grp] && grp === 'level' ? '' : c.dataset[grp];
      $$(`[data-${grp}]`, root).forEach(x => { const on = x.dataset[grp] === s[grp]; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); });
      updNext(); save(); return;
    }
    if (e.target.closest('.bk-next') && !e.target.closest('.bk-next').disabled) { go(1); return; }
    if (e.target.closest('.bk-back')) { go(-1); return; }
    if (e.target.closest('.bk-restart')) { s = { goal: '', branch: '', disc: '', plan: '', shift: '', slot: '', when: '', note: '', name: s.name, level: '' }; i = 0; render(-1); return; }
  });
  root.addEventListener('input', e => {
    if (e.target.id === 'bkName') s.name = e.target.value;
    if (e.target.id === 'bkNote') s.note = e.target.value;
    updNext(); save();
  });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#bkName')) { e.preventDefault(); const n = $('.bk-next', root); n && !n.disabled && go(1); } });
  function updNext() {
    const n = $('.bk-next', root); if (!n) return;
    const k = steps(s)[i];
    n.disabled = !(k === 'when' ? s.shift && s.when : k === 'note' ? s.note.trim() : k === 'you' ? s.name.trim() : true);
  }
  render();
}
$$('[data-booking]').forEach(mount);
})();
