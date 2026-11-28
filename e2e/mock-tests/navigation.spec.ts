import { expect, test } from "./fixtures.ts";

test.describe("navigation submenu", () => {
  test("opens on hover and stays open on the way to an item", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Het orkest" });
    const item = page.getByRole("link", { name: "Neem contact op" });

    await button.hover();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(item).toBeVisible();

    // Moving the mouse across the gap between the button and the list, like a
    // person would, keeps the menu open.
    const target = await item.boundingBox();
    if (!target) throw new Error("submenu item is not laid out");
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, {
      steps: 20,
    });
    await expect(item).toBeVisible();

    await item.click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("closes when the mouse moves away", async ({ page }) => {
    await page.goto("/");
    const item = page.getByRole("link", { name: "Neem contact op" });

    await page.getByRole("button", { name: "Het orkest" }).hover();
    await expect(item).toBeVisible();

    await page.mouse.move(0, 600, { steps: 5 });
    await expect(item).toBeHidden();
  });

  test("works with the keyboard", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Het orkest" });
    const item = page.getByRole("link", { name: "Neem contact op" });

    await button.focus();
    await page.keyboard.press("Enter");
    await expect(item).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(item).toBeHidden();
    await expect(button).toBeFocused();
  });
});
