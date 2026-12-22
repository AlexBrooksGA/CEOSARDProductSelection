/** Help with any question, using fixed prompts. Everything here runs in the browser, and nothing is sent anywhere. */
export type Part = 'see' | 'where' | 'when';
export type Parts = Record<Part, string>;
export type Route = 'space' | 'measure' | 'person';
/** A run of words in the finished question. A gap is a part that still needs an answer. */
export type Run = { text: string; part?: Part; gap?: boolean };

export const routes: Record<Route, string> = { space: 'Look from space', measure: 'Go and measure', person: 'Ask a person' };

/** Questions to borrow, with one way to shape each. */
export const examples: readonly ({ asked: string; final: string; route: Route } & Parts)[] = [
	{ asked: 'Are there aliens?', final: 'How would you spot life on Earth from space?', route: 'space', see: 'life', where: 'on Earth', when: 'a planet with no life' },
	{ asked: 'Is our beach disappearing?', final: 'How has the water’s edge changed at Keta since 2000?', route: 'space', see: 'the water’s edge', where: 'Keta, Ghana', when: 'since 2000' },
	{ asked: 'Why is my street so hot?', final: 'Is my street hotter than the park at 3 pm?', route: 'measure', see: 'the temperature', where: 'my street', when: 'the park at 3 pm' },
	{ asked: 'Does it always rain on sports day?', final: 'On how many of the last ten sports days did it rain?', route: 'person', see: 'rain', where: 'our school', when: 'the last ten sports days' }
];

const tidy = (text: string) =>
	text
		.trim()
		.replace(/\s+/g, ' ')
		.replace(/[.?!,;:]+$/, '')
		.replace(/^(The|A|An|My|Our|Their|This|That|These|Those|How|In|On|At|Near|Since|Between|From|Last)\b/, (word) => word.toLowerCase());

/** The name of a place, without its country or a leading “in” or “at”. */
export const placeName = (where: string) => tidy(where).split(',')[0]!.replace(/^(in|on|at|near|around|by)\s+/i, '');

const point = /\b(beach|coast|shore|shoreline|edge|lake|river|sea|school|park|station|airport|farm|bridge|pier|harbour|port|glacier)\b/i;
/** Things that sit at a place, wherever it is: “the water’s edge at Keta”, but “Lake Chad in Chad”. */
const brink = /\b(beach|coast|shore|shoreline|edge)\b/i;
const placed = /^(in|on|at|near|around|by|along|across|under|outside|inside|behind|beside|next to|from|here|there|everywhere)\b/i;
const timed = /\d{3,4}|\b(ago|year|years|month|months|week|weeks|day|days|today|yesterday|summer|winter|spring|autumn|season|last|before|then|when|was|were|century|decade|born|morning|night|january|february|march|april|may|june|july|august|september|october|november|december)\b/i;

function plural(thing: string) {
	const head = thing.split(/\s+(?:of|in|on|at|near|by|from|with|between)\s+/i)[0]!;
	if (/\band\b/i.test(head)) return true;
	const word = head.split(' ').at(-1)!.toLowerCase();
	return /^(people|children|fish|sheep|police|cattle|mice|feet)$/.test(word) || (/s$/.test(word) && !/(ss|us|is|’s|'s)$/.test(word));
}

function time(when: string) {
	const span = when.match(/^(\d{4})\s*(?:and|to|-|–)\s*(\d{4})$/);
	if (span) return `between ${span[1]} and ${span[2]}`;
	if (/^\d{4}$/.test(when)) return 'since ' + when;
	if (/^(since|between|from|in|over|during|after|before|every)\b/i.test(when)) return when;
	return 'compared with ' + when;
}

/** Build one checkable question from the three answers, however many there are so far. */
export function compose(parts: Parts): Run[] {
	// A thing to look at is rarely a name, so drop the capital that starts a line. “Lake Chad” keeps its own.
	const see = tidy(parts.see).replace(/^[A-Z](?=[a-z’']*( [a-z]|$))/, (letter) => letter.toLowerCase()), where = tidy(parts.where).split(',')[0]!, when = tidy(parts.when);
	const run = (part: Part, text: string, gap: string): Run => (text ? { text, part } : { text: gap, part, gap: true });
	const thing = run('see', see, 'something');
	const place = run('where', where, 'somewhere');
	const at = !where || placed.test(where) ? ' ' : point.test(where) || brink.test(see) ? ' at ' : ' in ';
	if (when && !timed.test(when))
		return [{ text: plural(see) ? 'How do ' : 'How does ' }, thing, { text: at }, place, { text: ' compare with ' }, { text: when, part: 'when' }, { text: '?' }];
	return [{ text: plural(see) ? 'How have ' : 'How has ' }, thing, { text: ' changed' + at }, place, { text: ' ' }, run('when', when && time(when), 'since when'), { text: '?' }];
}

/** Find the three answers inside a question that a student has reworded. */
export function mark(sentence: string, parts: Parts): Run[] {
	const found: { from: number; to: number; part: Part }[] = [];
	for (const part of ['see', 'where', 'when'] as const) {
		const words = part === 'where' ? placeName(parts.where) : tidy(parts[part]);
		const from = words ? sentence.toLowerCase().indexOf(words.toLowerCase()) : -1;
		if (from >= 0 && !found.some((f) => from < f.to && from + words.length > f.from)) found.push({ from, to: from + words.length, part });
	}
	const runs: Run[] = [];
	let at = 0;
	for (const { from, to, part } of found.sort((a, b) => a.from - b.from)) {
		if (from > at) runs.push({ text: sentence.slice(at, from) });
		runs.push({ text: sentence.slice(from, to), part });
		at = to;
	}
	if (at < sentence.length) runs.push({ text: sentence.slice(at) });
	return runs;
}

export const words = (runs: readonly Run[]) => runs.map(({ text }) => text).join('');

type Way = { how: string; fool: string };
type Topic = { match: RegExp } & Record<Route, Way> & { ask: readonly [string, string, string] };

const pictures = 'Its pictures go back to 1984, so pick two years and compare.';
const people = 'Memories shift. Ask two people separately, and look for an old photo.';
/** {place} is replaced by the student's own place. The first topic whose words appear in the question wins. */
const topics: readonly Topic[] = [
	{
		match: /\b(beach|beaches|coast|shore|shoreline|sea|tide|water’s edge|water's edge|sand|dune|cliff|island)\b/i,
		space: { how: `Find {place} on Google Earth Timelapse. ${pictures}`, fool: 'The tide moves the water’s edge too. One picture at high tide can fool you.' },
		measure: { how: 'Walk from something that never moves, like a wall, to the water. Count your steps. Come back next month.', fool: 'Go at the same tide each time, and take someone with you.' },
		person: { how: 'Find someone who has fished or lived there for 20 years. Ask where the water used to reach.', fool: people },
		ask: ['Where did the water reach when you first came here?', 'When did you first notice it move?', 'Do you have a photo with the sea in it?']
	},
	{
		match: /\b(hot|hotter|heat|cold|colder|cool|temperature|warm|warmer)\b/i,
		space: { how: 'Find {place} on Google Earth Timelapse. Look for shade, dark roofs and trees, and see when they changed.', fool: 'A picture like this can’t show heat. Trees and roofs are clues, not proof.' },
		measure: { how: 'Take the temperature in two places at the same time of day. Do it on three different days.', fool: 'A thermometer in the sun reads too high. Keep it in the shade.' },
		person: { how: 'Find someone who has lived there for 20 years. Ask where they go to cool down, and whether that’s changed.', fool: people },
		ask: ['Where is the coolest place near here in summer?', 'What did people do on hot days when you were my age?', 'What has been built or cut down since then?']
	},
	{
		match: /\b(rain|rains|raining|storm|storms|wind|windy|weather|cloud|clouds|flood|floods|flooding|sports day)\b/i,
		space: { how: 'Find {place} on NASA Worldview. It has a new picture nearly every day, so pick the dates you care about.', fool: 'One cloudy picture is one moment. It could have cleared an hour later.' },
		measure: { how: 'Stand a straight-sided jar in the open. Measure the water in it at the same time every day.', fool: 'Trees and walls block rain. Put the jar well away from both.' },
		person: { how: 'Ask someone who was there, or who keeps the records. A school office may have the dates.', fool: 'We remember the bad days best. Count the dry ones too.' },
		ask: ['Which days do you remember, and why those ones?', 'Did anybody write it down at the time?', 'How often was it dry?']
	},
	{
		match: /\b(ice|snow|glacier|iceberg|icebergs|frozen|avalanche)\b/i,
		space: { how: `Find {place} on Google Earth Timelapse. ${pictures}`, fool: 'White cloud can look like ice. Check a second year before you decide.' },
		measure: { how: 'Push a ruler into the snow in the same spot every morning. Write down the depth.', fool: 'Wind piles snow up. Measure three spots, and stay off frozen water.' },
		person: { how: 'Find someone who has lived there for 20 winters. Ask when the snow used to come and go.', fool: people },
		ask: ['When did the first snow usually come?', 'How deep did it get when you were my age?', 'Do you have a winter photo from here?']
	},
	{
		match: /\b(tree|trees|forest|forests|wood|woods|plant|plants|field|fields|farm|farms|crop|crops|grass|green|garden|mangrove|mangroves|circles|flowers)\b/i,
		space: { how: `Find {place} on Google Earth Timelapse. ${pictures}`, fool: 'Plants change with the seasons. Try to compare the same time of year.' },
		measure: { how: 'Mark out one small patch. Count what grows in it, and take a photo from the same spot. Come back next month.', fool: 'It’s easy to pick the best-looking patch. Choose one before you look closely.' },
		person: { how: 'Find someone who has farmed or lived there for 20 years. Ask what used to grow there.', fool: people },
		ask: ['What grew here when you first came?', 'When did it change, and who changed it?', 'Do you have an old photo of this place?']
	},
	{
		match: /\b(alien|aliens|life|planet|planets|mars|moon)\b/i,
		space: { how: 'Pick any place on Google Earth Timelapse. Look for signs that something lives there, like straight lines, or green that comes and goes.', fool: 'Rocks and rivers make neat shapes too. Ask what else could have made the one you found.' },
		measure: { how: 'Choose one square metre outside. List every sign of life you can find in five minutes.', fool: 'Most living things are too small to see. Finding nothing doesn’t mean nothing’s there.' },
		person: { how: 'Ask a science teacher which signs would convince them, and which wouldn’t.', fool: 'People spot patterns that aren’t there. Get a second opinion.' },
		ask: ['What would you look for first?', 'What could fool you into thinking something was alive?', 'What would change your mind?']
	},
	{
		match: /(?:)/,
		space: { how: `Find {place} on Google Earth Timelapse. ${pictures}`, fool: 'Light, cloud and the time of year all change how a place looks. Check a third year.' },
		measure: { how: 'Choose one thing you can count or measure. Do it the same way, in the same spot, three times.', fool: 'If your three numbers differ, that’s how sure you can be.' },
		person: { how: 'Find someone who has known the place for 20 years. Ask what used to be different.', fool: people },
		ask: ['What was it like when you first knew it?', 'When did you first notice a change?', 'Who else remembers, or has a photo?']
	}
];

export const timelapse = 'https://earthengine.google.com/timelapse/';
const worldview = 'https://worldview.earthdata.nasa.gov/';

/** Three ways to find out, chosen by the words in the question. */
export function advice(question: string, where: string) {
	const topic = topics.find(({ match }) => match.test(question))!;
	const place = placeName(where).replace(/^(my|our)\b/i, 'your') || 'your place';
	const way = (route: Route) => ({ ...topic[route], how: topic[route].how.replace('{place}', place) });
	return {
		space: way('space'),
		measure: way('measure'),
		person: way('person'),
		ask: topic.ask,
		site: topic.space.how.includes('Worldview') ? { name: 'Open Worldview', href: worldview } : { name: 'Open Timelapse', href: timelapse }
	};
}

export type Scene = { src: string; small: string; width: number; height: number; x: number; y: number; credit: string };
const scenes: readonly [RegExp, Scene][] = [
	[/\b(kansas|field|fields|farm|crop|crops|circles|water come from|corners)\b/i, { src: 'kansas-hero.webp', small: 'kansas-hero-small.webp', width: 1720, height: 967, x: 1010, y: 420, credit: 'Kansas · Sentinel-2, 14 July 2023' }],
	[/\b(forest|forests|tree|trees|mangrove|mangroves|wood|woods|palaw|plant|plants|animal|animals|live|lives)\b/i, { src: 'palaw-2026.webp', small: 'palaw-2026-small.webp', width: 2347, height: 1660, x: 1240, y: 700, credit: 'Palaw · Landsat 9, 2 February 2026' }],
	[/\b(ice|snow|glacier|iceberg|floe|cold|whale|whales|ship|ships|polar)\b/i, { src: 'greenland.webp', small: 'greenland.webp', width: 1646, height: 1097, x: 1090, y: 440, credit: 'East Greenland · Terra MODIS, 4 June 2024' }],
	[/\b(mountain|mountains|slope|landslide|rock|rocks|valley|norway|fall)\b/i, { src: 'manndalen.webp', small: 'manndalen.webp', width: 1400, height: 1000, x: 700, y: 420, credit: 'Manndalen · Sentinel-2, 20 August 2023' }],
	[/\b(street|city|town|house|houses|school|road|roads|building|buildings|park|traffic|bergen)\b/i, { src: 'bergen.webp', small: 'bergen-small.webp', width: 1800, height: 1200, x: 1040, y: 640, credit: 'Bergen · Sentinel-2, 20 May 2025' }]
];
const coast: Scene = { src: 'keta.webp', small: 'keta-small.webp', width: 1600, height: 1200, x: 880, y: 560, credit: 'Keta · Sentinel-2, 14 December 2023' };
/** A real picture to sit behind the question. Its credit says where it is, because it's rarely the student's own place. */
export const scene = (question: string): Scene => (/\b(beach|coast|shore|sea|water’s edge|keta|island|sand)\b/i.test(question) ? coast : (scenes.find(([match]) => match.test(question))?.[1] ?? coast));
