import {test, expect} from '@playwright/test';
import {ownShareCell} from './helpers/current';
test('the chosen band marks its bar and the compare link', async ({page}) => {
  await page.goto('/councils/burnley/');
  const rgb = (colour: string) => colour.startsWith('#') ? `rgb(${colour.slice(1).match(/../g)!.map(x => parseInt(x,16)).join(', ')})` : colour;
  for (const band of 'ABCDEFGH') {
    await page.locator(`[data-band-label="${band}"]`).click();
    await expect(page.locator('#band-bars figure')).toHaveAttribute('data-band-marked', band);
    // Kit 0.8.0: the phone and the desk drawing both mark the band; the shown one is measured.
    const drawings = await page.locator('#band-bars').evaluate(root => {
      const style = getComputedStyle(root);
      return [...root.querySelectorAll<SVGSVGElement>('svg.ek-chart')].map(svg => {
        const bars = [...svg.querySelectorAll<SVGGraphicsElement>('g.ek-bars > g.ek-bar > [data-ek-bar]')];
        return {
          shown: svg.getBoundingClientRect().width > 0,
          fills: bars.map(bar => getComputedStyle(bar).fill),
          boxes: bars.map(bar => { const {x,y,width,height} = bar.getBBox(); return {x,y,width,height}; }),
          accent: style.getPropertyValue('--accent').trim(),
          neutral: style.getPropertyValue('--series-neutral').trim(),
        };
      });
    });
    expect(drawings).toHaveLength(2);
    expect(drawings.filter(d => d.shown)).toHaveLength(1);
    for (const marks of drawings) {
      expect(marks.fills).toEqual([... 'ABCDEFGH'].map(label => rgb(label === band ? marks.accent : marks.neutral)));
      if (!marks.shown) continue;
      for (const [index, box] of marks.boxes.entries()) {
        expect(box.width).toBeGreaterThan(box.height);
        expect(box.x).toBe(marks.boxes[0].x);
        if (index) expect(box.y).toBeGreaterThan(marks.boxes[index-1].y + marks.boxes[index-1].height);
      }
    }
    await expect(page.locator('[data-council-compare]')).toHaveAttribute('href', new RegExp(`band=${band}`));
  }
});
test('the static band chart marks D without JavaScript', async ({browser,baseURL}) => {
  const context = await browser.newContext({javaScriptEnabled:false,baseURL});
  const page = await context.newPage();
  await page.goto('/councils/burnley/');
  for (const drawing of ['phone', 'desk']) await expect(page.locator(`#band-bars svg[data-ek-drawing="${drawing}"] g.ek-bar`).nth(3).locator('[data-ek-bar]')).toHaveAttribute('data-ek-focus','D');
  await context.close();
});

test('ranking own shares stay readable on phones', async ({page}) => {
  // Replaces the old table's phone line ("Own share: 116=, £246.87"). The league part (kit 0.9.0)
  // shows one measure at a time on a phone: "Rank by" own Band D shows each council's own share,
  // its place and figure, and the page never scrolls sideways.
  await page.setViewportSize({width:375,height:812});
  for (const slug of ['shire-districts','unitary-authorities','london-boroughs']) {
    await page.goto(`/council-tax/ranked/${slug}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('section.ek-lt .ek-lt-scroll').first()).toBeVisible();
    if (slug === 'shire-districts') {
      const controls = page.locator('section.ek-lt details.ek-lt-controls > summary');
      if (await controls.isVisible()) await controls.click();
      await page.locator('section.ek-lt select[data-by]').selectOption({index: 2});
      await expect(page.locator('section.ek-lt')).toHaveAttribute('data-measure', '1');
      const row = page.locator('tr#council-havant');
      const cell = ownShareCell('Havant', 'shire-districts');
      const [, place, figure] = cell.match(/^Own share: (\d+)=?, £(.+)$/)!;
      await expect(row.locator('td.ek-lt-v[data-i="1"] .ek-lt-num')).toBeVisible();
      await expect(row.locator('td.ek-lt-v[data-i="1"] .ek-lt-num')).toHaveText(figure);
      await expect(row.locator('.ek-lt-r[data-i="1"]')).toHaveAttribute('data-rk', place);
    }
  }
});
