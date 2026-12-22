import { browser } from '$app/environment';
import { compose, examples, words, type Part } from './question';

const prompts = {
	asked: ['I asked', 'Type it any way you like.'],
	see: ['What I could see or measure', 'Pick one thing you could point at.'],
	where: ['Where', 'A place small enough to find on a map.'],
	when: ['Compared with when', 'Change needs two dates.'],
	final: ['My question, reworded', 'A question you can answer.'],
	found: ['What I found', 'Say what happened in a sentence.'],
	doubt: ['I would check', 'Say what might have fooled you.'],
	kept: ['A question I’m keeping', 'From one of the pictures.'],
	wondering: ['Something else I wondered', 'In your own words.'],
	notice: ['I noticed', 'Describe patch A in both years.'],
	think: ['I think', 'Give a reason and where it came from.'],
	check: ['I would check', 'Name a way to test your explanation.'],
	beach: ['Your decision and evidence', 'Coastal planner'],
	readings: ['Your decision and evidence', 'Geologist'],
	habitat: ['Your decision and evidence', 'Ecologist'],
	headline: ['Poster headline', 'Say what happened in a few words.'],
	forestFound: ['What happened to the forest', 'One line for the poster.'],
	circlesHeadline: ['Kansas poster headline', 'The finished example, in your words.'],
	circlesFound: ['What happened in Kansas', 'The finished example, in your words.'],
	circlesCheck: ['I would check, for Kansas', 'The finished example, in your words.'],
	question: ['My question for a space agency leader', 'Ask something only they can answer.'],
	name: ['Signed', 'First name only, or leave it blank.'],
	group: ['Class', 'Or leave it blank.']
} as const;
export type Prompt = keyof typeof prompts;
export const fields = prompts;
const key = 'true-future.answers.v1';
const ids = Object.keys(prompts) as Prompt[];

/** Whose work the poster shows: the finished example, the forest story or the student's own question. */
export type PosterOf = 'circles' | 'forest' | 'own';

/** A place marked on the Palaw pictures, in image pixels. */
export type Spot = { x: number; y: number };
/** Taps, votes and settings. Stored beside the typed answers, under its own name. */
const choices = () => ({
	picks: {} as Record<string, string>,
	sure: 68,
	spots: [] as Spot[],
	poster: 'print' as 'print' | 'phone',
	posterOf: undefined as PosterOf | undefined,
	language: 'en' as 'en' | 'es' | 'no'
});
const choicesKey = 'true-future.choices.v1';

const initialPlot = () => [[true, false, false, false], [true, false, false, false]];

export class Workbook {
	// Keep the practice plot when returning from the worked example.
	plotted = $state(initialPlot());
	resetPlot() { this.plotted = initialPlot(); }

	answers = $state<Partial<Record<Prompt, string>>>({});
	choices = $state(choices());
	/** The student's own poster picture. It stays in memory and is never stored or sent. */
	picture = $state.raw<{ image: ImageBitmap; url: string }>();
	temporary = $state(false);
	started = $derived(Object.values(this.answers).some(Boolean) || this.choices.spots.length > 0 || Object.keys(this.choices.picks).length > 0);

	restore() {
		if (this.temporary) return;
		try {
			const data = JSON.parse(sessionStorage.getItem(key) ?? '{}');
			this.answers = {};
			for (const id of ids) {
				if (typeof data?.[id] === 'string') this.answers[id] = data[id];
			}
			const saved = JSON.parse(sessionStorage.getItem(choicesKey) ?? '{}');
			const next = choices();
			for (const [name, value] of Object.entries(saved?.picks ?? {})) if (typeof value === 'string') next.picks[name] = value;
			if (Number.isFinite(saved?.sure)) next.sure = Math.min(100, Math.max(0, saved.sure));
			if (Array.isArray(saved?.spots)) next.spots = saved.spots.filter((s: Spot) => Number.isFinite(s?.x) && Number.isFinite(s?.y)).slice(0, 5);
			if (saved?.poster === 'phone') next.poster = 'phone';
			if (['circles', 'forest', 'own'].includes(saved?.posterOf)) next.posterOf = saved.posterOf;
			if (saved?.language === 'es' || saved?.language === 'no') next.language = saved.language;
			this.choices = next;
		} catch {
			this.temporary = true;
		}
	}

	write(id: Prompt, value: string) {
		this.answers[id] = value;
		this.keep(key, this.answers);
	}

	/** Start from a question. A borrowed one brings its shape along, until the student changes the words. */
	ask(text: string) {
		const same = (a: string | undefined) => a?.trim() === text.trim();
		if (same(this.answers.asked)) return;
		const example = examples.find(({ asked }) => same(asked));
		const borrowed = examples.some(({ asked }) => asked === this.answers.asked?.trim());
		this.answers.asked = text;
		if (example || borrowed) for (const part of ['see', 'where', 'when', 'final'] as const) this.answers[part] = example?.[part] ?? '';
		this.keep(key, this.answers);
	}

	/** Answer one prompt. The question is built again from the answers, so an earlier rewording no longer applies. */
	shape(part: Part, value: string) {
		this.answers.final = '';
		this.write(part, value);
	}

	parts = $derived({ see: this.answers.see ?? '', where: this.answers.where ?? '', when: this.answers.when ?? '' });
	/** True once the question can be checked. */
	shaped = $derived(Boolean(this.answers.final?.trim()) || Object.values(this.parts).every((part) => part.trim()));
	sentence = $derived(this.answers.final?.trim() || (this.shaped ? words(compose(this.parts)) : ''));

	show(poster: PosterOf) {
		if (this.choices.posterOf === poster) return;
		this.choices.posterOf = poster;
		this.saveChoices();
	}

	usePicture(picture?: { image: ImageBitmap; url: string }) {
		this.picture = picture;
	}

	pick(id: string, value: string) {
		this.choices.picks[id] = value;
		this.saveChoices();
	}

	saveChoices() {
		this.keep(choicesKey, this.choices);
	}

	private keep(name: string, value: unknown) {
		try {
			sessionStorage.setItem(name, JSON.stringify(value));
			this.temporary = false;
		} catch {
			this.temporary = true;
		}
	}

	clear() {
		this.usePicture();
		this.answers = {};
		this.choices = choices();
		this.resetPlot();
		try {
			sessionStorage.removeItem(key);
			sessionStorage.removeItem(choicesKey);
		} catch {
			this.temporary = true;
		}
	}

	text() {
		const words = ids.filter((id) => this.answers[id]?.trim()).map((id) => prompts[id][0] + '\n' + this.answers[id]);
		return ['True Future', ...words].join('\n\n');
	}
}

// Keep the in-memory fallback across client navigations, never across server requests.
const tab = browser ? new Workbook() : undefined;
export function workbook() {
	return tab ?? new Workbook();
}
