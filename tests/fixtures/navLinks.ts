/**
 * Central place for nav link test data. If the site's navigation copy or
 * routes change, update it here instead of hunting through spec files.
 */
export interface NavLinkExpectation {
  label: string;
  expectedPath: string;
}

// NOTE: labels below are the actual accessible names of the nav links,
// confirmed via `npx playwright codegen` against the live staging site.
// They are shorter than the visible marketing copy (e.g. "Store", not
// "Find Store") — exact accessible name matters for getByRole('link', {name}).
export const NAV_LINKS: NavLinkExpectation[] = [
  { label: "What's Hot", expectedPath: '/whats-hot' },
  { label: 'Creators', expectedPath: '/creators' },
  { label: 'Store', expectedPath: '/store' },
  { label: 'Blog', expectedPath: '/blog' },
];

// Single link used for the "one nav link works end-to-end" scenario (Scenario 3).
export const PRIMARY_NAV_LINK_UNDER_TEST: NavLinkExpectation = NAV_LINKS[2]; // Store
