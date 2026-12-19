# CEOS-ARD Product Explorer — rebuild design brief

8 October 2026 · Planning only · No framework selected

**Recommendation: one shared interface, opening on Discover, with optional guidance and progressively revealed evidence.** Improve the route from a question to a provisional shortlist before adding new catalogue information or services.

Seven separate agents reviewed the same journey independently: discover → understand differences → shortlist → compare → interpret assessment/quality → find data access. Each used the assigned knowledge perspective and a task scenario; the facilitator then shared their findings for challenge and convergence. These are simulated perspectives, not evidence from real user testing.

**Evidence boundary.** The facilitator ran the existing Streamlit app and observed initial discovery, selection of Landsat Collection 2 Surface Reflectance and Sentinel-2 Level-2A, their comparison, and the change-monitoring preset. Repository inspection covered profile building, matching, sources and failure handling. Manual-check recovery was not reliably verified in the browser; profile saving, mobile/accessibility and live external integrations were not runtime-tested. Usability consequences are hypotheses. Catalogue values quoted here describe the prototype, not a fresh assessment of those products.

## 1. Recommended design

Use **Discover** and **Shortlist & compare** as the main destinations. Product details are a linked page with a return path; **My profiles** is a utility beside criteria. These are steps within one experience, not separate views for ability levels. Default discovery shows the bundled assessed catalogue, all families and no numerical or launch-year restriction. The visible scope control says **CEOS-ARD assessed products**; users can deliberately broaden it when other records are available.

| Interface option | Workshop decision and reason |
|---|---|
| One shared interface with disclosure | Recommended. Everyone needs the same products and evidence; frequency and depth differ. Shared context supports discussion between analysts, specialists and managers. |
| Common and expert views | Not justified initially. Intermediate/domain users need technical evidence intermittently; mode switching risks hiding it and creates two layouts to maintain. Test optional field groups before adding a mode. |
| Three views | Rejected for this scope. No independent third workflow emerged. Three experience levels do not establish three interfaces. A management summary is an output; a wetlands preset is a modifier. |

There is no beginner/expert switch. **More filters**, **Explain this term**, and expandable evidence sections are labelled where needed; **Choose comparison fields** exposes additional groups without leaving the comparison. Remember expanded groups during the session. Light/dark theme and any later compact layout change presentation only.

**State contract.** Navigation, disclosure and presentation changes preserve filters, profile drafts, shortlist, notes and comparison subset. Same-session reload restores them. Products remain shortlisted when filters exclude them, with “Outside current results” and a reason. Removing a comparison column does not remove the shortlist entry. A profile is a saved set of screening criteria, not the shortlist: applying one previews replaced settings, keeps other constraints visible, offers Undo and never discards selections. Editing criteria marks the profile **Modified**; saving is explicit. Changing criteria recalculates comparison labels and marks existing retention notes **Review rationale: criteria changed**. Copied summaries include that flag; a previously copied record remains a dated snapshot.

**Clear criteria** removes search, family and technical restrictions; **Catalogue scope** remains visibly separate, with an **All available statuses** option. **Restore profile defaults** is a different action. Session-only storage is labelled beside profiles and notes; **Copy selection summary** provides a portable record. Cross-session accounts are outside essential scope.

Retain transparent nonnumeric screening, explicit unknowns, source links, product/instrument distinctions and a usable bundled catalogue when optional services fail. Reuse the [visual reference guide](<C:/Users/Alexander/Documents/product selection/REFERENCE_DESIGN_GUIDE.md>): shared theme tokens, restrained surfaces, spacing, aligned facts, clear focus and text-plus-colour states. Challenge its profile-first workflow, tiny technical labels and duplicated navigation where they hinder the journey. Use a compact working header and readable labels; do not import mission taxonomy, spectrum controls or continuity scores.

## 2. Persona findings

The strongest finding from each independent review is compressed below in task → friction → change → benefit form. **UI** means facilitator-observed; **Code** means repository-observed; the proposed benefit remains a hypothesis.

| Reviewer and personal scenario | Main need | Strongest observation → recommendation → benefit |
|---|---|---|
| Beginner — general EO; first local land-change investigation | Understand where to start and what differences mean | **Code:** search expects product/mission names; definitions are below results. → Explain measurement families beside browsing and offer optional starting help. → Can begin without a sensor name. |
| Beginner — wetlands practitioner; seasonal inundation | Translate a practical question without an assumed sensor choice | **UI:** Monitor Change changes family to Surface Reflectance and shows two records. **Code:** it requires five-day revisit. → Preview illustrative assumptions; expose alternatives and unknowns. → Can investigate rather than accept an implied recommendation. |
| Intermediate — general EO/GIS analyst; regional land-cover change | Express trade-offs efficiently | **Code:** Discover changes values but inherits Required/Preferred meaning; changing that meaning requires Profile Builder. → Put Required / Preferred / Ignore beside the criterion. → Can adjust a trade-off without saving a profile. |
| Intermediate — climate/environmental researcher; multi-year temperature change | Assess sampling and continuity | **Code:** launch/dataset-start year is not observation-period overlap; comparison omits update frequency. → Separate temporal concepts and flag unverified study-period availability. → Avoids inferring continuous observations from revisit or mission age. |
| Advanced — general EO; cross-mission surface-reflectance integration | Precise, traceable evidence | **UI/Code:** comparison lacks approval date and review links available in details. → Carry assessed identity, PFS/version, date and evidence into aligned comparison groups. → Can establish what was assessed and what remains unproven. |
| Advanced — climate/wetlands specialist; defensible multi-year change | Scientific fitness and uncertainty | **Code:** shortlisted examples lack reported geometric/radiometric accuracy; Compare omits those fields. → Show evidence availability and explicit co-registration/uncertainty checks. → Missing evidence becomes an unresolved question, not a quality verdict. |
| Management; review a shortlist for environmental-service adoption | Concise, defensible handoff | **UI/Code:** Compare has source links but no access action or retention rationale. → Add access actions, optional rationale and a copyable decision summary. → A colleague can reconstruct the provisional choice and next checks. |

Shared strengths to retain: illustrative editable profiles, explanatory criterion results, explicit missing values, provenance, difference highlighting without rankings, and separation of assessment from suitability.

## 3. Information and interaction specification

**Three concepts must remain distinct everywhere:**

| Concept and user-facing heading | Meaning | Must not imply |
|---|---|---|
| **CEOS-ARD assessment** | Conformance with the relevant CEOS Analysis Ready Data Product Family Specification (PFS), including its version and assessed scope | Guaranteed application suitability, universal interoperability or continuously monitored quality |
| **Measured quality evidence** | Reported geometric, radiometric or other checks, with their source, applicable scope and date | That absent evidence is poor quality; that unlike metrics are comparable |
| **My requirements and open checks** | Reported characteristics against the user's criteria, plus requirements still to establish | Official CEOS domain requirements or a validated fitness-for-purpose result |

Provider self-assessment and CEOS expert peer review underpin assessment. **Threshold** and **Goal** describe PFS requirements; **Required** and **Preferred** describe the user's screening choices. Keep those vocabularies separate. [CEOS-ARD user guide](https://ceos.org/ard/files/User%20Guide/CEOS_ARD%20User%20Guide%20v1_4.pdf).

**Navigation:** Discover ↔ Product details; all pages ↔ Shortlist & compare. My profiles opens beside criteria, with return to the previous working context. Help is contextual, with a small common glossary available on request.

In the table, **Existing** includes sparse values already present in the model or catalogue; **Expose** means presenting existing information better; **New** identifies a modest addition. None requires a new overall view.

| Fields or controls | Placement and default visibility | Information requirement |
|---|---|---|
| Search; measurement family; catalogue/source scope; result count | Discover, always visible; all active restrictions remain removable and readable above results | Existing; clearer labels. Search remains literal catalogue search, not an inferred task recommendation. |
| Optional starter profiles; preview/apply/undo; My profiles | Beside criteria, secondary to browsing; all applied values and meanings visible | Existing profile data; new preview/undo interaction. Label “Illustrative starting point.” |
| Resolution and nominal revisit; Required / Preferred / Ignore | Optional criteria, inline modes when used; exact values and units retained | Existing values/modes; expose mode editing in Discover. No initial numerical defaults. |
| Provider, instrument, operational status, reported coverage, technical encoding | More filters; every active setting also appears in the summary | Existing. Broad coverage is descriptive scope, not proof of coverage at a particular place. Remove the mixed launch/start-year filter from initial scope. |
| Results needing evidence; results outside requirements | Counted sections visible when requirements are active; all criterion states available | Existing evidence, regrouped. Known required mismatch takes precedence; mixed cases also show missing-evidence reasons and count once. Otherwise unknown requirements go to Needs evidence; remaining records meet reported required criteria, with preferred misses/unknowns still labelled. Preferences alone retain one list; no criteria means “Browse products.” |
| Name/variant, provider, measurement family and brief meaning | Summary, detail and comparison headings; family explanation once beside the selector and available from each family label | Existing identity; small source-grounded explanations. Preserve official names; avoid repeated explanatory paragraphs or unsourced capabilities. |
| Product spatial detail and basis; nominal revisit and basis; documented coverage | Two concise spatial/temporal facts on summaries; full values and coverage in detail/Compare | Existing. Keep product grid/resolution and instrument resolution separate. Band/mode variants must not silently collapse to one “best” value. |
| Product update frequency; observation record period; actual local availability | Separate default rows in temporal details and Compare; show a reported update on summaries where useful, separately labelled | Update exists but is sparse. Record period and site/period availability are not established comprehensively: show **Not established here**, then provider checks. New structured date-range data is later, not a launch dependency. |
| Assessed status, PFS family/version, level, approval date, scope notes, self/peer-review links | Status on summary; status/PFS/date and evidence availability visible in detail/Compare; full evidence on request | Existing, expose. Product processing version differs from PFS version; record it only when sourced, otherwise scope/version unresolved. |
| Geometric/radiometric accuracy or uncertainty | Evidence availability visible in detail/Compare; values and explanations expandable, scope adjacent to metric | Existing sparse fields. Identify provider specification/claim versus validation measurement versus ongoing check when the source supports that distinction; independence is not assumed. Method/unit/scope/date remain unknown if unsourced. |
| Correction, elevation model, coordinate reference system, format, output encoding, bit depth | Technical group on details; selectable comparison group. Format/access visible in the default comparison | Existing. Demote bit depth from summary; output storage is not radiometric quality. |
| Source, value basis, catalogue last-checked date | Near important facts; fuller provenance on request | Expose existing research-log sources/date_checked where reliably joined. Catalogue checking date is not the evidence measurement date. |
| Details; Add/remove shortlist; Access data; documentation/sample | Summary action area; detail heading; each comparison column | Existing links; new placement. Label external destinations; missing access link gets a documentation fallback. |
| Shortlist; select 2–3 to compare; comparison field groups | Persistent count/tray and Shortlist & compare; no three-item shortlist cap | Existing product IDs; new separation of shortlist and comparison subset. No arbitrary candidate removal. |
| Investigation notes; why retained; unresolved checks; Copy selection summary | Optional on shortlist; summary action beside comparison | **New user-entered context**, not product metadata or automatic filtering. Copy identities, criteria, notes, evidence links, known dates and snapshot date. |

**Explanations.** Pair terminology with short help: “Spatial resolution — reported spatial detail, not positional accuracy”; “Nominal revisit — an observation opportunity, not guaranteed usable imagery”; “CEOS-ARD assessed — reviewed against the named PFS.” Keep qualifications beside values and examples behind **Explain**. Optional **Help me start** explains families and links to training; no mandatory onboarding or expertise classification. Default ordering is by name within each group; any future preference ordering must explain its basis and retain unresolved checks.

**Missing, unavailable and old information.** Use **Not reported in the linked source** only after that source has been checked; use **Not established in this catalogue** for an unexplained null. **Not checked for your area and period** describes application evidence not collected. **Temporarily unavailable** describes retrieval failure, with retry and retained data. **Superseded** requires a source-confirmed replacement; show the old and new scope/version without silently rewriting a saved decision. An old approval date alone does not mean assessment expiry. “Last checked: date” describes provenance, not a freshness guarantee. Reserve **Not applicable** for justified cases. Never use blank cells, zeros or a red quality judgement for unknowns.

**Source scope and resilience.** Keep optional CEOS Missions, Instruments and Measurements (MIM) records distinguishable from curated records. Loading another source must not silently relax criteria. Retain the prototype's separation of Federated Earth Observation missions access (FedEO) enrichment and bounded additional discovery; candidates must not inherit CEOS-ARD status from a metadata match. Empty source results and service failure must have different messages.

**Future quality evidence.** The initial rebuild can show current sparse evidence and external reports. A later evidence item should identify the checked product/version, provider/source, method, metric and unit, spatial/temporal scope, observation/test date and limitations. These are proposed presentation needs, **not a CQAS specification**. The public material reviewed did not establish CQAS's authoritative expansion, interface, metric set or operational availability. Keep it a future dependency; do not add disabled quality filters, promise live monitoring or block discovery on it. LSI-VC-17 discusses quality and fitness for purpose separately, and ongoing checks beyond submitted samples; the retrieved Handbook v2.0 draft emphasises measurement uncertainty. [LSI-VC-17 minutes](https://ceos.org/document_management/Virtual_Constellations/LSI/Meetings/LSI-VC-17/LSI-VC-17%20Minutes%20v1.0.pdf), [meeting objectives](https://ceos.org/document_management/Virtual_Constellations/LSI/Meetings/LSI-VC-17/LSI-VC-17%20Objectives%20and%20Agenda.pdf), [Handbook draft](https://ceos.org/document_management/Meetings/SIT/SIT-40/Documents/3.2%20CEOS%20Interoperability%20Handbook%20v2.0%20DRAFT%20April%202025.pdf).

Unnecessary initially: expertise modes, overall quality/suitability scores, forced profile creation, mission-launch filtering as a proxy for archive dates, maps suggesting verified local availability, and a new domain ontology or comprehensive uncertainty database.

## 4. Key journeys and annotated wireframes

These are proposed structures, not screenshots or claims of existing functionality. Bracketed actions are controls; A/B are selected products, not rankings.

**Discovery → shortlist.** Browse immediately, optionally use starting help, set an explicit preference, inspect why candidates appear, and retain alternatives. A wetlands example can suggest questions about season, cloud and surface/vegetation conditions without selecting an allegedly suitable product. A researcher can change measurement family before setting temporal criteria.

```text
CEOS-ARD Product Explorer       Discover | Shortlist & compare (4)
Find data products
[Search product, mission or provider]  [Measurement family: All]
[Catalogue scope: CEOS-ARD assessed]   [Help me start]

[Use a starting profile] [More filters] [My profiles]
Active criteria: [Resolution <=30m · Preferred ×]  [Clear criteria]
                 Every active constraint is visible here.       (1)
N candidates · N need evidence · N outside requirements          (2)

Product name / provider          Measurement family + explanation
CEOS-ARD assessed               Product spatial detail + basis
Nominal revisit + basis         [Coverage and other details]
Why shown / what is unknown     [Details] [Add to shortlist]
[Access data ↗]

Shortlist: A, B, C, D            [Choose products to compare]      (3)
```

(1) Applying a preset shows changed criteria and Undo; collapsed controls cannot hide active constraints. (2) With no screening criteria, show a simple result count, not meaningless match grades. (3) Keeping four candidates does not require comparing four columns.

**Details → evidence → access.** Open a product without losing search position. Read the assessed identity and key characteristics; inspect evidence and task limitations, then go to provider access to check real observations.

```text
[Back to results]                         Shortlist (4)
Official product / assessed variant       [Add/remove shortlist]
Provider · what is measured               [Access data ↗]
Spatial detail | Temporal facts | Reported coverage

CEOS-ARD assessment: status · PFS/version · approval date        (4)
  [Review scope, qualifications and self/peer-review links]
Measured quality evidence: reported / not established           (5)
  [Geometric evidence] [Radiometric evidence]
My requirements and open checks                                (6)
  Reported match / outside / unknown — reasons
  Area/period availability: not checked here
  [Technical characteristics] [Documentation ↗] [Sample ↗]
Source · catalogue last checked · value basis
```

(4) PFS version does not identify the product's processing baseline. (5) Missing evidence is visible without expanding an empty report. (6) An assessment badge never closes application checks automatically.

**Comparison → decision handoff.** Choose two or three shortlist entries; see task criteria and comparable characteristics in aligned rows; open evidence groups; record why an exception is retained; copy the provisional decision and follow access links.

```text
Shortlist & compare     [Choose 2–3 from shortlist] [My profiles]
Criteria: [visible settings]   [Choose comparison fields]
Investigation notes — does not filter results [optional]        (7)

                               Product A          Product B
Reported spatial detail        value + basis      value + basis
Nominal revisit                value + basis      value + basis
Product update                 value / unknown    value / unknown
Observation record period      known / unchecked known / unchecked
Coverage / local availability  scope / unchecked scope / unchecked
My criteria                    text + reasons     text + reasons
CEOS-ARD assessment             PFS/date/scope     PFS/date/scope
Measured quality evidence      available/missing available/missing
Format and access              format [Access ↗] format [Access ↗]
[Expand assessment evidence] [Expand quality] [Technical fields]
Why retained / open checks     [optional notes]   [optional notes]
[Copy selection summary]                                       (8)
```

(7) Notes do not cause a location/date search. (8) Copy includes criteria, stable identities, caveats, evidence links and dates; it is a decision aid, not an approval or quality certificate. Difference highlighting means different, not worse. Keep source scope and units attached to values; mark incomparable evidence explicitly.

Shared components: product identity, criterion editor/summary, evidence rows, provenance, missing-state text, access actions and shortlist state. On small screens stack filters/details; give comparison labelled row/column headers and a usable scrolling or sequential reading arrangement. Keyboard focus, text status, readable contrast and expanded-state announcements apply in both themes; verify with assistive technology rather than relying on colour or hover help.

Important states: **no results** retains criteria and names a removable restriction; **zero/one shortlisted** explains how to compare while retaining usable details/access; **comparison full** offers replacement without dropping shortlist entries; **record missing after refresh** preserves identity/notes and marks unresolved; **profile-name error** keeps the draft; **source failure** preserves bundled and previously loaded evidence with a dated warning; **missing link** offers documentation; **incomparable metrics** show separate definitions rather than a numerical winner.

## 5. Prioritised rebuild scope

| Essential change | Observable acceptance criterion |
|---|---|
| Discovery first; explicit scope and criteria | A fresh session shows assessed scope, all families and no hidden numerical/year constraint. Every applied restriction is visible; Clear criteria and Restore profile defaults do what their labels describe. |
| Honest editable screening | Required/Preferred/Ignore can change in Discover. A test product with an unknown required value is distinguishable from one with a reported failure; both can be found from visible counts/reasons. |
| Separate shortlist and comparison; preserve work | Retain four products, compare three, change profile, navigate and reload in-session: all shortlist entries, notes and drafts survive; no filter silently removes a selection. |
| Evidence hierarchy across details and comparison | For the demonstrated Landsat/Sentinel pair, users can find PFS/version, approval evidence, uncertainty availability and open application checks without returning to discovery. Unsupported scope is explicit. |
| Consistent values and provenance | The same fact has the same label, unit, basis and missing-state meaning on card, details and comparison. Instrument resolution never silently substitutes in product matching; storage bit depth never becomes a quality claim. |
| Complete the access and handoff journey | Each shortlisted product offers a sourced access link or a clear fallback. Copied selection summary includes IDs, criteria, rationale/open checks, known evidence dates and snapshot date. |
| Contextual guidance and accessible interaction | A keyboard-only walkthrough can discover, shortlist, compare and reach access; focus/labels survive disclosure and navigation. At 200% zoom and narrow width, controls remain usable and comparison headers remain associated with values. |
| Resilient missing/error states | Simulated optional-service failure leaves bundled discovery and shortlist usable; an unavailable service is not labelled “no products” or poor quality. Unavailable evidence does not block the workflow. |

**Useful later:** durable saved/shared selections with owner-approved storage policy; actual observation-period/local-coverage metadata when reliable sources exist; saved comparison field sets or compact result rows if task tests show time savings; richer evidence provenance and eventual quality-feed integration after its contract is confirmed. Do not require these to launch the first rebuild.

**Optional domain proofs of concept:** wetlands seasonal-inundation guidance and a climate/change-study field set. Use the same interface; suggest comparison fields and source-linked questions about sampling, co-registration and uncertainty. Avoid automatic numerical thresholds or an “approved for wetlands” label. A short NASA training link can explain why optical and radar investigations differ without making product recommendations. [NASA Applied Remote Sensing Training: land, water and disaster applications](https://appliedsciences.nasa.gov/get-involved/training/english/arset-radar-remote-sensing-land-water-disaster-applications).

## 6. Open questions, challenge outcome and validation

**Convergence:** all seven reviewers retained the one-interface recommendation after challenge. The facilitator accepted explicit temporal rows in the initial comparison, mixed unknown/mismatch reasons, neutral browsing without criteria, concise family explanations, and a review flag on retention notes after criteria change. These resolve information-loss risks without another view or a large new data requirement.

| Reviewer | Needs met; remaining obstacle; simplification requested |
|---|---|
| Beginner — general | Visible assumptions/access help; still needs task translation; put non-filtering notes on the shortlist and avoid empty result groups. |
| Beginner — domain | Recoverable candidates help; seasonal/site availability and choosing initial criteria remain hard; use two concise facts per card. |
| Intermediate — general | Inline importance and format comparisons help; reported matches can still imply suitability; prefer direct criteria to a wizard. |
| Intermediate — domain | Temporal distinctions help; continuity remains unverified; keep task notes optional and defer accounts. |
| Advanced — general | Assessment traceability helps; evidence scope may be narrower than the product; remember expanded groups and defer guided setup. |
| Advanced — domain | Scientific gaps remain visible; local seasonality/co-registration remain unresolved; keep a simple portable rationale. |
| Management | Handoff becomes defensible; rationale can become stale after criteria changes; copy a concise summary before building an export platform. |

**Unresolved disagreement:** both beginner reviewers want an optional short guided sequence to translate a practical question into criteria. The other five prefer direct controls and optional notes/help for the initial rebuild. The provisional minimum is contextual family help plus clear, non-filtering investigation notes. Before freezing that entry flow, test it against a small guided prototype that accepts “unsure,” explains suggestions and previews every applied constraint. This disagreement concerns guidance depth, not a second view; it is not resolved by the agents' agreement on view count.

Only owner decisions and evidence from real users should reopen these choices:

| Decision needing input | Validation or owner action |
|---|---|
| How much beginner guidance earns its maintenance cost? | Compare inline family explanations/help against a short optional guided sequence. Test finding two plausible candidates, explaining a difference and identifying unchecked area/period availability. Do not test only whether people like the design. |
| Can experts retrieve evidence efficiently in one interface? | Time an exact assessed-variant/PFS/review/uncertainty task and a repeated comparison. Test disclosure and field groups before proposing an expert mode. |
| Does scope/criteria separation make clearing predictable? | Ask users to broaden from a preset and state what remains active. If they interpret Clear criteria as clearing catalogue scope, change the label or action before release. |
| What is the minimum defensible adoption record? | Ask a manager and analyst to reconstruct a choice from the copied summary. Owner confirms session-retention expectations and whether cross-session storage is actually required for first release. |
| Who maintains source interpretation and freshness? | Owner assigns catalogue/wording stewardship and a policy for conflicting sources, stale links and superseded product versions. Confirm authoritative CQAS material and the current Handbook edition before implementing integration. |

Recruit real participants across all seven task/knowledge perspectives, including keyboard/screen-reader use and occasional domain specialists. Core tasks should require recovering a hidden candidate, distinguishing unknown from mismatch, keeping selections while changing criteria, explaining assessment versus quality versus suitability, and reaching data access. A mode is justified only if shared-interface testing reveals a distinct recurring workflow that disclosure cannot serve adequately.

**Shared context and short source pack.** CEOS coordinates space-based Earth observation across agencies; it is not a data-product supplier or a universal suitability assessor. Its Working Group on Capacity Building and Data Democracy (WGCapD) concerns capacity and use; Information Systems and Services (WGISS) concerns discovery/access/interoperability; Calibration and Validation (WGCV) concerns measurement evidence and methods. The joint CEOS/Coordination Group for Meteorological Satellites Working Group on Climate (WGClimate) coordinates climate records and Essential Climate Variables. Virtual Constellations coordinate measurement-domain observations: Land Surface Imaging (LSI-VC) is central here; Atmospheric Composition, Precipitation and ocean/coastal constellations provide related communities, without implying catalogue coverage. CEOS-ARD governance also involves its Oversight Group. These roles inform content stewardship, not new navigation categories. [WGCapD](https://ceos-dev.ceos.org/ourwork/workinggroups/wgcapd/), [WGClimate](https://ceos-dev.ceos.org/ourwork/workinggroups/climate/), [WGCV portal](https://calvalportal.ceos.org/), [CEOS 2025–2027 Work Plan](https://ceos-dev.ceos.org/document_management/CEO%20Team/CEOS%202025-2027%20Work%20Plan%20-%20May%202025%20v4.1.pdf).

The other shared references are the CEOS-ARD user guide, LSI-VC-17 minutes/objectives and Handbook draft linked above, plus the local README, visual guide, app/components/models/matching, default profiles and research log. The [2021 governance framework](https://ceos.org/ard/files/CEOS_ARD_Governance_Framework_18-October-2021.pdf) provides governance context; the newer user guide explains that **Goal** replaced historical **Target** terminology. Several official CEOS documents were accessible only through indexed excerpts because direct retrieval returned 403. The retrieved Handbook is explicitly an April 2025 draft; a closed deliverable entry alone does not establish its final publication status. “EO for Everyone” is used as the ambition specified in this brief's commission; a current authoritative programme document under that exact name was not located.
