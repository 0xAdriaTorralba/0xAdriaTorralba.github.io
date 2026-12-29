import { expect, Page, test } from "@playwright/test";

// ninja-keys inserts titles as HTML. The titles must reach it escaped once
// (_scripts/search.liquid.js), and highlighting a match must not split an
// entity (assets/js/search/ninja-action.min.js).
test.describe("site search", () => {
  const search = async (page: Page, text: string) => {
    await page.evaluate((search) => (document.querySelector("ninja-keys") as any).open({ search }), text);
    return page.locator("ninja-action .ninja-title");
  };

  test("shows & and ' as characters, also when the match is after them", async ({ page }) => {
    await page.goto("/");

    for (const [text, title] of [
      ["zisk", "ZisK zkVM — Binary & Main circuits review"],
      ["main circuits", "ZisK zkVM — Binary & Main circuits review"],
      ["today's", "Scaling at a (Security) Cost: Unveiling the Security Assumptions Behind Today's Blockchain Layer..."],
      ["blockchain layer", "Scaling at a (Security) Cost: Unveiling the Security Assumptions Behind Today's Blockchain Layer..."],
    ]) {
      const titles = await search(page, text);
      await expect(titles.filter({ hasText: title }).first(), `search "${text}"`).toBeVisible();
      const shown = await titles.allTextContents();
      expect(
        shown.filter((t) => /&(#\d+|\w+);/.test(t)),
        `search "${text}"`
      ).toEqual([]);
    }

    // The highlighted letters are the letters of the search.
    const row = (await search(page, "main circuits")).filter({ hasText: "Binary & Main" }).first();
    await expect(row).toBeVisible();
    expect((await row.locator(".highlight").allTextContents()).join("")).toBe("Main circuits");
  });

  test("a title with markup stays text and does not run", async ({ page }) => {
    await page.goto("/");
    const shown = `<img src=x onerror="window.ran=1"> & <script>window.ran=1</script> it's`;
    await page.evaluate((text) => {
      const ninja = document.querySelector("ninja-keys") as any;
      const title = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;");
      ninja.data = [...ninja.data, { id: "hostile", title, description: "", section: "Test" }];
    }, shown);

    for (const text of ["", "img", "onerror", "&", "<script>", "it's"]) {
      const row = (await search(page, text)).filter({ hasText: "onerror" });
      await expect(row, `search "${text}"`).toHaveText(shown);
      await expect(row.locator("img, script")).toHaveCount(0);
    }
    expect(await page.evaluate(() => (window as any).ran)).toBeUndefined();
  });
});
