/* Nova AI: on-page receptionist. Answers ONLY from window.NF (verified data). Unknown → WhatsApp handoff.
   Swap `answer()` for a call to an LLM endpoint (e.g. a /api/nova route grounded on data.js) when hosting allows. */
{
const D = window.NF;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const wa = (n, txt) => `https://wa.me/${n || D.mainWa}${txt ? '?text=' + encodeURIComponent(txt) : ''}`;
const waLink = (n, label) => `<a href="${wa(n)}" target="_blank" rel="noopener">${esc(label || 'WhatsApp +591 ' + (n || D.mainWa).slice(3))}</a>`;
const fab = $('#chatFab'), box = $('#chat'), log = $('#chatLog'), form = $('#chatForm'), input = $('#chatInput'), chips = $('#chatChips');

const branchKeys = [
  ['doble-via', ['doble via', 'doblevia', 'plaza oruro', '3er anillo', 'la guardia', 'premium doble']],
  ['santos-dumont', ['santos dumont', 'dumont', 'premium santos']],
  ['moscu', ['moscu', 'rosario', '8vo']],
  ['plan-3000', ['plan 3000', 'plan3000', 'plan 3k', 'plan3k', 'paurito']],
  ['express-sd', ['express santos']],
  ['express-asp', ['alto san pedro', 'san pedro']]
];
const findBranch = t => { for (const [id, ks] of branchKeys) if (ks.some(k => t.includes(k))) return D.branches.find(b => b.id === id); return null; };
const discKeys = [['CrossFit', ['crossfit', 'cross']], ['Funcional', ['funcional']], ['Zumba', ['zumba']], ['Bailoterapia', ['bailo', 'baile']], ['Calistenia', ['calist']], ['Kick boxing / Boxeo', ['box', 'kick']], ['Aeróbicos', ['aerob']]];
const findDisc = t => { for (const [n, ks] of discKeys) if (ks.some(k => t.includes(k))) return n; return null; };

function branchCard(b) {
  if (!b.addr) return `<b>${esc(b.name)}</b>: todavía no tengo su dirección y horario confirmados. Escribí a la central: ${waLink()}.`;
  const h = b.hours.map(x => `${x[0] === x[1] ? ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][x[0]] : 'Lun a vie'} ${x[2]}–${x[3]}`).join(' · ');
  return `<b>NovaFit ${esc(b.name)}</b><br>${esc(b.addr)}<br>${esc(h)}. ${esc(b.holidays)}.<br>${waLink(b.wa)} · <a href="${b.maps}" target="_blank" rel="noopener">Cómo llegar</a>`;
}

const intents = [
  { k: ['hola', 'buenas', 'buen dia', 'hey', 'que tal'], a: () => '¡Hola! Soy Nova AI 👋 Te ayudo con planes, precios, horarios de clases y sucursales de NovaFit. ¿Qué querés saber?' },
  { k: ['meganova', 'todas las sucursales', 'cualquier sucursal'], a: () => `El <b>Plan Meganova</b> cuesta <b>${D.plans.meganova.p} Bs</b> e incluye aparatos, cardio, una disciplina a elección y acceso a <b>todas las sucursales NovaFit</b>. ${waLink(D.mainWa, 'Pedilo por WhatsApp')}.` },
  { k: ['amigo', 'pareja', 'grupo', 'dos personas', 'tres personas', 'acompan'], a: () => `Planes con amigos:<ul>${D.plans.group.map(p => `<li><b>${esc(p.n)}</b>: ${p.p} Bs por persona. ${esc(p.inc.split('.')[0])}.</li>`).join('')}</ul>` },
  { k: ['diario', 'por dia', 'un dia', 'pase'], a: () => 'El <b>pase diario</b> cuesta <b>50 Bs</b> (1 ingreso al día).' },
  { k: ['precio', 'cuesta', 'cuanto', 'plan', 'mensual', 'tarifa', 'costo', 'promo', 'pagar', 'bs'], a: () => `Planes de Premium Doble Vía (aparatos, cardio y una disciplina a elección, de lunes a domingo):<ul>${D.plans.solo.map(p => `<li>${esc(p.n)}: <b>${p.p} Bs</b></li>`).join('')}</ul>También hay planes con amigos y el Plan Meganova (${D.plans.meganova.p} Bs, todas las sucursales). Los precios pueden variar por sucursal o promoción: confirmalos por ${waLink(D.mainWa, 'WhatsApp')}.` },
  { k: ['incluye', 'que trae', 'que tiene'], a: () => 'Todos los planes por periodo incluyen <b>aparatos, cardio y una disciplina a elección</b> (Zumba, Bailoterapia, CrossFit, Funcional, Calistenia, Kick boxing/Boxeo o Aeróbicos).' },
  { k: ['nueva', 'mudanza', 'mudan', 'ventura'], a: () => `NovaFit anunció su <b>nueva Premium Doble Vía</b>: ${esc(D.newSite.addr)}. Para fecha y detalles: ${waLink()}.` },
  { k: ['clase', 'disciplina', 'zumba', 'crossfit', 'cross', 'funcional', 'calist', 'box', 'kick', 'bailo', 'baile', 'aerob'], a: t => {
      const d = findDisc(t);
      if (!d) return `Disciplinas: ${D.disciplines.map(x => esc(x.n)).join(', ')}. ¿Querés el horario de alguna?`;
      const rows = Object.entries(D.schedule).flatMap(([s, l]) => l.filter(r => r[0] === d).map(r => `<li>${esc(s)}: ${r[1]}–${r[2]}</li>`));
      return `<b>${esc(d)}</b> en Premium Doble Vía:<ul>${rows.join('')}</ul>Otras sucursales pueden tener otro horario; consultá por ${waLink(D.mainWa, 'WhatsApp')}.`;
  }},
  { k: ['horario', 'hora', 'abren', 'abre', 'cierran', 'cierra', 'abierto', 'atencion', 'domingo', 'sabado', 'feriado'], a: t => {
      const b = findBranch(t);
      if (b) return branchCard(b);
      return `Horarios de atención:<ul>${D.branches.filter(b => b.hours).map(b => `<li><b>${esc(b.name)}</b>: lun a vie ${b.hours[0][2]}–${b.hours[0][3]}, sáb ${b.hours[1][2]}–${b.hours[1][3]}. ${esc(b.holidays)}.</li>`).join('')}</ul>`;
  }},
  { k: ['sucursal', 'direccion', 'donde', 'ubic', 'queda', 'cerca', 'mapa', 'llegar', 'sede', 'express', 'moscu', 'dumont', 'plan 3', 'paurito', 'doble via', 'san pedro'], a: t => {
      const b = findBranch(t);
      if (b) return branchCard(b);
      return `Tenemos estas sucursales:<ul>${D.branches.map(b => `<li><b>${esc(b.name)}</b>${b.addr ? ': ' + esc(b.addr) : ''}</li>`).join('')}</ul>Decime cuál te interesa y te paso horario, WhatsApp y ubicación.`;
  }},
  { k: ['inscrib', 'whatsapp', 'contacto', 'telefono', 'numero', 'llamar', 'email', 'correo', 'asesor', 'humano'], a: () => `Escribinos y te inscribimos: ${waLink()} · ${esc(D.email)}. Cada sucursal tiene su WhatsApp en la sección Sucursales.` },
  { k: ['gracias', 'genial', 'perfecto', 'ok'], a: () => '¡De nada! Te esperamos en NovaFit 💪' }
];

function answer(q) {
  const t = norm(q);
  const b = findBranch(t);
  let bare = t; branchKeys.forEach(([, ks]) => ks.forEach(k => bare = bare.split(k).join(' ')));
  if (b && !/precio|cuesta|cuanto|costo|clase|zumba|crossfit|funcional|calist|box|bailo|aerob/.test(bare)) return branchCard(b);
  for (const it of intents) if (it.k.some(k => bare.includes(k))) return it.a(t);
  if (b) return branchCard(b);
  return `No tengo ese dato confirmado. Te conviene preguntarle directo al equipo: ${waLink(D.mainWa, 'abrir WhatsApp')}.`;
}

function add(html, who) {
  const m = document.createElement('div');
  m.className = 'msg ' + who;
  if (who === 'me') m.textContent = html; else m.innerHTML = html;
  log.appendChild(m); log.scrollTop = log.scrollHeight;
}
function reply(q) {
  add(q, 'me');
  const ty = document.createElement('div'); ty.className = 'msg bot typing'; ty.innerHTML = '<i></i><i></i><i></i>';
  log.appendChild(ty); log.scrollTop = log.scrollHeight;
  setTimeout(() => { ty.remove(); add(answer(q), 'bot'); }, 450 + Math.random() * 450);
}

const quick = ['Precios', 'Plan Meganova', 'Horario de Zumba', 'Sucursales', '¿Qué incluye?', 'Inscribirme'];
chips.innerHTML = quick.map(q => `<button type="button">${esc(q)}</button>`).join('');
chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) reply(b.textContent); });
form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; reply(q); });

let opened = false;
function toggle(o) {
  box.hidden = !o; fab.setAttribute('aria-expanded', o);
  if (o) {
    if (!opened) { opened = true; add('¡Hola! Soy <b>Nova AI</b>, la recepcionista virtual de NovaFit Premium. Preguntame por planes, precios, clases o sucursales.', 'bot'); }
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(box, { scale: .85, opacity: 0, y: 20, duration: .45, ease: 'back.out(1.6)' });
    setTimeout(() => input.focus(), 50);
    window.NFlenis && window.NFlenis.stop();
  } else window.NFlenis && window.NFlenis.start();
}
fab.addEventListener('click', () => toggle(box.hidden));
$('#chatClose').addEventListener('click', () => toggle(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) toggle(false); });
}
