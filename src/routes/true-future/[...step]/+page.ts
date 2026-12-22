import { error } from '@sveltejs/kit';
import { isStep } from '$lib/true-future/journey';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const step = params.step || 'start';
	if (!isStep(step) || params.step === 'start') error(404, 'This True Future activity could not be found.');
	return { step };
};
