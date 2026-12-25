import { test, expect } from '@playwright/test';

test.describe('Bharat Defence Public Portal', () => {
  test('renders unified landing page with three defence branches', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('United in Service.')).toBeVisible();
    await expect(page.getByRole('link', { name: /Indian Army/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Indian Navy/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Indian Air Force/i }).first()).toBeVisible();
  });

  test('navigates to login page and protects /admin', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /Command Access Portal/i })).toBeVisible();
  });

  test('exposes OpenAPI JSON documentation', async ({ request }) => {
    const res = await request.get('/api/docs');
    expect(res.ok()).toBeTruthy();
    const spec = await res.json();
    expect(spec.openapi).toBe('3.1.0');
  });
});
