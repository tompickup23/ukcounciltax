import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {geoArea} from 'd3-geo';
import {boundaryAreas,neighbourAreas,boundarySource} from '../src/lib/boundaries';
import {drawProfileChart} from '../src/lib/kit-charts';
import {councilPages} from '../src/lib/paths';
import {cardPalette} from '../src/styles/palette';

describe('boundary provenance and shape', () => {
  it('matches every current council by exact GSS and omits unknown codes', () => {
    const areas = boundaryAreas();
    expect(areas).toHaveLength(boundarySource.count);
    expect(new Set(areas.map(f=>f.properties.LAD26CD)).size).toBe(areas.length);
    for (const {council} of councilPages()) expect(areas.some(f=>f.properties.LAD26CD === council.gss),council.slug).toBe(true);
    expect(neighbourAreas('E00000000')).toEqual([]);
  });
  it('retains the source checksum and renders the area rather than its spherical complement', () => {
    expect(createHash('sha256').update(readFileSync('data/geography/lad26-england.geojson')).digest('hex')).toBe(boundarySource.sha256);
    for (const area of boundaryAreas()) {expect(geoArea(area)).toBeGreaterThan(0); expect(geoArea(area)).toBeLessThan(1);}
    const burnley = drawProfileChart('councils/burnley/map').svg;
    // Kit 0.9.1 writes each shape once, in the desk drawing's <defs>, and places it with <use href>.
    const shapes = new Map([...burnley.matchAll(/<path id="([^"]*)" d="([^"]*)"/g)].map(([, id, d]) => [id, d]));
    const focal = shapes.get(burnley.match(/<use href="#([^"]*)"[^>]*data-ek-focus="E07000117"/)![1])!;
    const context = [...burnley.matchAll(/<use href="#([^"]*)"[^>]*data-ek-area="([^"]*)"/g)].filter(([, , code]) => code !== 'E07000117').map(([, id]) => shapes.get(id)!).join(' ');
    expect(focal.length).toBeGreaterThan(100);
    expect(focal).not.toContain('NaN');
    expect(context.length).toBeGreaterThan(100);
  });
});
function luminance(hex: string) {return hex.slice(1).match(/../g)!.map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[0.2126,0.7152,0.0722][i],0);}
function contrast(a:string,b:string){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
it('blue accent clears AA in light and dark themes', () => {
  for (const bg of ['#ffffff','#f5f6f7',cardPalette.accentWash]) expect(contrast(cardPalette.accentDeep,bg)).toBeGreaterThan(4.5);
  for (const bg of [cardPalette.ground,'#122838']) expect(contrast(cardPalette.accentBright,bg)).toBeGreaterThan(4.5);
});
