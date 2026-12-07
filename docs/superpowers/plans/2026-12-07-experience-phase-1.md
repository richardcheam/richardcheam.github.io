# Experience section, phase 1 (skeleton and IBISC pilot) implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the Experience section's data, routes, layout, navigation, sitemap entries, CV mapping endpoint and tests, then publish one case study (IBISC learned optimisers) as the pilot Richard reviews on localhost.

**Architecture:** Employers live in `src/data/experience.ts`. Case studies are MDX in a new `experience` content collection whose `employer` field is an enum of employer keys. Pure helpers in `src/lib/experience.ts` (no `astro:content` import, so `node --test` can load them) do grouping, URLs and the CV mapping. Astro routes and a `CaseStudy.astro` layout, adapted from `Project.astro`, render everything.

**Tech Stack:** Astro 7 content collections with MDX, plain SCSS in `src/styles/main.scss`, `node --test` (Node 22 type stripping) for tests, and the Playwright MCP for visual checks.

**Spec:** `docs/superpowers/specs/2026-12-07-experience-section-design.md`

Phases 2–5 (the remaining case studies, homepage and About Me, projects audit, final validation) each get their own plan after Richard reviews this phase.

## Global Constraints

- Run all npm commands through `npm run …`. Before any `npm install`, run `export PATH="$PWD/node_modules/node/bin:$PATH"`. Add no new dependencies.
- Work on branch `experience-section`. Never push or merge. Commits only after Richard has seen the diff. No `Co-Authored-By` or AI attribution in commits.
- Before each commit, run `git status` and stage only this task's files (`AGENTS.md` is untracked and is not part of this work).
- Renault role title: "R&D AI Engineer". Status: "Available now · Paris (open to relocation) · Full-time CDI".
- Published slugs never change: `ibisc-learned-optimisers`, and the planned ones listed in the spec.
- No marketing words ("cutting-edge", "seamless", "leveraging", "state-of-the-art" unless sourced). No meta commentary on pages (evidence labels, "how this was written"). Every number comes from a source listed in the task.
- Reuse the `.case` classes and the existing tokens. No new gradients, badges, icons or cards.
- `harness/` is git-ignored and never copied into `public/`.

## Review Focus

1. **An unpublished case study (`published: false`)** must not appear anywhere: route, index, mega menu, sitemap or `/experience.json`. Pinned in Task 1 (helper test) and Task 4 (dist test).
2. **An employer with no published case studies** (Renault, ENSIIE and Paris Partners during phase 1) still appears on `/experience/` with its role line and scope, and has no empty list markup. Pinned in Task 3.
3. **The mega menu still opens on keyboard focus and touch** with a fourth trigger, because `site.js` builds its trigger and panel lists from `data-mega-target` and `data-mega-panel`. Checked visually in Task 4.
4. **The mobile layout at 375 px:** the `.case` grid collapses (existing rule), and the index rows wrap without horizontal scroll. Checked visually in Task 5.
5. **`/experience.json` must use absolute URLs** (`https://richardcheam.github.io/experience/<slug>/`) so the CV project can use them directly. Pinned in Task 1.

---

### Task 1: Employer data, collection schema and pure helpers

**Files:**
- Create: `src/data/experience.ts`
- Create: `src/lib/experience.ts`
- Modify: `src/content.config.ts` (add the `experience` collection and export it)
- Modify: `src/lib/content.ts` (add `publishedExperience`)
- Test: `tests/experience.test.ts`

**Interfaces:**
- Produces:
  - `type Employer = { key: string; name: string; unit?: string; role: string; start: string /* YYYY-MM */; end: string; location: string; scope: string; domains: string[] }`
  - `employers: Employer[]` in reverse chronological order, with keys `renault`, `ibisc`, `ensiie`, `paris-partners`.
  - `experienceUrl(slug: string): string` returns `/experience/<slug>/`.
  - `dateRange(e: Employer): string`, for example `"Sep 2025 – Sep 2026"` (en dash with spaces).
  - `groupByEmployer<T extends { id: string; data: { employer: string; order: number } }>(entries: T[]): { employer: Employer; studies: T[] }[]` returns every employer in `employers` order, each with its studies sorted by `order`. Employers with none get `studies: []`.
  - `cvMapping(entries, siteUrl: string): CvRow[]`, where `CvRow = { employer: string; role: string; dates: string; title: string; contribution: string; skills: string[]; short: string; url: string; evidence: string[] }` and `url` is absolute.
  - `publishedExperience(): Promise<CollectionEntry<"experience">[]>` in `src/lib/content.ts`, filtering `data.published`.

- [ ] **Step 1: Write the failing tests** in `tests/experience.test.ts`, importing from `../src/lib/experience.ts` and `../src/data/experience.ts`:
  - `employers are newest first`: the `start` values are in descending order, and the keys are `["renault","ibisc","ensiie","paris-partners"]`.
  - `renault uses the approved title`: `employers[0].role === "R&D AI Engineer"`.
  - `groupByEmployer keeps empty employers and sorts by order`: given two fake `ibisc` entries with `order` 2 and 1, the result has length 4, `ibisc` studies' ids are in order `[order1, order2]`, and `renault.studies` is `[]`.
  - `cvMapping builds absolute urls`: one fake entry `{id:"ibisc-learned-optimisers", data:{employer:"ibisc", title:"T", contribution:"C", cv:{skills:["JAX"], short:"S", evidence:["https://x"]}}}` with `siteUrl` `"https://richardcheam.github.io"` gives `url === "https://richardcheam.github.io/experience/ibisc-learned-optimisers/"` and `role === "Deep Learning Research Intern"`.
  - `dateRange formats months`: `dateRange({start:"2025-05", end:"2025-09", …})` is `"May 2025 – Sep 2025"`.

- [ ] **Step 2: Run them and confirm they fail.** Run `npm test`. Expected: FAIL, module `src/lib/experience.ts` not found.

- [ ] **Step 3: Write `src/data/experience.ts`.** Copy these values from `/cv/` and the knowledge MCP. Keep `scope` to one sentence of plain description.
  - `renault`: name "Renault Group", unit "Upstream Innovation & Emerging Technologies", role "R&D AI Engineer", 2025-09 → 2026-09. For location, confirm in the knowledge MCP (`role:renault-ai-engineer-apprentice`) or the apprenticeship report's title page. Write "Guyancourt, France" only if that is confirmed, otherwise "Île-de-France, France". Scope mentions apprenticeship, speech AI, LLM inference and multimodal assistants.
  - `ibisc`: "IBISC Laboratory", role "Deep Learning Research Intern", 2025-05 → 2025-09. Location from the report title page (`public/reports/ibisc-internship-report.pdf`).
  - `ensiie`: "ENSIIE", "Data Science Research Intern", 2024-06 → 2024-08. Location from the knowledge MCP.
  - `paris-partners`: "Paris Partners Softwares", "Full Stack Web Application Developer", 2023-05 → 2023-07. Location from the knowledge MCP.

  Record any value you could not verify in `harness/content/DISCLOSURE_REVIEW.md` (create it) rather than guessing.

- [ ] **Step 4: Write `src/lib/experience.ts`** with the helpers above. It imports only `../data/experience`, so tests can load it.

- [ ] **Step 5: Add the collection** to `src/content.config.ts`, with base `./src/content/experience` and pattern `**/*.{md,mdx}`:

```ts
schema: z.object({
  title: z.string(),
  employer: enumOf(employers.map((e) => e.key)),
  order: z.number(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  summary: z.string(),
  problem: z.string(),
  contribution: z.string(),
  outcome: z.string(),
  domains: z.array(z.string()).default([]),
  stack: z.string(),
  numbers: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  related: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  cv: z.object({ skills: z.array(z.string()), short: z.string(), evidence: z.array(z.string()).default([]) }),
})
```

  Then add `experience` to `collections`, and add `publishedExperience()` to `src/lib/content.ts`.

- [ ] **Step 6: Run the tests and confirm they pass.** Run `npm test`. Expected: all tests pass, including the 5 new ones.

- [ ] **Step 7: Show the diff to Richard, then commit** `src/data/experience.ts src/lib/experience.ts src/content.config.ts src/lib/content.ts tests/experience.test.ts` with the message "Add experience data and collection".

### Task 2: Case-study layout and route

**Files:**
- Create: `src/layouts/CaseStudy.astro`
- Create: `src/pages/experience/[slug].astro`
- Modify: `src/styles/main.scss` (append a short `.case--experience` block next to the `.case` rules at about line 3879)

**Interfaces:**
- Consumes: `publishedExperience()`, `employers`, `experienceUrl`, `dateRange` from Task 1.
- Produces: `CaseStudy.astro` with props `{ study: CollectionEntry<"experience">; headings: MarkdownHeading[] }`. The rendered root is `<div class="case case--experience" data-case>`.

- [ ] **Step 1: Write `CaseStudy.astro` by adapting `src/layouts/Project.astro`.** Same rail, contents-highlight script and `.case__*` classes, with these changes:
  - The topline shows "Experience", then `employer.name · role · dateRange`.
  - The rows are Problem, My contribution, Outcome (`data.problem`, `data.contribution`, `data.outcome`), then Links (only if there are any) and Stack.
  - The rail's back link is "← All experience" to `/experience/`.
  - After the body, a "Related" list renders `data.related` (only if there are any).
  - The next link goes to the next published study of the same employer, and is left out if there is none.
  - `<Base>` gets `title={data.title}`, `description={data.summary}`.

- [ ] **Step 2: Write `src/pages/experience/[slug].astro`.** Its `getStaticPaths` comes from `publishedExperience()`, mirroring `src/pages/projects/[slug].astro`.

- [ ] **Step 3: Check it builds with a placeholder.** Temporarily add `src/content/experience/ibisc-learned-optimisers.mdx` with minimal valid front matter and one `## Context` heading. Run `npm run build`. Expected: the build succeeds and `dist/experience/ibisc-learned-optimisers/index.html` exists. Keep the file; Task 5 replaces its content.

- [ ] **Step 4: Show the diff, then commit** with the message "Add the case-study layout and route".

### Task 3: Experience index page

**Files:**
- Create: `src/pages/experience/index.astro`
- Modify: `src/styles/main.scss` (an `.exp-index` block: rule-separated employer sections, with no cards)

**Interfaces:**
- Consumes: `groupByEmployer`, `dateRange`, `experienceUrl`, `publishedExperience`.

- [ ] **Step 1: Write the page** with `<Base title="Experience" description=…>`. It has a short intro paragraph (two sentences: what the section holds and that case studies explain the problem, Richard's contribution and findings). Then, for each employer group:
  - an `h2` with the employer name;
  - a meta line "role · dates · location";
  - the scope sentence;
  - the domains joined with " · ";
  - an `<ol>` of studies (title linked, then `summary`) only when `studies.length > 0`.

- [ ] **Step 2: Build and check the empty-employer case.** Run `npm run build`, then `grep -c '<ol' dist/experience/index.html`. Expected: `1` (only IBISC has studies). `grep -c 'R&amp;D AI Engineer' dist/experience/index.html` gives at least `1`.

- [ ] **Step 3: Show the diff, then commit** with the message "Add the experience index".

### Task 4: Navigation, mega menu, sitemap, CV mapping endpoint and dist tests

**Files:**
- Modify: `src/layouts/Base.astro` (nav item and mega panel)
- Modify: `src/pages/sitemap.xml.ts`
- Create: `src/pages/experience.json.ts`
- Test: `tests/experience-dist.test.ts`
- Modify: `package.json` (only if `npm test` must stay runnable before a build; see Step 2)

**Interfaces:**
- Consumes: `groupByEmployer`, `cvMapping`, `publishedExperience`, `site.url`.

- [ ] **Step 1: Write the failing dist tests** in `tests/experience-dist.test.ts`. They read files under `dist/` and skip with `t.skip("run npm run build first")` if `dist/index.html` is missing.
  - `nav links to experience first`: in `dist/index.html`, the first `class="site-nav__item"` has `href="/experience/"` and `data-mega-target="experience"`, and a `data-mega-panel="experience"` exists.
  - `sitemap lists the index and every case study`: `dist/sitemap.xml` contains `https://richardcheam.github.io/experience/` and `…/experience/ibisc-learned-optimisers/`.
  - `mapping endpoint is valid json with absolute urls`: `JSON.parse(dist/experience.json)` is an array, and each `url` starts with `https://richardcheam.github.io/experience/`.
  - `unpublished studies stay out`: for every `.mdx` in `src/content/experience/` whose front matter contains `published: false`, its slug is absent from `dist/sitemap.xml`, `dist/experience.json` and `dist/experience/index.html`.
  - `existing routes still exist`: `dist/{index,blog/index,projects/index,paper-reviews/index,cv/index,contact/index,projects/decisionops/index}.html` all exist.

- [ ] **Step 2: Run `npm run build && npm test`.** Expected: the new tests FAIL (no nav item, sitemap entry or JSON). `npm test` without a build must still exit 0 because of the skip.

- [ ] **Step 3: Update `Base.astro`.** Add `<a class="site-nav__item" href="/experience/" data-mega-target="experience" aria-haspopup="true" aria-expanded="false">Experience</a>` before Projects. Add a `<section class="mega-panel" data-mega-panel="experience">` with:
  - a root link "All experience";
  - one `mega-col` per employer, showing its name as `h3`, role and dates as a small line, and its studies as links. Employers with no published studies show only the name and role line.

- [ ] **Step 4: Update `sitemap.xml.ts`.** Add `"/experience/"` to `staticPaths`, and append every published study's `experienceUrl`. Update the comment to say that experience case studies are listed automatically and that `/experience.json` is left out.

- [ ] **Step 5: Write `src/pages/experience.json.ts`.** An `APIRoute` that returns `JSON.stringify(cvMapping(await publishedExperience(), site.url), null, 2)` with `Content-Type: application/json; charset=utf-8`.

- [ ] **Step 6: Run `npm run build && npm test`.** Expected: all tests pass.

- [ ] **Step 7: Check the menu visually.** Start `npm run dev` in the background. With the Playwright MCP at 1280×800, hover over and tab to "Experience", then take screenshots in light and dark themes (the theme is toggled through the existing control). Expected: the panel opens, focus moves into it, and Escape and focus-out close it. At 375×812, the nav does not overflow.

- [ ] **Step 8: Show the diff, then commit** with the message "Add Experience to the navigation, sitemap and CV mapping".

### Task 5: IBISC learned-optimisers case study (pilot content)

**Files:**
- Modify: `src/content/experience/ibisc-learned-optimisers.mdx` (replace the placeholder)
- Create or modify: `harness/content/DISCLOSURE_REVIEW.md` (git-ignored)

**Sources, the only ones allowed:**
- `public/reports/ibisc-internship-report.pdf` (public; read it in full).
- The `/cv/` IBISC bullets: VeLO matched or exceeded tuned conventional optimisers on three of four vision datasets; PHN with learned optimisation improved Pareto-front quality on dSprites relative to Adam, at higher training cost.
- The knowledge MCP records for `hparams-search` and VeLO (`search_knowledge "VeLO"`, `"Pareto hypernetwork"`), used only where they agree with the report.
- Richard's local research repositories, for implementation facts (frameworks, models, datasets), not copied code.

- [ ] **Step 1: Read the report and list the facts you will use** in `DISCLOSURE_REVIEW.md` under "ibisc-learned-optimisers". For each, give the claim, the report page or section, and the class "already public and verified".

- [ ] **Step 2: Write the front matter.**
  - `employer: ibisc`, `order: 1`, `featured: true`.
  - `summary`: two sentences a recruiter understands.
  - `problem`, `contribution`, `outcome`: one sentence each, from the report.
  - `domains`, for example "Optimisation · Multi-objective learning · Deep learning".
  - `stack`: only tools the report or repositories confirm, for example JAX, Flax and Optax.
  - `numbers`: at most 3, each from the report with its conditions in the label.
  - `links`: `{ label: "Internship report (PDF)", url: "/reports/ibisc-internship-report.pdf" }`, plus public repository links only if `gh repo view richardcheam/<name>` confirms the repository is public.
  - `related`: posts that exist on the site, such as `/blog/foundations-optimisers/` (check that the file exists).
  - `cv`: `skills`, a `short` sentence of at most 25 words, and `evidence` (absolute public URLs).

- [ ] **Step 3: Write the body.** Use these `##` sections: Context and problem, My contribution, Technical approach, Evaluation and findings, Limitations, Supporting material.
  - Cover the VeLO comparison against tuned baselines (which datasets and models, and how the tuning was done), the PHN extension and what Pareto-front quality was measured with, and the computational cost trade-off.
  - Write in the first person where it clarifies Richard's own part, and say which parts were the lab's (the supervisor's setup, existing code).
  - Limitations: what was not tested, plus scale and compute limits, proportionate.
  - At most one figure, and only if a public number set from the report makes a comparison clearer as a small inline SVG table or chart with metric, units, conditions and "Source: internship report, §x" in the caption. Otherwise use a Markdown table.
  - No marketing words, no meta commentary, display math only with `$$` on its own lines, and no `{`, `}` or `<` in prose.

- [ ] **Step 4: Build.** Run `npm run build && npm test`. Expected: both pass.

- [ ] **Step 5: Run an independent review.** Send a fresh subagent the rendered page text (`dist/experience/ibisc-learned-optimisers/index.html`, stripped of tags), the report PDF path and the spec's writing standards. Ask it to list (a) any claim not supported by the report, (b) any number whose conditions are missing, (c) marketing or meta language, (d) structure problems. Fix every confirmed item.

- [ ] **Step 6: Inspect it visually.** With the Playwright MCP at 1280×800 and 375×812, in light and dark themes, screenshot `/experience/` and `/experience/ibisc-learned-optimisers/`. Expected: no horizontal scroll, readable rows and numbers, a working contents rail on desktop and readable contrast in both themes.

- [ ] **Step 7: Show the diff, then commit** only the `.mdx` file (`harness/` stays ignored) with the message "Add the IBISC learned-optimisers case study".

### Task 6: Phase 1 checkpoint

- [ ] **Step 1:** Run `npm run build && npm test`. Expected: both pass.
- [ ] **Step 2:** Run `git diff master --stat`, and grep the full diff for internal-only terms: `grep -n -i -E 'confidential|internal only|NDA|password|token' $(git diff master --name-only)`. Expected: no matches in content files.
- [ ] **Step 3:** Start `npm run dev` and give Richard the localhost URLs (`/experience/`, `/experience/ibisc-learned-optimisers/`, `/experience.json`) and the screenshots. Ask him to approve the layout and the pilot's tone before the phase 2 plan.
