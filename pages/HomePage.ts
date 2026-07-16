import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page Object Model for the FUOMO homepage.
 *
 * Locator strategy (stability first):
 * 1. Prefer role-based / accessible-name locators (getByRole) — these track
 *    what a real user perceives (a "link named X", a "banner landmark")
 *    instead of CSS classes, which in a Next.js app are often auto-generated
 *    and change on every rebuild.
 * 2. Fall back to semantic HTML landmarks (header/nav/footer) via role
 *    (banner/navigation/contentinfo) rather than tag selectors, since class
 *    names are the most fragile part of this UI.
 * 3. Only use text-based locators for content that is part of the product
 *    copy and unlikely to change test-to-test (e.g. footer contact email).
 */
export class HomePage {
  readonly page: Page;

  // Header / branding
  readonly header: Locator;
  readonly logo: Locator;

  // Navigation
  readonly nav: Locator;

  // Hero / main section
  readonly main: Locator;
  readonly heroHeading: Locator;

  // Footer
  readonly footer: Locator;

  readonly menuToggle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.header = page.getByRole('banner');
    this.logo = this.header.getByRole('link', { name: /fuomo/i }).first();

    this.nav = page.getByRole('navigation').first();
    this.menuToggle = this.header.getByRole('button', { name: 'Menu', exact: true });

    this.main = page.locator('main');
    this.heroHeading = this.main.getByRole('heading').first();

    this.footer = page.getByRole('contentinfo');
  }

  async goto(): Promise<void> {
    // baseURL is injected from playwright.config.ts (env var BASE_URL)
    await this.page.goto('/');
  }

  navLink(label: string, exact = true): Locator {
    return this.nav.getByRole('link', { name: label, exact });
  }

  async expectLoadedSuccessfully(): Promise<void> {
    await expect(this.page).toHaveTitle(/.+/);
  }

  async ensureNavVisible(): Promise<void> {
    const navAlreadyVisible = await this.nav.isVisible().catch(() => false);
    if (navAlreadyVisible) return;

    const toggleVisible = await this.menuToggle.isVisible().catch(() => false);
    if (toggleVisible) {
      await this.menuToggle.click();
      await expect(this.nav).toBeVisible({ timeout: 5000 });
    }
  }

  async expectCoreSectionsVisible(): Promise<void> {
    await expect(this.logo).toBeVisible();
    await this.ensureNavVisible();
    await expect(this.nav).toBeVisible();
    await expect(this.main).toBeVisible();
    await expect(this.footer).toBeVisible();
  }
}
