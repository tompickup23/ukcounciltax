import type { APIRoute } from "astro";
import { toPalettePng } from "../../../vendor/estate-kit/dist/src/output/png.js";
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

export const GET: APIRoute = ({ props }) => {
  const { image } = props as { image: LeagueImage };
  return new Response(new Uint8Array(toPalettePng(image.card.svg)), { headers: { "Content-Type": "image/png" } });
};
