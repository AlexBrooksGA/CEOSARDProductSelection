import type { Prompt } from './work.svelte';

export type Reply = { good: boolean; lead: string; text: string };

/** Simple checks on a student's sentence. They run in the browser and look for missing pieces, not right answers. */
export function reply(id: Prompt, value: string): Reply | undefined {
	const text = value.trim();
	if (text.length < 8) return undefined;
	const has = (pattern: RegExp) => pattern.test(text);
	if (id === 'notice') {
		const first = has(/\b(20)?10\b/), last = has(/\b(20)?26\b/);
		if (!first && !last) return { good: false, lead: 'Nearly there.', text: 'When? Add both years, so someone else can check you.' };
		if (!first || !last) return { good: false, lead: 'One more thing.', text: `What about ${first ? '2026' : '2010'}? A change needs both years.` };
		if (has(/\b(because|planted|grew back|regrew)\b/i)) return { good: false, lead: 'That sounds like a reason.', text: 'Save it for the next line. Here, say only what you can see.' };
		return { good: true, lead: 'Clear.', text: 'Anyone could look at the pictures and check that.' };
	}
	if (id === 'think') {
		if (!has(/\b(because|since|as nasa|so )\b/i)) return { good: false, lead: 'Why?', text: 'Add “because”, then your reason.' };
		if (has(/\b(nasa|report(s|ed)?|scientists?|study|article)\b/i)) return { good: true, lead: 'Good source.', text: 'The colour alone couldn’t tell you that.' };
		return { good: false, lead: 'How do you know?', text: 'Say where your reason came from, or mark it as a guess.' };
	}
	if (id === 'check') {
		if (has(/\b(records?|photos?|photographs?|maps?|ask|visit|people|farmers?|locals?|survey|compare|another|drone|ground|measure|study|data|images?|pictures?|satellites?|villagers?|interview)\b/i))
			return { good: true, lead: 'Strong test.', text: 'It could prove you wrong, and that’s why it’s useful.' };
		return { good: false, lead: 'How would you find out?', text: 'Name something to look at, or someone to ask.' };
	}
	return undefined;
}

export const certainty = (value: number) => (value < 25 ? 'Just a hunch' : value < 50 ? 'Not very sure' : value < 80 ? 'Fairly sure' : 'Almost certain');
