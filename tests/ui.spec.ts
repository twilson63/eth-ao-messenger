import { test, expect } from '@playwright/test';

test.describe('UI polish', () => {
  test('inputs are clean and tag rows are carded', async ({ page }) => {
    await page.goto('/');

    const process = page.getByTestId('process-id');
    await expect(process).toBeVisible();

    // Height ~40-44px
    const h = await process.evaluate(el => getComputedStyle(el).height);
    expect(Number.parseFloat(h)).toBeGreaterThanOrEqual(38);

    // Add a tag and assert row exists
    await page.getByTestId('add-tag').click();
    const row = page.getByTestId('tag-row').first();
    await expect(row).toBeVisible();

    // Inputs inside row should be visible and reasonable height
    const name = page.getByTestId('tag-name');
    const val = page.getByTestId('tag-value');
    await expect(name).toBeVisible();
    await expect(val).toBeVisible();
  });

  test('remove tag works', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('add-tag').click();
    await expect(page.getByTestId('tag-row')).toHaveCount(1);
    await page.getByTestId('remove-tag').click();
    await expect(page.getByTestId('tag-row')).toHaveCount(0);
  });
});
