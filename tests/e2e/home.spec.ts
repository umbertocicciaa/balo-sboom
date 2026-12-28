import { expect } from '@playwright/test';
import { expectAccessible, expectFits, openMode, test } from './fixtures';

test('la home chiede per prima cosa a quale modalità giocare', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Balo Sboom' })).toBeVisible();
  for (const name of ['Sopravvivenza', 'Uno contro uno', 'Sfida a turni']) await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#setup')).toBeHidden();
  await expectFits(page, '#home');
  await expectAccessible(page, '#home');
});

test('si entra in una modalità, si torna indietro e se ne apre un’altra', async ({ page }) => {
  await openMode(page, 'Sopravvivenza');
  await expect(page.locator('#slots section')).toHaveCount(2);
  await page.getByRole('button', { name: 'Cambia modalità' }).click();
  await openMode(page, 'Uno contro uno');
  await expect(page.getByRole('heading', { name: 'Contro chi?' })).toBeAttached();
  await expect(page.locator('#slots section')).toHaveCount(4);
});

test('chi giocava prima delle modalità ritrova record e scelte', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('balo-sboom/save/v1', JSON.stringify({ bestScore: 4321, muted: true, characterId: 'topo', mapId: 'capri' }));
  });
  await page.reload();
  await expect(page.locator('#modes [data-id=survival]')).toContainText('4321');
  await openMode(page, 'Sopravvivenza');
  for (const id of ['topo', 'capri']) await expect(page.locator(`#setup [data-id=${id}]`)).toHaveAttribute('aria-pressed', 'true');
});
