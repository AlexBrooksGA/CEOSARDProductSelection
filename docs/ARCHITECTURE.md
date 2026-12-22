# Architecture

One SvelteKit codebase, built into one Node.js process with `@sveltejs/adapter-node`. Server endpoints run in the same app. There is no separate backend, database or external cache, and no Python at runtime.

```
Browser                                          Node process (node build)
┌─────────────────────────────────────┐          ┌──────────────────────────────────────────────┐
│ routes: /  /products/[id]           │  SSR +   │ +layout.server.ts → bundled data (validated) │
│   /shortlist  /monitoring           │◄────────►│ /api/mim/status|load|refresh → MimService    │
│   /true-future/*                    │  JSON    │ /api/provenance → research-log rows          │
│ state/app.svelte.ts (per tab)       │          │                                              │
│   URL (public) ⇄ url.ts,            │          │ lib/server/mim: http, schema, normalise,     │
│     addresses.ts                    │          │   cache (process-local, 6 h)                 │
│   sessionStorage ⇄ session.ts       │          │                                              │
│ domain/* (pure): filter, match,     │          │                                              │
│   present, compare, summarise       │          │                                              │
└─────────────────────────────────────┘          └──────────────┬───────────────────────────────┘
                                                                │ Public API (optional key), trusted origin only
                                                                ▼
                                                        CEOS MIM API (optional)
```

## Boundaries

| Layer | Location | Rules |
|---|---|---|
| Domain | `src/lib/domain` | Pure TypeScript. No UI, network or browser storage. It holds the typed `Product`/`Profile` models (same field names as the JSON), catalogue normalisation and validation, the matcher, metadata filters, the presentation layer, comparison rows, profile application, selection rules and the copy summary. |
| Server | `src/lib/server` | SvelteKit forbids importing these modules into client code. Bundled data is loaded through `import.meta.glob`, so the build is self-contained. The MIM client, configuration and cache live here. |
| Client state | `src/lib/state` | The URL contract (`url.ts`), the readable public addresses in front of it (`addresses.ts`), the session adapter and the per-tab `AppStore`, which is created in the root layout and shared through context. |
| UI | `src/lib/components`, `src/routes` | Components use domain results from the store. They never implement matching rules. |

## Matching and presentation

`domain/matching.ts` is a line-for-line port of `matching.py`. It keeps the same:

- Required/Preferred/Not-used semantics and boundaries (`≤` for resolution and revisit; `≥` with integer truncation for bit depth; the ordinal coverage scale, where an unknown target passes)
- unknown handling
- `preferred_met` and `unknown_count`
- group assignment (`Closer profile matches` / `Other products meeting required profile criteria` / `Manual task check`)
- ordering: −preferred met, then unknowns, then case-folded name in code-point order

Python's `casefold` and code-point string ordering are reproduced explicitly.

`domain/presentation.ts` is a separate view over those groups. It never re-scores or reorders:

- **No active criteria** → one *Browse products* list.
- **Preferences only** → one list with an explicit note that the order is not a ranking.
- **Required criteria** → *Meet your required criteria* (strong, then eligible, in core order), *Reported outside a requirement* and *Need evidence for a requirement*. The last two are partitions of the manual-check group in its original relative order. A product with both a mismatch and missing evidence appears once, under *outside*, and shows both reasons.

The prototype's launch-year filter is retained only as `legacyLaunchYear` in `domain/filters.ts`, for parity tests. The interface never applies it.

## Data loading

`src/lib/server/catalogue.ts` loads, at build time:

- `data/*.json` and `data/ceos_ard_research_log.csv`
- the agency-logo manifest and images
- C-QAS reports (`data/cqas/*.json`) and the MIM snapshot (`data/mim/snapshot.json`); a bad file of either kind is skipped with a warning

At server start it then:

- applies the prototype's precedence: the researched catalogue wins, and demo data plus the status overlay is used only as a fallback
- validates structure, stable unique IDs and field types
- joins research-log rows by exact `(product_id, field_name)` only; ambiguous duplicates are not joined
- reports skipped records as warnings

An unusable catalogue produces a clear 500 page naming the problem.

`layoutPayload` and `productPayload` in the same file decide what each page receives. The static artifact build (`scripts/build-artifact.mjs`) uses the same two functions in universal load functions, so both builds carry the same data. It also reads the app's own route tables (`discoveryPaths`, `productPath` and the lesson `screens`) and writes a page at each address, so a new topic, product or lesson step needs no change to the script.

Field-level provenance reaches the browser in two parts. A compact *not-found* index ships with the page, so missing values read "Not found in the sources checked (catalogue checked …)" consistently on cards, details and comparison. Full rows load on demand from `/api/provenance`. Catalogue checking dates are labelled as checking dates, not observation dates.

## MIM integration

`src/lib/server/mim` ports `mims_api.py` and follows the current product/instrument adapter. By default it reads the public CEOS Database API (`https://ceos-capabilities.org/api`, no credentials). An optional free API key is sent as `X-API-Key`; optional Basic credentials are kept for older authenticated deployments. `MIMS_API_BASE_URL=off` turns MIM off.

1. `GET <base>/docs/` → Swagger UI HTML → declared schema URL (`url:` / `spec-url=`), which must be on the configured origin.
2. `GET` schema → must contain `paths` and an identifiable missions endpoint. The mission requirement is a preserved prototype coupling (see the audit, §5). Products and instruments collections are found with the prototype's scoring rules.
3. `servers[0].url` (if present) defines the root. The product and instrument URLs must be on the configured origin **and** under the configured base path.
4. One `GET` each for products and instruments, joined by stable `instrument_id` only.
5. If the schema declares `/meta`, one more `GET` reads the database edition, extract date and licence for the attribution line. A missing or failed `/meta` never fails the load.

Product resolution comes only from explicit product fields or a metre value in the product name. Instrument resolution is a display-only fallback.

**Assessed** requires `product_status = CEOS-ARD` **and** a CEOS-ARD certification with an approval date or review URL.

The browser receives only normalised `Product` objects: no raw payloads, headers or credentials. The prototype's searchable mission placeholder is now a missing value (a recorded bug fix).

### Request safety

- **Credentials:** an API key or Basic credentials, when configured, are sent only to the trusted origin.
- **Redirects:** followed manually, and only within that origin.
- **Timeouts:** each request times out after 25 s, and a whole load has a 60 s deadline.
- **Retries:** up to two, for 429/502/503/504 and connection errors. This matches the prototype's urllib3 policy, with a short `Retry-After` honoured.
- **Size limits:** responses are capped at 20 MB and loads at 5,000 products.

### Cache (`service.ts`)

- **Scope and lifetime:** one process-local entry, fresh for 6 hours by default. It resets on restart and is not shared across replicas.
- **Coalescing:** concurrent load and refresh calls share a single upstream request.
- **Failures:** a failure is never cached as an empty success. The last good data stays available, marked *stale*, with a sanitised error.
- **Rate limiting:** *Refresh MIM data* re-fetches at most once per cooldown (60 s by default). After a failure, further upstream attempts wait for the back-off (30 s by default).
- **Session restore:** after a reload, the endpoint is called with `cachedOnly` and never contacts upstream.
- **Endpoints:** load and refresh are `POST` with a JSON body, so link prefetching or crawlers cannot trigger upstream calls.

Every failure mode leaves the curated catalogue fully usable: missing configuration, authentication errors, timeouts, malformed or changed schemas, untrusted URLs and oversized responses. The message explains the state without internal details. Loading MIM never changes filters, scope or selections. If the current scope hides loaded records, a notice explains this and offers an explicit **Show all available statuses** action.

## Openings and topic collections

A fresh visit to `/` opens an entry screen instead of the catalogue; the rule for when it appears is in [`STATE_CONTRACT.md`](STATE_CONTRACT.md#rules). The default entry is the environment pilot (*Find Earth observation data for your work*). **Ways to explore** switches to the task or measurement questions, or to the original purpose questions described in the next section. The pilot is illustrative and unreviewed; see [`purpose-journey/PILOT-2027.md`](purpose-journey/PILOT-2027.md).

| Part | Location | Role |
|---|---|---|
| Framework | `domain/chair.ts` | Priorities, topics and shared study cases, with their sources. |
| Guided studies | `domain/pilot.ts` | Questions for each method, the public study key, the proposed settings and the role of each product in a study. |
| Collections | `domain/collections.ts` | Topic collections and their applications: which products are candidates, and why. |
| UI | `components/purpose/*` | `Opening` (environment choice and guided questions), `CollectionHeader`, `StudyLimits`, `StudyResults`, `Ways` (method menu), `Versions` (footer dialog for trials) and `scenes.ts` (image choice and credits). |

The **True Future** lessons (`src/lib/true-future`, `/true-future/*`) are separate from the catalogue: `journey.ts` lists the screens, the steps of each story and the addresses that moved. `stories.ts` holds the gallery, the quick puzzles and the questions that end each story. `question.ts` helps with any question using fixed prompts and word lists: it builds a checkable question from three answers and picks advice by topic. It makes no requests and uses no AI. `work.svelte.ts` keeps typed answers and choices in the tab's session. A student's own poster picture stays in memory only. `Picture.svelte` keeps one place in view at any size and splits two dates with a line, left and right or, on a phone, top and bottom. `poster.ts` draws the poster, record sheet and class pack on a canvas, `pdf.ts` wraps them as a PDF, and `save.ts` hands files over, through the host's own service inside a Claude Artifact. Data sources are in [`docs/true-future/DATA.md`](true-future/DATA.md).

## Purpose-led entry

The original questions ("Find Earth observation data for your purpose.") open from **Ways to explore** or a `/explore/by-questions` link.

| Part | Location | Role |
|---|---|---|
| Guidance data | `data/purpose_guidance.json` | Versioned, illustrative, **not reviewed**. Options, sources, general and wetland checks. Validated on load (`loadGuidance`): ids, sources, next actions and families; an invalid file fails the build's unit tests. See [`purpose-journey/GUIDANCE.md`](purpose-journey/GUIDANCE.md). |
| Domain | `domain/purpose.ts` | Pure: sentence wording, public key, visual state, check resolution, and `proposePurpose` (mapping version 2) returning proposed settings, changes against current filters, retained constraints and the next `ExplorerState`. |
| State | `state/app.svelte.ts` | `draft` is separate from `ExplorerState`, so previewing never filters. `applyPurpose` applies once (push history, Undo); later manual edits are never overwritten. `purposeContext` reconciles the URL key with the session (`ok`, `unknown`, `version-mismatch`). |
| UI | `components/purpose/*` | `PurposeJourney` (three steps — purpose, place and time, detail — each revealed once the one before is answered or skipped; restored answers reveal everything up to them; a one-line starting-setup summary with the starting product count in a sticky action bar, and the full setup on request), `Choice` (inline choice: a button plus a single-select listbox with arrow keys, Home/End, type-ahead, Enter/Space and Escape), `PurposeBackdrop` (decorative imagery, `aria-hidden`), `PurposeSummary` (above results; Edit, Clear, Undo, adjusted indicator), `PurposeChecks` (details and shortlist). The comparison and the copied summary take an optional purpose argument. |

Journey-managed settings are the measurement family, `geographic_coverage`, `spatial_resolution_m` and `revisit_days`. Every other part of the public state (search, scope, providers, shortlist, comparison, built-in profile values) is retained and listed in the preview.

**Imagery.** One AI-generated fictional wetland scene with a depth map (masters, prompt, provenance and terms in `assets/purpose-imagery/`: `SOURCE.txt`, `PROMPT.txt`, `manifest.json`). `tools/build_purpose_imagery.py` turns the masters into `static/images/purpose-journey/`: optical, radar and thermal looks at 1280/1920/2560 px plus 720/1080 px portrait crops (WebP), 160 × 90 coarse versions (PNG) and a smoothed 1024 × 576 depth texture. The radar and thermal looks are stylisations derived from the optical picture, not data. On desktops with a fine pointer, `depth-scene.ts` (WebGL, no dependencies) draws the scene full-bleed in a sticky stage and displaces it by the depth map as the cursor and scroll move; looks crossfade (520 ms), "broad patterns" pixelates, and the neutral state is a navy/teal duotone. Touch devices, reduced motion, missing WebGL, a failed texture or a lost context get a still `<picture>` with the same framing; a failed image leaves the navy gradient. The WebGL scene requests the same file the still image's `srcset` picks, so the first view loads about 330–450 KB on desktop and 220 KB on a phone. The *Illustrative imagery* button says the pictures are AI-generated, stylised and not evidence.

## CEOS MIM database values (purple asterisk)

Curated products are linked to the CEOS MIM database through `data/mim/links.json`; `data/mim/snapshot.json` holds the linked records (see the README). Curated values always take precedence.

| Where | What MIM adds |
|---|---|
| Product page | A **Missions and instruments** panel (`MimPanel`, or `product-detail-v2/Missions` in the new layout): constellation, missions (status, launch and end of life, lead agency, orbit, repeat cycle, links), instruments (type, operator, resolution, swath, wavebands, declared accuracy, measurements, radar parameters and imaging modes) and the MIM product record. MIM-only access, documentation and peer-review links appear under *Documentation and samples*. |
| Gap fills | Swath width, sensor or instrument type, data format and finest instrument resolution, only where the curated record has no value (`withMimFill`). |
| Comparison | The same gap fills, plus *Mission status* and *Mission years* rows under *Missions and instruments*. |
| Copied summary | A *Missions* line per shortlisted product and a source line. |

**The image API call.** For a MIM mission ID (an integer, e.g. Landsat 8 = 547; resolve names or slugs with `GET /api/mission/{ref}`):

```
GET https://ceos-capabilities.org/api/mission/{mission_id}/visual?variant=colour     (variant: grey | colour)
```

The response gives `kind` (`specific` or `generic`; generic means "we do not yet hold an image of this spacecraft"), `images` (`svg`, `icon`, `png_512`, `png_1024`, and, for some missions, `photo_cut_512`/`photo_cut_1024`) and `credit` (`rights_holder`, `license`, `license_url`, `source_url`, `modified`). Image paths such as `/images/satellites/landsat-8/landsat-8-512px.png` are relative to the API root: fetch them from `https://ceos-capabilities.org/api/images/...` (the same path at the site root returns the web app's HTML with status 200). `GET /api/visuals/icons` lists every silhouette icon in one call. A product's missions come from its MIM product record (instruments) and the instrument records (missions), recorded in `data/mim/links.json`.

**Satellite pictures.** `assets/mission_visuals/` holds vendored silhouette icons (13 missions) and credited pictures (5 missions) with a manifest (`tools/fetch_mission_visuals.mjs`). `AgencyMark` turns into a toggle button that flips to the satellite: the product's newest mission with a credited picture, or the newest silhouette when none has a picture (hover, focus, tap; `aria-pressed`; reduced motion swaps without rotating); products whose missions have only generic illustrations keep a still logo. Mission cards show the picture and its credit, or the silhouette and the CEOS MIM credit.

Every MIM value is marked with a purple asterisk (`MimMark`, colour token `--mim`), with a text alternative and tooltip where it sits next to curated values; inside the MIM panel most asterisks are decorative and one visible legend line explains them. A footnote (`MimFootnote`) gives the attribution, edition, data date and CC BY 4.0 licence. MIM values are display only: they never enter filtering, matching, ordering or the URL. The layout sends a compact summary per product; the product page loads full details on the server.

## Product page layouts

`/products/[id]` has two layouts, chosen with **Use new layout for all products** and remembered in `localStorage` (`product-detail-v2/preference.ts`). The original layout is in the route's `+page.svelte`. The new one is `product-detail-v2/ProductDetail`, with a section navigator (`Sections`), a mission timeline (`Missions`, `timeline.ts`) and sensor example images (`Observation`, `images.ts`). Both use the same facts, C-QAS section (`CqasSection`) and radar table (`RadarParameters`).

## C-QAS quality checks (proposed)

Every curated product has a C-QAS report. Its product page shows a **C-QAS quality checks** section, and the original layout adds a header badge and a cross-reference in *Measured quality evidence*. The proposed version 3 reports, series and alerts, and the `/monitoring` page, are described in [`CQAS_V3_INTEGRATION.md`](CQAS_V3_INTEGRATION.md).

| Part | Location | Role |
|---|---|---|
| Report files | `data/cqas/<product-id>.json` | `cqas-report/2`, one per product. All are **example data** (`data_status: "example"`) written by `tools/build_cqas_examples.mjs`. Format: [`CQAS_REPORT_FORMAT.md`](CQAS_REPORT_FORMAT.md). |
| Domain | `domain/cqas.ts` | Pure validation (`parseCqasReport`, `loadCqasReports`) and derived values (counts, metres, values with units, series statistics, PFS version check, the compact summary). |
| Loading | `server/catalogue.ts` | Bundled with `import.meta.glob`, validated at server start. A bad report is skipped with a warning and never stops the explorer; `npm test` fails on any warning. The layout sends a compact summary of every report (comparison and copied summary); the product page load sends that product's full report. |
| UI | `components/cqas/*` | `CqasSection` (Simple and Advanced views; the level is the `cqas` URL parameter; `newLayout` selects its form in the new product layout), chart components with keyboard access and data tables (including `SeriesChart` for results across scenes), `RunCode`, `StatusText`. Charts size their drawing to the box, so text stays readable on a phone. Styles are `cq-` prefixed in `cqas.css`. |

C-QAS results describe one input scene and, where given, a series of scenes at cal/val sites. They are labelled with their data status, never affect filtering, matching or ordering, and are kept separate from the CEOS-ARD assessment.

## Security headers

- `hooks.server.ts` sets `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`.
- `svelte.config.js` sets a nonce-based Content Security Policy with `default-src 'self'`, `connect-src 'self'` and `frame-ancestors 'none'`. Fonts are bundled, so no third-party request is made.
- External links use `rel="noopener noreferrer"`.

## Testing

| Suite | Scope |
|---|---|
| `tests/unit/parity-*.test.ts` | Compare the TypeScript port with fixtures generated by the original Python (`legacy/streamlit-prototype/generate_parity_fixtures.py`). Covers catalogue normalisation and fallback, every matching profile case, criterion boundaries, metadata filters (including the launch-year clause), the active-profile build, name validation, `filters_changed` and MIM normalisation and schema selection. |
| `tests/unit/mim.test.ts` | Missing configuration, authentication, timeout, schema and response errors, cache expiry with stale data, coalescing, refresh cooldown, retries, origin and redirect restrictions, and size caps. Uses a fake upstream. |
| `tests/unit/state.test.ts`, `domain.test.ts` | URL round-trip and validation, session storage recovery, presentation partitioning, profiles, selection, facts, the comparison example and the summary. |
| `tests/unit/purpose.test.ts` | Guidance validation, wording and keys, mapping version 2 (no invented thresholds; typed values only), retained constraints, adjustment detection, the unchanged *Monitor Change Over Time* profile, URL privacy, meaningful state, session validation, comparison and summary purpose content. |
| `tests/unit/pilot.test.ts`, `collections.test.ts`, `scenes.test.ts`, `product-layout.test.ts` | Guided studies and their keys, topic collections, opening imagery, and the new product layout's facts, images and timeline. |
| `tests/unit/cqas*.test.ts`, `mim-snapshot.test.ts` | C-QAS report, series and alert validation, and the MIM snapshot. |
| `tests/hosting/*.mjs` | The built Sites Worker with the default cache blocked (`npm run test:hosting`), and the static artifact in a subfolder on a plain file server: the main journeys, the opening links, and every address opened directly (run `npm run build:artifact`, then `node tests/hosting/artifact.test.mjs`). |
| `tests/e2e/*.spec.ts` | Playwright against `node build`: the purpose entry (`purpose.spec.ts`: entry and skip, link bypass, apply once, edit/re-apply/undo, shared-link privacy, details/comparison/summary, custom and not-sure routes, version mismatch, image failure, reduced motion, storage failure, axe in both themes, 390 px), journeys, profiles, URL and history behaviour, storage failure, MIM behaviour against a mock API, and axe checks in both themes. Also covers keyboard use, narrow screens, 200% zoom and request isolation (no third-party or FedEO requests). |
