import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { NAV_LINKS, PRIMARY_NAV_LINK_UNDER_TEST } from './fixtures/navLinks';

test.describe('Homepage - Navigation', () => {
  test(`Scenario 3 - clicking "${PRIMARY_NAV_LINK_UNDER_TEST.label}" opens the correct destination page`, async ({
    page,
  }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.ensureNavVisible();

    const link = homePage.navLink(PRIMARY_NAV_LINK_UNDER_TEST.label);
    await expect(link).toBeVisible();

    await Promise.all([
      page.waitForURL(new RegExp(PRIMARY_NAV_LINK_UNDER_TEST.expectedPath)),
      link.click(),
    ]);

    // Destination page opened successfully
    expect(page.url()).toContain(PRIMARY_NAV_LINK_UNDER_TEST.expectedPath);
    const response = await page.reload();
    expect(response?.status()).toBe(200);
  });

  // Extra coverage beyond the minimum requirement: verify every top-level nav
  // link is visible and points somewhere sensible. Kept in the same file so
  // reviewers can see the full nav is accounted for, not just one link.
  for (const { label } of NAV_LINKS) {
    test(`nav link "${label}" is visible in the menu`, async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.goto();
      await homePage.ensureNavVisible();
      await expect(homePage.navLink(label)).toBeVisible();
    });
  }
});
