# CEOS-ARD product catalogue • 13 December 2026

**Bundle 28 assessed products by default.** Keep the existing 26 IDs and add RADARSAT-1 NRB and THEOS-1 Surface Reflectance. Show the mission and sensor facts already available through MIM alongside a short description of what users can actually obtain. Both additions are archive missions.

The [28-product audit and worklist](ceos_ard_catalogue_audit_2026-12-13.csv) contains the mission facts, gaps, first research question and evidence links for each record. This is the pre-update baseline. The [implementation summary](ceos_ard_population_summary.md) and [remaining gaps](ceos_ard_remaining_gaps.csv) reflect the subsequent 28-product catalogue.

## What qualifies

The [CEOS dataset register](https://ceos.org/ard/index.html#datasets) contained 70 rows on 13 December. Of these, **28** had status `CEOS-ARD`, six were under peer review and 36 were under development. Include only the 28. For example, THEOS-2 remains under review. Count assessments by product and family, so Landsat surface reflectance and temperature remain separate, while reviewed radar modes stay attached to their parent product.

The assessed set comprises **10 surface reflectance, four surface temperature, 12 normalised radar backscatter, one polarimetric and one interferometric displacement** product. The backscatter count combines three legacy NRB and nine SAR-NRB entries. Preserve their original family codes and assessed specification versions.

I checked all 59 [MIM products](https://ceos-capabilities.org/api/products) for a CEOS-ARD instrument link and a CEOS-ARD certification with both an approval date and a review URL. The same 28 qualified. All [26 current links](../data/mim/links.json) matched by ID, family, version and approval date. After normalising URLs, only [RCM POL](https://ceos-capabilities.org/api/product/52) had a different review target. Keep the 16 m StripMap and 30 m ScanSAR evidence together. The register determines membership when the sources diverge.

## Two additions ready for curation

| Product and provider | CEOS decision | MIM product / mission / instrument |
|---|---|---|
| RADARSAT-1 (NRB) · NRCan/CSA | [Threshold, SAR v1.3.1, p. 4](https://ceos.org/ard/files/Peer%20Reviews/SAR/v1.3.1/NRCan-Radarsat1/RADARSAT1_CEOS_ARD_Review_Summary.pdf#page=4) · 17 Aug 2026 | [56](https://ceos-capabilities.org/api/product/56) / [243](https://ceos-capabilities.org/api/mission/243) / [456](https://ceos-capabilities.org/api/instrument/456) |
| THEOS-1 Surface Reflectance · GISTDA | [Threshold, SR v5.0.2, p. 3](https://ceos.org/ard/files/Peer%20Reviews/SR/v5.0.2/THEOS-1_Peer_review_summary.pdf#page=3) · 21 Sep 2026 | [130](https://ceos-capabilities.org/api/product/130) / [475](https://ceos-capabilities.org/api/mission/475) / [858](https://ceos-capabilities.org/api/instrument/858) |

**RADARSAT-1** flew from 1995 to 2013 on a 24-day repeat orbit. The [self-assessment, p. 1](https://ceos.org/ard/files/Self%20Assessments/SAR/v1.3.1/NRCan-Radarsat1/CCRS_RADARSAT1_Self_Assesment_CEOS_ARD_Peer_review.pdf#page=1) covers HH Stripmap. The [NRCan collection](https://eodms-sgdot.nrcan-rncan.gc.ca/search/collections/r1-ard) describes Canadian land coverage and provides STAC access. Its extent starts before launch and its bounding box spans the world. Check actual holdings before publishing dates. A [Fine-mode item](https://eodms-sgdot.nrcan-rncan.gc.ca/search/collections/r1-ard/items/8e2a8570-d503-4406-b2dc-976f67b0eadf) reports 10 m spacing, HH GeoTIFF and specification version 1.1. Verify the version and Standard-mode grid before applying any of those details across the assessment.

**THEOS-1** flew from 2008 to 2025 on a 26-day repeat orbit. [GISTDA](https://sites.google.com/gistda.or.th/gistda-ard/satellite-services/theos-1) describes a four-band multispectral camera with a 90 km swath. The [self-assessment](https://ceos.org/ard/files/Self%20Assessments/SR/v5.0.2/Peer_Review_CEOS-ARD-PFS-SR-v5.0.2_THEOS-1.pdf#page=23) identifies a cloud and shadow layer in B5. The 15 m figure describes the sensor. Check delivered spacing, archive area and availability through the [registry-listed portal](https://awagad.gistda.or.th/). The exact downloadable collection remains unverified.

## What to show from MIM

Reuse the [bundled snapshot](../data/mim/snapshot.json) and the existing [mission detail panel](../src/lib/components/MimPanel.svelte). Both the snapshot and the [live edition](https://ceos-capabilities.org/api/meta) identify edition `e574f0c2`, dated 23 October 2026. For the two new records I used the linked API records above. Counts require a value on **every** linked mission or instrument for the product. They measure availability, not agreement with the provider.

| Mission or instrument fact | Available | Display decision |
|---|---:|---|
| Mission, lead agency, status and launch date | 28/28 | Show launch year and mission status. Keep the product provider separate. Show mission end only for completed missions. |
| Instrument name, type and wavebands | 28/28 | Give a short sensor description. Keep wavelengths and mode tables in details. |
| Orbit type and altitude | 27/28 | Show together. HiVE lacks both in MIM. |
| Instrument swath | 27/28 | Prefer mode-specific text. EarthDaily already has a provider value to check. Avoid using a maximum where the assessed mode is narrower. |
| Ground-track repeat | 23/28 | Label as orbit repeat. Leave blank for Constellr, DESIS, EarthDaily, NovaSAR-1 and StriX. |
| Radar imaging modes | 14/14 radar products | Offer instrument capability in details. Verify which modes and polarisations the provider delivers. |

Extend [MimSummary](../src/lib/domain/mim.ts) for comparison with orbit, spectral summary and qualified swath. Use the existing MIM source marker and show the edition date. Present one shared value when missions agree and name the platforms when they differ. For StriX, show the constellation alongside the retired demonstrators. Review the MIM DESIS swath of 44–57 km against the curated value of about 30 km before displaying a single number. Keep instrument resolution, orbit repeat and mission status out of product filters.

## A short provider checklist for all 28

Use five questions per product. The counts below refer to the [26 bundled records](../data/ceos_ard_products.json) only. The MIM product response provides 20 access links and one format across the target 28. It leaves both additions and all five existing access gaps unresolved.

| Question | Capture once per assessed product or variant | Starting point |
|---|---|---|
| What do I receive? | Delivered measurement, key bands or polarisations, and one useful quality mask or limitation | Family is known for all 26. Check the science layer and mask in the guide or sample. |
| What is the grid? | Delivered pixel spacing by band or mode, with units and any resampling caveat | 22 have product-level descriptions, including 19 with one primary number. Retain valid lists and ranges. |
| Where and when can I get it? | Service area, archive start and end or ongoing status, archive versus tasking, documented update or composite period | 20 have product coverage. Seven have a product revisit or update description. Add structured archive dates. |
| How do I obtain it? | Collection link or ordering route, registration, licence or cost conditions, sample if available | 21 access links and 19 sample links. Check destinations and label their purpose. |
| Can I read it? | Science file format, units and any required scale or offset | 20 formats and 15 storage depths. Verify encoding against the delivered layer. |

Use a collection guide or provider catalogue first, then the assessment and a representative sample. Save source URL, section, checked date, scope and confidence in the [field log](../data/ceos_ard_research_log.csv). Keep uncertainty explicit. For a closed archive, record the end and mark future updates inapplicable. Leave accuracy scores, latency commitments, full band tables and detailed processing histories for later unless already documented.

## Delivery sequence

1. **Add two.** Use the proposed IDs in the CSV in [the catalogue generator](../tools/populate_ceos_ard.py) and [MIM links](../data/mim/links.json). Record the December evidence dates explicitly. Preserve the approved September edits. Regenerate the catalogue, provenance and [MIM snapshot](../tools/build_mim_snapshot.mjs). Update generated counts and the old additional-products report. Verify browse, compare, shortlist and offline use for both archives.
2. **Resolve 12 existing records** missing at least one of grid, coverage, format or access. Start with the five access gaps. Check [OPERA RTC](https://www.jpl.nasa.gov/go/opera/products/rtc-product/) and [DISP](https://www.jpl.nasa.gov/go/opera/products/disp-product-suite/) at ASF, [EarthDaily L2A](https://docs.earthdaily.com/data/edc-product-specification/) and [StriX ORT](https://www.synspective.com/news/ceos_ard_certification/) against the assessed releases. GA Sentinel-1 NRB has a sample link. Locate the production collection separately.
3. **Enrich the remaining 14** with the same checklist. Work by provider to reuse documentation. Check global and US Landsat separately. Record the PROBA-V grid naming discrepancy and both RCM POL variants. Apply the five questions to the first two batches as well.
4. **Check each refresh.** Compare the register against linked IDs and flag new, changed or withdrawn assessments for review. Test 28 unique assessed cards offline and after loading this MIM edition. [Current merging](../src/lib/state/app.svelte.ts) uses exact IDs, so explicitly map linked `mim-product:<id>` aliases to curated IDs and preserve saved links. Update count-based and parity fixtures. Verify that unknowns stay visible and no mission fallback changes a match.

**Reading the CSV.** Filter by `batch` and start with `first_check`. The six gap flags measure the existing bundle only. A product grid requires product-level display text, area requires a known product-level category, and timing requires product-level revisit text or an update description. The other flags check format, access and sample presence. New access links come from CEOS. Reference URLs are research leads. Mission columns list distinct values, so resolve the IDs for platform-specific pairings. The two new catalogue IDs are proposals. Presence does not establish link health or version compatibility.

Mission and instrument data adapted from the [CEOS MIM Database](https://database.eohandbook.com) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The worklist groups records by assessment, shortens dates and adds editorial research priorities.
