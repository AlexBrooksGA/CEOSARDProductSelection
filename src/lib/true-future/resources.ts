export const site = 'https://www.nve.no/naturfare/overvaking-og-varsling/fjellskredovervaaking/kontinuerlig-overvaakede-fjellpartier/g%C3%A1manjunni-3/';

export const sources = [
	{
		title: 'Satellite basics',
		links: [
			['Sentinel-2 instrument', 'https://www.esa.int/articles/about-us/directorates/earth-observation-programmes/copernicus/sentinel-2/instrument'],
			['Spacecraft design', 'https://www.esa.int/ESA_Multimedia/Images/2014/05/Sentinel-2']
		],
		credit: 'Our drawing shows the light path. The coloured squares illustrate how visible bands combine.'
	},
	{
		title: 'Kansas',
		links: [
			['Crop circles in Kansas', 'https://science.nasa.gov/earth/earth-observatory/crop-circles-in-kansas-5772/'],
			['NAIP plane photos', 'https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip']
		],
		credit: 'From space: contains modified Copernicus Sentinel data 2023. Sentinel-2, 16 June, 14 July and 18 August 2023. From a plane: USDA NAIP, 16 June 2023. Pink and orange soil is toned down to sand.'
	},
	{
		title: 'Kansas, 1975 and 2023',
		links: [['Landsat 2', 'https://www.usgs.gov/landsat-missions/landsat-2']],
		credit: 'Landsat 2, 10 August 1975, courtesy of USGS, moved about 480 metres to line up with Sentinel-2, 18 August 2023. Landsat 2 had no blue band, so both use the same simulated colours. We counted the round fields by eye, and no expert has checked the count yet.'
	},
	{
		title: 'East Greenland',
		links: [
			['Sea ice in motion', 'https://science.nasa.gov/earth/earth-observatory/sea-ice-takes-a-spin-down-the-coast-152917/'],
			['Norwegian Ice Service', 'https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1400479/full']
		],
		credit: 'NASA Earth Observatory, Wanmei Liang. Terra MODIS, 4 June 2024. NASA EOSDIS LANCE and GIBS/Worldview. Story by Lindsey Doermann.'
	},
	{
		title: 'Palaw, 2010 and 2026',
		links: [
			['Mangroves in Myanmar', 'https://science.nasa.gov/earth/earth-observatory/a-global-rebound-for-mangroves/'],
			['Landsat surface reflectance', 'https://www.usgs.gov/landsat-missions/landsat-surface-reflectance']
		],
		credit: 'Landsat 5, 14 February 2010, and Landsat 9, 2 February 2026. Collection 2 Level-2, courtesy of USGS. Both use the same colour settings, with pink and orange soil toned down to sand. Greenness is mean NDVI × 100. Patch A is an 840 m square, and a circle you move averages about 900 m.'
	},
	{
		title: 'Palaw, the haze test',
		links: [['Sentinel-2 processing', 'https://sentiwiki.copernicus.eu/web/s2-processing']],
		credit: 'Contains modified Copernicus Sentinel data 2025–2026. Sentinel-2B, 9 December 2025 and 18 April 2026. “Before” is Level-1C and “analysis-ready” is Level-2A. Patch A fell from 66.1 to 54.5 before correction and from 79.7 to 74.0 after. The farmland fell from 50.4 to 32.9 and from 59.9 to 43.1. This is one site and one pair of dates.'
	},
	{
		title: 'Greenland Sea ice',
		links: [['AMSR2 sea ice maps', 'https://seaice.uni-bremen.de/sea-ice-concentration/amsre-amsr2/']],
		credit: 'Contains modified Copernicus Sentinel data 2026. Sentinel-1C, HH polarisation, 25 January 2026. Coloured blue, evened out across its width and flipped so east is right. Ice cover from the University of Bremen’s AMSR2 product (Spreen et al., 2008).'
	},
	{
		title: 'Keta and Manndalen',
		links: [['Google Earth Timelapse', 'https://earthengine.google.com/timelapse/']],
		credit: 'Contains modified Copernicus Sentinel data 2023. Keta, Ghana, on 14 December 2023, with its soil toned down. Manndalen, Norway, on 20 August 2023.'
	},
	{
		title: 'Bergen',
		links: [['41st CEOS Plenary', 'https://ceos.org/meetings/41st-ceos-plenary/'], ['CEOS Youth Hub', 'https://ceos.org/youth/']],
		credit: 'Contains modified Copernicus Sentinel data 2025. Sentinel-2C, 20 May 2025, brightened for display.'
	},
	{
		title: 'Geology',
		links: [
			['Gámanjunni 3 photos', site],
			['Radar and InSAR', 'https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-1/Sentinel-1C_demonstrates_power_to_map_land_deformation']
		],
		credit: 'Photos and original annotations by H. Bunkholt, NGU via NVE. The radar diagram exaggerates the movement so you can see it.'
	},
	{
		title: 'Career projects',
		links: [
			['Earth Observation Handbook', 'https://eohandbook.com/adaptation/download/']
		],
		credit: 'The 2026 Handbook covers Norway on page 90 and Space4Nature on page 114. Find the Ghana project in the web edition.'
	}
] as const;

export const priorities = [
	['Norwegian Space Agency priorities', 'https://romdirektoratet.no/aktuelt/norge-tar-over-formannskapet-i-ceos'],
	['2027 CEOS Chair priorities', 'https://ceos.org/document_management/Meetings/Plenary/40/Documents/2027%20Norwegian%20CEOS%20Chair%20Priorities.pdf'],
	['CEOS-ARD Strategy 2026–2031', 'https://ceos.org/ard/files/2026-2031%20CEOS-ARD%20Strategy.pdf']
] as const;

export const projects = [
	['Ghana.svg', 'Ghana’s changing coastline', 'https://eohandbook.com/adaptation/part2/using-satellite-earth-observation-guide-coastal/'],
	['Norway.svg', 'Moving slopes in Norway', 'https://eohandbook.com/adaptation/part2/insar-norway-risk-mitigation-adaption-resilience/'],
	['Surrey.svg', 'Mapping habitats in Surrey', 'https://eohandbook.com/adaptation/part2/space4nature-space4nature-empowering-nature/']
] as const;

export const handbook = 'https://eohandbook.com/adaptation/print/Earth%20Observation%20Handbook%202026_low_260929.pdf';

export const investigations = [
	['Visit a coastline you know', 'Open NASA Worldview. Choose two clear dates and follow the same river bend.', 'https://worldview.earthdata.nasa.gov/'],
	['Practise reading an unfamiliar image', 'Try NASA’s five tips. Start by checking scale and looking for repeated shapes.', 'https://science.nasa.gov/earth/earth-observatory/how-to-interpret-a-satellite-image/'],
	['Start a class investigation', 'Browse ESA Climate Detectives. Find a project your group could try locally.', 'https://climatedetectives.esa.int/'],
	['Try the Explorer’s coastal products', 'Open Coasts and estuaries. Which products cover both 2010 and 2026? Check the dates and coverage.', '/explore/true-blue/coasts-and-estuaries']
] as const;

export const lessons = [
	['ask', 'Ask anything', 'Students type any question. Three prompts help them turn it into one they can check, and a record sheet prints on A4.'],
	['compare', 'Were they always here?', 'A finished example to show first. Slide between 1975 and 2023, count the round fields, then ask what might be wrong.'],
	['ice', 'Could you count every piece of ice?', 'Pairs predict what happens to the ice cover when a floe splits. Ask why a percentage can hide the number of pieces.'],
	['slope-site', 'Is this mountain moving?', 'Students plot radar readings and decide which slope to visit. Add graph paper if you have it.'],
	['pictures', 'Pick a strange picture', 'Five stories and four quick puzzles, about two minutes each. Most name the job behind them.'],
	['satellite-basics', 'How does a satellite make an image?', 'Follow the light from the Sun to the pixel, then switch colour bands on and off.']
] as const;
