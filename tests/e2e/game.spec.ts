import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  (page as Page & { errors?: string[] }).errors = errors;
  await page.goto('/');
});
test.afterEach(({ page }) => {
  expect((page as Page & { errors?: string[] }).errors).toEqual([]);
});

const start = async (page: Page): Promise<void> => {
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#hud')).toBeVisible();
};

test('il menu sta nello schermo ed è accessibile', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Balo Sboom' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gioca' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.getElementById('menu')!.scrollWidth <= innerWidth)).toBe(true);
  const cut = await page.locator('#menu .card strong').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
  expect(cut, 'nomi che escono dal riquadro').toEqual([]);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('sceglie il personaggio prima della partita e la scelta resta salvata', async ({ page }) => {
  await page.locator('#menu').getByRole('button', { name: /Il Naso/ }).click();
  await page.locator('#menu').getByRole('button', { name: /Dublino/ }).click();
  await page.reload();
  await expect(page.locator('#menu').getByRole('button', { name: /Il Naso/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#menu').getByRole('button', { name: /Dublino/ })).toHaveAttribute('aria-pressed', 'true');
  await start(page);
  await expect(page.locator('#hud')).toHaveAttribute('data-character', 'naso');
  await expect(page.locator('#hp-text')).toHaveText('90/90');
});

test('cambia personaggio durante la partita', async ({ page }) => {
  await start(page);
  await expect(page.locator('#hud')).toHaveAttribute('data-character', 'architetto');
  await page.getByRole('button', { name: 'Cambia personaggio' }).click();
  await expect(page.getByRole('dialog', { name: 'Chi entra?' })).toBeVisible();
  await page.locator('#choosing').getByRole('button', { name: /Il Naso/ }).click();
  await expect(page.locator('#choosing')).toBeHidden();
  await expect(page.locator('#hud')).toHaveAttribute('data-character', 'naso');
});

test('tutti i personaggi si scelgono in partita e hanno il loro ritratto', async ({ page }) => {
  await start(page);
  const ids = await page.locator('#chooser-characters button').evaluateAll((all) => all.map((b) => (b as HTMLElement).dataset.id!));
  expect(ids.length).toBeGreaterThanOrEqual(8);
  for (const id of ids) {
    await page.getByRole('button', { name: 'Cambia personaggio' }).click();
    await page.locator(`#choosing [data-id=${id}]`).click();
    await expect(page.locator('#hud')).toHaveAttribute('data-character', id);
  }
});

test('i tasti numerici cambiano personaggio al volo, lo zero è il decimo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Serve una tastiera.');
  await start(page);
  await page.keyboard.press('2');
  await expect(page.locator('#hud')).toHaveAttribute('data-character', 'naso');
  await page.keyboard.press('0');
  await expect(page.locator('#hud')).toHaveAttribute('data-character', 'pescatore');
});

test('pausa, ripresa e ritorno al menu', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Pausa' }).click();
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible();
  expect((await new AxeBuilder({ page }).include('#paused').analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Continua' }).click();
  await expect(page.locator('#paused')).toBeHidden();
  await page.getByRole('button', { name: 'Pausa' }).click();
  await page.getByRole('button', { name: 'Torna al menu' }).click();
  await expect(page.locator('#menu')).toBeVisible();
});

test('l’abilità si usa col suo pulsante e va in ricarica', async ({ page }) => {
  await start(page);
  const ability = page.locator('#ability');
  await expect(ability).toHaveClass(/ready/);
  const { x, y, width, height } = (await ability.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await expect(ability).not.toHaveClass(/ready/);
  await page.mouse.up();
});

test('il campo viene disegnato e il personaggio si muove', async ({ page, isMobile }) => {
  await start(page);
  // Il terreno scorre sotto al giocatore: se si muove, l'immagine cambia molto.
  const sample = (): Promise<number[]> =>
    page.evaluate(() => {
      const source = document.getElementById('game') as HTMLCanvasElement;
      const copy = document.createElement('canvas');
      copy.width = copy.height = 40;
      const ctx = copy.getContext('2d')!;
      ctx.drawImage(source, 0, 0, 40, 40);
      return [...ctx.getImageData(0, 0, 40, 40).data];
    });
  await expect.poll(async () => new Set(await sample()).size).toBeGreaterThan(20);
  const before = await sample();
  if (isMobile) {
    const fire = (type: string, x: number, y: number): Promise<void> =>
      page.locator('#game').dispatchEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true });
    await fire('pointerdown', 100, 250);
    await fire('pointermove', 160, 250);
    await expect(page.locator('.stick-move')).not.toHaveAttribute('hidden');
    await page.waitForTimeout(700);
    await fire('pointerup', 160, 250);
    await expect(page.locator('.stick-move')).toHaveAttribute('hidden');
  } else {
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
  }
  const after = await sample();
  const changed = after.filter((v, i) => Math.abs(v - before[i]!) > 12).length;
  expect(changed).toBeGreaterThan(150);
});

test('ruotando il telefono il campo riempie ancora lo schermo', async ({ page }) => {
  await start(page);
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.height, height: size.width });
  await expect
    .poll(() => page.evaluate(() => {
      const c = document.getElementById('game') as HTMLCanvasElement;
      return Math.abs(c.width / c.height - innerWidth / innerHeight) < 0.02;
    }))
    .toBe(true);
});

test('guadagna monete uccidendo zombie e le spende a un distributore', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium', 'Regole identiche ovunque: basta un motore per la partita accelerata.');
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 480, height: 320 });
  await page.clock.install();
  await page.reload();
  await start(page);
  const coins = async (): Promise<number> => Number(await page.locator('#coins').textContent());
  await expect(async () => {
    await page.clock.runFor(3000);
    expect(await coins()).toBeGreaterThanOrEqual(120);
  }).toPass({ timeout: 40_000, intervals: [0] });
  // Il primo distributore è appena sopra alla partenza.
  await page.keyboard.down('KeyW');
  await page.clock.runFor(500);
  await page.keyboard.up('KeyW');
  const buy = page.locator('#buy');
  await expect(buy).toContainText('Spremuta di bergamotto');
  const before = await coins();
  if (isMobile) await buy.dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true });
  else await page.keyboard.down('KeyE');
  await page.clock.runFor(100);
  await expect(page.locator('#hp-text')).toContainText('/150');
  expect(await coins()).toBeLessThan(before);
  await expect(page.locator('#perks li')).toHaveCount(1);
});

test('una partita intera: chi resta fermo perde, vede il risultato e riprova', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Regole identiche ovunque: basta un motore per la partita accelerata.');
  test.setTimeout(90_000);
  // Si disegnano migliaia di fotogrammi: su un campo piccolo le regole sono le stesse ma si finisce prima.
  await page.setViewportSize({ width: 360, height: 240 });
  await page.clock.install();
  await page.reload();
  await start(page);
  await expect(async () => {
    await page.clock.runFor(10_000);
    await expect(page.locator('#gameover')).toBeVisible({ timeout: 100 });
  }).toPass({ timeout: 80_000, intervals: [0] });
  await expect(page.locator('#result-details')).toContainText('Ondata');
  await page.getByRole('button', { name: 'Riprova' }).click();
  await page.clock.runFor(100);
  await expect(page.locator('#hp-text')).toHaveText('120/120');
});
