import { expect, test } from "@playwright/test";

// The site header from the Estate Kit's site-header part (kit 0.9.0) and the footer's family
// block, with Tom's decisions of 17 December 2026. Every assertion of the W5 spec (D8 option B)
// is kept or replaced here; each replacement says what it replaces. The beacon is stopped as in
// layout.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.route("https://static.cloudflareinsights.com/**", (route) => route.abort());
  await page.route("https://cloudflareinsights.com/**", (route) => route.abort());
});

const PAGES = ["/", "/councils/king-s-lynn-and-west-norfolk/", "/tools/budget/trafford/set/", "/council-tax/towns/"];

for (const width of [375, 390]) {
  // Replaces "with Your bill, Game and Menu": the kit draws the direct links once, as the first
  // cards of the phone menu, so the phone row is the mark, the door and the menu.
  test(`the phone header is one row under 72 px at ${width} with the mark, the door and Menu`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of PAGES) {
      await page.goto(path);
      const box = await page.locator("header.sh").boundingBox();
      expect(box!.height, path).toBeLessThan(72);
      const tops = await page.locator(".sh-bar > :visible, .sh-tools > :visible").evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2)));
      expect(Math.max(...tops) - Math.min(...tops), `${path} items share one row`).toBeLessThanOrEqual(4);
      await expect(page.locator(".sh-lockup")).toBeVisible();
      await expect(page.locator(".sh-door-icon")).toBeVisible();
      await expect(page.locator(".sh-drawer > summary")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(2);
    }
  });
}

test("the header is the estate's dark band, not sticky, with the site's mark and one rule", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const header = page.locator("header.sh");
  await expect(header).toHaveAttribute("data-look", "band");
  await expect(header).toHaveAttribute("data-site", "ukcounciltax");
  expect(await header.evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
  expect(await header.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("4px");
  await expect(page.locator(".sh-lockup svg.sh-mark")).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 2000));
  expect((await header.boundingBox())!.y).toBeLessThan(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Replaces "leads with search, then two cards, then flat lists": the kit's phone menu leads with
  // the door, then the three direct links as cards (Your bill, Budget game, Compare), then each
  // section folded in a details element named sh-acc.
  test("the menu opens as a details element and leads with the door, then the direct cards, then the sections", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/compare/");
    await page.locator(".sh-drawer > summary").click();
    const sheet = page.locator(".sh-drawer .sh-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("a").first()).toHaveAttribute("href", "/councils/");
    await expect(sheet.locator(".sh-direct a")).toHaveCount(3);
    expect(await sheet.locator(".sh-direct a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(["/your-area/", "/tools/budget/", "/compare/"]);
    await expect(sheet.locator("details.sh-acc")).toHaveCount(3);
    await sheet.locator("details.sh-acc > summary", { hasText: "Compare and explore" }).click();
    await expect(sheet.getByRole("link", { name: /^Wales/ })).toBeVisible();
    await sheet.locator("details.sh-acc > summary", { hasText: "Budgets" }).click();
    await expect(sheet.locator('a[href="/tools/budget/#set-the-budget"]')).toBeVisible();
  });

  test("the More menu opens as a details element in three columns", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("details.sh-sec > summary").click();
    await expect(page.locator("details.sh-sec .sh-col")).toHaveCount(3);
    await expect(page.locator("details.sh-sec .sh-panel").getByRole("link", { name: /Set a budget yourself/ })).toBeVisible();
    const box = await page.locator("details.sh-sec .sh-panel").boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(1440);
  });

  test("the door is a link to every council, and the theme select stays in the footer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator(".sh-tools > .sh-door")).toHaveAttribute("href", "/councils/");
    await expect(page.locator("header.sh select")).toHaveCount(0);
    await expect(page.locator("footer.site-footer select[data-theme-select]")).toHaveCount(1);
  });
});

// Replaces "the active bar marks Compare": the kit marks the current page with aria-current.
test("Escape closes the More menu and returns focus to it, and Compare is marked as the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/compare/");
  await expect(page.locator('.sh-nav .sh-item > a[href="/compare/"]')).toHaveAttribute("aria-current", "page");
  await page.locator("details.sh-sec > summary").click();
  await expect(page.locator("details.sh-sec")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator("details.sh-sec")).not.toHaveAttribute("open", "");
  await expect(page.locator("details.sh-sec > summary")).toBeFocused();
});

test("a page in a More section marks the section and the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/precepts/");
  await expect(page.locator("details.sh-sec")).toHaveAttribute("data-current", "");
  await page.locator("details.sh-sec > summary").click();
  await expect(page.locator('.sh-panel a[href="/precepts/"]')).toHaveAttribute("aria-current", "page");
});

test("Escape closes the phone menu and returns focus to Menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".sh-drawer > summary").click();
  await expect(page.locator(".sh-drawer")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator(".sh-drawer")).not.toHaveAttribute("open", "");
  await expect(page.locator(".sh-drawer > summary")).toBeFocused();
});

for (const width of [390, 1440]) {
  test(`the header door opens the site's search at ${width}, sends nothing and puts no postcode in the address`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // The analytics beacon is stopped in beforeEach; any other host is a request the door made.
    const outside: string[] = [];
    page.on("request", (request) => { const url = new URL(request.url()); if (!["127.0.0.1", "localhost"].includes(url.hostname) && !url.hostname.endsWith("cloudflareinsights.com")) outside.push(url.hostname); });
    await page.goto("/");
    if (width < 1024) await page.locator(".sh-drawer > summary").click();
    await page.locator(width < 1024 ? ".sh-sheet-door [data-search-drawer]" : ".sh-tools > .sh-door").click();
    const input = page.getByLabel("Council, region or topic");
    await expect(input).toBeFocused();
    await input.fill("BB11 2DL");
    await expect(page.locator("[data-site-search]").getByRole("link", { name: "find your area by postcode" })).toHaveAttribute("href", "/your-area/");
    await page.waitForTimeout(400);
    expect(page.url()).not.toMatch(/BB11|bb11/);
    expect(outside).toEqual([]);
    await expect(page.locator("dialog[data-door-dialog]")).toHaveCount(0);
  });
}

test("an unsaved budget page reads and writes no storage from the header", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __storage: string[] }).__storage = seen;
    for (const name of ["getItem", "setItem", "removeItem"] as const) {
      const original = Storage.prototype[name];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (Storage.prototype as any)[name] = function (...args: unknown[]) { seen.push(`${name}:${String(args[0])}`); return (original as (...a: unknown[]) => unknown).apply(this, args); };
    }
  });
  await page.goto("/tools/budget/trafford/set/");
  await expect(page.locator("header.sh")).toHaveAttribute("data-ephemeral", "");
  await page.locator("details.sh-sec > summary").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("details.sh-sec > summary")).toBeFocused();
  const seen = await page.evaluate(() => (window as unknown as { __storage: string[] }).__storage);
  expect(seen.filter((s) => s.includes("ukcounciltax-theme") || s.includes("estate:place"))).toEqual([]);
});

// Replaces "the sister sites with UK Councils first": the kit's family block lists the family in
// two groups in one order on every site (Tom's decisions of 17 December 2026), with this site
// marked in its place, and Asylum Stats held back by decision N2.
test("the footer carries four columns and the family block under Sister sites", async ({ page }) => {
  await page.goto("/about/");
  const footer = page.locator("footer.site-footer");
  await expect(footer.locator(".footer-cols > div")).toHaveCount(4);
  const family = footer.locator("[data-sister-sites] nav.ek-family");
  await expect(family.getByRole("heading", { name: "Sister sites" })).toBeVisible();
  const sisters = await family.locator("a.ek-family-site").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(sisters).toEqual([
    "https://ukelections.co.uk/", "https://ukcouncils.co.uk/", "https://aidoge.co.uk/",
    "https://ukplaces.co.uk/", "https://ukdemographics.co.uk/", "https://ukfoodhygiene.co.uk/", "https://ukschoolholidaydates.co.uk/",
  ]);
  await expect(family.locator('li[aria-current="true"]')).toContainText("UK Council Tax");
  await expect(family.locator('li[aria-current="true"] a')).toHaveCount(0);
  await expect(family.locator(".ek-family-sign")).toHaveText("Published by Tom Pickup");
  await expect(family.locator('.ek-family-sign a[rel="author"]')).toHaveAttribute("href", "https://tompickup.co.uk/");
  expect(await page.content()).not.toContain("asylumstats.co.uk");
});
