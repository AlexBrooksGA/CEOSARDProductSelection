import { base } from '$app/paths';
import { error, redirect } from '@sveltejs/kit';
import { isStep, moved } from '$lib/true-future/journey';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const step = params.step || 'start';
	// Addresses from earlier versions of the lessons still work.
	if (Object.hasOwn(moved, step)) redirect(308, `${base}/true-future${moved[step] === 'start' ? '' : '/' + moved[step]}${url.search}`);
	if (!isStep(step) || params.step === 'start') error(404, 'This True Future activity could not be found.');
	return { step };
};
