/** The CSV of each chart too long to carry in its link (src/lib/chart-csv.ts). */
import type {APIRoute} from 'astro';
import {csvFiles} from '../../../lib/chart-csv';
export const prerender = true;
export function getStaticPaths() {
  return csvFiles().map(({name, body}) => ({params: {name: name.replace(/\.csv$/, '')}, props: {body}}));
}
export const GET: APIRoute = ({props}) => new Response((props as {body: string}).body, {headers: {'Content-Type': 'text/csv; charset=utf-8'}});
