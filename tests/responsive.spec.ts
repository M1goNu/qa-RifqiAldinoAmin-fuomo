import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

/**
 * Scenario 4 (Bonus) - Responsive view.
 *
 * Note: the full suite already runs against two Playwright *projects*
 * (desktop-chrome / mobile-chrome, see playwright.config.ts), which gives
 * broad cross-viewport coverage "for free". This file additionally pins
 * explicit viewport sizes inside the same test run, so the responsive
 * requirement is verified deterministically regardless of which project
 * executes it, and so the two breakpoints are asserted side-by-side.
 */
const DESKTOP_VIEWPORT = { width: 1440, height: 900 };
const MOBILE_VIEWPORT = { width: 390, height: 844 }; // iPhone 12/13 class size

test.describe('Homepage - Responsive View', () => {
  test('renders correctly on Desktop viewport', async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    const homePage = new HomePage(page);
    await homePage.goto();

    await homePage.expectCoreSectionsVisible();
    await expect(homePage.nav.getByRole('link').first()).toBeVisible();
  });

  test('renders correctly on Mobile viewport', async ({ page }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    const homePage = new HomePage(page);
    await homePage.goto();

    await homePage.expectCoreSectionsVisible();
    await expect(homePage.heroHeading).toBeVisible();
  });
});
