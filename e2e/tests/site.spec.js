const { test, expect } = require('@playwright/test');

const PAGES = ['index', 'disciplinas', 'horarios', 'planes', 'sucursales', 'reservar'];

async function open(page, path) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(path.includes('index') || path === '/' ? 2500 : 1000);
  return errors;
}
// Scroll the real page (Lenis listens to native scroll) and let scrubbed animations settle.
async function scrollTo(page, y, settle = 500) {
  await page.evaluate(y => { const l = window.NFlenis; l ? l.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y); }, y);
  await page.waitForTimeout(settle);
}

for (const p of PAGES) {
  test(`${p}: loads without errors and without horizontal overflow`, async ({ page }) => {
    const errors = await open(page, `/${p}.html`);
    await expect(page.locator('#nav')).toBeVisible();
    await expect(page.locator('footer.foot')).toHaveCount(1);
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const vh = page.viewportSize().height;
    for (let y = 0; y < H; y += vh) {
      await scrollTo(page, y, 120);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `horizontal overflow at y=${y}`).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}

test('home: every discipline card is fully visible at some point while scrolling', async ({ page }) => {
  await open(page, '/index.html');
  const vp = page.viewportSize();
  const sec = await page.evaluate(() => { const r = document.querySelector('#disciplinas').getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
  const n = await page.locator('.dcard').count();
  expect(n).toBe(7);
  const seen = new Set();
  const step = Math.max(60, Math.round(vp.height / 6));
  for (let y = sec.top - vp.height / 2; y <= sec.top + sec.h; y += step) {
    await scrollTo(page, y, 450);
    const vis = await page.evaluate(() => [...document.querySelectorAll('.dcard')].map((c, i) => {
      const r = c.getBoundingClientRect();
      return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= 0 && r.bottom <= innerHeight + 2 ? i : -1;
    }).filter(i => i >= 0));
    // a sticky card is only "seen" if no later card covers it
    for (const i of vis) {
      const covered = await page.evaluate(i => { const cs = [...document.querySelectorAll('.dcard')]; const r = cs[i].getBoundingClientRect(); return cs.slice(i + 1).some(c => { const q = c.getBoundingClientRect(); return q.top < r.bottom - 40 && q.bottom > r.top + 40 && q.left < r.right - 40 && q.right > r.left + 40; }); }, i);
      if (!covered) seen.add(i);
    }
    if (seen.size === n) break;
  }
  expect([...seen].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6]);
});

test('home: seven-doors section shows real branch photos and its headline', async ({ page }) => {
  await open(page, '/index.html');
  await expect(page.locator('.door img')).toHaveCount(9);
  const srcs = await page.locator('.door img').evaluateAll(l => l.map(i => i.getAttribute('src')));
  expect(srcs).not.toContain('assets/img/interior.jpg');
  const top = await page.evaluate(() => document.querySelector('#puertas').getBoundingClientRect().top + scrollY + document.querySelector('#puertas').offsetHeight - innerHeight);
  await scrollTo(page, top, 1500);
  await expect(page.locator('#doorsCopy h2')).toBeInViewport();
  expect(Number(await page.locator('#doorsCopy').evaluate(e => getComputedStyle(e).opacity))).toBeGreaterThan(.9);
});

test('booking funnel builds the right WhatsApp message for the chosen branch', async ({ page }) => {
  await page.goto('/reservar.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  const bk = page.locator('[data-booking]');
  await bk.getByRole('button', { name: /Probar una clase/ }).click();
  await bk.getByRole('button', { name: /^Moscú/ }).click();
  await bk.getByRole('button', { name: /^Zumba/ }).click();
  await bk.getByRole('button', { name: /^Tarde/ }).click();
  await bk.getByRole('button', { name: 'Hoy', exact: true }).click();
  await bk.getByRole('button', { name: 'Continuar' }).click();
  await bk.getByLabel('Nombre').fill('Ana');
  await bk.getByRole('button', { name: 'Principiante' }).click();
  await bk.getByRole('button', { name: 'Ver mi mensaje' }).click();
  const send = bk.getByRole('link', { name: /Enviar por WhatsApp/ });
  await expect(send).toBeVisible();
  const href = await send.getAttribute('href');
  expect(href.startsWith('https://wa.me/59176750319?text=')).toBe(true);
  const msg = decodeURIComponent(href.split('text=')[1]);
  for (const s of ['Soy Ana', 'Zumba', 'Moscú', 'Tarde', 'Hoy', 'Principiante']) expect(msg).toContain(s);
  // back button returns to the previous step
  await bk.getByRole('button', { name: '← Atrás' }).click();
  await expect(bk.getByLabel('Nombre')).toHaveValue('Ana');
});

test('booking deep link from a plan preselects the plan and skips ahead', async ({ page }) => {
  await page.goto('/reservar.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/reservar.html?plan=Mensual&b=santos-dumont', { waitUntil: 'networkidle' });
  const bk = page.locator('[data-booking]');
  await expect(bk.locator('.bk-q')).toHaveText(/disciplina/i);
  await bk.getByRole('button', { name: /^CrossFit/ }).click();
  await bk.getByLabel('Nombre').fill('Leo');
  await bk.getByRole('button', { name: 'Ver mi mensaje' }).click();
  const href = await bk.getByRole('link', { name: /Enviar por WhatsApp/ }).getAttribute('href');
  expect(href.startsWith('https://wa.me/59175632354?text=')).toBe(true);
  expect(decodeURIComponent(href)).toContain('plan Mensual');
});

test('navigation menu works on every device', async ({ page }) => {
  await open(page, '/index.html');
  const burger = page.locator('#burger');
  if (await burger.isVisible()) {
    await burger.click();
    await expect(page.locator('#links')).toHaveClass(/open/);
    await page.waitForTimeout(500);
  }
  await page.locator('#links').getByRole('link', { name: 'Planes', exact: true }).click();
  await page.waitForURL(/planes\.html/);
  await expect(page.locator('h1')).toContainText('Planes');
});

test('footer has all official social links', async ({ page }) => {
  await open(page, '/sucursales.html');
  const hrefs = await page.locator('.social-row a').evaluateAll(l => l.map(a => a.href));
  expect(hrefs.length).toBe(8);
  for (const h of ['instagram.com/novafit.premium', 'instagram.com/novafitpremiumsantosdumont', 'instagram.com/novafit_moscu', 'instagram.com/novafit.plan3k', 'tiktok.com/@novafit.premium', 'tiktok.com/@novafit.premium.s', 'facebook.com/novafit.premium.gimnasio', 'wa.me/59177880898'])
    expect(hrefs.some(x => x.includes(h)), h).toBe(true);
});

test('inner page widgets: branches filter, schedule filter, plans toggle', async ({ page }) => {
  await open(page, '/sucursales.html');
  await page.locator('#bfilters').getByRole('tab', { name: 'Express' }).click();
  await expect(page.locator('.bcard')).toHaveCount(2);

  await open(page, '/horarios.html?d=zumba');
  const rows = page.locator('#schedList .srow b');
  await expect(rows.first()).toContainText('Zumba');
  expect(await rows.evaluateAll(l => l.every(b => b.textContent.includes('Zumba')))).toBe(true);

  await open(page, '/planes.html');
  await page.getByRole('tab', { name: 'Con amigos' }).click();
  await expect(page.locator('#planGrid .pcard')).toHaveCount(2);
  await expect(page.locator('#calcOut .calc-row.best')).toBeVisible();
});

test('chat assistant answers from site data', async ({ page }) => {
  await open(page, '/index.html');
  await page.locator('#chatFab').click();
  await page.locator('#chatInput').fill('cuanto cuesta el mensual');
  await page.locator('#chatInput').press('Enter');
  await expect(page.locator('.msg.bot').last()).toContainText('290 Bs', { timeout: 5000 });
});

test('deep links to a discipline land on that discipline', async ({ page }) => {
  await open(page, '/disciplinas.html#zumba');
  await page.waitForTimeout(800);
  const top = await page.locator('#zumba').evaluate(e => e.getBoundingClientRect().top);
  expect(top).toBeGreaterThan(-5);
  expect(top).toBeLessThan(260);
});

test('hero: stories advance, live status fills, branding shows Premium and Nova AI', async ({ page }) => {
  await open(page, '/index.html');
  await expect(page.locator('.brand-lock em')).toHaveText('PREMIUM');
  await expect(page.locator('h1.hz-title')).toBeVisible();
  await expect(page.locator('#hzOpen')).not.toHaveText(/Consultando/);
  await expect(page.locator('#hzNext')).not.toHaveText('—');
  // the background photo actually covers the hero (guards against a collapsed layer)
  const box = await page.locator('#hzMedia').boundingBox();
  expect(box.width).toBeGreaterThan(200);
  expect(box.height).toBeGreaterThan(300);
  const first = await page.locator('#hzName').textContent();
  await page.mouse.move(2, 2);
  await expect(page.locator('#hzName')).not.toHaveText(first, { timeout: 10000 });
  const cta = page.locator('#hero').getByRole('link', { name: 'Reservá tu clase' });
  await expect(cta).toBeInViewport();
  await page.locator('#chatFab').click();
  await expect(page.locator('.chat-head b')).toContainText('Nova AI');
  await expect(page.locator('.chat-head img')).toHaveAttribute('src', /logo/);
});
