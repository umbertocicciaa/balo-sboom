import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { expectAccessible, expectFits, openMode, samplePixels, test } from './fixtures';

const start = async (page: Page): Promise<void> => {
  await openMode(page, 'Sopravvivenza');
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#hud')).toBeVisible();
};

test('le scelte stanno nello schermo e sono accessibili', async ({ page }) => {
  await openMode(page, 'Sopravvivenza');
  await expect(page.getByRole('button', { name: 'Gioca' })).toBeInViewport({ ratio: 1 });
  await expectFits(page, '#setup');
  await expectAccessible(page, '#setup');
});

test('sceglie il personaggio prima della partita e la scelta resta salvata', async ({ page }) => {
  await openMode(page, 'Sopravvivenza');
  await page.locator('#setup').getByRole('button', { name: /Il Naso/ }).click();
  await page.locator('#setup').getByRole('button', { name: /Dublino/ }).click();
  await page.reload();
  await openMode(page, 'Sopravvivenza');
  await expect(page.locator('#setup').getByRole('button', { name: /Il Naso/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#setup').getByRole('button', { name: /Dublino/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Gioca' }).click();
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
  const ids = await page.locator('#chooser button').evaluateAll((all) => all.map((b) => (b as HTMLElement).dataset.id!));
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

test('pausa, ripresa, ritorno alle scelte e alla home', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Pausa' }).click();
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible();
  await expectAccessible(page, '#paused');
  await page.getByRole('button', { name: 'Continua' }).click();
  await expect(page.locator('#paused')).toBeHidden();
  await page.getByRole('button', { name: 'Pausa' }).click();
  await page.getByRole('button', { name: 'Cambia scelte' }).click();
  await expect(page.locator('#setup')).toBeVisible();
  await page.getByRole('button', { name: 'Cambia modalità' }).click();
  await expect(page.locator('#home')).toBeVisible();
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
  await expect.poll(async () => new Set(await samplePixels(page)).size).toBeGreaterThan(20);
  const before = await samplePixels(page);
  if (isMobile) {
    const fire = (type: string, x: number, y: number): Promise<void> =>
      page.locator('#game').dispatchEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true });
    await fire('pointerdown', 100, 250);
    await fire('pointermove', 160, 250);
    await expect(page.locator('.stick:not([hidden])')).toHaveCount(1);
    await page.waitForTimeout(700);
    await fire('pointerup', 160, 250);
    await expect(page.locator('.stick:not([hidden])')).toHaveCount(0);
  } else {
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
  }
  const after = await samplePixels(page);
  const changed = after.filter((v, i) => Math.abs(v - before[i]!) > 12).length;
  expect(changed).toBeGreaterThan(150);
});

test('la levetta nasce ovunque si tocchi, anche a destra; il secondo dito mira', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Serve il tocco.');
  await start(page);
  const { width, height } = page.viewportSize()!;
  const fire = (type: string, pointerId: number, x: number, y: number): Promise<void> =>
    page.locator('#game').dispatchEvent(type, { pointerId, pointerType: 'touch', clientX: x, clientY: y, bubbles: true });
  const move = page.locator('.stick-move:not([hidden])');
  const aim = page.locator('.stick-aim:not([hidden])');
  for (const x of [width * 0.15, width * 0.5, width * 0.85]) {
    await fire('pointerdown', 7, x, height * 0.45);
    await expect(move).toHaveCount(1);
    await expect(aim).toHaveCount(0);
    await fire('pointerup', 7, x, height * 0.45);
    await expect(move).toHaveCount(0);
  }
  // A destra ci si muove davvero: il terreno scorre.
  await expect.poll(async () => new Set(await samplePixels(page)).size).toBeGreaterThan(20);
  const before = await samplePixels(page);
  await fire('pointerdown', 7, width * 0.8, height * 0.45);
  await fire('pointermove', 7, width * 0.8 - 60, height * 0.45);
  await page.waitForTimeout(700);
  const after = await samplePixels(page);
  expect(after.filter((v, i) => Math.abs(v - before[i]!) > 12).length).toBeGreaterThan(150);
  await fire('pointerdown', 8, width * 0.2, height * 0.45);
  await expect(aim).toHaveCount(1);
  await fire('pointerup', 7, width * 0.8, height * 0.45);
  await fire('pointerup', 8, width * 0.2, height * 0.45);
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
  // Sempre la stessa partita: il seme viene da qui.
  await page.addInitScript(() => (Math.random = () => 0.4));
  await page.clock.install();
  await page.reload();
  await openMode(page, 'Sopravvivenza');
  await page.locator('#setup [data-id=g]').click();
  await page.locator('#setup [data-id=dublino]').click();
  await page.getByRole('button', { name: 'Gioca' }).click();
  // Il primo distributore è appena sotto alla partenza: si resta lì accanto usando l'abilità appena è pronta.
  await page.keyboard.down('KeyS');
  await page.clock.runFor(500);
  await page.keyboard.up('KeyS');
  const buy = page.locator('#buy');
  await expect(buy).toContainText('Spremuta di bergamotto');
  await expect(buy).not.toHaveClass(/affordable/);
  await page.keyboard.down('Space');
  const coins = async (): Promise<number> => Number(await page.locator('#coins').textContent());
  await expect(async () => {
    await page.clock.runFor(1000);
    await expect(buy).toHaveClass(/affordable/, { timeout: 100 });
  }).toPass({ timeout: 45_000, intervals: [0] });
  const before = await coins();
  if (isMobile) await buy.dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true });
  else await page.keyboard.down('KeyE');
  await page.clock.runFor(100);
  await expect(page.locator('#hp-text')).toContainText('/119');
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
  await page.getByRole('button', { name: 'Gioca ancora' }).click();
  await page.clock.runFor(100);
  await expect(page.locator('#hp-text')).toHaveText('120/120');
});
