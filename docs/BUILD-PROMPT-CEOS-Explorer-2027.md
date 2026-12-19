# Build a testable 2027 CEOS-ARD Product Explorer

Work as a senior product designer and SvelteKit engineer. Implement the next iteration of my existing CEOS-ARD Product Selection and Explorer. I want to try it myself and compare alternatives ahead of LSI-VC21 in April 2027. Make the changes, run the application, exercise the journeys, inspect the rendered design and deliver a working preview. A proposal or static mock-up alone will not complete this task.

## Start from the working product

- Repository — https://github.com/AlexBrooksGA/CEOSARDProductSelection
- Live reference — https://claude.ai/artifact/Fx8P6XfuasmPfuQEfWof1m
- The branch `claude/purpose-questions-revision` contains the v2 guidance I demonstrated. Check whether it has since been merged. Use the most recent compatible implementation that includes v2. Confirm it has the nine themes, three-step journey and combined optical/radar route. An older local `web-rebuild` checkout or the default branch may lack these. Preserve newer MIM, C-QAS and hosting work. Use an isolated development branch if needed. Leave unrelated changes intact.
- Read `REFERENCE_DESIGN_GUIDE.md`, `docs/purpose-journey/GUIDANCE.md`, `docs/STATE_CONTRACT.md`, the actual components, data and tests. Older briefs are background. The running v2 experience and this request take precedence.
- Run the existing app first. Capture the entry, product grid and a selected card in light and dark themes before editing. If the Claude artifact is inaccessible, continue from the repository.

## Design principle

**Give the first visit a major design upgrade. Keep the working catalogue familiar.** Someone landing here should immediately understand what the tool helps them do, see an inviting first choice and be able to browse all products without answering a question.

Before designing, briefly inspect a few relevant examples if browsing is available. Use [Awwwards](https://www.awwwards.com/) and [Godly](https://godly.website/) for art direction, [Mobbin](https://mobbin.com/) for interaction patterns and [EO Capabilities Explorer](https://ceos-capabilities.org/products) for product continuity. Take specific ideas about composition, typography, motion and navigation. Create an original interface using assets we can legitimately ship. Continue with local references if any example is inaccessible.

### Opening page — build two switchable treatments

**A. From coast to canopy** is the flagship. Use a single compelling overhead Earth scene where ocean, shoreline, wetlands and terrestrial vegetation meet. Let the composition connect the two Chair themes. Place a crisp title, a short explanation and the first meaningful choice directly on the opening screen. Make the primary interaction feel integrated with the landscape. Use deliberate cropping, readable contrast and restrained movement. Choosing Blue or Green can shift the visual emphasis and reveal the next question in place. Keep a clear static fallback. Inspect the existing `PurposeBackdrop.svelte`, `depth-scene.ts` and supplied imagery before sourcing anything else. Improve the composition substantially even if reusing assets.

**B. Question first** is a quieter working alternative. Give one well-written question the strongest visual weight. Use a generous editorial layout, a smaller supporting Earth image, concise choices, one worked example and a clear indication of what the answer will change. Make this genuinely different in layout and interaction. Keep the same underlying decisions available.

Use a consistent compact header, existing identity and type family. Let the opening typography be more expressive. Avoid a generic marketing page, tiled feature dashboard, stock gradient blobs, decorative statistics, excessive glass panels, splash screens, forced scrolling and unnecessary steps. The first interaction should advance the task. No new “Get started” gate before the existing form. Keep **Browse all products** clearly visible in both designs. Treat the switch to results as part of the design.

Possible opening copy, to improve as needed:

> Find Earth observation data for your work  
> Explore what satellites can measure, compare products and see what to check before you choose.

Retain Australian English. Introduce acronyms in context. Use plain-language labels such as **Oceans, coasts and polar regions** with **True Blue** as the supporting label. Make the tool usable without knowing CEOS.

### Product cards — preserve the MIM design

Reuse the existing `src/lib/components/ProductCard.svelte` and its shared components. The existing text style, formatting and information density are intentional. Preserve Space Grotesk and Space Mono roles, type scale and weights, line breaks where practical, naming conventions, metric formatting and units, labels, agency marks, assessment badges, spacing rhythm, grid proportions, details, access and shortlist controls. Retain light/dark styling, source indicators, MIM mission visuals and existing interactions.

Small adjustments to wrapping, alignment, contrast, spacing and focus states are welcome. Keep new selection explanations in the results header, group headings, comparison area or an existing disclosure. Do not put imagery, new scores, large banners or additional permanent paragraphs on each card. Scope landing-page styles so they cannot change catalogue typography. Compare before/after screenshots at identical widths with the same data. Revert unintended visual drift.

## Build three interchangeable ways to decide

Keep the visual treatment separate from the selection method. Let me try either opening design with any method. Retain the existing v2 journey as a baseline for comparison. Keep the existing **Profiles** feature for saved criteria. In the user interface call these new alternatives **Ways to explore** or something equally clear.

Each method must change the questions, interpretation, product grouping, comparison priorities and next action. Reuse shared product facts and matching utilities. Three differently labelled forms that all produce the same flat results list would miss the purpose.

| Method | Question sequence | What the user gets |
|---|---|---|
| **Explore by environment** | Chair priority → environment → phenomenon → intended use | Related measurement approaches and product types, with environment-specific limitations and checks. |
| **Start with my task** | Map, monitor, detect, measure or combine → subject → finished result or inputs → most important constraint | Distinguish direct outputs, inputs requiring processing, complementary products and genuine gaps. Ask about continuity for monitoring and validation for quantitative work. |
| **Choose by measurement and requirements** | Physical variable → acceptable measurements → required, preferred and unknown characteristics | Technical comparisons with transparent reasons, the existing required/preferred behaviour, unresolved evidence and a way to relax a constraint. |

Allow switching at entry and above results. Preserve the user's task, explicit constraints, shortlist, comparison, notes and compatible answers. Keep suggestions separate from user-entered requirements. Preview changes to filters, show what carries over, ask only for missing information and offer Undo. Never silently discard an incompatible answer or replace a confirmed requirement with a default. A change of visual design should change no selection state.

Provide a discreet **Try versions** control for local testing. Let me choose opening A or B, switch among the three methods or the original v2 baseline, and restart the guided questions without losing my shortlist. Keep this control unobtrusive and easy to disable for a public build. Support a reproducible link to each version using the existing URL contract. Keep private details out of URLs.

## Populate meaningful journeys

Use [NOSA's 2027 Chair announcement](https://no.linkedin.com/pulse/norge-overtar-formannskapet-i-ceos-norwegian-space-agency-5cwie) for the top-level priorities. Use the [CEOS-ARD Strategy 2026–2031](https://docs.google.com/document/d/1013SY10nNC8287sr_5ldsqJgh750GbW7HDJqpr44CKI) as context, especially Pillar 3, task 2026-0039 and the water annex. The detailed branches below are proposed pilot content. Label illustrative guidance clearly and retain source and review status. Do not imply CEOS endorsement.

- **True Blue** — oceans, coasts and estuaries, polar regions and sea ice, aquatic water quality.
- **True Green** — forests and carbon, land-use change, nature conservation, agriculture and land degradation.
- **True Future** — support both through optional learning content. Explain a choice, show what an observation represents and give one practical example. Keep technical detail available independently.

Start with four complete test cases. Give every visible choice a useful result, a supported fallback or an explicit gap. Make the existing nine themes reachable. Do not force every topic into Blue or Green.

1. **Coastal mangrove change**, the flagship. Reach the same case through coastal environments and ecosystem conservation. Blue should foreground inundation and tidal conditions. Green should foreground vegetation extent and habitat change. Ask whether the user needs open water, canopy change or both. Allow optical reflectance and radar backscatter together, explain their different roles and carry the same study between methods.
2. **Seasonal wetland flooding over 20 years.** Test the existing regional-scale and 30 m preferences. Explain why an annual mosaic cannot resolve wet and dry seasons and why Sentinel-1 displacement serves a different purpose from backscatter. Show an archive check and a candidate combination. Do not claim that any particular site has usable observations over the whole period.
3. **Forest loss or recovery.** Compare suitable reflectance inputs, seasonality, masks and processing requirements. Distinguish detecting change from establishing its cause. Include an example where a stricter spatial requirement changes the results.
4. **Coastal water quality.** Preserve the existing Aquatic Reflectance gap when there are no assessed records. Explain what is missing and offer an explicit route to wider discovery or emerging MIM records with status labels. Never substitute land reflectance as a verified equivalent.

For unsupported topics such as ship traffic or sea level, be honest about the limits of the bundled catalogue. Show a relevant broader discovery route where verified. Do not manufacture products to fill a theme.

## Engineering and scientific requirements

- Stay within the existing SvelteKit, Svelte and TypeScript application. Inspect `src/lib/domain/purpose.ts`, `profiles.ts`, `filters.ts`, `matching.ts`, `presentation.ts`, `comparison.ts`, `summary.ts`, `src/lib/state/`, `src/lib/components/purpose/` and `data/purpose_guidance.json`.
- Keep the Chair framework, application cases and decision rules modular and versioned. Map multiple themes to a common case ID with optional contextual checks. Demonstrate how a future Chair framework can be added without duplicating products or editing the matching engine.
- Use existing catalogue records and stable IDs. Derive counts from actual data. Keep the underlying required-criteria evaluation consistent across methods. Apply purpose-specific relevance and evidence rules transparently. Explain why a product changes groups. Make excluded or uncertain alternatives inspectable.
- Reuse the existing selection summary. Include method, assumptions, comparison rationale, sources and unresolved checks. Preserve distinctions between PFS conformance, measured quality, provider claims and user judgement. No invented suitability score. Preserve C-QAS example labels and optional MIM integration.
- Keep the complete pilot usable from bundled data with no external credentials or live AI dependency. Defer live chat, new onboarding services and production C-QAS integration. The first priority is an excellent, working discovery experience.
- Maintain keyboard navigation, visible focus, readable contrast, responsive light and dark themes, reduced motion, good performance and meaningful image fallbacks. Label illustrative imagery accurately. Preserve source and licence information for new assets.

## Verify and hand over

1. Run the existing verification suite, including `npm run verify`. Run `npm run build:artifact` and exercise the static build. Check `npm run build:sites` and `npm run test:hosting` where supported. Report exactly what passed and what could not run.
2. Test the full journey in a browser at mobile, tablet and desktop widths. Inspect screenshots and refine the design. Check long labels, the first viewport, touch targets, both themes and reduced motion. Confirm the first meaningful action and catalogue bypass are visible without hunting.
3. Exercise all six opening-and-method combinations, the v2 baseline, both routes to mangroves, the empty aquatic result, required criteria with missing evidence, switching mid-study, Undo, back/forward, refresh, shortlist, comparison and copied summary. Add regression tests for shared cases, method changes and stable product IDs.
4. Specifically reproduce the previous Claude artifact issue where **Find candidate products** led to “not found” after a query-string change. Test navigation with host-supplied parameters, direct links and page reloads in the available builds. Fix application-side issues. Identify any host-specific limitation you could not reproduce or verify.
5. Leave a working local preview and give me the exact URL or launch command, links to each version where supported, desktop and mobile screenshots, a short before/after card comparison and five minutes of hands-on test instructions. Include the main decisions still open for my feedback. Do not publish, push or replace a live deployment.

Start implementing now. Make reasonable design choices and iterate after seeing the actual rendered result. If time is limited, first complete the redesigned opening, direct browse, unchanged cards and the coastal mangrove case through all three methods. Then finish the other cases and verification. Be explicit about any unfinished work.
