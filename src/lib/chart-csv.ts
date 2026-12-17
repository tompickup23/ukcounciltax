/**
 * "Download the data (CSV)" under every kit chart that has rows (kit 0.8.0, Tom's decision K2
 * of 17 December 2026, which reverses this site's earlier "no data file"). The kit carries a
 * small file in the link itself as a data URI; a file over its 8 KB limit is written by the
 * build to /data/charts/<name>.csv (src/pages/data/charts/[name].csv.ts) and the link points
 * there. The file is the chart's table twin, header row first, the source line last.
 */
import { chartCsvFile, csvDataUri, csvName, type ChartOutput } from "../vendor/estate-kit/dist/src/index.js";
import { areaMap, rankedBars, positionStrip } from "../vendor/estate-kit/dist/src/index.js";
import { classChartNames, classChartOptions, englandMapOptions, increaseChartNames, increaseChartOptions } from "./kit-charts";
import { stripName, stripOutput, stripScopes } from "./towns-figures";

export const CSV_DIR = "/data/charts/";

/** The ChartFigure csv option for a chart: the data URI when it fits, else the written file. */
export function csvOption(out: Pick<ChartOutput, "csv">, name: string): { name: string; href?: string } {
  return csvDataUri(out) ? { name } : { name, href: `${CSV_DIR}${csvName(name)}` };
}

/** Every chart drawn on a page whose CSV is too long for its link, with the name the page uses. */
function charts(): { name: string; out: ChartOutput }[] {
  return [
    { name: "england-area-band-d", out: areaMap(englandMapOptions()) },
    ...increaseChartNames().map((name) => ({ name, out: rankedBars(increaseChartOptions(name)) })),
    ...classChartNames().map((name) => ({ name, out: positionStrip(classChartOptions(name)) })),
    ...stripScopes().map((scope) => ({ name: `spread-${stripName(scope)}`, out: stripOutput(scope).out })),
  ];
}

/** The files the build writes: only charts over the inline limit. */
export function csvFiles(): { name: string; body: string }[] {
  return charts().filter(({ out }) => !csvDataUri(out)).map(({ name, out }) => chartCsvFile(out, name));
}
