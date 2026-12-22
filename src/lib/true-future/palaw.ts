import { art } from './links';

/** Landsat 5 and 9 Collection 2 surface reflectance, both drawn with the same colour settings. 15 m pixels. */
export const frame = { width: 2347, height: 1660 };
export const pictures = {
	2010: { src: 'palaw-2010.webp', small: 'palaw-2010-small.webp', date: '14 February 2010', satellite: 'Landsat 5' },
	2026: { src: 'palaw-2026.webp', small: 'palaw-2026-small.webp', date: '2 February 2026', satellite: 'Landsat 9' }
} as const;

/** Patch A, between the river channels. Greenness is mean NDVI × 100 over an 840 m square. */
export const patchA = { x: 1173, y: 806, before: 26, after: 79, colours: ['#b59b62', '#2d4f0e'] } as const;

export type Reading =
	| { kind: 'land'; before: number; after: number; colours: readonly [string, string] }
	| { kind: 'edge'; colours?: undefined }
	| { kind: 'water' | 'cloud'; colours?: readonly [string, string] };

type Grid = { width: number; height: number; metres: number; data: Uint8Array };
let grid: Promise<Grid> | undefined;

export function loadGrid(): Promise<Grid> {
	grid ??= fetch(art('palaw-greenness.json'))
		.then((response) => {
			if (!response.ok) throw new Error('Measurements unavailable');
			return response.json();
		})
		.then(({ data, ...rest }) => ({ ...rest, data: Uint8Array.from(atob(data), (c) => c.charCodeAt(0)) }));
	grid.catch(() => (grid = undefined));
	return grid;
}

/** Average the nine 300 m cells around a tapped place. */
export function measure({ width, height, metres, data }: Grid, x: number, y: number): Reading {
	const column = Math.floor((x * 15) / metres), row = Math.floor((y * 15) / metres);
	if (column < 1 || row < 1 || column > width - 2 || row > height - 2) return { kind: 'edge' };
	const plane = (n: number) => {
		let sum = 0;
		for (let r = row - 1; r <= row + 1; ++r) for (let c = column - 1; c <= column + 1; ++c) sum += data[(n * height + r) * width + c]!;
		return sum / 9;
	};
	const kinds = [0, 0, 0];
	for (let r = row - 1; r <= row + 1; ++r) for (let c = column - 1; c <= column + 1; ++c) kinds[data[(2 * height + r) * width + c]!]!++;
	const colour = (n: number) => `rgb(${[0, 1, 2].map((i) => Math.round(plane(n + i))).join(' ')})`;
	const colours = [colour(3), colour(6)] as const;
	if (kinds[2]! > 1) return { kind: 'cloud', colours };
	if (kinds[1]! > 4) return { kind: 'water', colours };
	return { kind: 'land', before: Math.round(plane(0)) - 100, after: Math.round(plane(1)) - 100, colours };
}

/** Dark or light text, whichever reads better on a measured colour. */
export function inkOn(colour = '#35515f'): string {
	const [r, g, b] = colour.startsWith('#') ? [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)) : (colour.match(/\d+/g) ?? []).map(Number);
	const [red, green, blue] = [r ?? 0, g ?? 0, b ?? 0].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.18 ? '#041d2c' : '#ffffff';
}

export function describe(reading: Reading): string {
	if (reading.kind === 'water') return 'That’s water. Greenness can’t tell you much here.';
	if (reading.kind === 'cloud') return 'Cloud or its shadow hid this spot in 2010. You can’t tell what was there.';
	if (reading.kind !== 'land') return 'That’s the edge of the picture. Try further in.';
	const change = reading.after - reading.before;
	if (change >= 25) return 'Much greener than it was.';
	if (change >= 8) return 'A little greener than it was.';
	if (change > -8) return 'Hardly changed.';
	return 'Less green than it was.';
}
