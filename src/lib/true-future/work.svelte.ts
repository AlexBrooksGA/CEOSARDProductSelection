import { browser } from '$app/environment';

const prompts = {
	notice: ['I noticed…', 'Describe patch A in both years.'],
	think: ['I think… because…', 'Explain what NASA’s account adds.'],
	check: ['I would check…', 'Name a way to test your explanation.'],
	beach: ['Your decision and evidence', 'Coastal planner'],
	readings: ['Your decision and evidence', 'Geologist'],
	habitat: ['Your decision and evidence', 'Ecologist'],
	observe: ['What did you observe?', 'Name a place, feature or measurement.'],
	limit: ['What couldn’t you tell?', 'Identify a limit of the evidence.'],
	test: ['What would you check next?', 'Suggest a source or measurement.']
} as const;
export type Prompt = keyof typeof prompts;
export const fields = prompts;
const key = 'true-future.answers.v1';
const ids = Object.keys(prompts) as Prompt[];

const initialPlot = () => [[true, false, false, false], [true, false, false, false]];

export class Workbook {
	// Keep the practice plot when returning from the worked example.
	plotted = $state(initialPlot());
	resetPlot() { this.plotted = initialPlot(); }

	answers = $state<Partial<Record<Prompt, string>>>({});
	temporary = $state(false);

	restore() {
		if (this.temporary) return;
		try {
			const data = JSON.parse(sessionStorage.getItem(key) ?? '{}');
			this.answers = {};
			for (const id of ids) {
				if (typeof data?.[id] === 'string') this.answers[id] = data[id];
			}
		} catch {
			this.temporary = true;
		}
	}

	write(id: Prompt, value: string) {
		this.answers[id] = value;
		try {
			sessionStorage.setItem(key, JSON.stringify(this.answers));
			this.temporary = false;
		} catch {
			this.temporary = true;
		}
	}

	clear() {
		if (!confirm('Clear all nine True Future answers from this tab?')) return;
		this.answers = {};
		this.resetPlot();
		try {
			sessionStorage.removeItem(key);
		} catch {
			this.temporary = true;
		}
	}

	download() {
		const text = ids.map(id => prompts[id].join(' · ') + '\n' + (this.answers[id] ?? '')).join('\n\n');
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob(['True Future\n\n', text], { type: 'text/plain;charset=utf-8' }));
		a.download = 'true-future-answers.txt';
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	}
}

// Keep the in-memory fallback across client navigations, never across server requests.
const tab = browser ? new Workbook() : undefined;
export function workbook() {
	return tab ?? new Workbook();
}
