import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { expectAccessible, expectFits, openMode, samplePixels, test } from './fixtures';

const MODE = 'Sfida a turni';
const option = (page: Page, slot: string, id: string) => page.locator(`#setup [data-slot=${slot}] [data-id=${id}]`);
const message = (page: Page) => page.locator('#turns-message');
/** Quel che accade in campo segue i fotogrammi: su una macchina lenta la sfida va al rallentatore. */
const PLAYED = { timeout: 60_000 };
test.describe.configure({ timeout: 120_000 });
const myTurn = (page: Page): Promise<void> => expect(message(page)).toContainText(/cosa fai|Chi mandi/, PLAYED);

const start = async (page: Page): Promise<void> => {
  await openMode(page, MODE);
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#turns-hud')).toBeVisible();
};

test('le scelte stanno nello schermo e sono accessibili', async ({ page }) => {
  await openMode(page, MODE);
  await expect(page.getByRole('button', { name: 'Gioca' })).toBeInViewport({ ratio: 1 });
  await expectFits(page, '#setup');
  await expectAccessible(page, '#setup');
});

test('scegliere chi è già in squadra fa a scambio, e la squadra resta salvata', async ({ page }) => {
  await openMode(page, MODE);
  await option(page, 'member1', 'naso').click();
  await option(page, 'member3', 'g').click();
  await page.reload();
  await openMode(page, MODE);
  for (const [slot, id] of [['member1', 'naso'], ['member2', 'architetto'], ['member3', 'g']] as const) {
    await expect(option(page, slot, id)).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Gioca' }).click();
  await expect(page.locator('#turns-mine')).toContainText('Il Naso', PLAYED);
  await expect(page.locator('#turns-hud')).toBeVisible();
  for (const other of ['#hud', '#fight-hud']) await expect(page.locator(other)).toBeHidden();
});

test('il pannello sta nello schermo, non copre il rivale ed è accessibile', async ({ page }) => {
  await start(page);
  await myTurn(page);
  const buttons = await page.locator('#turns-panel').getByRole('button').all();
  expect(buttons).toHaveLength(7);
  for (const button of buttons) {
    await expect(button).toBeInViewport({ ratio: 0.99 });
    const { width, height } = (await button.boundingBox())!;
    expect(Math.min(width, height), 'abbastanza grande per un dito').toBeGreaterThanOrEqual(44);
  }
  const cut = await page.locator('.move strong').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
  expect(cut, 'nomi tagliati').toEqual([]);
  const foe = (await page.locator('#turns-foe').boundingBox())!;
  const mine = (await page.locator('#turns-mine').boundingBox())!;
  expect(mine.y).toBeGreaterThan(foe.y + foe.height);
  await expectAccessible(page, '#turns-hud');
});

test('una mossa consuma un uso, poi tocca di nuovo a chi gioca; e si può cambiare compagno', async ({ page, isMobile }) => {
  // Sempre la stessa sfida: con la sorte contraria si può restare imbambolati e perdere il turno.
  await page.addInitScript(() => (Math.random = () => 0.4));
  await page.reload();
  await start(page);
  await myTurn(page);
  const first = page.locator('[data-move="0"]');
  await expect(first).toContainText('15/15');
  if (isMobile) await first.tap();
  else await page.keyboard.press('Digit1');
  await expect(first).toBeDisabled();
  await expect(first).toContainText('14/15', PLAYED);
  await myTurn(page);
  const mate = page.locator('#turns-team [data-enter="1"]');
  if (isMobile) await mate.tap();
  else await page.keyboard.press('KeyW');
  await expect(page.locator('#turns-mine')).toContainText('Il Naso', PLAYED);
  await expect(mate).toHaveClass(/active/);
});

test('pausa, ripresa e ritorno alla home', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Pausa' }).click();
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible();
  await page.getByRole('button', { name: 'Continua' }).click();
  await myTurn(page);
  await page.getByRole('button', { name: 'Pausa' }).click();
  await page.getByRole('button', { name: 'Torna alla home' }).click();
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('#turns-hud')).toBeHidden();
});

test('una sfida intera, con tutte le mosse disegnate, fino al risultato', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Regole identiche ovunque: basta un motore per la partita accelerata.');
  // Si disegnano migliaia di fotogrammi: su un campo piccolo, e tenendolo premuto, si finisce prima.
  await page.setViewportSize({ width: 360, height: 240 });
  await page.clock.install();
  await page.reload();
  await start(page);
  await page.clock.runFor(1500);
  expect(new Set(await samplePixels(page)).size).toBeGreaterThan(20);
  await page.locator('#game').dispatchEvent('pointerdown', { bubbles: true });
  let turn = 0;
  await expect(async () => {
    // Le mosse a rotazione, così prima o poi si disegnano tutte; senza mosse libere va scelto chi entra.
    const moves = page.locator('#turns-moves button:enabled');
    const free = (await moves.count()) > 0 ? moves : page.locator('#turns-team button:enabled');
    const count = await free.count();
    if (count > 0) await free.nth(turn++ % count).dispatchEvent('click');
    await page.clock.runFor(3000);
    await expect(page.locator('#gameover')).toBeVisible({ timeout: 50 });
  }).toPass({ timeout: 80_000, intervals: [0] });
  await expect(page.locator('#result-title')).toHaveText(/Hai vinto la sfida!|Ti hanno steso!/);
  await expect(page.locator('#result-score')).toHaveText(/^(0 - [1-3]|[1-3] - 0)$/);
  await page.getByRole('button', { name: 'Gioca ancora' }).click();
  await page.clock.runFor(200);
  await expect(message(page)).toHaveText('Una squadra rivale ti sfida!');
});
