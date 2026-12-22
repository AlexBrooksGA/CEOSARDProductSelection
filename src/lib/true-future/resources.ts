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
			['Crop circles in Kansas', 'https://science.nasa.gov/earth/earth-observatory/crop-circles-in-kansas-5772/']
		],
		credit: 'NASA Earth Observatory. Terra ASTER, 24 June 2001. NASA/GSFC/METI/ERSDAC/JAROS and the US/Japan ASTER Science Team.'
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
		credit: 'Landsat 5, 14 February 2010, and Landsat 9, 2 February 2026. Collection 2 Level-2, courtesy of USGS. Both use the same colour settings. Greenness is mean NDVI × 100. Patch A is an 840 m square, and your own spots average about 900 m.'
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
	['fields', 'Why are these fields round?', 'Ask pairs to spot a repeated shape in Kansas, then predict what causes it before trying the pencil model.'],
	['ice', 'Could you count every piece of ice?', 'Pairs predict the ice cover after a floe splits. Ask why a larger picture might still hide the number of pieces.'],
	['slope-site', 'Is this mountain moving?', 'Students plot radar readings and decide which slope to visit. Add graph paper if you have it.'],
	['careers', 'Six jobs, six decisions', 'Choose one job. Look for a change in metres, a trend in millimetres or two records that disagree.'],
	['satellite-basics', 'How does a satellite make an image?', 'Follow the light from the Sun to the pixel, then switch colour bands on and off.']
] as const;
