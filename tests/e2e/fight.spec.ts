import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { expectAccessible, expectFits, openMode, samplePixels, test } from './fixtures';

const pick = (page: Page, slot: string, id: string): Promise<void> => page.locator(`#setup [data-slot=${slot}] [data-id=${id}]`).click();

const start = async (page: Page): Promise<void> => {
  await openMode(page, 'Uno contro uno');
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#fight-hud')).toBeVisible();
};

/** Quanto è larga la barra, da 0 a 1. */
const level = (page: Page, selector: string): Promise<number> => page.locator(selector).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);

test('le scelte stanno nello schermo e sono accessibili', async ({ page }) => {
  await openMode(page, 'Uno contro uno');
  await expect(page.getByRole('button', { name: 'Gioca' })).toBeInViewport({ ratio: 1 });
  await expectFits(page, '#setup');
  await expectAccessible(page, '#setup');
});

test('si sceglie chi essere, contro chi e dove, e la scelta resta salvata', async ({ page }) => {
  await openMode(page, 'Uno contro uno');
  await pick(page, 'player', 'maestra');
  await pick(page, 'rival', 'ippopotamo');
  await pick(page, 'place', 'pazzano');
  await pick(page, 'level', 'difficile');
  await page.reload();
  await openMode(page, 'Uno contro uno');
  for (const [slot, id] of [['player', 'maestra'], ['rival', 'ippopotamo'], ['place', 'pazzano'], ['level', 'difficile']]) {
    await expect(page.locator(`#setup [data-slot=${slot}] [data-id=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#corner-left')).toContainText('La Maestra');
  await expect(page.locator('#corner-right')).toContainText("L'Ippopotamo");
  await expect(page.locator('#hud')).toBeHidden();
});

test('i comandi muovono, caricano e colpiscono', async ({ page, isMobile }) => {
  await start(page);
  await expect(page.locator('#toast')).toHaveText('Botte!');
  const fire = (selector: string, type: string, x = 0, y = 0): Promise<void> =>
    page.locator(selector).dispatchEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true });
  const energy = '#corner-left .corner-energy';
  // In giù ci si concentra.
  if (isMobile) {
    await fire('#game', 'pointerdown', 90, 250);
    await fire('#game', 'pointermove', 90, 310);
  } else await page.keyboard.down('KeyS');
  await expect.poll(() => level(page, energy)).toBeGreaterThan(0.32);
  const special = page.locator('#fight-pad [data-command=special]');
  await expect(special).toHaveClass(/ready/);
  if (isMobile) await fire('#game', 'pointerup', 90, 310);
  else await page.keyboard.up('KeyS');
  // La speciale spende l'energia. Se nel frattempo si è stati colpiti si riprova.
  await expect(async () => {
    const before = await level(page, energy);
    if (isMobile) {
      await fire('#fight-pad [data-command=special]', 'pointerdown');
      await fire('#fight-pad [data-command=special]', 'pointerup');
    } else await page.keyboard.press('KeyL');
    await page.waitForTimeout(120);
    expect(await level(page, energy)).toBeLessThan(before - 0.15);
  }).toPass({ timeout: 8000 });
});

test('i pulsanti dei colpi ci sono solo dove servono e non coprono le barre', async ({ page, isMobile }) => {
  await start(page);
  const pad = page.locator('#fight-pad');
  if (!isMobile) return expect(pad).toBeHidden();
  for (const button of await pad.getByRole('button').all()) await expect(button).toBeInViewport({ ratio: 1 });
  const top = (await pad.boundingBox())!.y;
  const bars = (await page.locator('.bout').boundingBox())!;
  expect(top).toBeGreaterThan(bars.y + bars.height);
});

test('pausa, ripresa e ritorno alla home', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Pausa' }).click();
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible();
  const seconds = await page.locator('#fight-timer').textContent();
  await page.waitForTimeout(1200);
  await expect(page.locator('#fight-timer')).toHaveText(seconds!);
  await page.getByRole('button', { name: 'Continua' }).click();
  await page.getByRole('button', { name: 'Pausa' }).click();
  await page.getByRole('button', { name: 'Torna alla home' }).click();
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('#fight-hud')).toBeHidden();
});

test('ogni lottatore e ogni arena si disegnano senza errori', async ({ page }) => {
  await openMode(page, 'Uno contro uno');
  const ids = (slot: string): Promise<string[]> => page.locator(`#setup [data-slot=${slot}] button`).evaluateAll((all) => all.map((b) => (b as HTMLElement).dataset.id!));
  const [fighters, places] = [await ids('player'), await ids('place')];
  for (const [i, id] of fighters.entries()) {
    await pick(page, 'player', id);
    await pick(page, 'rival', fighters[(i + 1) % fighters.length]!);
    await pick(page, 'place', places[i % places.length]!);
    await page.getByRole('button', { name: 'Gioca' }).click();
    await expect.poll(async () => new Set(await samplePixels(page)).size).toBeGreaterThan(20);
    await page.getByRole('button', { name: 'Pausa' }).click();
    await page.getByRole('button', { name: 'Cambia scelte' }).click();
  }
});

test('un incontro intero: chi resta fermo perde, vede il risultato e rigioca', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Regole identiche ovunque: basta un motore per la partita accelerata.');
  test.setTimeout(90_000);
  // Si disegnano migliaia di fotogrammi: su un campo piccolo e contro un avversario forte si finisce prima.
  await page.setViewportSize({ width: 360, height: 240 });
  await page.clock.install();
  await page.reload();
  await openMode(page, 'Uno contro uno');
  await pick(page, 'level', 'difficile');
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(async () => {
    await page.clock.runFor(8000);
    await expect(page.locator('#gameover')).toBeVisible({ timeout: 100 });
  }).toPass({ timeout: 80_000, intervals: [0] });
  await expect(page.locator('#result-title')).toHaveText('Al tappeto!');
  await expect(page.locator('#result-score')).toHaveText('0 - 2');
  await expect(page.locator('#result-record')).toBeHidden();
  await page.getByRole('button', { name: 'Gioca ancora' }).click();
  await page.clock.runFor(200);
  await expect(page.locator('#fight-timer')).toHaveText('60');
});
