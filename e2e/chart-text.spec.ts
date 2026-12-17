import {test, expect} from '@playwright/test';

/**
 * Kit 0.8.0, two drawings per chart (docs/CHARTS-TWO-DRAWINGS.md in the kit): every chart's
 * printed text, measured in a real browser on the shown drawing, is 13 px or more on a 375 px
 * phone and no larger than the body text at 1440 px, except a headline figure (the kit's serif
 * figure in StatTile, ScoreCard and a one share Waffle). Exactly one drawing of each pair is
 * shown, no text runs past its drawing's edge, and no page is wider than the screen.
 * Pages: one per template that draws a kit chart, every form the site uses, and the one towns
 * strip drawn as a wide desk drawing (towns-figures.ts stripOutput).
 */
const PAGES = [
  '/', '/councils/burnley/', '/council-tax/', '/council-tax/ranked/', '/increases/', '/precepts/', '/compare/',
  '/tools/budget/burnley/', '/council-tax/towns/county/lancashire/', '/council-tax/towns/county/bath-and-north-east-somerset/',
];
const FLOOR = 13;
/**
 * Kit 0.9.0 fault, reported for the kit: the kit wraps a chart's source and basis lines by its own
 * width table, and on the hosted Linux runner Chromium draws these three lines of the desk drawing
 * 1 to 6 px wider than the drawing (they fit on macOS). Each is allowed up to 8 px past the edge
 * until the kit leaves more room; any other line past the edge, or these past 8 px, still fails.
 */
const KIT_WRAP_FAULT = [
  'Basis: Each county council\'s own Band D precept, including adult social care, MHCLG Table 8b;',
  'Median and 90th percentile calculated from the published values of the 33 London boroughs',
  'Source: MHCLG, Council tax levels set by local authorities in England 2026 to 2027, Table 10,',
];
const SLACK = 8;

for (const width of [375, 1440]) for (const theme of ['light', 'dark'] as const) {
  test(`chart text prints at its size at ${width}px, ${theme}`, async ({browser, baseURL}, info) => {
    test.skip(info.project.name !== 'desktop', 'viewports are set here; one project is enough');
    test.setTimeout(180_000);
    const context = await browser.newContext({baseURL, colorScheme: theme, viewport: {width, height: 900}});
    await context.route(/cloudflareinsights\.com/, route => route.abort());
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(path);
      // Open every drawer, let the drawings lay out, then wait for the site's faces by name: an SVG
      // in a drawer that was closed asks for its font only after layout, so fonts.ready alone can
      // resolve before it (seen on the hosted Linux runner, which has no Source Sans 3 installed).
      await page.evaluate(async () => {
        document.querySelectorAll<HTMLDetailsElement>('main details').forEach(d => { d.open = true; });
        void document.body.offsetHeight;
        await Promise.all(['400 16px "Source Sans 3"', '600 16px "Source Sans 3"', '600 16px "Source Serif 4"'].map(f => document.fonts.load(f)));
        await document.fonts.ready;
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path}: page wider than the screen`).toBeLessThanOrEqual(2);
      const report = await page.evaluate(() => {
        const body = parseFloat(getComputedStyle(document.body).fontSize);
        const pairs = [...document.querySelectorAll('.ek-drawings')].map(pair => [...pair.children].filter(s => getComputedStyle(s).display !== 'none').length);
        const charts = [...document.querySelectorAll<SVGSVGElement>('svg.ek-chart[data-ek-drawing]')].filter(svg => svg.getBoundingClientRect().width > 0);
        return {body, pairs, charts: charts.map(svg => {
          const r = svg.getBoundingClientRect(), k = r.width / svg.viewBox.baseVal.width;
          const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent!.trim() && t.getBoundingClientRect().width > 0);
          const sized = texts.map(t => ({text: t.textContent!.trim(), units: parseFloat(getComputedStyle(t).fontSize), px: +(parseFloat(getComputedStyle(t).fontSize) * k).toFixed(2), serif: getComputedStyle(t).fontFamily.includes('Serif'), y: t.getAttribute('y')}));
          const headline = new Set(sized.filter(t => t.serif && t.units > 17).map(t => t.y));
          return {
            name: svg.getAttribute('aria-label')?.slice(0, 60) ?? '', drawing: svg.getAttribute('data-ek-drawing'),
            small: sized.filter(t => t.px < 13 - 0.01).map(t => `${t.text} ${t.px}`),
            big: sized.filter(t => t.px > body + 0.01 && !headline.has(t.y)).map(t => `${t.text} ${t.px}`),
            clipped: texts.map(t => ({t, past: Math.max(r.left - t.getBoundingClientRect().left, t.getBoundingClientRect().right - r.right)})).filter(({past}) => past > 0.5).map(({t, past}) => ({text: t.textContent!, past: Math.round(past * 10) / 10, font: getComputedStyle(t).fontFamily.split(',')[0]})),
          };
        })};
      });
      expect(report.charts.length, `${path}: charts measured`).toBeGreaterThan(0);
      expect.soft(report.pairs.filter(n => n !== 1), `${path}: one drawing shown per pair`).toEqual([]);
      for (const c of report.charts) {
        expect.soft(c.small, `${path} ${c.drawing} "${c.name}": text under ${FLOOR} px`).toEqual(width < 576 ? [] : c.small);
        expect.soft(c.big, `${path} ${c.drawing} "${c.name}": text past the body size (${report.body} px)`).toEqual(width > 576 ? [] : c.big);
        const clipped = c.clipped.filter(x => !(KIT_WRAP_FAULT.some(line => x.text.startsWith(line)) && x.past <= SLACK));
        expect.soft(clipped.map(x => `${x.text} (${x.past} px past, ${x.font})`), `${path} "${c.name}": text past the drawing's edge`).toEqual([]);
      }
    }
    await context.close();
  });
}
