import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/*
 * Runs axe against the current page for WCAG 2.2 level A and AA and returns
 * only the essentials of each violation, so a failing
 * `expect(await findA11yViolations(page)).toEqual([])` reads as a list of
 * rules and the elements that break them.
 */
export interface A11yViolation {
  id: string;
  help: string;
  /* CSS selectors of the failing elements; ">>>" steps into an iframe or shadow root. */
  targets: string[];
}

export const findA11yViolations = async (page: Page): Promise<A11yViolation[]> => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return violations.map(({ id, help, nodes }) => ({
    id,
    help,
    targets: nodes.map((node) => node.target.flat().join(" >>> ")),
  }));
};
