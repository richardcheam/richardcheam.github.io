# Experience section and professional case studies: design

Date: 2026-12-07. Branch: `experience-section`. Status: draft for Richard's approval.

## Intent

Richard now sends a one-page CV written for each job. The portfolio should carry the depth that page cannot: what he built or investigated at each employer, how he approached it, what he found, and the public evidence behind it. A recruiter skimming the site should see his professional identity first. A technical hiring manager should be able to open a case study and judge the engineering. Stable case-study URLs let the separate CV automation link straight to the relevant work.

Credibility comes before volume. A few well-evidenced pages beat many thin ones.

## Goals

- A top-level **Experience** section: an index at `/experience/` and one page per case study.
- A reusable case-study layout. The depth follows the work: the IBISC research page is long, the Paris Partners page is short.
- A homepage that leads with professional identity, and an About Me page (`/cv/`) whose experience part becomes short summaries that link to Experience.
- Project pages corrected where they no longer match the verified work (DecisionOps first).
- A public, machine-readable mapping from each contribution to its URL, for the CV project.
- A private disclosure inventory and a validation report.

## Non-goals

- No change to the CV generator, its templates or the knowledge graph.
- No new frontend framework, CMS or runtime dependency.
- No new blog posts, paper reviews or figure series.
- No merge to `master` and no push to a public branch without Richard's approval.

## Anti-goals (failure even if it builds)

- Pages that read like generic AI case studies: marketing words, decorative diagrams, badges, dashboard cards.
- Any number, chart, diagram or demonstration without a source Richard can point to.
- Results from the earlier DecisionOps workflow evaluation presented as results of the commerce assistant, or the other way round.
- A prototype described as a deployed production system.
- Internal Renault documents, screenshots, proprietary code, or figures from the apprenticeship report on the site or in git history.

## Constraints

- **Disclosure.** Richard approved describing his Renault experience publicly on 2026-12-07 ("we are not leaking any sensitive, just my experiences"). That covers what he did, how and what he found, in his own words. It does not cover internal documents, screenshots, code, or text and figures copied from the apprenticeship report. IBISC: the report is already public at `/reports/ibisc-internship-report.pdf`. ENSIIE and Paris Partners: described at the level of the current CV, plus repository facts Richard owns.
- **Facts.** Every claim is checked against the knowledge MCP, the CV on the live site, the reports, or Richard's own repositories. A claim with no source is left out and listed in the inventory.
- **Site conventions** (AGENTS.md): Node 22 via `npm run`, `npm run build` validates front matter, `site.js` reads layout class names and `data-*` attributes, one stylesheet (`main.scss`), sitemap `staticPaths`, no meta commentary on pages. Commits list Richard only, with no AI trailers. Diffs are shown before any commit.
- **Visual identity.** Keep the existing look (Porcelain tokens, constellation identity, light and dark themes). Reuse the `.case` project styles.

## Approaches considered

- **A. Experience collection plus one employer data file (chosen by Richard).** `src/data/experience.ts` holds the employers. `src/content/experience/*.mdx` holds one case study per file, pointing at its employer by key. The index, homepage block, About Me summaries, mega menu, sitemap and CV mapping are all generated from these two sources.
- **B. Case studies only, with employer details in each file's front matter.** Fewer files, but role and dates repeat across the four Renault pages and can drift. Rejected: it breaks the one-source-of-truth rule.
- **C. An "experience" type inside the Projects collection.** Least code, but it mixes employer work with independent projects, which the brief keeps apart. Rejected.

## Design

### Information architecture

Nav order: **Home | Experience | Projects | Blog | Paper Reviews | About Me**. Experience gets a mega-menu panel listing employers (newest first) with their case studies under each, generated from the data.

| Section | Holds |
|---|---|
| Experience | Professional work by employer and initiative |
| Projects | Independent projects, open source, personal research |
| Blog | Explanations and lessons |
| Paper Reviews | Critical reading of publications |
| About Me (`/cv/`) | Bio, status, education, distinctions, skills, languages, awards, activities, CV downloads once approved, contact; experience as short summaries linking to Experience |

Long-form content lives in one place only. Case studies link out to related posts and projects (for example, the inference case study to the Dual GH200 blog series) instead of repeating them.

### Data model

`src/data/experience.ts`, employers in reverse chronological order:

```ts
export const employers = [
  { key: "renault", name: "Renault Group", unit?: string, role: string, start: "2025-09", end: "2026-09",
    location: string, scope: string, domains: string[] },
  ...
] as const;
```

`experience` collection in `src/content.config.ts` (`src/content/experience/*.mdx`; the file name is the slug):

| Field | Purpose |
|---|---|
| `title` | Page title |
| `employer` | Enum of `employers` keys, so a typo fails the build |
| `order` | Order within the employer |
| `featured` | Shown on the homepage |
| `summary` | One or two sentences a recruiter understands: the problem, Richard's part, the main outcome |
| `contribution` | One line on what Richard personally did (used by the index and the CV mapping) |
| `domains`, `stack` | Technical areas and tools |
| `numbers` | Optional `{ value, label, source }`; each needs a public source |
| `links` | Optional `{ label, url }` to public material only |
| `related` | Optional internal links to posts, reviews and projects |
| `published` | Default `true`; `false` keeps a draft out of every route, menu, sitemap and the mapping |
| `cv` | Mapping block: `skills: string[]`, `short: string` (approved short description), `evidence: string[]` (public URLs) |

### Routes

- `/experience/`: index page (`src/pages/experience/index.astro`).
- `/experience/<slug>/`: case study (`src/pages/experience/[slug].astro`, layout `src/layouts/CaseStudy.astro`).
- `/experience.json`: the generated CV mapping (`src/pages/experience.json.ts`), kept out of the sitemap.

Slugs are flat and descriptive, prefixed by employer so they stay unique and readable in a CV:

| Slug | Employer | Status |
|---|---|---|
| `renault-context-aware-voice-assistant` | Renault | planned |
| `renault-long-context-llm-inference` | Renault | planned |
| `renault-speech-model-adaptation-evaluation` | Renault | planned |
| `renault-multimodal-mcp-service` | Renault | planned |
| `ibisc-learned-optimisers` | IBISC | pilot |
| `ensiie-longitudinal-health-data` | ENSIIE | planned |
| `paris-partners-project-management-app` | Paris Partners Softwares | planned, short |

GCP and Kubernetes deployment goes inside the relevant Renault pages, not a page of its own. The ENSIIE RAG component stays a section of the ENSIIE page unless the evidence turns out to support a page of its own. A slug, once published, is never renamed.

### Index page

An editorial list, not cards: for each employer, the name, role, dates and location on one line, a scope sentence, the domains as plain text, then its case studies as titled rows with their one-line `summary`. No icons, ratings or badges.

### Case-study layout (`CaseStudy.astro`)

Adapted from `Project.astro`, reusing its `.case` classes and its contents rail, so `site.js` and the stylesheet need few additions.

- Topline: "Experience", then employer, role and dates. Back link to `/experience/`.
- Title, then rows: **Problem**, **My contribution**, **Outcome** (from front matter), then links and stack.
- Optional `numbers` strip. Each figure carries its source in the label or caption.
- Body sections in MDX, used where relevant: Context and problem, My contribution, Technical approach, Evaluation and findings, Limitations, Supporting material. A short page may use only two or three.
- Footer: related posts, projects and reviews, then the next case study for the same employer.

### Homepage

Order: professional introduction, selected experience (featured case studies, generated), selected projects (current hand-maintained cards, trimmed), recent writing (generated), selected reviews (generated), contact. The hero drops "Currently at Renault" and states the current status from verified sources. Links to Experience, Projects, GitHub and contact or LinkedIn, plus CV downloads once Richard approves them.

### About Me (`/cv/`)

The route and its anchors stay. `cv.html` is split so the experience part is generated from `experience.ts`: per employer, the role line, one or two summary sentences and links to its case studies. The rest of the page stays hand-written HTML. The status line is checked.

### Projects audit

DecisionOps: compare the live page with the current DecisionOps repository on GitHub. If the repository is now the agentic commerce assistant, the page describes that as it is implemented and keeps the earlier workflow evaluation as a clearly labelled earlier stage or a separate entry, with no results mixed between the two. Khmer TTS, Khmer Verbatim ASR, Roman2Khmer, the English-to-Khmer transliterator, Embedding Diagnostics, XAI Vision Transfer and Inference Engineering are each checked for public material. Projects without it are not added. Older projects stay on `/projects/` but leave the homepage.

### CV mapping

`/experience.json` lists, for each published case study: employer, role, dates, title, `contribution`, `cv.skills`, `cv.short`, public URL and `cv.evidence`. The same data goes to Richard as a Markdown table when the pages are final. Nothing private is imported.

### Disclosure inventory

`harness/content/DISCLOSURE_REVIEW.md` (git-ignored). Every case-study claim is classed as already public and verified, approved, needs approval, or private, with its source. Only the first two classes go on pages.

### Validation

- `npm run build` and `npm test`.
- A new `node --test` file that reads the built `dist/` and checks: every experience slug has a page, the nav and mega menu link to `/experience/`, the sitemap lists every case study, and existing key routes still exist. No new dependency.
- Visual inspection with the Playwright browser at desktop and mobile widths, in light and dark themes, of the index, each case study, the homepage, `/cv/` and DecisionOps.
- A link check over `dist/`, and a grep of the diff for internal-only terms before any commit.
- An independent review subagent reads each finished page for factual precision, tone, structure and accessibility.

## Phases (Richard reviews at each checkpoint)

1. Skeleton (data, collection, routes, layout, nav, sitemap, mapping endpoint, test) plus the IBISC pilot page.
2. The four Renault pages, ENSIIE, Paris Partners.
3. Homepage and About Me.
4. Projects audit.
5. Inventory, mapping table, full validation, final report.

## Left to the builder

Exact copy, CSS details within the existing tokens, how to split `cv.html`, the test file's shape, and figures. A figure is added only when it explains something the prose cannot, and only from public data.

## Calls made by Claude (Richard to check)

- **Approach A** chosen by Richard on 2026-12-07; everything else in this section is Claude's call.
- **One branch, one PR.** All phases live on `experience-section` and merge together after Richard's final approval, so the live site never shows a half-empty Experience section. Each phase checkpoint is a localhost preview, not a merge.
- **`published` field.** The `experience` schema gets `published: boolean` (default `true`), like blog posts. An unpublished page is built nowhere: no route, menu entry, sitemap entry or mapping row.
- **Approval of copy.** Richard approves each page's text, including `cv.short`, at the checkpoint for its phase. The mapping is handed over only after the final approval.
- **DecisionOps.** `/projects/decisionops/` keeps its slug and describes the current repository: a delivery-exception assistant for online retailers (LangGraph, staff approval, measured results from the README and `docs/evaluation.md`). The earlier diagnostic-workflow evaluation becomes a clearly headed "Earlier stage" section on the same page, with its own numbers and nothing mixed between the two. The demo and live URL are marked pending in the repository, so neither is linked until they exist.

## Richard's answers (2026-12-07)

- **Renault depth:** the case studies may include results he measured himself (latency, quality scores and the like) and the names of the open models, tools and hardware he used. They are full write-ups, still in his own words and without internal documents, screenshots or code.
- **Current status:** "Available now · Paris (open to relocation) · Full-time CDI" is accurate. The homepage hero and `/cv/` use it.
- **Renault role title:** "R&D AI Engineer", with the apprenticeship shown in the dates or scope line.
