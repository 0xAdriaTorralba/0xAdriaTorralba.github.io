import { expect, test } from "@playwright/test";

// A page wider than the phone puts the menu button off the screen in Chrome for
// Android. Two things did that: the hidden help panels of /security/ and the
// long URLs of /projects/croisette_cc/.
const PHONE = { width: 412, height: 839 };

test.describe("pages fit the width of a phone", () => {
  for (const path of ["/security/", "/projects/croisette_cc/"]) {
    test(`${path} does not scroll sideways and shows the menu button`, async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(path);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(PHONE.width);
      const button = await page.locator(".navbar-toggler").boundingBox();
      expect(button!.x + button!.width).toBeLessThanOrEqual(PHONE.width);
    });
  }

  test("every help panel of /security/ opens inside the screen", async ({ page }) => {
    for (const width of [PHONE.width, 800, 1024]) {
      await page.setViewportSize({ width, height: PHONE.height });
      await page.goto("/security/");

      for (const tip of await page.locator(".tip").all()) {
        await tip.focus();
        const panel = tip.locator(".tip__panel");
        await expect(panel).toBeVisible();
        const box = await panel.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
    }
  });
});
