# True Future pictures and measurements

The True Future screens use real satellite data. This page records where each picture and number came from, so that someone else can check them. A remote-sensing expert should review them before a class uses the lessons.

## Palaw, 2010 and 2026

| File | Scene |
|---|---|
| `palaw-2010.webp` | `LT05_L2SP_130051_20100214_02_T1` (Landsat 5, 14 February 2010) |
| `palaw-2026.webp` | `LC09_L2SP_130051_20260202_02_T1` (Landsat 9, 2 February 2026) |
| `palaw-greenness.json` | Mean NDVI × 100 for both scenes on a 300 m grid |

- Landsat Collection 2 Level-2 surface reflectance, courtesy of USGS, read from the Microsoft Planetary Computer.
- Window: EPSG:32647, x 433960–469160, y 1448900–1473800, resampled to 15 m (2347 × 1660).
- Both pictures use the same display curve. No other retouching.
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
