# State contract

Public, shareable state lives in the URL. Private session state lives in `sessionStorage`. Nothing private is ever put in a URL or sent to the server. Implementation: `src/lib/state/url.ts`, `src/lib/state/addresses.ts`, `src/lib/state/session.ts`, `src/lib/state/app.svelte.ts`.

## Public addresses

Visitors see readable addresses. `addresses.ts` translates them to and from the compact query parameters in the next section, which the app uses internally, stores in the session and still accepts in older links. An older link is rewritten to the readable form when it opens.

| Address | Meaning |
|---|---|
| `/explore`, `/explore/true-blue`, `/explore/true-green` | Environment themes and their topics |
| `/explore/true-blue/coasts-and-estuaries/mangroves` | A topic collection, optionally with an application |
| `/guide/environment`, `/guide/task`, `/guide/measurement`, `/guide/questions` | Guided questions for one method |
| `/explore/by-task` and similar | The opening for one method |
| `/catalogue` | The whole catalogue |
| `/results?…` | Results with any other settings, e.g. `/results?family=surface-reflectance&resolution-metres=required-10` |
| `/products/<name>` | One product. Some catalogue IDs have a clearer public name (`domain/product-links.ts`); both work, and the ID itself never changes |

All discovery addresses render the same page (`src/hooks.ts` reroutes them to `/`), so moving between them keeps the in-memory state. On a product page the search that led there stays in the tab's session and only `quality-view` appears in the address. Parameters the explorer does not own, such as `host`, are carried along during navigation and left out of copied links.

## URL query parameters — version 1

This is the compact form behind the public addresses. The same parameters are used on every discovery page and on `/shortlist`, and older links may use them on `/products/<id>`. Internal links always carry the current state, so moving between pages never loses context.

| Parameter | Meaning | Values and validation |
|---|---|---|
| `v` | Contract version; its presence marks the URL as **explicit** state | `1` |
| `look` | Opening design only | `a` for coast, `b` for question first |
| `way` | Applied method or initial version | `env`, `task`, `measure`, `v2` |
| `explore` | Environment screen or topic | `themes`, `blue`, `green`, `all`, `coasts`, `ocean`, `ice`, `quality`, `conservation`, `forest`, `land`, `farms`, `degradation`. A confirmed study or purpose takes precedence. |
| `application` | Optional topic refinement | One ID from the current collection, e.g. `explore=forest&application=loss`. Omitted for All. Unrelated IDs are ignored. |
| `guide` | Method being previewed on Discover | Same values as `way`. Keeps the currently applied study intact until confirmation. |
| `study` | Versioned public study key | Schema 1. Fixed IDs only, validated by `domain/pilot.ts`. The public purpose and filters remain independently readable. |
| `q` | Search text (product and mission names) | ≤ 200 characters; control characters removed |
| `fam` | Measurement family | `sr`, `st`, `sar`, `ar`, `ntl`, or `sr-sar` (optical and radar together, set by the purpose entry); absent = all families |
| `scope` | Catalogue/assessment scope | `assessed` (default, omitted), `all`, `in-progress`, `not-assessed` |
| `mim` | Include MIM records when loaded | `1` |
| `unk` | Hide records with unreported values for active criteria | `hide` |
| `prov` | Provider (repeatable) | ≤ 30 values, each ≤ 200 characters, duplicates removed |
| `sensor` | Sensor/instrument type contains | ≤ 100 characters |
| `ops` | Operational status (repeatable) | as `prov` |
| `src` | Record source (repeatable) | as `prov` |
| `res` | Spatial resolution criterion | `<mode>:<value>`, mode `req`/`pref`/`ign`, 0.1–100000 m |
| `rev` | Nominal revisit criterion | `<mode>:<value>`, 0.1–365 days |
| `bits` | Radiometric bit depth criterion | `<mode>:<integer>`, 1–32 |
| `cov` | Reported coverage criterion | `<mode>:<level>`, level `global`, `continental`, `national`, `regional`, `local` |
| `sl` | Shortlisted product IDs, comma-separated | stable IDs only (`[A-Za-z0-9][A-Za-z0-9._:-]{0,127}`), unique, ≤ 60 |
| `cmp` | Compared product IDs, comma-separated | ≤ 3, unique; added to the shortlist if missing |
| `fields` | Optional comparison field groups | `technical`, `instrument`, `provenance` |
| `p` | Built-in profile last applied (informational) | built-in profile ID; custom profile IDs are rejected |
| `pu` | Public purpose key from the purpose entry: `theme~need~use` built from fixed guidance IDs only (guidance v2; v1 keys were `goal~context~question`) (`-` for an unset part) | `[a-z0-9-]{1,40}` parts, at most three, joined by `~`. Invalid keys are ignored with a message; the link's criteria are kept. Typed text ("something else…") is **never** encoded |
| `gv` | Purpose guidance version the key refers to | `[0-9A-Za-z.-]{1,20}`. A version this build doesn't have shows a notice and no purpose-specific checks |
| `cqas` | Level of detail for the C-QAS section on product pages | `advanced`; `simple` (default) is omitted. A view preference only: it never changes results and on its own does not count as meaningful state. Like other parameters it is carried in internal and shared links |

Example: `/shortlist?v=1&fam=sr&rev=req:5&res=pref:30&sl=landsat-c2-sr,sentinel2-level2a,enmap-l2a&cmp=landsat-c2-sr,sentinel2-level2a&fields=technical`

### Rules

- **Explicit URL state wins** over session defaults. A page opened without `v` restores the last explicit query from this tab's session, if there is one; otherwise it shows the neutral browse state.
- **Invalid portions are ignored** with a visible recovery message listing what was ignored. A product ID is never replaced by another product.
- **Comparison overflow:** only the first three `cmp` IDs are compared; the others stay on the shortlist, and a message says so.
- **Shortlist overflow:** links carry at most 60 shortlisted IDs. Larger lists are reported, with a pointer to the copied selection summary. Links longer than 4,000 characters show a warning on the shortlist page.
- **Unresolved IDs** (for example MIM records not loaded, or retired catalogue IDs) stay as labelled placeholders with any notes. The user can load MIM deliberately. Credentials always stay on the server.
- **Custom profiles are not shared.** Links carry the resolved criteria, not session-local profile IDs.
- **Meaningful state.** `v=1` on its own is not meaningful state. Any other valid parameter is.
- **Purpose entry rule.** The purpose entry (hero) is shown on `/` only when the URL has no meaningful state **and** the session has no restored query, no applied purpose, no *Skip to catalogue* choice and no custom profiles. Product and shortlist links never show it.
- **Purpose privacy.** `pu` and `gv` carry only fixed IDs and a version. Experience level, region, period, purpose descriptions, notes and check outcomes stay in the session. A recipient of a link sees the public purpose sentence and a note that private details are not shared.
- A link reproduces selections and criteria. It does not reproduce an immutable historical catalogue, and it does not guarantee live availability.

### Pilot behaviour

The [2027 pilot](purpose-journey/PILOT-2027.md) defaults to the coast opening and environment route. An explicit version link may open its own entry. Version controls alone do not count as screening criteria. Host parameters are retained during navigation and excluded from canonical share links and restored queries. The method selector opens a draft and committing it pushes a results entry. Applying a different opening changes only `look`. Undo preserves current shortlist, comparison columns, field choices and design.

The study key records the framework priority, topic, case, focus, task, output, continuity, validation, constraint, signal and limit choices in fixed order. The resolved filter values remain authoritative if edited after application. No free-text answer is included. For an environment topic with no defined study, a canonical key such as `way=env&study=1.blue.ice` opens the catalogue with the topic name and an explicit suitability warning. These links carry no purpose or inferred measurement family. Invalid priority and topic combinations are rejected. The original purpose key still drives shared checks. A version mismatch leaves the underlying filters available.

### History

- **Ongoing edits** use `replaceState`: criterion values (debounced), modes, family, scope, filters, shortlist and comparison changes, and comparison field choices. Text typing commits after a pause, so no history entry is created per keystroke.
- **Deliberate actions** push a history entry: *Find candidate products* (applying a purpose), *Clear purpose*, applying a profile, *Restore profile defaults*, *Clear criteria*, *Undo*, broadening the scope from a notice, and page navigation.
- **Back/forward** restores the represented public state. Private notes and profiles are unaffected.

## Session storage — key `ceos-ard-explorer`, version 1

| Field | Contents |
|---|---|
| `customProfiles` | Session profiles in the prototype's `Profile.to_dict` shape. Each is validated on read: name ≥ 3 characters, criteria ranges, enums. |
| `notes` | Per product ID: `rationale`, `openChecks`, the criteria fingerprint at last edit, and `updatedAt`. A changed fingerprint shows **Review rationale: criteria changed**. The fingerprint includes the public purpose key, so changing the purpose also flags rationale. |
| `investigationNote` | Free text, labelled **Does not filter results**. |
| `disclosure` | Remembered open/closed state of disclosures and result sections. Where nothing is remembered, the self-described experience level supplies the default. |
| `pilotDraft`, `draftLimits` | Unapplied study IDs and explicit criterion edits. The latter are revalidated through the existing criterion parser and never included in a copied link until applied. |
| `lastQuery` | Last explicit public query string, for same-tab restoration. |
| `appliedCustomProfileId` | Custom profile last applied. It is cleared when a link from elsewhere is opened. |
| `profileDraft` | Unsaved profile name and description. This keeps the draft when a name is rejected or the page reloads. |
| `theme` | `light` or `dark` once chosen. Until then the explorer is light, whatever the device setting. |
| `purpose` | `draft` (unapplied answers, including experience, region and period choices, validated against the guidance on read; older typed area/period text becomes the "specific place/period" choice), `applied` (answers, key, guidance and mapping versions, time, and the journey-managed settings as applied — later differences show **Filters adjusted since setup**), `skipped`, and `checks` (per product and check: the user's outcome, note, and the purpose key it was recorded under; a different current purpose shows **Recorded for a different purpose**). |
| `mimLoaded` | Whether MIM was deliberately loaded. On reload, records are re-read from the server cache only, with no upstream request. |

**Failure behaviour**

- If storage is **unavailable**, for example when blocked or in some private modes, the app works in memory and shows a notice. Profiles, notes and drafts then last until the page reloads.
- **Corrupt or incompatible** data is reset with a notice. Valid parts of partially corrupt data, such as individual profiles or notes, are kept.
- When storage is **full**, the app keeps working in memory.

**Server-side rendering.** Storage is read only after hydration, in `onMount`. During server rendering, each request gets its own store instance, so no shortlist, profile or note state is ever held server-globally.

## Other browser storage

| Key | Storage | Contents |
|---|---|---|
| `ceos-ard:product-layout:v1` | `localStorage` | `new` when the new product layout is chosen; absent otherwise. Shared by all tabs. |
| `true-future.answers.v1` | `sessionStorage` | Words typed in True Future. |
| `true-future.choices.v1` | `sessionStorage` | True Future guesses, votes, marked places and poster settings. |
| `true-future.discover.v1` | `sessionStorage` | The Discover address to return to from the lessons. |
