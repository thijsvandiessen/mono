import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The hero colours must hold up whichever colour scheme the visitor's OS uses.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("homepage has no WCAG 2.2 AA violations", async ({ page }) => {
      await page.goto("/");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });
}
