# Product Explorer pilot for LSI-VC21

The starting point is local merge `b2a6687`. It combines main `89155aa` with the unmerged purpose revision `9f60b37`. The original guide remains available with its nine themes, three stages and optical plus radar route.

## Try the versions

Use a new tab for independent trials. To compare methods on the same study, use **Ways to explore** within one tab. **Try versions** changes the artwork independently and can restart questions while keeping filters, notes and selections. To remove the testing dialog set `VITE_TRY_VERSIONS=off` before building.

| Opening | By environment | By task | By measurement |
| --- | --- | --- | --- |
| From coast to canopy | [A1](http://127.0.0.1:5277/?v=1&look=a&way=env) | [A2](http://127.0.0.1:5277/?v=1&look=a&way=task) | [A3](http://127.0.0.1:5277/?v=1&look=a&way=measure) |
| Question first | [B1](http://127.0.0.1:5277/?v=1&look=b&way=env) | [B2](http://127.0.0.1:5277/?v=1&look=b&way=task) | [B3](http://127.0.0.1:5277/?v=1&look=b&way=measure) |

[Original v2](http://127.0.0.1:5277/?v=1&way=v2) retains the supplied depth scene. The new artwork applies to the three pilot methods.

To relaunch from PowerShell in the repository, use the existing Node build or run `npm.cmd run build` first. This command binds only to the local computer and disables live catalogue requests.

```powershell
$env:HOST='127.0.0.1'
$env:PORT='5277'
$env:MIMS_API_BASE_URL='off'
node build
```

## Five-minute review

1. **0–1 min** Open [the homepage](http://127.0.0.1:5277/?v=1&way=env&explore=themes). Choose True Green → Forests and carbon → a dataset title. Return with the browser Back button. Check that the topic count agrees with the photographic header.
2. **1–2 min** Choose Forest loss, Recovery, then Forest cover. Choose All to restore the broad set. In Advanced filters add a required limit and inspect records with missing evidence. Remove the limit.
3. **2–3 min** Use Change topic, then Back to return to the themes. Choose True Blue → Coasts and estuaries → Mangroves. Expand How these datasets were selected. Open the optional guided questions for a closer comparison of canopy and water measurements.
4. **3–4 min** Shortlist two records. Open Shortlist & compare, select two columns, record a note and copy the summary. Return to Discover. Try the same mangrove application under True Green → Ecosystem conservation.
5. **4–5 min** Use All themes → True Blue → Aquatic water quality. Confirm the zero count and inspect the other products separately. Return to the themes and try Browse all products. For layout comparisons, Try versions is in the footer.

## How topic collections work

The default environment path uses `domain/collections.ts`. Each topic is the union of its application inputs, with one card per stable ID. The count includes candidates needing evidence or falling outside an advanced requirement. Those results are identified in their existing evidence groups. Search and metadata filters update both topic counts and cards. Broader browsing examples are shown first only when no screening criteria are active. There is no suitability score.

Ocean and polar inputs form provisional shortlists. Product metadata does not establish an offshore acquisition, sea ice classification or site archive. See [ESA acquisition modes](https://www.esa.int/articles/about-us/directorates/earth-observation-programmes/copernicus/sentinel-1/instrument) and [NSIDC sea ice science](https://nsidc.org/learn/parts-cryosphere/sea-ice/science-sea-ice) for background. The water quality path keeps other products separate from assessed Aquatic Reflectance candidates.

## What needs review

- Which opening makes the first useful choice clearest on a phone? Is the quieter alternative more appropriate for repeat users?
- Should the default route be environment, task or measurement? Should a request for a finished layer initially collapse processing inputs?
- Domain reviewers should check the mangrove tide and vegetation guidance, the regional coverage mapping, and product-specific exceptions before wider use.

## Evidence and scope

This is illustrative, unreviewed guidance. The [Norwegian Space Agency announcement](https://no.linkedin.com/pulse/norge-overtar-formannskapet-i-ceos-norwegian-space-agency-5cwie) supplies the three priorities. The [2026–2031 strategy](https://docs.google.com/document/d/1013SY10nNC8287sr_5ldsqJgh750GbW7HDJqpr44CKI) informs the distinction between observations, higher-level products and user judgement in Pillar 3, task 2026-0039 and Annex I. The four case trees and processing checks are pilot interpretations. The [original guidance sources](GUIDANCE.md) and bundled product evidence remain available. Check the [CEOS Database](https://database.eohandbook.com/) for wider mission discovery. No site archive, finished output or fitness for use has been verified.

The original Space Grotesk and Space Mono roles, colour tokens, compact navigation and card geometry follow the repository's EO reference guide. The two openings compare a full-width landscape with a numbered question list and a worked shortcut. Each theme starts at a random photo and cycles through its own set on hover or keyboard focus. Moving within a row keeps the preview still. Move away to restore the selected scene. Click or tap to commit. Each topic retains its own specific image. The scene switches without a fade when reduced motion is enabled.

Both pilot openings use [satellite imagery from NASA Earth Observatory](SATELLITE-IMAGERY.md). The scene follows the most specific compatible environment, study or mangrove focus. Task-first users see example landscapes until they pick a subject. Technical and processing choices keep the study scene. Images are local, illustrative and independent of product matching. The original v2 scene and agency marks retain their original credits.

## Extending the pilot

`src/lib/domain/chair.ts` holds versioned priorities and topic-to-case references. The shared case IDs are independent of the topic. To trial another Chair, register an alternative framework alongside the existing one and select it at the module boundary. For example, a hypothetical wetlands focus could use the following object.

```ts
const future: Framework = {
  version: '2028.demo',
  priorities: {
    water: {
      label: 'Example focus',
      title: 'Coastal wetlands',
      check: 'Compare the tidal stage of each acquisition.',
      topics: { estuaries: ['Estuaries', ['mangrove', 'wetland']] }
    }
  }
}
```

Keep published IDs resolvable. Version the fixed answer schema and its decoder when changing meanings or fields. Update the image mappings in `scenes.ts` when using other priorities. Neither catalogue rows nor the criterion engine need to change. The pilot uses `pilot.ts` to derive proposals, group the existing matcher output within each evidence section, and supply comparison and summary reasons. The grouping exceptions refer to stable catalogue IDs.

## Verification

Use Node 22.12 or newer and a matching Playwright browser, or set `PW_CHROMIUM_PATH` to an installed Chromium executable. Run `npm.cmd run verify`, `npm.cmd run build:artifact`, `node tests/hosting/artifact.test.mjs`, `npm.cmd run build:sites`, and `npm.cmd run test:hosting`. The nested-host test exercises both v2 and the pilot using a directory server without SPA rewrites. It checks the host query, reloads, product details, shortlist and monitoring. The actual Claude wrapper remains unverified.

The before and after captures in `output/pilot/` use the same bundled catalogue at 1440 × 900 in Chromium. The selected ALOS-2 PALSAR-2 25m ScanSAR NRB card has identical PNG bytes before and after in each theme. The surrounding navigation and controls change. ProductCard and the underlying matching engine are unchanged.
