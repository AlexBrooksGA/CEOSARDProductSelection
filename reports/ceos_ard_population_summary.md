# CEOS-ARD catalogue population summary

Latest evidence review: 2026-12-13. See the field log for individual check dates.
Approved review document: reports/ceos_ard_changes_2026-09-14.csv

## Outcome

- Supplied assessments: **28**
- Added as canonical researched catalogue records: **28**
- Existing demo records matched: **7 of 7** (consolidated into 5 canonical assessment records)
- Evidence updates are applied after the historical review. See tools/data/catalogue_evidence.json.
- Manual-review issues: **9**
- Products with an explicitly confirmed overall tier: **28**
- Products with confirmed product-level primary spatial resolution: **19**
- Products with revisit context including qualified orbital repeats: **28**
- Products with output storage bit-depth information: **15**
- Products with geometric accuracy information: **3**
- Products with radiometric/temperature accuracy information: **1**
- User-approved review rows applied: **147**
- Blank rows in the edited review document ignored: **intentional removals**
- Review before-value conflicts: **0**

## Coverage after the December review

See the [remaining gaps by product](ceos_ard_remaining_gaps.csv) and [field evidence](../data/ceos_ard_research_log.csv). Counts include only populated fields. Links may lead to a portal or ordering instructions. No local scene availability is implied.

| Field | Records |
|---|---:|
| Measurement or quality notes | 28 |
| Archive period | 13 |
| Access route | 27 |
| Access guidance | 15 |
| Format or qualified example | 22 |
| Geographic coverage | 21 |
| Sample link | 20 |

## Existing-record matching and duplicate handling

The application now loads the 28 canonical official assessments rather than appending them to the seven demo cards. Landsat 8/9 Collection 2 cards map to the official multi-mission Landsat Collection 2 SR assessment; the two Landsat 8/9 U.S. ARD cards map to the official multi-mission U.S. ARD SR assessment. Sentinel-2, EarthDaily, and AIR-CAS each map to an official record. Matching demo IDs are retained in `existing_demo_record_ids`. The two official Landsat temperature assessments are new because the demo contained only SR variants.

The original demo's defensible Landsat, Sentinel-2 and EarthDaily values were replaced by more precise official product documentation. AIR-CAS values that could not be product-confirmed remain visibly marked as mission/instrument-level or ambiguous; unsupported processing fields were not promoted into the canonical record.

## Commonly unavailable fields

All assessments have tier evidence. Archive dates and access conditions remain incomplete. MIM mission lifetimes are shown separately where archive dates are missing. Sensor capability cannot establish these fields.

## Mission and instrument data

The bundled CEOS MIM snapshot supplies display context. The catalogue uses provider evidence for product fields. See reports/mim_reconciliation.md for linked identities.

## Authoritative sources consulted

The live CEOS Analysis-Ready Datasets register was used for every assessment's official status, PFS type/version, organisation, mission/instrument links, approval date, and assessment-package URLs. Product details were supplemented from JAXA EORC, USGS Landsat, ESA/Copernicus SentiWiki, NASA/JPL OPERA, DLR/EnMAP/DESIS, VITO PROBA-V, NRCan/CSA, NRSC/Bhoonidhi, CSIRO, Digital Earth Africa, Constellr, EarthDaily, Catalyst, and Synspective primary documentation. Every researched field, including failed lookups, is represented in `data/ceos_ard_research_log.csv`.
