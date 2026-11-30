import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

export interface A11yViolation {
  id: string;
  help: string;
  /* CSS selectors of the failing elements; ">>>" steps into an iframe or shadow root. */
  targets: string[];
}

type AxeResult = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"][number];

const summarize = ({ id, help, nodes }: AxeResult): A11yViolation => ({
  id,
  help,
  targets: nodes.map((node) => node.target.flat().join(" >>> ")),
});

/*
 * Runs axe against the current page for WCAG 2.2 level A and AA and returns
 * only the essentials of each violation, so a failing
 * `expect(await findA11yViolations(page)).toEqual([])` reads as a list of
 * rules and the elements that break them.
 *
 * Axe files text in exactly its background colour (1:1) under "incomplete",
 * assuming it is hidden on purpose. Here that is always a bug (a button that
 * took the link colour of its container, for one), so it counts as a
 * violation. Other incomplete results, such as text on images, need a person.
 */
export const findA11yViolations = async (page: Page): Promise<A11yViolation[]> => {
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  const invisibleText = incomplete
    .filter(({ id }) => id === "color-contrast")
    .map((result) => ({
      ...result,
      help: "Text must not be the same colour as its background",
      nodes: result.nodes.filter(({ any }) =>
        any.some(
          ({ data }) => (data as { messageKey?: string } | null)?.messageKey === "equalRatio",
        ),
      ),
    }))
    .filter(({ nodes }) => nodes.length > 0);

  return [...violations, ...invisibleText].map(summarize);
};
