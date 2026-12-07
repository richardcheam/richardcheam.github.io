# Experience section, phase 2 (remaining case studies) implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Write the six remaining case studies: four for Renault, one for ENSIIE and one for Paris Partners. Each is verified against its sources and published under the existing experience collection.

**Architecture:** No new code. Each case study is one MDX file in `src/content/experience/` using the schema and layout from phase 1. Facts come from a fact sheet per study in the git-ignored `harness/content/facts/`. A research subagent builds each sheet from local sources with file and line references. Claude writes the page from the sheet, and an independent reviewer subagent checks the page against the sheet's sources.

**Tech Stack:** Astro MDX, the `experience` collection, `npm run build`, `npm test`, the Playwright MCP.

**Spec:** `docs/superpowers/specs/2026-12-07-experience-section-design.md`

## Global Constraints

- **Format:** follow `src/content/experience/ibisc-learned-optimisers.mdx`.
  - One-sentence Problem / My contribution / Outcome rows.
  - At most 3 `numbers`, each value short enough for one line.
  - Sections: The problem, What I did, How it works, Results, Limitations, Sources.
  - Bold-led bullets of one or two lines, with tables where results are tabular.
  - A small engineering study (Paris Partners) may drop sections.
- **Renault disclosure** (Richard, 2026-12-07):
  - Allowed: his own work, his measured results, and the names of open models, tools and hardware.
  - Not allowed: internal documents, screenshots, proprietary code, or text and figures copied from the apprenticeship report; write in our own words.
  - Leave out: internal product names, colleague names and partner names.
- **Facts:** every number and claim must trace to a fact-sheet line with a source path and line or section. Unknown facts are left out and listed in `harness/content/DISCLOSURE_REVIEW.md`.
- **Prototypes:** never describe a prototype as deployed to production. Say "prototype", "internal demo" or "internal service" as the source states it.
- Role title "R&D AI Engineer". No marketing words. No meta commentary.
- Commits only after Richard's checkpoint review, authored by Richard alone, with no AI trailers. `AGENTS.md` stays out of commits.

## Review Focus

1. **Overlapping Renault work.** A claim that appears in two case studies (the TTS evaluation framework sits between "assistant" and "speech adaptation"). Each fact has one home; the other page links to it through `related`.
2. **Throughput gains.** A 32–82% figure must keep its conditions: workload, baseline, hardware, and what "serving profile" means. If the conditions are missing, the number is dropped.
3. **Existing blog posts.** The Dual GH200 blog series already covers the inference work. The case study links to it instead of repeating it, and must not contradict it.
4. **Thin sources.** For Paris Partners and the ENSIIE RAG component, if the sources are thin, write less; no padding.
5. **Phones.** Tables with many columns must scroll inside their wrapper at 375 px, with no page-level overflow (checked in phase 1, re-checked per page).

---

### Task 1: Fact sheets (parallel research)

**Files:** Create `harness/content/facts/<slug>.md` for each slug below (git-ignored).

| Slug | Sources |
|---|---|
| `renault-context-aware-voice-assistant` | `~/Desktop/M2MIASD/apprenticeship-report/REPORT_CONTEXT_AWARE_ASSISTANT.md`, `Context-aware/*.tex`, `REPORT_ANALYSIS_CSM_STREAMING.md`, `Report/TTSStreaming.tex`, `Report/Missions.tex`, the `/cv/` bullets |
| `renault-long-context-llm-inference` | `7_vllm_deployment_and_optimisation.md`, `extra_info.md`, the `/cv/` bullets, the site's dual-GH200 blog posts (`src/content/blog/gh200-*.mdx`, `kv-offload-correctness.mdx`, `throughput-versus-usable-latency.mdx`, `grace-hopper-file-cache.mdx`) |
| `renault-speech-model-adaptation-evaluation` | `REPORT_TTS_EVALUATION_FRAMEWORK.md`, `report_section_3_tts_finetuning.md`, `report_TTS_repository.md`, `DATASET_REPORT.md`, `Orpheus-finetune/`, `lora.tex`, `TTS_Integration_Guide.md`, the `/cv/` bullets |
| `renault-multimodal-mcp-service` | `mcp-ds4-vision.md`, the `/cv/` bullets |
| `ensiie-longitudinal-health-data` | `~/Desktop/ENSIIE/2A/Stage 2A/Internship2A_Richard_CHEAM_2024/Richard_CHEAM_Internship_Report_ENSIIE_2A.pdf`, its `rag/README.md` and `rag/eval_questions.json`, the knowledge MCP (`project:elsa-rag-index`), the `/cv/` bullets |
| `paris-partners-project-management-app` | `~/Desktop/ENSIIE/1A/INFO_Stage_1A/rapport.tex`, `Sujet de stage de développement Web.pdf`, `Presentation.pptx`, the `/cv/` bullets |

- [ ] **Step 1:** Dispatch one research subagent per row, in parallel; Renault can be split into two agents if the context is large. Brief each one as follows:
  - **Output:** the sheet sections are Problem and context, What Richard did himself, What others did, Method, Results (each number with its conditions and source path:line), Limitations stated in the source, Public links (verify public repositories with `gh repo view`), and Things that must not be published (internal names, colleagues, partners, proprietary details).
  - **Rules:** do not paraphrase beyond the source. Mark anything inferred as "inferred". Edit no other files.
- [ ] **Step 2:** Read each sheet. Spot-check three numbers per sheet against the source. Rule on overlaps (Review Focus 1) and record the home of each shared fact in `DISCLOSURE_REVIEW.md`.

### Task 2: Renault case studies (four MDX files)

**Files:** Create `src/content/experience/renault-*.mdx` (the 4 slugs above), with `employer: renault` and `order` 1 to 4 in this order: voice assistant, LLM inference, speech adaptation and evaluation, multimodal MCP service. Mark as `featured: true` the two with the strongest public evidence, chosen when writing.

- [ ] **Step 1:** Write each page from its fact sheet in the IBISC format. Fill in `cv.short` (25 words or fewer), `cv.skills` and `cv.evidence`; evidence is public URLs only, so it may be empty. Put the Dual GH200 posts and the other Renault pages in `related` where relevant.
- [ ] **Step 2:** Run `npm run build && npm test`. Expected: the build is complete and every test passes. The dist test checks each new slug in the sitemap and the mapping automatically.
- [ ] **Step 3:** Run the independent review. A fresh subagent gets the page, the fact sheet and the sheet's source paths, with the same brief as the phase-1 IBISC review (unsupported claims, missing conditions, marketing or meta language, structure), plus Renault disclosure checks (internal names, copied text). Fix every confirmed finding.

### Task 3: ENSIIE and Paris Partners case studies

**Files:** Create `src/content/experience/ensiie-longitudinal-health-data.mdx` and `src/content/experience/paris-partners-project-management-app.mdx`.

- [ ] **Step 1:** Write both from their fact sheets.
  - **ENSIIE:** covers the ETL pipelines, harmonisation, data quality, the frailty analysis and the RAG component; the RAG component becomes its own page only if the sheet shows enough for one.
  - **Paris Partners:** short, with The problem, What I did and Results only.
- [ ] **Step 2:** Build, test and run the independent review, as in Task 2.

### Task 4: Phase 2 checkpoint

- [ ] **Step 1:** Run `npm run build && npm test`. Expected: both pass.
- [ ] **Step 2:** Use the Playwright MCP at 1280×800 and 375×812 on `/experience/` and each new page. Expected: no page-level horizontal overflow, and stat values on one line.
- [ ] **Step 3:** Grep the new MDX for internal-only terms and for any name the fact sheets flagged as unpublishable. Expected: no matches.
- [ ] **Step 4:** Give Richard the localhost URLs and the open questions from the inventory. Commit only after his approval.
