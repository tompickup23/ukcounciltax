import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {ENERGY_PAYMENT_ACCESSED, ENERGY_PAYMENT_PATH, ENERGY_PAYMENT_SOURCES} from '../src/lib/energy-payment';
import {canonicalUrl} from '../src/lib/canonical';
import {absoluteUrl} from '../src/lib/site';
import {longDate} from '../src/lib/sources';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const page = read('src/pages/help/household-energy-payment.astro');
const built = join(process.cwd(), 'dist', 'help', 'household-energy-payment', 'index.html');

describe('the Household Energy Payment page', () => {
  it('cites only official pages, none dated after the day they were read', () => {
    for (const source of Object.values(ENERGY_PAYMENT_SOURCES)) {
      expect(new URL(source.url).hostname).toMatch(/(^|\.)(gov\.uk|gov\.scot|gov\.wales)$/);
      if (source.date) expect(source.date <= ENERGY_PAYMENT_ACCESSED, source.title).toBe(true);
    }
    for (const key of Object.keys(ENERGY_PAYMENT_SOURCES)) expect(page, key).toContain(`{S.${key}.url}`);
  });

  it('answers in the agreed order and says it is not a council tax cut', () => {
    const ids = [...page.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(['who-gets-it', 'no-direct-debit', 'how-it-shows', 'bands-e-to-h', 'what-it-does-not-change', 'dates', 'other-nations']);
    expect(page).toContain('not a cut in council tax');
  });

  it('is its own canonical', () => {
    expect(canonicalUrl(ENERGY_PAYMENT_PATH)).toBe(absoluteUrl(ENERGY_PAYMENT_PATH));
  });
});

describe.runIf(existsSync(built))('the built pages', () => {
  it('carry a dated source line in every section', () => {
    const html = readFileSync(built, 'utf8');
    const main = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)![1];
    const sections = main.split(/<h2\b/).slice(1);
    expect(sections).toHaveLength(7);
    for (const section of sections) expect(section).toMatch(/class="source-line"[\s\S]*?Accessed 25 December 2026/);
    expect(main).toContain(`Accessed ${longDate(ENERGY_PAYMENT_ACCESSED)}`);
    // Every £ amount is one the scheme's own pages print.
    expect(new Set(main.match(/£[\d,.]+(?: (?:million|billion))?/g))).toEqual(new Set(['£100', '£100 million']));
  });

  it('link to it from the help page and bands A to D, and from no other band', () => {
    const link = `href="${ENERGY_PAYMENT_PATH}"`;
    expect(read('dist/help/index.html')).toContain(link);
    for (const band of ['a', 'b', 'c', 'd']) expect(read(`dist/council-tax/band-${band}/index.html`), band).toContain(link);
    for (const band of ['e', 'f', 'g', 'h']) expect(read(`dist/council-tax/band-${band}/index.html`), band).not.toContain(link);
  });
});
