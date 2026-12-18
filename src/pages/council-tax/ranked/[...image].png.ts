import type { APIRoute } from "astro";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { palettePng } from "../../../vendor/estate-kit/dist/src/output/pngPalette.js";
import { tokens } from "../../../vendor/estate-kit/dist/src/index.js";
import type { LeagueImage } from "../../../vendor/estate-kit/dist/src/league/index.js";
import { classLeaguePages } from "../../../lib/league-data";
import { rankingClasses } from "../../../lib/ranking-page";
import { buildOg } from "../../../lib/og";

export const prerender = true;

/**
 * The ranked Band D leagues' share images (kit 0.9.0, the league part), written at build time in
 * the site's skin: the first ten on each type and region page, and each council's place and
 * figure on its either side page. Built only in the BUILD_OG=1 pass, like the other share images.
 * Each image's address carries the edition date, so a new edition gets new addresses.
 */
export function getStaticPaths() {
  if (!buildOg) return [];
  const prefix = "/council-tax/ranked/";
  return rankingClasses.flatMap((cls) => (classLeaguePages(cls)?.pages ?? []).flatMap((page) => page.images.map((image) => ({
    params: { image: image.href.slice(prefix.length).replace(/\.png$/, "") },
    props: { image },
  }))));
}

// The kit's own TrueType faces, read from the vendored copy by the working directory, as in
// src/lib/kit-charts.ts: the kit's toPng finds them from its module URL, which a bundled build moves.
const FONT_DIR = join(process.cwd(), "src", "vendor", "estate-kit", "fonts");

export const GET: APIRoute = ({ props }) => {
  const { image } = props as { image: LeagueImage };
  const fontFiles = readdirSync(FONT_DIR).filter((f) => f.endsWith(".ttf")).map((f) => join(FONT_DIR, f));
  const rendered = new Resvg(image.card.svg, {
    fitTo: { mode: "original" },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: tokens.font.sans.family },
  }).render();
  // Palette compressed, 128 colours, as the kit writes every card (toPalettePng).
  return new Response(new Uint8Array(palettePng(rendered.pixels, rendered.width, rendered.height, {})), { headers: { "Content-Type": "image/png" } });
};
