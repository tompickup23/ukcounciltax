import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {ENERGY_PAYMENT_ACCESSED, ENERGY_PAYMENT_PATH, ENERGY_PAYMENT_SOURCES} from '../src/lib/energy-payment';
import {canonicalUrl} from '../src/lib/canonical';
import {absoluteUrl} from '../src/lib/site';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const page = read('src/pages/help/household-energy-payment.astro');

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
