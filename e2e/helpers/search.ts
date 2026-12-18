import type { Page } from "@playwright/test";

/**
 * The kit header (kit 0.9.0): the door shows in the bar from 64rem; below that,
 * the door is the first item in the phone menu. Both open the site's own search
 * dialog. Returns the control that opens the search dialog at the page's width
 * (opening the menu first on a phone) and the control focus returns to when the
 * dialog closes.
 */
export async function searchControls(page: Page) {
  const header = page.locator(".sh-tools > .sh-door");
  if (await header.isVisible()) return { trigger: header, returnTo: header };
  const summary = page.locator(".sh-drawer > summary");
  await summary.click();
  return { trigger: page.locator(".sh-sheet-door [data-search-drawer]"), returnTo: summary };
}

export async function searchTrigger(page: Page) {
  return (await searchControls(page)).trigger;
}
