# Catalogue, product detail and comparison

**Design review and build brief · 13 December 2026**

Keep the MIM-aligned grid, fonts, colour system and card styling. The priority is to get the facts that change a decision onto the first screen, then make the evidence easy to inspect.

The site on port 5277 showed 26 curated products during review. I used a separate preview of the 28-product workspace for the measurements below. This was a desktop walkthrough at 1280 × 720. The three comparison products were Landsat Collection 2 Surface Reflectance, Sentinel-2 Level-2A and EnMAP. No screening criteria were active.

## 1. Fix two misleading comparisons first

- **File storage and radiometric depth.** In the optional technical comparison, all three examples showed 16-bit twice. The second row used storage as a fallback under “Radiometric bit depth”. The catalogue has 15 records with storage depth and no numeric radiometric depth. Use the same radiometric-only fact as the product page. If every value is unknown, hide that row in the compact view. Keep the source note available.
- **Product archive and mission lifetime.** For THEOS-1 and RADARSAT-1, lead with “Mission complete · Check archive availability”. Put the MIM dates beside the mission name. Show “Archive dates unconfirmed” in the archive field. Do not treat a past repeat period as a promise of future acquisitions. Keep the existing sample and instrument qualifications attached to the value, including in narrow layouts.

## 2. Let people compare immediately

The current shortlist, notes and criteria push the comparison heading to 1,175 px. Spatial resolution starts at 1,737 px, coverage at 2,103 px, data format at 3,471 px and access at 3,540 px. The complete page is 4,035 px tall. Adding more shortlisted products makes the lead-in longer.

**Proposed interaction**

1. With two or three saved products, offer **Compare all** beside the shortlist count. With more than three, show a compact selector with the existing three-product limit. Preserve the user's explicit choices and notes. A single product should prompt the visitor to add another.
2. Open the comparison at the top of the content area. Use **Change products**, **Criteria**, **Notes** and **Share** in a compact toolbar. Keep criteria visible as a short summary when active. Retain the warning when a note needs review.
3. Pin the product names and providers beneath the site header as the page scrolls. Keep the existing pinned field column. Use short, unambiguous titles that distinguish global and U.S. ARD products. Keep full titles available.
4. Start with **Essentials**. Offer **Differences only** and expandable sections for processing, assessment and quality, MIM, and sources. Keep missing-versus-known values visible. Show a shared warning once. Compare values, units, meaning and scope before flagging a difference.
5. Move repeated explanations into row-level help. Replace full-cell yellow shading across most rows with the existing “Differs” marker and a subtle rule. Keep distinctions readable without colour.

### Example of the first comparison screen

| Field | Landsat Collection 2 SR | Sentinel-2 Level-2A | EnMAP |
|---|---|---|---|
| Provider | USGS | ESA | DLR |
| Spatial resolution | 30 m grid | 10 / 20 / 60 m by band | 30 m grid |
| Product archive | From 1982, varies by sensor | Reprocessed from 2015 | Land-corrected from Apr 2022 |
| Coverage | Global, scene-based | Global, systematic | Global, tasked |
| Revisit | 16 days per mission | 5 days, constellation | 4 days at ±30°, 21 days at ±5° |
| Access | No cost | Free via Copernicus | EOWEB archive, registration for tasking |
| Format | Cloud Optimized GeoTIFF | SAFE / JPEG2000 | Cloud Optimized GeoTIFF + XML |

Use the provider links in the column headers. Treat this table as a copy and order example. Keep precise qualifications available. A global footprint does not guarantee images at a particular place or time. For mosaics or composites, show the publication interval alongside the archive and keep satellite revisit separate.

**Acceptance target** At 1280 × 720, the product names and first four substantive rows should be readable together. A visitor can go directly to technical details or quality evidence and still tell which column belongs to which product.

## 3. Give each product fact one home

| Order | Section | What belongs there |
|---|---|---|
| 1 | Identity and access | Product name, provider, one family label, compact assessment badge, product-specific sentence, access action and conditions, shortlist and compare. |
| 2 | Product facts | Resolution, archive, footprint, revisit or update interval, format and a compact linked mission summary. |
| 3 | Files and processing | Sample, documentation, measurement layers, masks, units, scaling, data type, CRS and correction method. |
| 4 | Assessment and quality | PFS version, tier, approval date and evidence. Show the summary first. Keep measured quality and proposed C-QAS checks distinct, with the detailed reports expandable. |
| 5 | Missions and instruments | One MIM section, linked from the summary. Show only relevant missions and instruments. Expand individual mission descriptions, orbit details and imagery on request. |
| 6 | Sources | Registry identifiers, provenance, attribution, dates checked, alternative links and discrepancies. |

Keep active requirements close to the facts they apply to. With no criteria, replace the empty requirements panel with a single reminder to check local availability.

### Concrete edits

- **THEOS-1** repeats “Surface Reflectance” in the family label, title, description and PFS badge. Keep the official title. Use the summary for what the product supplies, such as “Multispectral reflectance with a mask for clouds, cloud shadow and missing data.” Move flag codes into Files and processing.
- **RADARSAT-1** currently explains several radar families. Lead with “HH radar backscatter over Canada. The 10 m example covers Fine mode only.” Keep the portal and licence caveat visible.
- **Landsat** has five mission records and four instruments. Technical details start at 5,392 px on a 5,853 px page. Move the file facts up. Replace the expanded mission stack with “Landsat 4, 5, 7, 8 and 9 · 4 instruments · View MIM details”. Keep the 30 m product grid distinct from the 15 m instrument example.
- **Links** should be grouped by purpose. On Landsat the same self-assessment and peer review each appear twice. Keep them with the assessment. Label EarthExplorer as the access portal and the MIM DOI as a persistent reference. Compare link destinations before consolidating.
- **Metadata** should keep CEOS-ARD assessment, MIM registration and provider product versions distinct. The processing version currently always renders as unknown. Omit it from the default view until populated. Avoid repeating instrument names as a sensor type. Format multi-value MIM instrument types as a readable list.

## 4. Align catalogue cards and fix provider identity

The themed route is the stronger model. True Green → Forests and carbon showed three complete cards in the first viewport. Keep that grid. On Browse all, combine the repeated scope and count into one line and reduce “Start with your purpose” to a link alongside filters. The first row on the 26-product site started around 570 px.

- Use the same vertical order across cards. In the themed first row, the wrapped PFS badge pushed the facts down 29 px on two cards. Move detailed PFS versions into assessment details. Keep one compact status when it carries useful information.
- Replace “16 days per mission” plus “Mission-level value” with one qualified value. Replace “Display only” with a meaningful qualification such as “Instrument only” or “Fine-mode sample”. Keep the explanation that the value is excluded from screening in accessible help.
- Use the recovered space for archive and coverage where available. Keep actions aligned along the bottom. Show a short access condition where it affects the decision, such as “Customer credentials required”.
- Keep the logo static beside the provider name. Move the satellite flip interaction to the MIM section. The 72 × 34 px tile produced a 48 × 48 px NASA/JPL image protruding below it, a 58 × 5 px Catalyst mark and a 58 × 6 px AIR-CAS mark. Size the image inside a bounded box with both axes constrained, centre it and preserve the aspect ratio. Give wide wordmarks a wider slot or a verified compact variant. Remove the border where it adds an extra box. Check contrast in both themes.
- The bundled manifest covers 26 of 28 products. **GISTDA** currently renders as “G”, **NRCan/CSA** as “NC”. Use full text immediately. Obtain verified provider marks and preserve both Canadian credits. The existing NRCan asset is a Government of Canada signature. Do not silently present it as a joint agency logo. Distinguish the product provider from the MIM mission lead.

## 5. Reuse the existing records before adding fields

All 28 curated products have a MIM product mapping and mission IDs. Thirteen products span multiple mapped missions. A single mission may link directly to its verified MIM record. For several, offer a named list. Keep the in-page summary available if no public record URL has been verified. Preserve source credit, data date and the limits of the assessed product. The local reconciliation report shows matching assessment status, PFS version and approval date for all 28 records. Show the shared values once, retain the source trail and flag discrepancies if a later snapshot diverges.

The checklist below counts populated fields in the curated JSON. A populated field can still contain uncertainty. It does not certify provider links, local coverage or availability.

| Existing information | Records | Easy improvement |
|---|---:|---|
| Measurement description | 28 | Extract a short product summary. Keep detailed masks, units and scaling in processing. |
| Access URL | 27 | Label portal, data collection or documentation accurately. |
| Coverage description | 22 | Show the actual region or acquisition model, retaining planned or uncertain scope. |
| File format | 22 | Move into the main facts and comparison. |
| Sample URL | 20 | Provide a visible “View sample” link by documentation. Indicate file type when known. |
| Access guidance | 15 | Separate cost, registration, ordering and licence as evidence permits. |
| Product archive | 13 | Show documented dates or ranges. Prioritise the other 15 for research. |
| Update description | 6 | Use for published mosaics and regularly refreshed products. Never derive it from the orbit. |

**Small additions worth collecting** A verified product processing version, a short list of delivered bands or polarisations and masks, and a direct link to search the provider collection. Start with existing documentation and sample metadata. Keep a source and check date for each new claim.

### Record-by-record implementation checklist

The table shows what can move up today and which fields to check next. “Area” means a coverage description exists. “Access” means guidance is recorded. “Sample” indicates a URL, which may open a landing page. Verify the assessment scope before publishing a shortened label.

| Product | MIM product ID | Ready to surface | Check next |
|---|---:|---|---|
| ALOS-2 PALSAR-2 25m ScanSAR NRB | 133 | Archive, Format, Sample, Updates | Area, Access |
| ALOS-2 PALSAR-2 Global Mosaics (RTC) | 35 | Area, Archive, Format, Sample, Updates | Access |
| Catalyst Sentinel-1 RTC | 36 | Format, Sample | Area, Archive, Access |
| Catalyst SPOT 5 HRG 2.5m | 112 | Area, Sample | Archive, Format, Access |
| Constellr LSTprecision | 140 | Area, Format, Sample | Archive, Access |
| DESIS L2A | 38 | Area, Archive, Format, Access, Sample | Processing version |
| EarthDaily Constellation | 139 | Area, Format, Access | Archive, Sample |
| EnMAP | 39 | Area, Archive, Format, Access, Sample | Processing version |
| L8 SR (Aerospace Information Research Institute) | 45 | Sample | Area, Archive, Format, Access |
| L8 ST (Aerospace Information Research Institute) | 118 | Sample | Area, Archive, Format, Access |
| Landsat Collection 2 Surface Reflectance | 46 | Area, Archive, Format, Access, Sample | Processing version |
| Landsat Collection 2 Surface Temperature | 119 | Area, Archive, Format, Access, Sample | Processing version |
| Landsat Collection 2 U.S. ARD Surface Reflectance | 47 | Area, Archive, Format, Access, Sample | Processing version |
| Landsat Collection 2 U.S. ARD Surface Temperature | 120 | Area, Archive, Format, Access, Sample | Processing version |
| NovaSAR-1 RTC | 50 | Area, Format | Archive, Access, Sample |
| NRCan RCM NRB | 51 | Area | Archive, Format, Access, Sample |
| NRCan RCM POL | 52 | Area, Format, Access, Sample, Updates | Archive |
| OPERA RTC Sentinel-1 | 54 | Area, Archive, Format, Access | Sample |
| PROBA-V L3 0.1/0.333/1 km TOC | 126 | Area, Archive, Format, Sample, Updates | Access |
| RISAT-1A EOS-04 NRB | 58 | Format | Area, Archive, Access, Sample |
| RISAT-1A EOS-04 NRB India Mosaic | 59 | Area, Format, Sample | Archive, Access |
| Sentinel-1 NRB (Geoscience Australia) | 63 | Area, Sample | Archive, Format, Access, Provider access URL |
| Sentinel-1 OPERA InSAR Surface Displacement | 64 | Area, Archive, Format, Access, Updates | Sample |
| Sentinel-1 RTC (Digital Earth Africa) | 65 | Area, Archive, Format, Access, Sample, Updates | Processing version |
| Sentinel-2 Level-2A | 67 | Area, Archive, Format, Access, Sample | Processing version |
| Synspective StriX Series NRB | 136 | Area, Format, Access | Archive, Sample |
| RADARSAT-1 (NRB) | 56 | Area, Access, Sample | Archive, Format, NRCan/CSA mark |
| THEOS-1 Surface Reflectance | 130 | Format, Access | Area, Archive, Sample, GISTDA mark |

## Build sequence and verification

1. Correct the technical comparison fallback and mission-date labels. Verify Landsat storage, THEOS instrument resolution and RADARSAT sample scope against their detail pages.
2. Move comparison to the top and add compact defaults. Test one, two, three and four saved products, long titles, criteria and notes, keyboard navigation and a narrow viewport. Confirm removing a comparison column keeps the saved product.
3. Consolidate product sections and links. Check single-mission, multi-mission, missing-field and alternative-source cases. Preserve C-QAS caveats, provider credit and MIM attribution.
4. Fix logo sizing and fallbacks, then promote populated fields. Test the shortest and widest marks, joint providers, failed images and dark mode.

**Local evidence** · [Catalogue records](../data/ceos_ard_products.json) · [MIM mapping](../data/mim/links.json) · [Reconciliation](mim_reconciliation.md) · [Logo manifest](../assets/agency_logos/manifest.json) · [Field research backlog](ceos_ard_remaining_gaps.csv) · [Comparison rows](../src/lib/domain/comparison.ts) · [Fact definitions](../src/lib/domain/facts.ts)
