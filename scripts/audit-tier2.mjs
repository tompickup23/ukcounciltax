/** Tier 2 page evidence. Own element bytes exclude descendants; repeat totals overlap
 * the element and SVG totals. Compare retains every old citation, link and table row,
 * checks distinct body figures and exact SVG text, and byte compares all other HTML.
 * Usage: node scripts/audit-tier2.mjs measure <dist>
 *        node scripts/audit-tier2.mjs compare <origin/main dist> <candidate dist>
 */
import {readFileSync,readdirSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {join} from 'node:path';
const [mode,...args]=process.argv.slice(2);
if(mode==='measure'&&args.length===1){
const root=args[0];
const byte=s=>Buffer.byteLength(s);
const results={};
for(const path of ['increases/index.html','council-tax/index.html']) {
 const html=readFileSync(`${root}/${path}`,'utf8');
 const dom=new JSDOM(html,{includeNodeLocations:true}); const doc=dom.window.document;
 const elements={};const attrs=new Map();const texts=new Map();
 for(const el of doc.querySelectorAll('*')) {
  const loc=dom.nodeLocation(el);if(!loc)continue;
  let size=loc.startTag?byte(html.slice(loc.startTag.startOffset,loc.startTag.endOffset)):0;
  if(loc.endTag)size+=byte(html.slice(loc.endTag.startOffset,loc.endTag.endOffset));
  for(const node of el.childNodes)if(node.nodeType===3){const l=dom.nodeLocation(node);if(l)size+=byte(html.slice(l.startOffset,l.endOffset));if(!el.closest('script,style,head')){const t=node.textContent.trim().replace(/\s+/g,' ');if(t)texts.set(t,(texts.get(t)||0)+1);}}
  elements[el.localName]=(elements[el.localName]||0)+size;
  for(const a of Object.values(loc.attrs||{})){const raw=html.slice(a.startOffset,a.endOffset);attrs.set(raw,(attrs.get(raw)||0)+1);}
 }
 const repeats=map=>[...map].filter(([,n])=>n>1).map(([value,count])=>({value,count,excessBytes:byte(value)*(count-1)})).sort((a,b)=>b.excessBytes-a.excessBytes);
 const sum=arr=>arr.reduce((a,b)=>a+b.excessBytes,0);
 const repeatedAttributes=repeats(attrs),repeatedText=repeats(texts);
 const svg=[...doc.querySelectorAll('svg')].map(el=>{const l=dom.nodeLocation(el);return byte(html.slice(l.startOffset,l.endOffset))});
 results[path]={bytes:byte(html),elementOwnBytes:Object.fromEntries(Object.entries(elements).sort((a,b)=>b[1]-a[1])),inlineSvgBytes:svg.reduce((a,b)=>a+b,0),inlineSvgCount:svg.length,repeatedAttributeExcessBytes:sum(repeatedAttributes),repeatedAttributes:repeatedAttributes.slice(0,16),repeatedTextExcessBytes:sum(repeatedText),repeatedText:repeatedText.slice(0,16),scopedAttributeBytes:[...attrs].filter(([s])=>s.startsWith('data-astro-cid-')).reduce((n,[s,count])=>n+(byte(s)+1)*count,0)};
 dom.window.close();
}
console.log(JSON.stringify(results,null,2));
}else if(mode==='compare'&&args.length===2){
const [before,after]=args;
const allowed=new Set(['council-tax/index.html','increases/index.html','wales/index.html','council-tax-2027-28/index.html']);
const files=root=>readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html')).sort();
const oldFiles=files(before),newFiles=files(after);const failures=[];const changed=[];
if(JSON.stringify(oldFiles)!==JSON.stringify(newFiles))failures.push('HTML route set changed');
for(const p of oldFiles){if(!readFileSync(join(before,p)).equals(readFileSync(join(after,p)))){changed.push(p);if(!allowed.has(p))failures.push(`Outside allowed paths: ${p}`);}}
console.log(JSON.stringify({total:oldFiles.length,identical:oldFiles.length-changed.length,changed},null,2));
const normal=s=>s.replace(/\s+/g,' ').trim();
const figures=s=>new Set([...s.matchAll(/£?[ \t\u00a0\u202f]*\d{4}\/\d{2}(?:\d{2})?|£?[ \t\u00a0\u202f]*(?:\d{1,3}(?:[,\u00a0\u202f\u2009 ]\d{3})+|\d+)(?:\.\d+)?(?:[ \t\u00a0\u202f]*%)?/g)].map(m=>m[0].trim().replace(/[\u00a0\u202f\u2009]/g,' ').replace(/^£\s+/,'£').replace(/\s+%$/,'%')));
const difference=(a,b)=>[...a].filter(x=>!b.has(x));
for(const p of changed.filter(p=>allowed.has(p))){
 const a=new JSDOM(readFileSync(join(before,p),'utf8')),b=new JSDOM(readFileSync(join(after,p),'utf8'));
 const ad=a.window.document,bd=b.window.document;
 const citations=[...ad.querySelectorAll('main .source-line:not(.record-line)')].map(n=>({text:normal(n.textContent),urls:[...n.querySelectorAll('a')].map(a=>a.getAttribute('href'))}));
 const sources=[...bd.querySelectorAll('main .source-line:not(.record-line), main [data-page-sources] p')];
 const missingCitations=citations.filter(c=>!sources.some(n=>normal(n.textContent)===c.text&&c.urls.every(u=>[...n.querySelectorAll('a')].some(a=>a.getAttribute('href')===u))));
 const links=d=>new Set([...d.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')));
 const missingLinks=difference(links(ad),links(bd));
 const svg=d=>[...d.querySelectorAll('svg text,svg title,svg desc')].map(n=>normal(n.textContent));
 const svgEqual=JSON.stringify(svg(ad))===JSON.stringify(svg(bd));
 const rows=d=>[...d.querySelectorAll('main tr')].map(n=>JSON.stringify([normal(n.textContent),[...n.querySelectorAll('a')].map(a=>a.getAttribute('href'))])).sort();
 const rowsEqual=JSON.stringify(rows(ad))===JSON.stringify(rows(bd));
 const editorial=d=>{
  const root=d.querySelector('main').cloneNode(true);
  root.querySelectorAll('script,style,template,[data-page-sources],.source-line').forEach(n=>n.remove());
  return normal(root.textContent);
 };
 const editorialTextUnchanged=editorial(ad)===editorial(bd);
 const body=d=>{
  const root=d.querySelector('main').cloneNode(true);
  root.querySelectorAll('script,style,template,svg').forEach(n=>n.remove());
  // Keep block boundaries: textContent alone joins the last date in a source
  // to the year in the next caption and invents a decimal that was never shown.
  root.querySelectorAll('address,article,aside,blockquote,br,caption,dd,div,dl,dt,fieldset,figcaption,figure,footer,form,h1,h2,h3,h4,h5,h6,header,hr,li,main,nav,ol,p,pre,section,table,tbody,td,th,thead,tr,ul').forEach(n=>{n.before('\n');n.after('\n');});
  return root.textContent;
 };
 const af=figures(body(ad)),bf=figures(body(bd));const added=difference(bf,af),lost=difference(af,bf);
 // The browser reads only these fields. Keep every band and year, including
 // missing values, and the table's completeness and caption metadata unchanged.
 let browserDataUnchanged=true;
 for(const selector of ['[data-table-data]','[data-increase-data]']){
  const oldData=ad.querySelector(selector),newData=bd.querySelector(selector);
  if(!oldData&&!newData)continue;
  if(!oldData||!newData){browserDataUnchanged=false;continue;}
  const oldJson=JSON.parse(oldData.textContent),newJson=JSON.parse(newData.textContent);
  const fields=rows=>rows.map(({slug,name,classCode,years})=>({slug,name,classCode,years}));
  const project=json=>Array.isArray(json)?fields(json):{rows:fields(json.rows),complete:json.complete,caption:json.caption};
  if(JSON.stringify(project(oldJson))!==JSON.stringify(project(newJson)))browserDataUnchanged=false;
 }

 const result={path:p,distinctFiguresBefore:af.size,distinctFiguresAfter:bf.size,added,lost,svgTextUnchanged:svgEqual,tableRowsUnchanged:rowsEqual,editorialTextUnchanged,browserDataUnchanged,oldCitationLines:citations.length,uniqueOldCitationLines:new Set(citations.map(c=>c.text)).size,missingCitations,missingLinks};
 console.log(JSON.stringify(result,null,2));
 if(added.length||lost.length||!svgEqual||!rowsEqual||!editorialTextUnchanged||!browserDataUnchanged||missingCitations.length||missingLinks.length)failures.push(`Preservation failed: ${p}`);
 a.window.close();b.window.close();
}
console.log(JSON.stringify({failures},null,2));process.exitCode=failures.length?1:0;
}else{throw new Error('Use measure <dist> or compare <baseline dist> <candidate dist>');}
