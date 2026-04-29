import { test, expect } from '@playwright/test';

test('landing page shows Google sign-in button', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /sign in with google/i })).toBeVisible();
});
