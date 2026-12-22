import { art } from './links';
import { frame, patchA } from './palaw';
import type { PosterOf, Prompt } from './work.svelte';

type Size = { width: number; height: number };
export type Language = 'en' | 'es' | 'no';
export const sizes = { print: { width: 2480, height: 3508 }, phone: { width: 1080, height: 1920 } } as const;
/** Part of a source picture, in its own pixels. */
type Crop = { x: number; y: number; w: number; h: number };
export type Pair = { before: string; after: string; labels: readonly [string, string]; size: Size; crop: Crop };
type Line = { id: Prompt; lead?: 'notice' | 'think' | 'check'; value: string; hint: string };
export type Kind = { headline: Line; found: Line; lines: readonly Line[]; pair?: Pair; credit: string };

/** What each poster prints, and which of the student's answers it takes. A value here stands until they type their own. */
export const kinds: Record<PosterOf, Kind> = {
	circles: {
		headline: { id: 'circlesHeadline', value: 'Were they always here?', hint: 'Your question' },
		found: { id: 'circlesFound', value: 'No. Round fields went from 3 to more than 70.', hint: 'What did you find out?' },
		lines: [{ id: 'circlesCheck', lead: 'check', value: 'the 1975 picture is blurrier. I’d ask someone who farmed here then.', hint: 'what might have fooled you' }],
		pair: { before: 'kansas-1975.webp', after: 'kansas-2023.webp', labels: ['1975', '2023'], size: { width: 2000, height: 1125 }, crop: { x: 759, y: 442, w: 363, h: 517 } },
		credit: 'Kansas, USA · Landsat 2, 10 Aug 1975, courtesy of USGS · Contains modified Copernicus Sentinel data, 18 Aug 2023 · Simulated colour · Made with True Future'
	},
	forest: {
		headline: { id: 'headline', value: 'Did the forest come back?', hint: 'Your question' },
		found: { id: 'forestFound', value: `Greenness here went from ${patchA.before} to ${patchA.after} out of 100.`, hint: 'What did you find out?' },
		lines: [
			{ id: 'notice', lead: 'notice', value: '', hint: 'what changed between the two dates' },
			{ id: 'think', lead: 'think', value: '', hint: 'why it changed' },
			{ id: 'check', lead: 'check', value: '', hint: 'what could prove you wrong' }
		],
		pair: { before: 'palaw-2010.webp', after: 'palaw-2026.webp', labels: ['2010', '2026'], size: frame, crop: { x: patchA.x - 235, y: patchA.y - 320, w: 470, h: 669 } },
		credit: 'Palaw, Myanmar · Landsat 5, 14 Feb 2010 · Landsat 9, 2 Feb 2026 · Collection 2, courtesy of USGS · Made with True Future'
	},
	own: {
		headline: { id: 'asked', value: '', hint: 'Your question' },
		found: { id: 'found', value: '', hint: 'What did you find out?' },
		lines: [{ id: 'doubt', lead: 'check', value: '', hint: 'what might have fooled you' }],
		credit: 'Made with True Future'
	}
};

/** The poster's own fixed words. A student's sentences stay as they were typed. */
export const fixed = {
	en: { notice: 'I noticed', think: 'I think', check: 'I would check:', question: 'My question for a space agency leader:', by: 'By', group: 'Class', stick: 'Draw or stick your picture here' },
	es: { notice: 'Noté que', think: 'Creo que', check: 'Comprobaría:', question: 'Mi pregunta:', by: 'Por', group: 'Clase', stick: 'Dibuja o pega tu imagen aquí' },
	no: { notice: 'Jeg så at', think: 'Jeg tror at', check: 'Jeg ville sjekket:', question: 'Spørsmålet mitt:', by: 'Av', group: 'Klasse', stick: 'Tegn eller lim inn bildet ditt her' }
} as const;

export type Poster = {
	headline: string;
	found: string;
	lines: readonly { lead: string; text: string }[];
	question: string;
	name: string;
	group: string;
	/** How sure the student is, from the forest story. */
	sure?: string;
	language: Language;
	credit: string;
	pair?: Pair;
	/** The student's own picture. It never leaves the page. */
	picture?: ImageBitmap;
};

/** Put one student's answers on one kind of poster. */
export function makePoster(of: PosterOf, answers: Partial<Record<Prompt, string>>, language: Language, sure?: string, picture?: ImageBitmap): Poster {
	const kind = kinds[of], t = fixed[language];
	const text = ({ id, value }: Line) => (answers[id] ?? value).trim();
	return {
		headline: text(kind.headline),
		found: text(kind.found),
		lines: kind.lines.map((line) => ({ lead: line.lead ? t[line.lead] : '', text: text(line) })).filter((line) => line.text),
		question: answers.question?.trim() ?? '',
		name: answers.name?.trim() ?? '',
		group: answers.group?.trim() ?? '',
		sure: of === 'forest' && language === 'en' && (answers.think?.trim() || answers.notice?.trim()) ? sure : undefined,
		language,
		credit: kind.credit,
		pair: kind.pair,
		picture: kind.pair ? undefined : picture
	};
}

const bitmaps = new Map<string, Promise<ImageBitmap>>();
function bitmap(name: string) {
	let found = bitmaps.get(name);
	if (!found) {
		found = fetch(art(name))
			.then((r) => (r.ok ? r.blob() : Promise.reject(new Error('Picture unavailable'))))
			.then(createImageBitmap);
		found.catch(() => bitmaps.delete(name));
		bitmaps.set(name, found);
	}
	return found;
}

type Ctx = CanvasRenderingContext2D;
const font = (ctx: Ctx, size: number, weight = 600, mono = false) => {
	ctx.font = `${weight} ${size}px ${mono ? '"Space Mono", monospace' : '"Space Grotesk", sans-serif'}`;
	ctx.letterSpacing = mono ? '0px' : `${(-0.035 * size * (weight / 600)).toFixed(2)}px`;
};
function wrap(ctx: Ctx, text: string, width: number, most = 99) {
	const lines: string[] = [];
	let line = '';
	for (let word of text.trim().split(/\s+/)) {
		while (ctx.measureText(word).width > width && word.length > 1) {
			let n = word.length - 1;
			while (n > 1 && ctx.measureText(word.slice(0, n)).width > width) --n;
			if (line) lines.push(line);
			line = '';
			lines.push(word.slice(0, n));
			word = word.slice(n);
		}
		const next = line ? line + ' ' + word : word;
		if (ctx.measureText(next).width > width && line) {
			lines.push(line);
			line = word;
		} else line = next;
	}
	if (line) lines.push(line);
	if (lines.length > most) {
		lines.length = most;
		lines[most - 1] = lines[most - 1]!.replace(/\W*\w*$/, '') + '…';
	}
	return lines;
}

const fonts = () => Promise.all([document.fonts?.load('600 40px "Space Grotesk"'), document.fonts?.load('400 40px "Space Grotesk"'), document.fonts?.load('400 20px "Space Mono"')]);
const night = '#041d2c', cream = '#f3eee2', ink = '#16233f', soft = '#4a5468';

/** Fill a box with part of a picture, keeping its shape. */
function cover(ctx: Ctx, image: ImageBitmap, from: Crop, x: number, y: number, w: number, h: number) {
	const scale = Math.max(w / from.w, h / from.h), sw = w / scale, sh = h / scale;
	// Near an edge, slide the crop back inside the picture.
	const sx = Math.min(Math.max(0, from.x + (from.w - sw) / 2), Math.max(0, image.width - sw)), sy = Math.min(Math.max(0, from.y + (from.h - sh) / 2), Math.max(0, image.height - sh));
	ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

/** Draw the poster on a canvas of any size. The words shrink to fit, so a long answer is never cut off. */
export async function drawPoster(canvas: HTMLCanvasElement, { width: w, height: h }: Size, poster: Poster) {
	const { pair } = poster;
	const [before, after] = await Promise.all([pair && bitmap(pair.before), pair && bitmap(pair.after), fonts()]);
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d')!;
	const u = w / 478, pad = 26 * u, room = w - pad * 2, t = fixed[poster.language];
	ctx.fillStyle = cream;
	ctx.fillRect(0, 0, w, h);

	const small = 7.4 * u;
	font(ctx, small, 400, true);
	const credit = wrap(ctx, poster.credit, room, 4);
	const body = [...poster.lines, ...(poster.question ? [{ lead: t.question, text: poster.question }] : [])];
	const least = h * 0.34;
	// Start large and step down until the words leave enough height for the picture.
	let k = 1, headline: string[] = [], found: string[] = [], lines: string[][] = [], big = 0, mid = 0, low = 0, top = 0;
	for (; k > 0.3; k -= 0.02) {
		big = 66 * u * k; mid = 23 * u * Math.max(k, 0.62); low = 17 * u * Math.max(k, 0.6);
		font(ctx, big);
		headline = poster.headline ? wrap(ctx, poster.headline, room) : [];
		const widest = Math.max(0, ...poster.headline.split(/\s+/).map((word) => ctx.measureText(word).width));
		font(ctx, mid);
		found = poster.found ? wrap(ctx, poster.found, room) : [];
		font(ctx, low, 400);
		lines = body.map(({ lead, text }) => wrap(ctx, (lead ? lead + ' ' : '') + text, room));
		const height = 24 * u + headline.length * big * 0.98 + 12 * u + found.length * mid * 1.27 + lines.reduce((sum, rows) => sum + rows.length * low * 1.42 + 9 * u, 0) + 40 * u + credit.length * small * 1.45 + 18 * u;
		top = h - height;
		if (top >= least && widest <= room && headline.length <= 4) break;
	}
	top = Math.max(least * 0.7, Math.min(top, h * 0.62));

	if (pair && before && after) {
		const gap = 4 * u, half = (w - gap) / 2;
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, w, top);
		cover(ctx, before, pair.crop, 0, 0, half, top);
		cover(ctx, after, pair.crop, half + gap, 0, half, top);
		font(ctx, 20 * u);
		ctx.textBaseline = 'middle';
		pair.labels.forEach((label, i) => {
			const wide = ctx.measureText(label).width + 20 * u, x = i ? w - 16 * u - wide : 16 * u, y = top - 38 * u;
			ctx.fillStyle = night;
			ctx.fillRect(x, y, wide, 28 * u);
			ctx.fillStyle = '#fff';
			ctx.fillText(label, x + 10 * u, y + 14.5 * u);
		});
	} else if (poster.picture) cover(ctx, poster.picture, { x: 0, y: 0, w: poster.picture.width, h: poster.picture.height }, 0, 0, w, top);
	else {
		ctx.fillStyle = '#fffdf8';
		ctx.fillRect(0, 0, w, top);
		ctx.strokeStyle = '#c4b99d';
		ctx.lineWidth = 2 * u;
		ctx.setLineDash([9 * u, 7 * u]);
		ctx.strokeRect(16 * u, 16 * u, w - 32 * u, top - 32 * u);
		ctx.setLineDash([]);
		ctx.fillStyle = '#635c49';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		font(ctx, 17 * u, 400);
		ctx.fillText(t.stick, w / 2, top / 2);
		ctx.textAlign = 'left';
	}

	ctx.textBaseline = 'alphabetic';
	let y = top + 24 * u;
	ctx.fillStyle = ink;
	font(ctx, big);
	for (const row of headline) ctx.fillText(row, pad - big * 0.03, (y += big * 0.98) - big * 0.2);
	y += 12 * u;
	font(ctx, mid);
	for (const row of found) ctx.fillText(row, pad, (y += mid * 1.27) - mid * 0.3);
	y += 9 * u;
	font(ctx, low, 400);
	ctx.fillStyle = soft;
	for (const rows of lines) {
		for (const row of rows) {
			y += low * 1.42;
			ctx.fillText(row, pad, y - low * 0.4);
		}
		y += 9 * u;
	}
	font(ctx, 12 * u, 400, true);
	ctx.fillStyle = soft;
	ctx.fillText(`${t.by} ${poster.name || '______________'}  ${t.group} ${poster.group || '______'}${poster.sure ? '  ' + poster.sure : ''}`, pad, y + 14 * u, room);
	font(ctx, small, 400, true);
	credit.forEach((row, i) => ctx.fillText(row, pad, h - 16 * u - (credit.length - 1 - i) * small * 1.45));
}

export function posterText({ headline, found, lines, question, name, group, sure, language, credit }: Poster) {
	const t = fixed[language];
	return [headline, found, ...lines.map(({ lead, text }) => `${lead} ${text}`), question && `${t.question} ${question}`, name && `${t.by} ${name}`, group && `${t.group} ${group}`, sure, credit].filter(Boolean).join('\n');
}

export const toJpeg = (canvas: HTMLCanvasElement) =>
	new Promise<Blob>((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('The picture could not be made'))), 'image/jpeg', 0.9));

const sheet = { width: 1240, height: 1754 };
/** Two A4 pages for a class without screens: the pictures, then room to write. */
export async function drawPack(): Promise<HTMLCanvasElement[]> {
	const [before, after] = await Promise.all([bitmap('palaw-2010.webp'), bitmap('palaw-2026.webp'), document.fonts?.load('600 40px "Space Grotesk"'), document.fonts?.load('400 40px "Space Grotesk"')]);
	return [0, 1].map((page) => {
		const canvas = document.createElement('canvas');
		canvas.width = sheet.width;
		canvas.height = sheet.height;
		const ctx = canvas.getContext('2d')!;
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, sheet.width, sheet.height);
		ctx.fillStyle = '#111';
		const say = (text: string, x: number, y: number, px: number, weight = 600) => {
			font(ctx, px, weight);
			ctx.fillText(text, x, y);
		};
		if (page === 0) {
			say('What changed?', 80, 142, 84);
			say('Ring anything that looks different. Say only what you see.', 80, 196, 30, 400);
			[before, after].forEach((image, i) => {
				const y = 236 + i * 734, crop = { w: 1300, h: 804 };
				ctx.drawImage(image, patchA.x - 640, patchA.y - 420, crop.w, crop.h, 80, y, 1080, 668);
				ctx.fillStyle = '#fff';
				ctx.fillRect(80, y, 190, 76);
				ctx.fillStyle = '#111';
				say(i ? '2026' : '2010', 96, y + 58, 60);
				const cx = 80 + (640 * 1080) / crop.w, cy = y + (420 * 668) / crop.h;
				ctx.strokeStyle = '#fff';
				ctx.lineWidth = 9;
				ctx.beginPath();
				ctx.arc(cx, cy, 74, 0, 7);
				ctx.stroke();
				ctx.fillStyle = '#fff';
				ctx.fillRect(cx - 24, cy - 98, 48, 48);
				ctx.fillStyle = '#111';
				say('A', cx - 12, cy - 60, 36);
			});
			say('Palaw, Myanmar. Landsat 5, 14 February 2010, and Landsat 9, 2 February 2026. Collection 2, courtesy of USGS.', 80, 1712, 19, 400);
		} else {
			say('What would you tell the scientist?', 80, 136, 60);
			const lines = (y: number, n: number) => {
				ctx.fillStyle = '#999';
				for (let i = 0; i < n; ++i) ctx.fillRect(80, y + i * 64, 1080, 2);
				ctx.fillStyle = '#111';
			};
			say('I noticed…', 80, 226, 40);
			say('Describe patch A in both years.', 80, 262, 25, 400);
			lines(326, 3);
			say('I think… because…', 80, 536, 40);
			say('NASA reports that mangroves returned to former rice fields here.', 80, 572, 25, 400);
			lines(636, 3);
			say('I would check…', 80, 846, 40);
			say('What could show that you’re wrong?', 80, 882, 25, 400);
			lines(946, 3);
			say('How sure are you?', 80, 1160, 40);
			['Just a hunch', 'Not very sure', 'Fairly sure', 'Almost certain'].forEach((text, i) => {
				ctx.strokeStyle = '#111';
				ctx.lineWidth = 3;
				ctx.strokeRect(80 + i * 272, 1190, 30, 30);
				say(text, 122 + i * 272, 1215, 26, 400);
			});
			say('My question for a space agency leader', 80, 1330, 40);
			lines(1400, 3);
			say('Haze can make forest look less green than it is. At patch A, about half of a 12-point drop in greenness', 80, 1626, 22, 400);
			say('between 9 December 2025 and 18 April 2026 was haze. How could you tell?', 80, 1656, 22, 400);
			say('True Future is a concept. It isn’t endorsed by CEOS or the Norwegian Space Agency.', 80, 1712, 19, 400);
		}
		return canvas;
	});
}

/** One A4 page for writing down measurements. */
export async function drawSheet({ question, see, where, how, fool }: { question: string; see: string; where: string; how: string; fool: string }) {
	await fonts();
	const canvas = document.createElement('canvas');
	canvas.width = sheet.width;
	canvas.height = sheet.height;
	const ctx = canvas.getContext('2d')!, left = 80, wide = 1080;
	ctx.fillStyle = '#fff';
	ctx.fillRect(0, 0, sheet.width, sheet.height);
	ctx.fillStyle = '#111';
	let y = 90;
	const say = (text: string, px: number, weight = 600, most = 4) => {
		font(ctx, px, weight);
		for (const row of wrap(ctx, text, wide, most)) ctx.fillText(row, left, (y += px * 1.18));
	};
	say(question || 'My question: ______________________________', question.length > 70 ? 50 : 62);
	y += 22;
	say('How: ' + how, 27, 400);
	y += 6;
	say('What might fool me: ' + fool, 27, 400);
	y += 34;
	const columns: readonly [string, number][] = [['Date', 150], ['Time', 130], ['Where', 230], [see.trim() ? 'What I measured: ' + see.trim() : 'What I measured', 330], ['Weather, or anything odd', 240]];
	const rows = 10, head = 86, tall = Math.floor((sheet.height - 210 - y - head) / rows);
	ctx.strokeStyle = '#111';
	ctx.lineWidth = 2;
	let x = left;
	for (const [name, width] of columns) {
		ctx.strokeRect(x, y, width, head + rows * tall);
		font(ctx, 23);
		wrap(ctx, name, width - 24, 3).forEach((row, i) => ctx.fillText(row, x + 12, y + 30 + i * 25));
		x += width;
	}
	for (let i = 0; i < rows; ++i) {
		ctx.beginPath();
		ctx.moveTo(left, y + head + i * tall);
		ctx.lineTo(left + wide, y + head + i * tall);
		ctx.stroke();
	}
	if (where.trim()) {
		font(ctx, 23, 400);
		wrap(ctx, where.trim(), columns[2]![1] - 24, 3).forEach((row, i) => ctx.fillText(row, left + 292, y + head + 32 + i * 26));
	}
	y = sheet.height - 150;
	say('My three numbers were ________, ________ and ________. The middle one is ________.', 25, 400);
	y = sheet.height - 70;
	say('Made with True Future, a concept that isn’t endorsed by CEOS or the Norwegian Space Agency.', 19, 400);
	return canvas;
}
