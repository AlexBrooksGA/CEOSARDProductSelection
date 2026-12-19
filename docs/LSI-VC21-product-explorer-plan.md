# CEOS-ARD Product Selection and Explorer

**Proposed work programme · 12 December 2026**  
**April 2027 · LSI-VC21 working demonstration and decisions**  
**LSI-VC22 · tested prototype and recommendations for adoption**

The brief names two meetings. This plan uses April as the delivery deadline for a working prototype. It reserves the interval to LSI-VC22 for trials, revision and agreement on maintenance. Meeting dates and roles are planning assumptions.

## What a user should be able to do in April

> I need to see how a wetland changes between wet and dry seasons. Cloud is a problem. I have never used radar. Can I get a map, or do I need to make one?

Within a few minutes this user should be able to explain **what each candidate measures, what work remains and where to check the data**. They should leave with two plausible alternatives or a clear reason the catalogue cannot supply what they need. An experienced analyst should still reach all assessed products in one click, compare them and copy a decision record without using guidance.

**Recommendation.** Keep one catalogue and one comparison engine. Extend the existing purpose builder with a small set of reviewed choices that connect everyday tasks to CEOS measurements and product types. Use MIM now to prepare and refresh records. Invest most of the metadata effort in the product-specific information that changes a decision. Try conversational input alongside those choices once there is a reliable baseline to test it against.

### What changes from today

The [GitHub main branch](https://github.com/AlexBrooksGA/CEOSARDProductSelection) is ahead of the local `web-rebuild` checkout. It already has a guided sentence, optional bypass, editable criteria, comparison and a copied summary. The [current mapping](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/docs/purpose-journey/GUIDANCE.md) mostly changes checks and wording. A user asking for help choosing a measurement can still see every family. Wetlands has the deepest guidance and remains illustrative.

The [public MIM connection and snapshot](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/README.md#MIM-snapshot-for-curated-products) already supply context for the 26 curated products. Publishing a curated record still depends on Python declarations and manual links. The [publication checklist](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/docs/PUBLISH_CHECKLIST.md) distinguishes repository changes from deployment. Establish the actual hosted baseline before demonstrating changes.

**The main gap is the step between a user's question and the choice of product.** For example, an analyst comparing two Sentinel-1 products needs to understand the difference between backscatter and displacement. A match on “radar” alone conceals it.

## Three ways in, one decision

| Entry | Best for | How it works | April priority |
|---|---|---|---|
| **Guide me** | People who know the problem | Ask one branching question at a time. Show a useful choice after the first answer. Keep “Unsure”, “Change” and “Browse all” available. | Build on the existing sentence. Test against the current version. |
| **I know my measurement** | Analysts and people arriving from the EO Capabilities Explorer | Accept a measurement, named product or technical need. Show possible product types, direct outputs and derived outputs. Allow a link back to the broader mission view. | Reuse search and filters. Pilot three measurement links and preserve manual browsing. |
| **Describe my task** | Users unfamiliar with EO vocabulary | Interpret a short request, present editable suggestions and ask one clarifying question. Require confirmation before applying. | Compare a simple synonym lookup with a scripted conversation. Test a live assistant only if service terms and evaluation allow. |

Keep **Browse all products** as an independent route from every starting point. Preserve the shortlist and manual filters when switching. Preview changes and offer undo. Initial browsing needs no question, search, login or service call.

### A small decision tree with a useful exit

1. **What would you like to see?** Offer changing water extent, crop greenness, surface heat and “something else”. Let the user type in their own words or pick a measurement. Ask location and period only if useful for the next check.
2. **Do you need a finished result, or can you process imagery?** A ready-made inundation map, an index and input imagery are different outputs. If there is no verified direct product, say so. Offer an appropriate external workflow and an explicit option to explore inputs. Do not silently switch the request.
3. **Ask what would change the choice.** For wetlands ask about cloud and vegetation. For crops ask whether the pixels need to resolve individual fields. For heat ask whether the user means the land surface or the air. Skip questions already answered.
4. **Offer routes before individual products.** Explain what is measured, what must be derived and one reason to choose each route. Show the candidate count, evidence gaps and alternatives. Apply only a route the user selects. Keep other products reachable.
5. **Compare and act.** Put relevant differences first. Show the source, the next check and an access link. Keep the existing selection summary and add the chosen route, rejected alternative, unresolved checks and guidance version.

### Proposed April journeys

| User task | CEOS connection | Candidate routes and comparison | What would change the decision? |
|---|---|---|---|
| Map changing water extent in an African wetland | [CEOS SDG 6.6.1 guidance](https://ceos.org/document_management/Ad_Hoc_Teams/SDG-AHT/Support%20Sheets/SDG_6.6.1_EO_Support_Sheet_v2023_1.pdf#page=24) and MIM Surface Water Extent, 29/295 | Compare Sentinel-2 Level-2A reflectance with [Digital Earth Africa Sentinel-1 backscatter](https://docs.digitalearthafrica.org/en/latest/data_specs/Sentinel-1_specs.html). Both require a water classification. Allow both routes together. | Check cloud-free dates in each season, radar response under vegetation and local validation. A clear-sky repeat interval cannot answer these questions. |
| Compare crop greenness through a growing season | [LSI-VC discussion of GEOGLAM variables](https://ceos.org/document_management/Virtual_Constellations/LSI/Meetings/LSI-VC-15/Documents/CEOS%20Support%20for%20GEOGLAM%20EAVs%20-%20White%20Paper%20for%20LSI-VC%20%281%29.pdf) and MIM Vegetation, 13 | Compare Sentinel-2 Level-2A and Landsat Collection 2 Surface Reflectance. [NDVI uses red and near infrared](https://www.usgs.gov/landsat-missions/landsat-normalized-difference-vegetation-index). Explain that greenness is one indicator of condition. | Check band grids, valid pixels per field, cloud masks and consistency across dates. A request for yield needs additional evidence and a model. |
| Compare hot land surfaces across a city | [MIM Land surface temperature, 14/170](https://ceos-capabilities.org/api/analysis/resolve?query=land%20surface%20temperature&limit=3) and the Surface Temperature PFS | Compare Landsat Collection 2 Surface Temperature and [Constellr LSTprecision](https://constellr.github.io/product-lst/LST-precision/). Contrast an archive search with tasking. | Check overpass time, availability, costs, effective thermal detail and [Landsat emissivity gaps](https://www.usgs.gov/landsat-missions/landsat-collection-2-known-issues). For air temperature, explain why these products alone cannot answer the question. |

These are proposed examples for review. A CEOS topic provides a link to evidence and vocabulary. Users need no knowledge of CEOS programmes to start. Support other tasks with measurement search, manual filters and a clear “we do not have a reviewed route for this yet” message.

### What the wetland comparison should say

| Decision | Sentinel-2 Level-2A | Digital Earth Africa Sentinel-1 RTC |
|---|---|---|
| What do I receive? | Surface reflectance. Use spectral information to classify open water. | Radar backscatter. Derive a water classification and check it against local conditions. |
| What could I miss? | Clouds and shadows can hide wet-season water. Band grids vary from 10 to 60 m. | Vegetation, terrain and rough water complicate interpretation. The catalogue reports approximately 20 m. |
| What should I try first? | [Check scenes](https://dataspace.copernicus.eu/) in two representative months and inspect cloud masks over the wetland. | [Check the service area, data and masks](https://docs.digitalearthafrica.org/en/latest/data_specs/Sentinel-1_specs.html) for those months. Validate against known wet and dry areas. |

If the user needs a finished map, the first answer changes. **No finished seasonal water map is established in these 26 records.** Offer [NASA OPERA Dynamic Surface Water Extent](https://www.jpl.nasa.gov/go/opera/products/dswx-product-suite/) as an external source of mapped observations. Check coverage and dates and explain that a seasonal comparison still takes work. Its [RTC-S1 input](https://www.jpl.nasa.gov/go/opera/products/rtc-product/) has a separate catalogue record. Never transfer the input's CEOS-ARD status to the derived map. This gives the user a useful next step even when they leave the Explorer.

## How selection should work

**Start with transparent rules.** Give each route a version, sources, review status, intended output, validated product types, any necessary bands or modes, alternatives and checks. Keep a single set of rules for all entry points. Use product type and reviewed attributes before mission names. Explicitly distinguish SAR backscatter from interferometric displacement and polarimetry. Reuse the current Required, Preferred and Ignore controls.

- User-confirmed requirements split results into meets, outside and needs evidence. Preferences affect order only. Show the reason for every exclusion and let the user relax a constraint. Qualitative phrases such as “small fields” never become arbitrary metre limits.
- Treat a missing value or an incompatible measurement basis as an open check. For example, a requirement on delivered pixel spacing needs the relevant band or mode. A mission revisit or a product name cannot prove usable observations at a place.
- Keep four questions separate. What does it measure? What PFS assessment applies? What quality evidence exists? Does the user judge it suitable? A single star rating would hide these distinctions.

**Reuse the EO Capabilities Explorer where it adds value.** In a live test, [wetlands](https://ceos-capabilities.org/api/analysis/resolve?query=wetlands&limit=3) produced no result. [Seasonal inundation](https://ceos-capabilities.org/api/analysis/resolve?query=seasonal%20inundation&limit=3) returned Surface Water Extent and Surface inundation. The [capability response](https://ceos-capabilities.org/api/analysis/capability?wmo=29%2F295) lists missions, including Landsat 8 and 9, but its active list omitted both Sentinel missions in the example above. A strict join would discard useful candidates. Use the service for terminology and broader mission exploration. Maintain the reviewed links from measurements to product types in the Product Explorer.

**Conversational experiment.** The [CEOS API description](https://ceos-capabilities.org/api/openapi.json) documents a tool-based chat service with availability and usage limits. Confirm permitted reuse and data handling with its team. For April, start with local examples and a structured draft containing intent, output, optional measurement IDs, explicit limits and unresolved questions. Show the interpretation before applying it. Do not send private locations, periods or notes by default. The assistant can clarify words, while the catalogue supplies all product IDs, facts and sources. Fail back to the same questions with the draft intact.

## Delivery plan

| When | Lead to agree | Deliverable and exit test |
|---|---|---|
| December 2026 to mid-January | Explorer lead, LSI-VC and MIM contact | Confirm the demo build. Time the current journeys. Agree three user tasks, six pilot records, reviewers and a public-data example with the Assessor team. Reconcile the two missing products and the RCM variant in the [evidence review](LSI-VC21-metadata-and-onboarding.md). |
| Late January to February | Explorer developer, catalogue curator and application reviewers | Complete wetlands end to end first. Add output choice, route explanations, checks and access actions. Move the 26 records to editable data with equivalent generated output. Demonstrate a new draft and a change without editing Python. |
| March | Developer, providers and SEO/Assessor contact | Extend to crop and heat. Test one permitted provider mapping, including a changed value and a private file. Compare guided, browse and conversation paths. Run usability sessions and fix the main failures. |
| April · LSI-VC21 | Explorer lead and LSI-VC | Demonstrate the user journey and the maintainer's review. Supply an offline snapshot, field coverage, test results, limitations and decisions requested. |
| After LSI-VC21 to LSI-VC22 | Named maintainers and participating providers | Repeat with a second provider and a different product family. Resolve ownership and update frequency. Retest with independent users and present the revised prototype, evidence of improvement and a recommendation on wider adoption. |

**Protect the deadline.** The minimum April demonstration is one reviewed wetland journey, direct browse and comparison, two enriched products and a repeatable staged import. If provider access slips, label a synthetic example and show precisely which exchange is untested. If capacity is tight, defer live chat first, then the third journey. Keep live C-QAS, automatic publication and local scene search outside the April commitment.

## How to tell whether it helps

Proposed pilot targets, to agree before testing. Recruit six people across novice, practitioner and specialist roles. Give each two comparable tasks in a different order across the existing and proposed versions. Record time, route changes, unsupported conclusions and the next action they identify. Report counts with examples of failures. This is a small usability study.

- At least five of six find a plausible pair or correctly identify a missing output within three minutes, explain one trade-off and identify one unresolved check.
- Every participant can bypass guidance. An expert can reproduce a manual comparison with the same filters, selections and no forced questions.
- Run 30 prompts across the three tasks, including ambiguous terms, unrepresented outputs and contradictory constraints. Compare the same expected choices for the decision tree, synonym lookup and assistant. Require zero invented product facts or silently applied restrictions. Keep chat experimental unless it improves completion or reduces clarification without increasing errors.
- A curator can add one new record and update one existing record with no source-code edits. A second identical import produces no change. A conflicting value waits for review and private evidence never appears in public outputs.

## Five-minute LSI-VC21 demonstration

1. **First minute** — Skip guidance, filter and compare. Return to the question about an African wetland.
2. **Second minute** — Choose a finished map. Show the gap. Switch to inputs and choose both optical and radar.
3. **Third minute** — Compare the two products, show what a missing observation history means, open the provider check and copy a provisional selection.
4. **Fourth minute** — Open a MIM-derived draft and a provider correction. Show what changes, what stays private and what the curator must decide.
5. **Final minute** — Show the labelled C-QAS example once. Ask LSI-VC to nominate route reviewers, agree ownership of product identifiers and corrections, and sponsor one public Assessor export and a second provider trial.

**Suggested work-plan wording.** By April 2027, demonstrate an optional guided route from common Earth observation tasks to traceable CEOS-ARD product comparisons, alongside unrestricted catalogue browsing. Demonstrate a repeatable method for adding and updating products using CEOS MIM records, provider information and permitted assessment evidence. Use LSI-VC21 feedback and provider trials to present a tested prototype and maintenance proposal at LSI-VC22.
