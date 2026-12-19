# Product onboarding and evidence review

Supporting analysis for the [April 2027 work programme](LSI-VC21-product-explorer-plan.md) · checked 12 December 2026

## Decision

Start importing **drafts and changes** now. Use the public CEOS Missions, Instruments and Measurements (MIM) database for identity, relationships and assessment references. Maintain richer product facts separately under review. The highest-value exchange with the Assessor is a small set of releasable, typed product facts with evidence references. A second copy of the submission workspace would bring unnecessary confidentiality and maintenance risks.

## What the current sources actually cover

Compared the [curated JSON](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/data/ceos_ard_products.json) with the [live product response](https://ceos-capabilities.org/api/products) using the repository's [manual ID links](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/data/mim/links.json). The [MIM edition](https://ceos-capabilities.org/api/meta) returned was `e574f0c2`, data as of 23 October 2026. The [API schema](https://ceos-capabilities.org/api/openapi.json) identified itself as 0.4.6-beta. These counts describe that edition and the 26 linked records, not the completeness of future models.

**59 MIM products → 28 with a CEOS-ARD status on an instrument link and a CEOS-ARD certification containing both review URL and approval date → 26 linked to the Explorer and two to investigate.** This is a deliberately strict count for this analysis. The current Explorer accepts a date or a review URL alongside the relevant status and certification. The [CEOS-ARD registry](https://ceos.org/ard/index.html#datasets) and applicable review remain the authority for publication.

| Attribute | MIM populated out of 26 | Curated out of 26 | Action |
|---|---:|---:|---|
| Product name, type and instrument association | 26 | 26 | Retain MIM ID and original names. Match by ID and version, preserve local display names and aliases. |
| PFS version and approval date | 26 | 26 | All 26 agree on both. Use for reconciliation and retain the assessed version. |
| Peer-review link | 26 | 26 | Inspect differences at the variant level. A populated URL does not establish scope. |
| Product access link | 20 | 21 | MIM fills none of the five missing links. Distinguish DOI, search, order and download. |
| Instrument–product documentation link vs curated information link | 21 | 25 | Product-level MIM documentation URLs also exist for all 26, but can lead to the general registry. Label links by destination. |
| Product format | 1 | 20 | The one MIM value is already represented. Use provider specifications by asset for the rest. |
| Provider product code | 1 | No dedicated field | Add as an alias when supplied. Never require it to join existing records. |
| Explicit product-level numeric grid or resolution | 0 | 19 | The JSON has 21 numbers, two retained at mission level. Preserve band and mode qualifiers. |
| Numeric nominal revisit at product level | 0 | 1 | Nine curated values have numbers, eight describe a mission or constellation. Store separately from usable dates. |
| Numeric product update interval | 0 | 2 | Six records have descriptive update text. Preserve it. Never convert an archive refresh to acquisition frequency. |
| Storage bit depth | 0 | 15 | Separate delivered encoding from instrument quantisation. |
| Geometric / radiometric accuracy descriptions | 0 / 0 | 2 / 1 | Preserve metric, units, conditions and evidence. Avoid ranking unlike quantities. |

Here zero means absent from the product payload for that attribute. Other MIM endpoints supply instrument and mission context. Counts indicate field presence, not link health or independent validation. For arrays, count a product once if at least one related row has the value. For grid and nominal revisit, require the corresponding curated basis to equal `product`. The repository's [own reconciliation](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/reports/mim_reconciliation.md) provides a useful regression check. Data attribution — [CEOS MIM Database](https://database.eohandbook.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Counts and comparisons are derived.

### Four real test cases for January

| Case | Evidence | Expected curator action |
|---|---|---|
| New records | [Radarsat-1, ID 56](https://ceos-capabilities.org/product/56) and [THEOS-1 Surface Reflectance, ID 130](https://ceos-capabilities.org/product/130) meet the strict MIM check and lack curated links. Neither provides an access link in the response. | Stage both. Check the registry, version, exact variant and peer review. Pilot one end to end. Leave unknowns visible. |
| Same name, different evidence | [NRCan RCM POL, ID 52](https://ceos-capabilities.org/api/product/52) points to a 16 m StripMap review. The curated primary link points to a 30 m ScanSAR review. | Verify both scopes. Model one product with distinct variants and evidence where confirmed. Never silently replace one with the other. Ignore encoding-only differences such as spaces versus %20 for ID 51. |
| Same product, different access routes | ID 133 points to JAXA G-Portal versus Earth Engine. IDs 46 and 119 offer DOIs versus EarthExplorer. | Keep compatible destinations with role labels. Only flag a conflict if the destinations disagree about the product or version. |
| Missing endpoint or changed mission list | MIM and the curated records both lack access links for EarthDaily, OPERA RTC-S1, GA Sentinel-1 NRB, OPERA displacement and Synspective StriX. The Sentinel-2 link also restricts the curated record to 2A/2B. | Verify [JPL’s RTC-S1 access guidance](https://www.jpl.nasa.gov/go/opera/products/rtc-product/) first. Check whether additional satellites are within the assessed scope before expanding any record. |

## Make six records more useful

Each pilot record should answer what the user gets, what they still need to compute, where and when data exist, what could go wrong, and where to try it. Record “unknown” with a next check when evidence is missing. Do not mark route guidance reviewed until the relevant application specialist has signed off.

| Pilot | First enrichment to verify | Why it matters |
|---|---|---|
| Sentinel-2 Level-2A · 67 | Relevant red, near-infrared and water-sensitive bands, their grids, cloud and shadow masks and collection history | One headline resolution hides differences between bands. |
| Landsat Collection 2 SR · 46 | Band mapping by sensor, scale and offset, QA bits, start dates and portal vs DOI | A user can calculate a consistent index and know which pixels to discard. |
| Digital Earth Africa Sentinel-1 RTC · 65 | Service area, archive, polarisation, units, masks and [current access methods](https://docs.digitalearthafrica.org/en/latest/data_specs/Sentinel-1_specs.html) | A user can check actual wet-season observations and obtain a sample. |
| OPERA RTC-S1 · 54 | ASF route, coverage, burst geometry, posting, terrain effects and relationship to DSWx-S1 | Distinguishes a backscatter input from a mapped-water output. |
| Landsat Collection 2 ST · 119 | Effective thermal detail vs 30 m grid, acquisition time, missing emissivity values and quality flags | Avoids promising street-level detail or complete coverage. |
| Constellr LSTprecision · 140 | Tasking vs archive, geographic limits, ordering conditions, cost and latency | Distinguishes possible acquisition from a usable historical record. |

Across the full catalogue prioritise access method, licensing and registration, archive dates, geographic scope, tasking, delivery latency and samples. Then capture required bands or modes, masks, grid, units, scaling and known limitations by route. Add accuracy only with a named metric and test conditions. Test usefulness by recording how many open questions a provider check resolves.

## Which system should supply each fact?

| Source | Fields and grain | How the Explorer should use them |
|---|---|---|
| [MIM products](https://ceos-capabilities.org/api/products) and [individual product](https://ceos-capabilities.org/api/product/133) | `product_id`, `product_name`, `category`, `type`, `level`, `format`, `documentation_url`, `source` | Seed identity and candidate product class. Map product type explicitly. An optical category can include a surface temperature product. |
| MIM `instruments[*]` within products | `instrument_product_id`, `instrument_id`, provider name/code for the product when present, `product_status`, `access_url`, `documentation_url` | Keep every relationship. Resolve missions and instruments through the existing snapshot. A mission operator need not be the product provider. |
| MIM `certifications[*]` and official registry | `scheme`, `spec_version`, `approval_date`, `review_url` | Select by scheme and scope. Confirm tier, evidence, assessment status and version against the published result. Never apply the latest PFS retroactively. |
| MIM mission, measurement and instrument records | Operating dates and status, sensor characteristics, measurement vocabulary, [SAR mode details](https://ceos-capabilities.org/api/instrument/1589/sar-parameters) | Supply context and proposed associations. Keep mode capability distinct from delivered grid, schedule and coverage. |
| Provider collection, specification and Assessor export | Collection ID and revision, access terms, archive extent, bands or modes, masks, processing, grid, units, method, evidence | Accept an assertion only at its documented scope. Require review before it affects a filter. |
| Provider search or STAC Item | Scene time, geometry, cloud fraction, asset grid and file encoding | Show a sample or direct users to verify place and date. Never infer archive continuity, usable frequency or a collection-wide constant from one scene. |
| Explorer editors and users | Reviewed application routes, caveats, checks, user requirements and notes | Version editorial guidance. Keep personal judgement and private context out of the published catalogue. |

The draft CEOS [SAR example](https://ceos-capabilities.org/ard-process/ard_sar_process.html) and [optical example](https://ceos-capabilities.org/ard-process/ard_optical_process.html) illustrate this division. The SAR exercise uses instrument parameters and product files. The optical write-up describes a proposed band model. Confirm schema and population before depending on a new endpoint.

## A practical exchange with the Assessor team

**Observed.** The shared CEOS-ARD Assessor Vuetify demonstration shows separate Threshold and Goal claims, linked values, saved XML paths, a potential community encoding, URL or DOI references and visibility per file. Its public preview counts accepted requirements and exposes only documents marked for publication after approval. A valid linked value can still be part of an unapproved claim. The [Editor](https://github.com/moregeo-it/ceos-ard-editor) and [server](https://github.com/moregeo-it/ceos-ard-server) document authoring and workspace functions. I could not verify a released mapping export or API. The following is a proposed exchange to test with SEO.

**Ask for one public example bundle.** Include a provider collection ID and revision, optional MIM ID, assessment ID, exact PFS and requirement ID, tier, claim state, reviewer decision, evidence reference, metadata encoding and version, selector language and expression, expected type, units, scope, release permission and revision date. Agree whether extraction occurs inside the Assessor or against an approved public sample. Prefer a provider-approved export of facts when the evidence file is private. An explicit release decision must cover the derived fact itself.

### One mapping, three different decisions

Use the draft [SR `time-sr` requirement](https://github.com/ceos-org/ceos-ard/blob/ef692c146d5fec240e74b8caf9f253911b9a5def/requirements/metadata/time-sr.yaml) to illustrate the difference. This synthetic exchange mirrors the demonstration's metadata structure and makes no claim about a real product or an agreed wire format.

```json
{
  "collection": "example-sr",
  "revision": "1",
  "pfs": { "family": "SR", "version": "5.0.2", "requirement": "time-sr", "tier": "threshold" },
  "claim": "provider-declared",
  "review": "pending",
  "evidence": { "ref": "example-item", "release": "private" },
  "mapping": {
    "encoding": "STAC Item 1.1.0",
    "language": "JSONPath",
    "selector": "$.properties.datetime",
    "expected": "date-time with seconds and UTC offset",
    "scope": "item"
  },
  "publishFact": false
}
```

1. **Extraction** — an authorised process can check that the selector resolves to one valid timestamp. The result describes one scene. It cannot establish per-pixel time, update interval or earliest archive date.
2. **Assessment** — the reviewer decides whether the evidence meets that version's Threshold requirement. Goal has different per-pixel semantics. A successful lookup cannot confer compliance.
3. **Publication** — this example exports nothing publicly. For an explicitly releasable, verified collection statement, the Explorer could instead say “Acquisition time is recorded per scene” and cite a public description.

| Proposed selector on compatible metadata | Possible use | Block automatic promotion when… |
|---|---|---|
| `$.properties.gsd` | Sample ground sampling distance | Multiple band grids exist, units are unclear or scope is only one item. |
| `$.properties['proj:code']` | Sample coordinate reference system | Projection varies by tile or zone. |
| `$.assets.SCL.roles[*]` | Evidence of a mask asset | Meaning, availability across versions or flag definitions are unconfirmed. |
| `$.properties['eo:cloud_cover']` | Example scene quality context | Always keep it at scene level. It does not measure valid pixels in the user's area. |
| `$.extent.temporal.interval[*]` on a STAC Collection | Candidate archive intervals | Intervals are open, discontinuous or refer to a different collection revision. |

For XML, preserve namespace bindings and XPath separately. For PDF or DOI evidence, keep a section or page reference and a reviewed assertion. Test selectors against at least two permitted samples, including a missing field, changed path and multiple values. Store the mapping once per encoding version with provider overrides. Associate each extracted value with its evidence and scope. Do not execute provider code or expose private files, selectors or URLs in browser data, logs or exports.

## Minimal implementation path

1. **Preserve the current output.** On a branch based on GitHub main, export the current curated declarations and field research log into editable, schema-validated per-product records. Preserve stable Explorer IDs and existing links. Generate the current catalogue and log from these records. Prove equality for all 26 products, URL state and matching before retiring the Python declarations.
2. **Extend the existing import.** Reuse [snapshot generation](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/tools/build_mim_snapshot.mjs) and ID links. On a new edition, stage new, changed, withdrawn and ambiguous records. Repeat identical imports without changes. A missing upstream product triggers review and preserves the last approved record.
3. **Review differences by field.** Record old and proposed value, units, scope, variant, source, version, retrieval date, permission, decision and reviewer. Match exact IDs first. Queue uncertain names, one-to-many relationships and conflicts. Maintain multiple compatible access links. Keep staging separate from public build inputs.
4. **Publish a reviewed snapshot.** Validate and regenerate the JSON and research log, run the existing tests and inspect a preview. Keep the previous approved snapshot for rollback. Generate public files from explicitly allowed fields. Keep live MIM context display-only until accepted into a reviewed record. Direct MIM browsing stays available with its own source label.
5. **Trigger maintenance.** Compare MIM editions at each refresh and recheck provider submissions on revision. Revalidate affected routes when a product, PFS or encoding changes. Show last checked and report a correction. A versioned file and pull request are enough for this pilot. Consider a separate editing service only if curator volume warrants it.

**C-QAS boundary.** Preserve the existing labelled examples and [local report format](https://github.com/AlexBrooksGA/CEOSARDProductSelection/blob/main/docs/CQAS_REPORT_FORMAT.md). Reserve product revision, tested scene or population, metric, method, date, review state and evidence link. Keep simulated results out of ranking and assessment status. No production service contract is assumed.

**Questions for the working session.** Can MIM provide stable identifiers across revisions and variants? Who resolves registry discrepancies? Can the Assessor release a small versioned set of approved facts independently of private evidence? Which provider will supply a second sample and accept responsibility for corrections? Who reviews the measurement-to-product rules, and on what cycle?
