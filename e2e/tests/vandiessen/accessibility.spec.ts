import { expect, test } from "@playwright/test";

import { findA11yViolations } from "../../support/axe.ts";

// The hero colours must hold up whichever colour scheme the visitor's OS uses.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("homepage has no WCAG 2.2 AA violations", async ({ page }) => {
      await page.goto("/");
      expect(await findA11yViolations(page)).toEqual([]);
    });
  });
}
