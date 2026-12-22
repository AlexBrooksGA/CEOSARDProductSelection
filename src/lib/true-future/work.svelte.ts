import { browser } from '$app/environment';

const prompts = {
	notice: ['I noticed', 'Describe patch A in both years.'],
	think: ['I think', 'Give a reason and where it came from.'],
	check: ['I would check', 'Name a way to test your explanation.'],
	beach: ['Your decision and evidence', 'Coastal planner'],
	readings: ['Your decision and evidence', 'Geologist'],
	habitat: ['Your decision and evidence', 'Ecologist'],
	headline: ['Poster headline', 'Say what happened in a few words.'],
	question: ['My question for a space agency leader', 'Ask something only they can answer.'],
	name: ['Signed', 'First name only, or leave it blank.']
} as const;
export type Prompt = keyof typeof prompts;
export const fields = prompts;
const key = 'true-future.answers.v1';
const ids = Object.keys(prompts) as Prompt[];

/** A place marked on the Palaw pictures, in image pixels. */
export type Spot = { x: number; y: number };
/** Taps, votes and settings. Stored beside the typed answers, under its own name. */
const choices = () => ({
	picks: {} as Record<string, string>,
	sure: 68,
	spots: [] as Spot[],
	poster: 'print' as 'print' | 'phone',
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
