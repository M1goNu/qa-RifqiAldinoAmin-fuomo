import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Homepage - Load & Core Content', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
  });

  test('Scenario 1 - homepage loads successfully with HTTP 200 and a non-empty title', async ({
    page,
  }) => {
    const response = await page.goto('/');

    // HTTP response status must be 200
    expect(response).not.toBeNull();
    expect(response?.status()).toBe(200);

    // Page must render without throwing / without a browser error page
    await expect(page.locator('body')).toBeVisible();

    // Page title must not be empty
    const title = await page.title();
    expect(title.trim().length).toBeGreaterThan(0);
    await homePage.expectLoadedSuccessfully();
  });

  test('Scenario 2 - main UI sections are present and visible', async () => {
    await homePage.goto();

    // Logo
    await expect(homePage.logo).toBeVisible();
    await expect(homePage.logo).toHaveAttribute('href', '/');

    // Navigation menu 
    await homePage.ensureNavVisible();
    await expect(homePage.nav).toBeVisible();
    await expect(homePage.nav.getByRole('link')).not.toHaveCount(0);

    // Hero / main content section
    await expect(homePage.main).toBeVisible();
    await expect(homePage.heroHeading).toBeVisible();
    await expect(homePage.heroHeading).not.toHaveText('');

    // Footer section
    await expect(homePage.footer).toBeVisible();
    await expect(homePage.footer.getByRole('img', { name: 'FUOMO' })).toBeVisible();
  });
});