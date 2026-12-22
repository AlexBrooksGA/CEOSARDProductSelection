# True Future pictures and measurements

The True Future screens use real satellite data. This page records where each picture and number came from, so that someone else can check them. A remote-sensing expert should review them before a class uses the lessons.

## Kansas, from space and from a plane

| File | Scene |
|---|---|
| `kansas-hero.webp` | `S2A_MSIL2A_20230714T172901_R055_T14SLG` (Sentinel-2, 14 July 2023), natural colour |
| `space-field.webp` | `S2B_MSIL2A_20230616T171859_R012_T14SLG` (Sentinel-2, 16 June 2023), natural colour |
| `plane-field.webp`, `plane-pivot.webp` | `ks_m_3710026_nw_14_030_20230616` (USDA NAIP, 16 June 2023), 30 cm |
| `kansas-1975.webp` | `LM02_L1TP_032034_19750810_02_T2` (Landsat 2, 10 August 1975), courtesy of USGS |
| `kansas-2023.webp` | `S2B_MSIL2A_20230818T172859_R055_T14SLG` (Sentinel-2, 18 August 2023) |

- The field on the "Go closer" screen is centred on EPSG:26914, x 336027, y 4162500. It is the same field, photographed on the same day, in the NAIP and Sentinel-2 pictures.
- The 1975 and 2023 pair covers x 339027–359027, y 4157500–4168750, at 10 m (2000 × 1125).
- **Alignment.** The 1975 scene was moved 320 m in x and 360 m in y, about 480 m in all, so that a lake and the roads line up with 2023.
- **Colour.** Landsat 2 recorded no blue band. Both pictures use the same simulated natural colour, made from their green, red and near-infrared bands.
- **The count.** 3 round fields in 1975 and more than 70 in 2023, in the north-west 12 × 10 km of the pair (the left 1200 × top 1000 pixels). This was counted by eye. **A remote-sensing expert should confirm it before a class sees it.** Landsat 2's pixels are roughly 60–80 m, so small or faint circles could have been missed in 1975.
- "About 800 metres across" and "nearly 400 metres long" describe a standard quarter-section pivot, and match the field in the pictures.

## Other places

| File | Scene |
|---|---|
| `keta.webp` | `S2B_MSIL2A_20231214T101329_R022_T31NBG` (Sentinel-2, 14 December 2023), Keta, Ghana |
| `manndalen.webp` | `S2A_MSIL2A_20230820T103631_R008_T34WDC` (Sentinel-2, 20 August 2023), Manndalen, Norway |
| `greenland.webp` | Terra MODIS, 4 June 2024, NASA Earth Observatory |

`floe-one.webp`, `floe-four.webp` and `pivot-above.webp` are cropped from the project's own drawings (`08-Predict-ice-cover.svg` and `06-Centre-pivot.svg`, both still in the Git history).

## Soil colour

Pink and orange bare soil is toned down to a warm sand in the Kansas, Keta and Palaw pictures, and greens are left alone. For Palaw, pixels with a hue below about 50° move to 38° and lose 8% of their saturation. The colour swatches in `palaw-greenness.json` had the same change. **No measurement uses these colours**: greenness comes from the original bands. The four haze pictures are untouched, because that screen compares their colours.

## Palaw, 2010 and 2026

| File | Scene |
|---|---|
| `palaw-2010.webp` | `LT05_L2SP_130051_20100214_02_T1` (Landsat 5, 14 February 2010) |
| `palaw-2026.webp` | `LC09_L2SP_130051_20260202_02_T1` (Landsat 9, 2 February 2026) |
| `palaw-greenness.json` | Mean NDVI × 100 for both scenes on a 300 m grid |

- Landsat Collection 2 Level-2 surface reflectance, courtesy of USGS, read from the Microsoft Planetary Computer.
- Window: EPSG:32647, x 433960–469160, y 1448900–1473800, resampled to 15 m (2347 × 1660).
- Both pictures use the same display curve, then the soil change above.
- The grid holds nine byte planes, listed in its `planes` field. `greenness` is NDVI × 100 + 100. `kind` is 0 for land, 1 for water and 2 for cloud or cloud shadow, from the `qa_pixel` flags.
- Patch A is an 840 m square centred on x 451560, y 1461708. Its mean NDVI rose from 0.264 to 0.789. Squares from 320 m to 1.2 km gave 0.26–0.29 and 0.78–0.80.
- A tapped place averages nine cells, so it can differ from patch A by a point or two.

## The haze test

| File | Scene |
|---|---|
| `haze-dec-*.webp` | Sentinel-2B, tile 47PMQ, orbit R104, 9 December 2025 |
| `haze-apr-*.webp` | Sentinel-2B, tile 47PMQ, orbit R104, 18 April 2026 |

- `before` is Level-1C (top of the atmosphere) and `after` is Level-2A (surface reflectance). All four use the same display curve.
- Window: x 441500–459100, y 1454300–1468300, at 10 m.
- Mean NDVI over the same 840 m squares:

| Patch | Level | December | April | Change |
|---|---|---|---|---|
| A, forest | 1C | 0.661 | 0.545 | −0.116 |
| A, forest | 2A | 0.797 | 0.740 | −0.057 |
| B, farmland | 1C | 0.504 | 0.329 | −0.175 |
| B, farmland | 2A | 0.599 | 0.431 | −0.168 |

“Half” is 5.7 of 11.6 points. This is one site and one pair of dates.

## Greenland Sea ice

- `ice-radar.webp` is `S1C_EW_GRDM_1SDH_20260125T072839_20260125T072939_006057_00C257`, HH polarisation. It is evened out across the swath, coloured blue and flipped so that east is right. It isn't map-projected.
- Ice cover at A, B and C (100%, 95% and 0%) is the mean of the AMSR2 ASI 6.25 km grid from the University of Bremen for the same day (Spreen et al., 2008). The days before and after agree within two points.

## Bergen

`bergen.webp` is Sentinel-2C Level-2A, tile 32VKN, 20 May 2025, brightened for display.

Sentinel pictures contain modified Copernicus Sentinel data.
