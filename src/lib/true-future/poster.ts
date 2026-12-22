import { art } from './links';
import { frame, patchA } from './palaw';
import { certainty } from './replies';

export type Poster = {
	headline: string;
	/** What the student noticed, thinks and would check, in that order. */
	lines: readonly string[];
	question: string;
	name: string;
	sure: number;
	language: 'en' | 'es' | 'no';
};
type Size = { width: number; height: number };
export const sizes = { print: { width: 2480, height: 3508 }, phone: { width: 1080, height: 1920 } } as const;
/** The poster's own fixed words. A student's sentences stay as they were typed. */
const words = {
	en: { headline: 'Did the forest come back?', measured: 'Greenness here went from {a} to {b} out of 100.', ask: 'My question', by: 'By', sure: true, leads: ['I noticed', 'I think', 'I would check'] },
	es: { headline: '¿Volvió el bosque?', measured: 'Aquí el verdor pasó de {a} a {b} sobre 100.', ask: 'Mi pregunta', by: 'Por', sure: false, leads: ['Noté que', 'Creo que', 'Comprobaría'] },
	no: { headline: 'Kom skogen tilbake?', measured: 'Her gikk grønnheten fra {a} til {b} av 100.', ask: 'Spørsmålet mitt', by: 'Av', sure: false, leads: ['Jeg så at', 'Jeg tror at', 'Jeg ville sjekket'] }
};
const credit = 'Palaw, Myanmar · Landsat 5, 14 Feb 2010 · Landsat 9, 2 Feb 2026 · Collection 2, courtesy of USGS · Made with True Future';
const night = '#041d2c', gold = '#ffda88', leaf = '#b5f696';

const said = ({ lines, language }: Pick<Poster, 'lines' | 'language'>) =>
	lines.map((text, i) => ({ lead: words[language].leads[i]!, text: text.trim() })).filter(({ text }) => text);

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

/** Draw the poster on a canvas of any size. The preview and the saved file use the same drawing. */
export async function drawPoster(canvas: HTMLCanvasElement, { width: w, height: h }: Size, poster: Poster) {
	const [before, after] = await Promise.all([bitmap('palaw-2010.webp'), bitmap('palaw-2026.webp'), document.fonts?.load('600 40px "Space Grotesk"'), document.fonts?.load('400 40px "Space Grotesk"'), document.fonts?.load('400 20px "Space Mono"')]);
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d')!;
	const u = w / 490, pad = 28 * u, t = words[poster.language];
	ctx.fillStyle = night;
	ctx.fillRect(0, 0, w, h);

	// The question band, measured first so the rest can sit on it.
	const question = poster.question.trim();
	font(ctx, 25 * u);
	const asked = question ? wrap(ctx, question, w - pad * 2, 3) : [];
	font(ctx, 8.6 * u, 400, true);
	const spoken = said(poster);
	const signed = [poster.name.trim() && `${t.by} ${poster.name.trim()}`, t.sure && spoken.length && certainty(poster.sure), credit].filter(Boolean).join(' · ');
	const small = wrap(ctx, signed, w - pad * 2, 3);
	const band = 18 * u + (asked.length ? 16 * u + asked.length * 28 * u : 0) + small.length * 12.5 * u + 12 * u;
	const top = h - band;

	// Words above the band, from the bottom up.
	const headline = poster.headline.trim() || t.headline;
	let size = 80 * u, big: string[] = [];
	for (; size > 34 * u; size -= 3 * u) {
		font(ctx, size);
		big = wrap(ctx, headline, w - pad * 2);
		const widest = Math.max(...headline.split(/\s+/).map((word) => ctx.measureText(word).width));
		if (big.length <= 3 && widest <= w - pad * 2) break;
	}
	const measured = t.measured.replace('{a}', String(patchA.before)).replace('{b}', String(patchA.after));
	let body = 17 * u, blocks: { lead: string; lines: string[] }[] = [];
	for (; body > 10 * u; body -= 0.5 * u) {
		blocks = [{ lead: '', text: measured }, ...spoken].map(({ lead, text }) => {
			font(ctx, body, 400);
			return { lead, lines: wrap(ctx, (lead ? lead + ' ' : '') + text.trim(), w - pad * 2) };
		});
		if (blocks.reduce((sum, { lines }) => sum + lines.length * body * 1.32 + body * 0.4, 0) < h * 0.27) break;
	}
	const bodyHeight = blocks.reduce((sum, { lines }) => sum + lines.length * body * 1.32 + body * 0.4, 0);
	const bodyTop = top - 18 * u - bodyHeight;
	const headTop = bodyTop - 14 * u - big.length * size * 0.92;

	// Two dates, one place. Patch A sits above the headline.
	const scale = Math.max(1.06 * u * 0.92, (w * 0.62) / patchA.x, (h * 0.8) / frame.height);
	const x = w * 0.47 - patchA.x * scale, y = Math.min(h * 0.27, headTop * 0.62) - patchA.y * scale;
	const picture = (image: ImageBitmap) => ctx.drawImage(image, x, y, frame.width * scale, frame.height * scale);
	picture(after);
	ctx.save();
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(w * 0.6, 0);
	ctx.lineTo(w * 0.34, h);
	ctx.lineTo(0, h);
	ctx.clip();
	picture(before);
	ctx.restore();
	ctx.strokeStyle = '#fff';
	ctx.lineWidth = 4 * u;
	ctx.beginPath();
	ctx.moveTo(w * 0.6, 0);
	ctx.lineTo(w * 0.34, h);
	ctx.stroke();
	const fade = ctx.createLinearGradient(0, headTop - 90 * u, 0, bodyTop);
	fade.addColorStop(0, '#041d2c00');
	fade.addColorStop(0.62, '#041d2cd0');
	fade.addColorStop(1, night);
	ctx.fillStyle = fade;
	ctx.fillRect(0, headTop - 90 * u, w, h);
	const sky = ctx.createLinearGradient(0, 0, 0, 110 * u);
	sky.addColorStop(0, '#021625a0');
	sky.addColorStop(1, '#02162500');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, w, 110 * u);

	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#fff';
	font(ctx, 50 * u);
	ctx.fillText('2010', 26 * u, 62 * u);
	ctx.textAlign = 'right';
	ctx.fillText('2026', w - 26 * u, 62 * u);
	ctx.textAlign = 'left';
	font(ctx, size);
	big.forEach((line, i) => {
		ctx.fillStyle = i === big.length - 1 ? leaf : '#fff';
		ctx.fillText(line, pad - size * 0.04, headTop + size * 0.78 + i * size * 0.92);
	});
	let at = bodyTop + body;
	blocks.forEach(({ lead, lines }, i) => {
		lines.forEach((line, n) => {
			if (n === 0 && lead) {
				font(ctx, body, 600);
				ctx.fillStyle = gold;
				ctx.fillText(lead, pad, at);
				const offset = ctx.measureText(lead + ' ').width;
				font(ctx, body, 400);
				ctx.fillStyle = '#fff';
				ctx.fillText(line.slice(lead.length + 1), pad + offset, at);
			} else {
				font(ctx, body, i === 0 ? 600 : 400);
				ctx.fillStyle = i === 0 ? gold : '#fff';
				ctx.fillText(line, pad, at);
			}
			at += body * 1.32;
		});
		at += body * 0.4;
	});

	ctx.fillStyle = gold;
	ctx.fillRect(0, top, w, band);
	ctx.fillStyle = night;
	at = top + 14 * u;
	if (asked.length) {
		font(ctx, 11.5 * u);
		ctx.fillText(t.ask, pad, (at += 12 * u));
		font(ctx, 25 * u);
		for (const line of asked) ctx.fillText(line, pad, (at += 28 * u));
		at += 6 * u;
	}
	font(ctx, 8.6 * u, 400, true);
	for (const line of small) ctx.fillText(line, pad, (at += 12.5 * u));
}

export function posterText({ headline, lines, question, name, language }: Poster) {
	const t = words[language];
	return [
		headline.trim() || t.headline,
		t.measured.replace('{a}', String(patchA.before)).replace('{b}', String(patchA.after)),
		...said({ lines, language }).map(({ lead, text }) => `${lead} ${text}`),
		question.trim() && `${t.ask}: ${question.trim()}`,
		name.trim() && `${t.by} ${name.trim()}`,
		credit
	]
		.filter(Boolean)
		.join('\n');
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
