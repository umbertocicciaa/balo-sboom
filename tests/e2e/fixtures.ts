import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test as base, expect } from '@playwright/test';

/** Ogni prova parte dalla home e fallisce se il gioco scrive errori in console. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/');
    await use(page);
    expect(errors).toEqual([]);
  },
});

export const openMode = async (page: Page, name: string): Promise<void> => {
  await page.locator('#modes').getByRole('button', { name }).click();
  await expect(page.locator('#setup')).toBeVisible();
};

export const expectAccessible = async (page: Page, selector: string): Promise<void> => {
  expect((await new AxeBuilder({ page }).include(selector).analyze()).violations).toEqual([]);
};

/** Le schermate non escono di lato e nessun nome è tagliato. */
export const expectFits = async (page: Page, selector: string): Promise<void> => {
  const panel = page.locator(selector);
  expect(await panel.evaluate((e) => e.scrollWidth <= innerWidth)).toBe(true);
  const cut = await panel.locator('.card strong').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
  expect(cut, 'nomi che escono dal riquadro').toEqual([]);
};

/** Il campo ridotto a 40x40 pixel, per capire se si vede qualcosa e se cambia. */
export const samplePixels = (page: Page): Promise<number[]> =>
  page.evaluate(() => {
    const source = document.getElementById('game') as HTMLCanvasElement;
    const copy = document.createElement('canvas');
    copy.width = copy.height = 40;
    const ctx = copy.getContext('2d')!;
    ctx.drawImage(source, 0, 0, 40, 40);
    return [...ctx.getImageData(0, 0, 40, 40).data];
  });
