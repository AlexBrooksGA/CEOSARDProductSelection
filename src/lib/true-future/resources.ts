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
		title: 'Palaw',
		links: [
			['Mangroves in Myanmar', 'https://science.nasa.gov/earth/earth-observatory/a-global-rebound-for-mangroves/'],
			['Surface reflectance', 'https://www.usgs.gov/landsat-missions/landsat-surface-reflectance']
		],
		credit: 'NASA Earth Observatory, Michala Garrison, using USGS Landsat 5 and 9 data. The colour grids average pixels from the published pictures.'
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
	['CEOS-ARD Strategy 2026–2031', 'https://docs.google.com/document/d/1013SY10nNC8287sr_5ldsqJgh750GbW7HDJqpr44CKI']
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
	['Try the Explorer’s coastal products', 'Open Coasts and estuaries. Which products cover both 2010 and 2026? Check the dates and coverage.', 'https://ceos-ard-product-explorer.treetime.chatgpt.site/explore/true-blue/coasts-and-estuaries']
] as const;

export const lessons = [
	['satellite-basics', '1 Start together', 'Ask pairs to spot a repeated shape in Kansas. After satellite basics, let them predict what causes the circles before trying the pencil model.'],
	['ice', '2 Test an idea', 'Have pairs predict the ice cover after a floe splits. Ask why a larger picture might still hide the number of pieces.'],
	['river', '3 Write and compare', 'Write the river report independently. Swap answers before revealing the example. Underline a claim that needs another source.'],
	['careers', '4 Apply the skill', 'Choose one career task. Look for a change in metres, a trend in millimetres or two conflicting labels. Finish with the exit ticket.']
] as const;
