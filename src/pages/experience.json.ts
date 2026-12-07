import type { APIRoute } from "astro";
import { site } from "../data/site";
import { publishedExperience } from "../lib/content";
import { cvMapping } from "../lib/experience";

// Public mapping from each published case study to its stable URL, for the CV project.
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(cvMapping(await publishedExperience(), site.url), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
