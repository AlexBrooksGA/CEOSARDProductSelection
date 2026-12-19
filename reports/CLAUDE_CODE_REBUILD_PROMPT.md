# Claude Code prompt — rebuild the CEOS-ARD Product Explorer

Implement the following rebuild in the existing repository, but **first complete the current-system audit below before scaffolding or changing application code**. This prompt may omit existing functionality: inspect the actual scripts and their behaviour rather than treating this document as a complete inventory. Present your findings, omissions, recommended stack and migration plan before beginning implementation. Then complete the implementation and validation; do not stop at a proposal unless a genuine blocking question needs an answer. Make routine implementation decisions independently and record meaningful trade-offs.

## Objective, stack preference and architecture constraints

Rebuild the Streamlit prototype as a web-native application. **SvelteKit with TypeScript is a preferred starting point, not a mandated framework.** You may select another framework or compatible stack if the audit shows a concrete advantage for this tool. Briefly compare SvelteKit with the strongest relevant alternative or alternatives, considering maintainability, browser-side interaction/state, server-side MIM integration, accessibility, testing and deployment simplicity. Choose on those grounds rather than preference or novelty; do not turn this into an exhaustive framework survey. Explain the choice before implementation and proceed without seeking approval merely because you chose an alternative framework.

Retain **TypeScript, plain CSS, one codebase and one Node.js deployment**, with server endpoints in the same application. Framework flexibility does not remove the other requirements in this prompt. If you believe a materially different architecture is necessary, explain the concrete limitation and resolve that conflict before implementing it. Do not introduce a separate backend service, Python runtime dependency in production, database, Redis, accounts, microservices, Tailwind or a CSS/component framework. Use a small, justified dependency set and a lockfile. Verify current setup and deployment APIs against the selected framework's official documentation. If choosing SvelteKit, use its Node deployment adapter.

Preserve catalogue discovery, filtering, profile building, product comparison and the CEOS Missions, Instruments and Measurements (MIM) integration. **Remove all FedEO functionality.** Keep the curated catalogue and built-in profiles as version-controlled JSON. Perform filtering, matching and comparison in the browser. Handle MIM requests, credentials, response validation, normalisation and caching on the server. Use URL parameters for shareable selections and criteria, and `sessionStorage` for custom profiles and private session state.

The aim is to help people with different levels of Earth observation (EO) knowledge discover, understand, shortlist and compare products. Implement the design improvements below without inventing product facts or scientific suitability claims.

## Read first and resolve instruction conflicts

Paths below are relative to the repository root:

- `reports/CEOS_ARD_PRODUCT_EXPLORER_DESIGN_BRIEF.md`: design rationale, field placement, wireframes, states and acceptance criteria.
- `REFERENCE_DESIGN_GUIDE.md` and `docs/design-reference/`: visual language and light/dark references.
- `README.md`, `app.py`, `components.py`, `models.py`, `catalogue.py`, `matching.py` and `mims_api.py`.
- `data/ceos_ard_products.json`, `data/default_profiles.json`, the status/demo fallback files and `data/ceos_ard_research_log.csv`.
- All relevant existing tests, especially matching, profiles, catalogue/error handling, terminology, MIM and agency-logo tests.

### Mandatory current-system audit — before the rebuild

Do not start from a new scaffold or assume the file list above is exhaustive. First:

1. Inspect the repository structure and trace the actual entry points, imports, scripts and data flow. Review catalogue maintenance/population scripts, source research, assets, configuration, launch/build instructions and CI as well as the visible application. Do not print or copy credential values.
2. Walk through the existing interface if it can run: discovery, explicit and implicit filters, profile creation/editing/application/reset, selection/comparison, evidence and access links, MIM loading/refresh and failure recovery. Include empty and unknown-value states. Distinguish observed runtime behaviour from code-inferred behaviour and report any access limitation.
3. Establish the relevant test baseline and extract the behaviour the tests protect. Identify differences between documentation, tests and the implementation; do not assume any one of them is infallible.
4. Produce a compact feature/behaviour inventory with source-file references. For each item record: present today, covered by this prompt or omitted, intended destination, and how preservation or intentional change will be verified. Include unobvious behaviour such as source precedence, deduplication, assessment provenance, display-only fallbacks, numeric precision, state resets, cache refresh and data-maintenance workflows.
5. Explicitly report **what this prompt missed or got wrong**, including any additional existing feature, coupling, data field, edge case or maintenance requirement that affects the rebuild. Carry forward compatible existing behaviour that was simply omitted. Do not silently drop it, turn apparent bugs into requirements, or use an omission to restore expressly excluded FedEO functionality. Flag genuine conflicts for resolution; record proposed bug fixes separately from parity work.
6. Present a concise audit summary, stack recommendation, compatibility matrix and ordered migration/verification plan. Only then begin application changes. This is a sequencing requirement, not a mandatory approval pause: proceed when the evidence supports a clear plan and no blocking conflict remains.

Maintain this inventory during implementation and check it at completion so the rebuilt application is assessed against the real prototype as well as this prompt.

This prompt supersedes the earlier brief where they conflict:

1. Framework selection is open within the architecture constraints above; SvelteKit is a preference. The brief's original “planning only/no framework selected” scope does not limit implementation after the audit and stack decision.
2. Remove FedEO, including enrichment and additional collection discovery. Do not preserve it because the earlier brief did.
3. Preserve the existing tested matching semantics, core grouping and deterministic ordering. Do **not** adopt the brief's proposed alphabetical replacement ordering or rewrite the scoring/grouping algorithm. Improve explanations and disclosure through a separate presentation layer.
4. Implement the explicitly listed UX changes, including a neutral initial browse state. Preserve built-in profile definitions and values when a user deliberately applies them; do not silently redefine those profiles to match the new initial state.

The workshop used seven simulated perspectives, not real user testing. Treat its proposals as design requirements for this iteration, with the unresolved guided-onboarding question left for subsequent user testing.

## Architecture and boundaries

Separate concerns clearly:

- **Domain:** typed product/profile/criterion models, catalogue normalisation and deduplication, pure matching/filtering/comparison functions. No UI, network or browser-storage dependencies.
- **Server integration:** server-only MIM client, credentials/configuration, upstream schema checks, normalisation, cache and errors. Browser code calls same-origin application endpoints, never MIM directly.
- **Client state:** URL encoding/decoding, session-storage adapters, shortlist/comparison state, drafts and notes. Validate state at these boundaries.
- **UI:** reusable components for criteria, product summaries, evidence, comparison, provenance, empty/error states and navigation. Components consume domain results rather than implementing their own matching rules.

Use the selected framework's conventional routing and server-only boundaries. If selecting SvelteKit, routes, `src/lib/domain`, `src/lib/components`, `src/lib/state` and `src/lib/server/mim` are suitable starting boundaries. These paths are illustrative, not a reason to select a framework. Avoid an unnecessary abstraction framework or duplicated state stores.

Load the bundled catalogue without MIM credentials. Validate catalogue structure and stable IDs, preserving supported fallback/status-overlay behaviour and reporting malformed or duplicate records clearly. Preserve source fields, nullable values, basis labels, assessment evidence and research provenance. Do not rewrite researched JSON merely to fill gaps. Join field-level research-log evidence only where identifiers/fields can be matched reliably; distinguish catalogue last-checked dates from observation or measurement dates.

## Behaviour that must remain equivalent

Port and test existing domain behaviour before changing its presentation:

- Required, Preferred and Not used/Ignore criterion modes and their numeric boundaries.
- Missing required values remain unknown; they never become a pass, zero or proven mismatch. Preferred unknowns retain the existing effect on grouping/ordering.
- The existing preferred-match count, unknown count, group assignment and case-insensitive name tie-break behaviour for identical inputs. These internal counts are not user-facing quality or suitability scores.
- Existing metadata filtering semantics when a filter is explicitly active, stable-ID deduplication, catalogue source precedence and normalisation.
- Existing product versus instrument resolution handling, temporal bases, radiometric bit depth versus output storage distinctions, and explicit CEOS-ARD verification rules.
- Comparison selection remains unique, capped at three products and never silently displaces an existing selection. The **shortlist** is a separate collection that can retain more than three products.
- Built-in profile values, custom-profile validation and editing semantics, except the documented UX/state changes below.

If an existing semantic rule seems scientifically limited—for example broad coverage categories—preserve it for compatibility, explain its limits and record the issue. Do not covertly replace it with a new suitability model.

The following are intentional changes, not regressions: neutral default browsing; no hidden launch-year restriction; inline criterion importance editing; explicit clearing/reset actions; visible manual-check counts/reasons; independent shortlist; improved access/evidence presentation; session/URL persistence; no automatic filter relaxation when MIM loads; FedEO removal. Maintain a short compatibility matrix distinguishing these from preserved behaviours.

## MIM server integration

Preserve the working product/instrument integration, using the current adapter and tests as the behavioural reference. Do not replace it with the older mission-only path or invent an upstream schema.

- Keep credentials in private server environment variables, retaining existing variable names where practical. Provide a placeholder-only environment example. Never expose credentials, authentication headers or unrestricted upstream responses through browser bundles, URLs, logs or errors.
- Preserve authenticated schema inspection, declared product/instrument endpoints and joins by stable instrument IDs. No fuzzy name joins or inferred assessment from a provider's reputation.
- Preserve explicit product-resolution extraction and basis notes. Instrument resolution is a labelled display fallback only and must not enter product matching.
- Preserve tested evidence requirements for marking a MIM product CEOS-ARD assessed. An API category or incomplete certification alone is insufficient.
- Validate and normalise server-side. Return a defined browser-safe product representation plus sanitised status/freshness information. Preserve appropriate provenance without exposing credentials or arbitrary raw payloads.
- Use a bounded, process-local cache with the existing six-hour freshness policy as the default. Coalesce concurrent loads. Do not cache failures as successful empty catalogues. Keep last successful data usable with explicit stale/error status when appropriate; document expiry, refresh and process-restart behaviour.
- Support deliberate **Load MIM products** and **Refresh MIM data** actions. Apply bounded timeouts and controlled refresh behaviour so repeated requests do not generate an unbounded upstream request burst. Refresh affects the MIM cache only.
- Restrict upstream requests and schema-discovered URLs to the configured trusted API origin/allowed paths. Do not accept browser-supplied credentials or arbitrary upstream URLs.
- Missing configuration, authentication errors, timeouts, malformed/schema-changed responses and service failures leave the curated catalogue usable. Explain the state without leaking internal details.
- Loading MIM does not silently alter filters, assessment scope or selected products. If current criteria hide loaded records, explain why and offer an explicit action to broaden the search.

Assume one Node process initially and document that process-local caching resets on restart and is not shared across future replicas. No database or external cache is needed for this scope.

## Remove FedEO completely

Remove active FedEO clients, normalisation/matching/discovery modules, UI controls, routes, environment flags, dependencies and runtime calls. Remove or retire tests specific to the removed feature; retain general provenance and failure-isolation coverage that still applies to MIM. Update current setup/run documentation and environment examples so they do not advertise FedEO. Historical design/research documents may remain clearly historical; they must not drive live functionality. Verify the deployed application has no FedEO integration or requests.

## Interface and information design

### One shared experience

Use **Discover** and **Shortlist & compare** as the primary navigation. Provide linked product details with a return path that preserves result context. Make **My profiles** accessible beside criteria. These are workflow destinations, not beginner/expert modes. Do not create separate interfaces for three experience levels.

Use progressive disclosure: **More filters**, **Explain this term**, evidence sections and **Choose comparison fields**. Keep important qualifications and evidence availability visible even when details are collapsed. Remember disclosure state for the session.

Follow the visual reference guide's typography roles, spacing, surfaces, theme tokens, aligned facts and focus states using plain CSS. Provide consistent light/dark styling. Use readable labels, restrained headers and responsive components; do not copy unrelated mission/spectrum features or scores. Prefer product results over a large hero and a profile-authoring-first screen.

### Discovery and criteria

- Open with all families, visibly selected **CEOS-ARD assessed products** scope, and no numeric screening criteria or launch-year exclusion. This neutral browse state is separate from the unchanged “Explore CEOS-ARD Products” preset.
- Make search, family, scope, counts and all active restrictions easy to find. Every active criterion remains visible when its control is collapsed.
- Show Required / Preferred / Ignore beside each active screening criterion. Preserve units and precise value entry. Saving a profile is optional.
- Label built-in profiles **Illustrative starting points**. Applying a profile previews the settings it replaces, exposes retained independent constraints and offers Undo. Editing its active criteria marks it Modified; saving is explicit.
- **Clear criteria** clears search, family and technical restrictions. Keep the separate catalogue/assessment scope conspicuous, with an explicit way to broaden it. **Restore profile defaults** is a separate action.
- Remove the mixed mission-launch/dataset-start-year control from the initial UI. Preserve any legacy explicit-filter evaluator needed for parity tests; do not use mission age as observation-period coverage.
- Preserve core match results and ordering. Always expose counts and routes to manual-check candidates. In the presentation layer distinguish a reported required mismatch from insufficient evidence. A product with both shows both reasons and is counted once; any subdivision retains the original relative order. Do not promote unknowns to eligible matches.
- When no criteria are active, show neutral **Browse products** wording rather than implying “strong matches.” Explain preference-based ordering when used; never call it a quality ranking.

### Product summaries, details and comparison

Keep summaries concise: official product/variant, provider, measurement family, assessment label, two spatial/temporal facts with basis labels, screening reason and clear detail/shortlist/access actions. Explain a family once near the selector and make help available from its label. Demote bit depth and repeated mission identity.

Product details and aligned comparison rows must keep three concepts separate:

1. **CEOS-ARD assessment:** conformance with a named Product Family Specification (PFS). Show assessed identity/scope, PFS/version, level, approval date, qualifications and available self-assessment/peer-review links. PFS version is not a product processing version. Threshold/Goal are PFS terms, not the user's Required/Preferred settings.
2. **Measured quality evidence:** geometric, radiometric or other reported evidence. Distinguish a provider specification/claim from validation measurements or ongoing checks when supported. Keep metric, units, applicable product/spatial/temporal scope, source, method and date attached where available. Do not imply independence or comparability without evidence.
3. **My requirements and open checks:** existing criterion results and questions still requiring investigation. Assessment does not establish application suitability; absent evidence does not mean poor quality.

Default comparison includes product spatial detail, nominal revisit, product update frequency, observation record period, coverage/local availability, criteria, assessment summary, quality-evidence availability, format and access. Temporal concepts must occupy separate rows. If observation periods or local availability are not established, say so; do not build a new availability service or infer continuity from revisit.

Expose correction, elevation model, coordinate reference system, encoding, instrument information and fuller provenance through technical groups. Keep product-grid/resolution and instrument resolution distinct; preserve band/mode-specific qualifications. Difference highlighting means different, not worse.

Put sourced **Access data**, documentation and sample links in details and comparison; provide an access action from discovery. When an access URL is missing, explain that and offer available documentation. External provider portals perform the next area/period/access checks; do not imply that this explorer downloads or validates imagery.

### Shortlist, profiles and session behaviour

- Retain more than three shortlist candidates and choose two or three to compare. Removing a comparison column leaves the shortlist intact. Filtering never deletes shortlisted products; show “Outside current results” and its reason.
- Preserve filters, selections, drafts, notes and comparison columns across navigation, disclosure/theme changes and same-tab reload.
- Store custom profiles in versioned, validated `sessionStorage`. Support create, edit, rename, apply and delete. Explain that they are session-only. Treat unavailable/corrupt storage gracefully and preserve in-memory work where possible.
- Keep optional investigation notes, retention rationale and open checks in session storage, outside URLs. Label notes **Does not filter results**. Do not imply that typing a place/date triggers a search.
- On criteria change, recalculate comparison results and flag existing rationale for review. **Copy selection summary** includes product IDs, criteria, rationale, open checks, source/evidence links, known dates, snapshot date and any review-needed flag. It is a provisional decision record, not a certificate.

### Shareable URL state

Define and document a stable, versioned query-parameter contract for public state: search, family, source/assessment scope, active criterion values and modes, shortlisted product IDs, comparison IDs and useful comparison-field choices. Custom-profile IDs alone cannot reproduce another user's state: share resolved criteria rather than depending on session-local profiles. Do not share notes, drafts, credentials or raw upstream responses.

Explicit URL state wins over session defaults. Browser back/forward must restore the represented state without losing private notes/profiles. Avoid a history entry for every keystroke; distinguish ongoing edits from deliberate navigation/share actions. Validate types, numeric ranges, enum values, duplicate IDs, maximum comparison size and bounded input length. Ignore invalid portions with a useful recovery message; never silently substitute a different selected product.

Preserve unresolved IDs from a shared link as labelled placeholders, including MIM records not yet loaded or unavailable. Offer deliberate MIM loading; credentials remain deployment-side. Explain that shared links reproduce selections/criteria, not an immutable historical catalogue or live availability guarantee. If a very large selection exceeds the supported URL size, offer the copied summary rather than silently dropping items.

Handle browser-only storage safely across the selected framework's server rendering and client initialisation/hydration, where applicable. Keep client session state isolated between users; no server-global shortlist/profile state.

### Guidance, accessibility and failure states

Explain acronyms on first use and add brief contextual definitions. Implement optional family help and source-linked examples, not a mandatory wizard, chatbot or separate domain view. Wetlands/climate examples are illustrative; do not add official-looking domain thresholds. Leave a fuller guided sequence for real-user validation.

Use semantic controls/table headers, keyboard operation, visible focus, labelled disclosure state, text alongside status colour, adequate contrast and usable zoom/narrow-screen layouts. Preserve comparison row/column associations and make feedback accessible without relying on hover.

Distinguish these states:

- Not established in this catalogue; Not reported in a checked source; Not checked for your area/period; Not applicable when justified.
- Temporarily unavailable source, retaining data and a retry route.
- Source-confirmed superseded information, with scope/version/date; age alone does not mean assessment expiry.
- No results with criteria retained and a specific recovery action; zero/one shortlisted; full comparison; missing record/link; invalid profile name with draft retained; incomparable metrics.

Do not invent a CQAS expansion, specification, metric set or operational service. Keep future quality/integrity monitoring an optional extension to existing evidence presentation. No live feed dependency, disabled quality-filter placeholders or overall quality/suitability scores in this rebuild.

## Verification and definition of done

Before porting, inspect and run the current relevant tests when the environment permits. Record baseline failures rather than attributing them to the rebuild. Use sanitised fixtures from current tests and catalogue data; do not require live credentials or private network access for routine tests.

Port meaningful assertions to TypeScript and use Python-generated reference fixtures or a temporary differential harness for semantic parity. Retain the original implementation/tests as a migration reference until parity is demonstrated; Python must not be required to run the deployed web application. Streamlit widget/layout assertions become browser interaction tests or explicitly documented intentional changes, not meaningless literal ports. Do not weaken legacy semantic assertions just to pass.

Verify at least:

- Matching boundaries, required/preferred/ignored modes, required and preferred unknowns, core groups/order, ties, descriptive reasons, broad-coverage semantics, stable IDs and three-column non-displacement.
- Catalogue loading/fallback/validation, status provenance, product/instrument/storage distinctions and tested MIM normalisation/certification cases.
- Server-only credentials; MIM missing configuration, authentication failure, timeout, invalid schema/data, cache hit/expiry/refresh and simultaneous loads using controlled fixtures.
- No active FedEO route, UI, configuration or request; no unintended assessment or provenance changes.
- URL round-trip, back/forward, malformed parameters, unresolved IDs, custom-profile criteria sharing, session reload and storage-failure recovery.
- End-to-end discovery → detail → shortlist → comparison → provider-access action, plus profile CRUD/apply/undo and recovery from no-results/manual-check states.
- Retain four shortlist entries, compare three, change criteria/profile, navigate and reload: selections/drafts remain and stale rationale is flagged.
- For the existing Landsat Collection 2 Surface Reflectance/Sentinel-2 Level-2A example, expose assessment evidence, format/access, temporal distinctions and unresolved quality/application checks without changing catalogue facts.
- Keyboard, narrow-screen and zoom usability; inspect rendered pages in both themes. Automated accessibility checks supplement manual verification.

Provide scripts for local development, type/framework checks, tests, production build and running the built Node app. Validate the production build itself, not just the development server. Update CI, README, environment examples and deployment instructions for the one-Node application. A clean setup without MIM credentials must support the curated-catalogue journey. Do not leave Streamlit or a separate API service as a production dependency.

Finish with working code, tests, concise architecture/state-contract documentation and the reason for the selected stack. Reconcile the audit inventory and compatibility matrix: show that each existing in-scope capability—including omissions discovered before the rebuild—was preserved, intentionally changed or explicitly left unresolved. Include exact commands and results and any genuine remaining limitations. Do not claim live-MIM or accessibility validation that was not performed. Do not deploy or push changes unless separately requested.
