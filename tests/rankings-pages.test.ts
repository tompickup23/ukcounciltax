import {councilPages} from '../src/lib/paths';
import {classFor} from '../src/lib/rankings';
import {existsSync, readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {rankingClasses} from '../src/lib/ranking-page';
const read = (path:string) => readFileSync(`dist${path}index.html`,'utf8');
const text = (html:string) => html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').replace(/&#39;|&#x27;/g,"'").replace(/&amp;/g,'&').trim();
const rows = (html:string) => [...(html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/)?.[1] ?? '').matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].map(r=>r[0]);
// The class pages draw the kit's league part (kit 0.9.0): one row per council, id="council-<slug or GSS>".
const leagueRows = (html:string) => [...html.matchAll(/<tr id="council-[^"]+"[\s\S]*?<\/tr>/g)].map(r=>r[0]);
// A row's printed rank on a measure (0 area or the county's own, 1 own share): "21" or "=21" for a shared place.
const rank = (row:string, i:number) => { const m = row.match(new RegExp(`data-i="${i}" data-rk="(\\d+)"[^>]*><span class="ek-lt-rn">(<span aria-hidden="true">=</span>)?`)); return m ? `${m[2] ? '=' : ''}${m[1]}` : null; };

describe.skipIf(!existsSync('dist/council-tax/ranked/index.html'))('built class ranking pages', () => {
  it('has six pages, exact class counts, one matching heading and resolving profile links', () => {
    for (const [index,cls] of rankingClasses.entries()) {
      const html=read(`/council-tax/ranked/${cls.slug}/`);
      expect(leagueRows(html)).toHaveLength([164,63,36,33,21][index]);
      const headings=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)]; expect(headings).toHaveLength(1);
      expect(text(headings[0][1])).toBe(text(html.match(/<title>(.*?)<\/title>/)![1]).replace(' | UK Council Tax',''));
      expect(text(html).toLowerCase()).not.toMatch(/\b(?:cheapest|most expensive|best|worst)\b/);
      for(const link of html.matchAll(/href="(\/councils\/[^"#]+\/)(?:#[^"]*)?"/g)) expect(existsSync(`dist${link[1]}index.html`)).toBe(true);
    }
    const index=read('/council-tax/ranked/'); expect(rows(index)).toHaveLength(5); expect([...index.matchAll(/<h1\b/g)]).toHaveLength(1);
  });
  it('prints unitary extremes, the tied positions and Lewes with its published note', () => {
    // Replaces the old table's "21= Havant ... 116=" text: the league part prints a shared place
    // as "=21" with "(shared)" for a screen reader; the positions are the same (tests/league-ranks.test.ts).
    const unitary=leagueRows(read('/council-tax/ranked/unitary-authorities/'));
    expect(rank(unitary[0],0)).toBe('1'); expect(text(unitary[0])).toMatch(/Windsor and Maidenhead.*1,952\.62/);
    expect(rank(unitary.at(-1)!,0)).toBe('63'); expect(text(unitary.at(-1)!)).toMatch(/Dorset.*2,765\.02/);
    const shire=leagueRows(read('/council-tax/ranked/shire-districts/'));
    expect(text(shire[20])).toContain('Havant'); expect([rank(shire[20],0),rank(shire[20],1)]).toEqual(['=21','=116']);
    expect(text(shire[21])).toContain('Rushmoor'); expect([rank(shire[21],0),rank(shire[21],1)]).toEqual(['=21','=116']);
    expect(rank(shire[22],0)).toBe('23');
    expect(text(shire.at(-1)!)).toContain('Lewes'); expect(rank(shire.at(-1)!,0)).toBe('164'); expect(text(shire.at(-1)!)).toContain('Note ad');
    expect(text(shire.at(-1)!)).toContain('pending approval subject to a full council decision on 26 March 2026');
    for(const [index,cls] of rankingClasses.entries()) {
      const html=read(`/council-tax/ranked/${cls.slug}/`);
      const noted=new Set([...html.matchAll(/id="note-([^-]+)-[^" ]+"/g)].map(match=>match[1]));
      expect(noted.size).toBe([6,6,2,0,2][index]);
    }
  });
});

describe.skipIf(!existsSync('dist/council-tax/ranked/index.html'))('profile class positions', () => {
  it('links every billing profile to its own class exactly once', () => {
    for(const {council,tax} of councilPages()) {
      const html=read(`/councils/${council.slug}/`);
      expect([...html.matchAll(/data-class-position/g)]).toHaveLength(1);
      expect(html).toContain(`/council-tax/ranked/${classFor(tax.classCode)!.slug}/`);
    }
  });
  it('prints the profile anchors and the generic source note clause', () => {
    expect(text(read('/councils/burnley/'))).toContain('130th of 164 for area Band D and 160th of 164');
    const havant=text(read('/councils/havant/')); expect(havant).toContain('joint 21st of 164'); expect(havant).toContain('joint 116th of 164');
    // W9: the ledger row under the H1 repeats the area position, so the page prints it three times (area and own in the compare section, area in the ledger).
    expect(text(read('/councils/windsor-and-maidenhead/')).match(/1st of 63/g)).toHaveLength(3);
    expect(text(read('/councils/lewes/'))).toContain('MHCLG publishes a note on this figure');
  });
});
