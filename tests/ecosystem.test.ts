import {describe, it, expect} from 'vitest';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {loadRegistry, sisterLinks, contextLinks, demographicsPages, constituencyLinks, ECOSYSTEM_KEYS, ecosystemSnapshot, inSnapshot} from '../src/lib/registry';
import {SISTER_SITE_LINKS} from '../src/lib/sister-sites';
import {snapshotProblems, MAX_SNAPSHOT_AGE_DAYS} from '../scripts/check-ecosystem.mjs';
import townsData from '../data/towns/constituencies.json';

const HELD = ['asylumstats.co.uk', 'ukpubliccontracts.co.uk', 'ukfoodhygiene.co.uk/councils/'];
const inAnySnapshot = (url: string) => ECOSYSTEM_KEYS.some(key => inSnapshot(key, url));

describe('sister links', () => {
  const councils = Object.values(loadRegistry().councils);
  const councilLinks = councils.flatMap(c => [...contextLinks(c), ...sisterLinks(c), ...demographicsPages(c)]);
  const seatLinks = Object.values(townsData.constituencies).flatMap(c => constituencyLinks(c.slug));
  const footer = SISTER_SITE_LINKS.map(s => ({url: s.url}));
  const all = [...councilLinks, ...seatLinks, ...footer];

  it('every rendered sister link is in a saved sitemap', () => {
    for (const link of all) expect(inAnySnapshot(link.url), link.url).toBe(true);
  });

  it('no link points at a held destination', () => {
    for (const link of all) for (const held of HELD) expect(link.url, link.url).not.toContain(held);
  });

  it('the population pyramid and change pages sit beside each UK Demographics place link', () => {
    const withPlace = councils.filter(c => sisterLinks(c).some(l => l.site === 'ukdemographics'));
    expect(withPlace.length).toBeGreaterThan(0);
    for (const c of withPlace) expect(demographicsPages(c).map(p => p.name)).toEqual(['Population pyramid', 'Population change']);
  });

  it('constituency links use the UK Places slug on both sites', () => {
    const [code, c] = Object.entries(townsData.constituencies)[0];
    expect(code).toMatch(/^E14/);
    expect(constituencyLinks(c.slug).map(l => l.url)).toEqual([
      `https://ukelections.co.uk/seats/parliament/${c.slug}/`,
      `https://ukdemographics.co.uk/constituencies/${c.slug}/`,
    ]);
    expect(constituencyLinks('no-such-seat')).toEqual([]);
  });
});

describe('sitemap snapshots', () => {
  it('each snapshot records its files with sha256', () => {
    for (const key of ECOSYSTEM_KEYS) {
      const snap = ecosystemSnapshot(key);
      expect(snap.files?.length, key).toBeGreaterThan(0);
      for (const f of snap.files!) {
        expect(new URL(f.url).origin, key).toBe(snap.origin);
        expect(f.sha256, key).toMatch(/^[0-9a-f]{64}$/);
      }
    }
  });

  it(`the build gate passes today and fails past ${MAX_SNAPSHOT_AGE_DAYS} days`, () => {
    const dir = join(process.cwd(), 'data/ecosystem');
    const oldest = ECOSYSTEM_KEYS.map(k => ecosystemSnapshot(k).checked!).sort()[0];
    const limit = new Date(Date.parse(oldest) + MAX_SNAPSHOT_AGE_DAYS * 86_400_000).toISOString().slice(0, 10);
    const after = new Date(Date.parse(limit) + 86_400_000).toISOString().slice(0, 10);
    expect(snapshotProblems(dir, limit)).toEqual([]);
    expect(snapshotProblems(dir, after).length).toBeGreaterThan(0);
  });

  it('the build gate refuses a snapshot whose refresh failed', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eco-'));
    writeFileSync(join(dir, 'x-sitemap.json'), JSON.stringify({origin: 'https://x', checked: '2026-12-02', urls: ['https://x/'], error: 'HTTP 403'}));
    expect(snapshotProblems(dir, '2026-12-02')).toHaveLength(1);
  });
});
