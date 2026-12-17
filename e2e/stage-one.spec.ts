import {expect, test} from '@playwright/test';
import {band, levelsDayRoutes} from './helpers/current';

test.beforeEach(async ({page}) => {
  await page.route('https://static.cloudflareinsights.com/**', route => route.abort());
  await page.route('https://cloudflareinsights.com/**', route => route.abort());
});

test('name lookup supports keyboard selection and empty results without navigation', async ({page}) => {
  await page.goto('/');
  const input = page.getByLabel('Council name', {exact: true});
  await input.fill('BURNLEY');
  await expect(page.locator('[data-finder-status]')).toContainText('1 matching councils');
  await input.press('Tab');
  await expect(page.locator('#council-name-results a:visible')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/councils\/burnley\/#council-tax$/);
  await page.goto('/');
  await input.fill('<script>');
  await expect(page.locator('[data-finder-status]')).toContainText('No matching council');
  expect(new URL(page.url()).search).toBe('');
});

test('band links restore, update comparison links and respond to browser history', async ({page}) => {
  await page.goto('/councils/burnley/#band-A');
  await expect(page.locator('[data-band-panel="A"]')).toBeVisible();
  await page.locator('[data-band-label="H"]').click();
  await expect(page).toHaveURL(/#band-H$/);
  await expect(page.locator('[data-council-compare]')).toHaveAttribute('href', /band=H/);
  await page.goBack();
  await expect(page.locator('[data-band-panel="A"]')).toBeVisible();
  await expect(page.locator('[data-council-compare]')).toHaveAttribute('href', /band=A/);
});

test('comparison restores its source values, swaps and restores history', async ({page}) => {
  await page.goto('/compare/?a=burnley&b=pendle&band=D&year=2026-27');
  await expect(page.locator('[data-comparison-results]')).toBeVisible();
  await expect(page.locator('[data-result-side="a"]')).toContainText('£2,549.42');
  await expect(page.locator('[data-result-side="a"]')).toContainText('MHCLG');
  const original = await page.locator('[data-result-difference]').textContent();
  await page.getByRole('button', {name: 'Swap councils'}).click();
  await expect(page.locator('[data-result-side="a"] h3')).toHaveText('Pendle');
  await page.goBack();
  await expect(page.locator('[data-result-difference]')).toHaveText(original!);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://ukcouncils.co.uk/compare/');
});

test('pickers restrict the second council and support filtered selection', async ({page}) => {
  await page.goto('/compare/');
  await page.getByLabel('First council, county, region or postcode', {exact:true}).fill('burnley');
  await page.locator('[data-chooser-matches="a"] [data-compare-choice="burnley"]').click();
  await expect(page.locator('#council-b option[value="manchester"]')).toHaveCount(0);
  await expect(page.locator('#council-b option[value="burnley"]')).toHaveCount(0);
  await page.getByLabel('Second council, county, region or postcode', {exact:true}).fill('pendle');
  await page.locator('[data-chooser-matches="b"] [data-compare-choice="pendle"]').click();
  await page.getByLabel('Band', {exact:true}).selectOption('A');
  await page.getByRole('button', {name: 'Compare', exact:true}).click();
  // No year chosen: the comparison opens on the current year.
  await expect(page.locator('[data-result-side="a"]')).toContainText(band('E07000117', 'A'));
  await expect(page.locator('[data-comparison-link]')).toHaveAttribute('href', /band=A/);
  await page.reload();
  await expect(page.locator('[data-result-side="a"]')).toContainText(band('E07000117', 'A'));
});

for (const query of ['a=burnley&b=manchester', 'a=burnley&b=burnley', 'a=unknown&b=pendle', 'a=burnley&b=pendle&year=2030-31', 'a=burnley&b=pendle&band=Z']) {
  test(`invalid comparison stays empty: ${query}`, async ({page}) => {
    await page.goto(`/compare/?${query}`);
    await expect(page.locator('[data-comparison-results]')).toBeHidden();
    await expect(page.locator('[data-comparison-status]')).not.toHaveText('Comparison ready.');
  });
}

test('compare: arriving from a council page asks for the second council, not an error', async ({page}) => {
  await page.goto('/compare/?a=burnley&band=D&year=2026-27');
  await expect(page.locator('[data-comparison-status]')).toHaveText('Now choose another shire district to compare with Burnley.');
  await page.goto('/compare/?utm_source=test');
  await expect(page.locator('[data-comparison-status]')).toHaveText('Choose two councils to see their published charges.');
});

test('compare: London is one group and a typed link still works', async ({page}) => {
  await page.goto('/compare/?a=camden&b=barnet&band=h&year=2026/27');
  await expect(page.locator('[data-comparison-results]')).toBeVisible();
  await expect(page.locator('[data-comparison-heading]')).toHaveText('Band H, 2026/27');
  await expect(page.locator('#council-b option[value="barnet"]')).toHaveCount(1);
  await page.goto('/compare/?a=burnley&b=manchester');
  await expect(page.locator('[data-comparison-status]')).toContainText('Manchester is a metropolitan district and Burnley is a shire district.');
});

test('compare: the result takes focus after Compare, and band or year changes update it in place', async ({page}) => {
  await page.goto('/compare/?a=burnley&b=pendle&band=D&year=2026-27');
  await page.getByRole('button', {name: 'Compare', exact: true}).click();
  await expect(page.locator('[data-comparison-heading]')).toBeFocused();
  await page.getByLabel('Band', {exact: true}).selectOption('A');
  await expect(page.locator('[data-comparison-results]')).toBeVisible();
  await expect(page.locator('[data-result-side="a"]')).toContainText('£1,699.61');
  await expect(page).toHaveURL(/band=A/);
  await page.getByLabel('Second council, county, region or postcode', {exact:true}).fill('hyndburn');
  await page.locator('[data-chooser-matches="b"] [data-compare-choice="hyndburn"]').click();
  await expect(page.locator('[data-comparison-results]')).toBeHidden();
});

test('compare: a year a council does not hold under its current code is greyed out and explained', async ({page}) => {
  await page.goto('/compare/?a=barnsley&b=leeds&band=D&year=2024-25');
  await expect(page.locator('[data-comparison-status]')).toContainText('held for Barnsley under its current authority code');
  await expect(page.locator('#compare-year option[value="2024-25"]')).toBeDisabled();
  await expect(page.locator('#compare-year option[value="2025-26"]')).toBeEnabled();
});

test('footer imprint keeps the space between its sentences', async ({page}) => {
  await page.goto('/compare/');
  await expect(page.locator('.footer-imprint')).toContainText('government service. UK Council Tax republishes');
});

test('regional table keeps a selected band, filters, and only sorts one class', async ({page}) => {
  await page.goto('/council-tax/north-west/');
  const table = page.locator('[data-tax-table]');
  await expect(table.locator('[data-table-sort] option[value="high"]')).toHaveAttribute('disabled', '');
  await table.locator('[data-table-class]').selectOption('SD');
  await expect(table.locator('[data-table-sort] option[value="high"]')).not.toHaveAttribute('disabled');
  await table.locator('[data-table-sort]').selectOption('high');
  await table.locator('[data-table-filter]').fill('burnley');
  await table.locator('[data-table-band]').selectOption('A');
  await expect(table.locator('tbody tr:visible')).toHaveCount(1);
  await expect(table.locator('tbody tr:visible')).toContainText('£1,699.61');
  await table.locator('[data-table-class]').selectOption('');
  await expect(table.locator('[data-table-sort]')).toHaveValue('name');
  await table.locator('[data-table-filter]').fill('no council matches');
  await expect(table.locator('[data-table-status]')).toContainText('No matching councils');
  await page.getByText('View the full eight-band table', {exact:true}).click();
  await expect(page.locator('details table thead th')).toHaveCount(9);
});

test('metadata separates publisher from the council and retains dated sitemap entries', async ({page,request}) => {
  await page.goto('/councils/burnley/');
  const nodes = await page.locator('script[type="application/ld+json"]').evaluateAll(elements => elements.map(element => JSON.parse(element.textContent!)));
  expect(nodes.find(node => node['@type'] === 'WebPage').about.identifier).toBe('E07000117');
  expect(nodes.find(node => node['@type'] === 'Organization').name).toBe('UK Council Tax');
  expect(nodes.some(node => node['@type'] === 'GovernmentOrganization' && node.url?.includes('ukcouncils'))).toBe(false);
  // D7 (19 November 2026): the footer links UK Food Hygiene's home page only; council deep links stay held.
  await expect(page.locator('a[href*="ukfoodhygiene"]')).toHaveCount(1);
  await expect(page.locator('footer.site-footer a[href="https://ukfoodhygiene.co.uk/"]')).toHaveCount(1);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  // The 197 public set pages join the existing 909 sitemap entries.
  // C6 adds the levels day page and precept day from 2027-28.
  // The league tables (18 November 2026) add 11 region table parts.
  // Kit 0.9.0's league part (17 December 2026) adds 335 region and either side pages.
  expect(entries).toHaveLength(1748 + 11 + 335 + levelsDayRoutes().length);
  for (const entry of entries) expect(entry[1]).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  expect(sitemap).toContain('/compare/</loc>');
  expect(sitemap).not.toContain('?a=');
});

test('postcode outage gives a recoverable message', async ({page}) => {
  await page.route('https://api.postcodes.io/**', route => route.abort());
  await page.goto('/your-area/');
  await page.locator('#postcode-area').fill('BB11 1DU');
  await page.getByRole('button', {name:'Find',exact:true}).click();
  await expect(page.locator('[data-door-status]')).toContainText('did not answer');
  expect(new URL(page.url()).search).toBe('');
});

test('no-JavaScript fallback never sends a postcode through the form', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto(test.info().project.use.baseURL + '/your-area/');
  await page.locator('#postcode-area').fill('BB11 1DU');
  await expect(page.getByRole('button', {name:'Find',exact:true})).toBeDisabled();
  await page.locator('#postcode-area').press('Enter');
  expect(new URL(page.url()).search).toBe('');
  await context.close();
});
