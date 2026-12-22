import { base } from '$app/paths';
import { error, redirect } from '@sveltejs/kit';
import { isStep, moved, opening, stepPath } from '$lib/true-future/journey';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const step = params.step || opening;
	// Addresses from earlier versions of the lessons still work, and so does the opening screen's own name.
	const target = Object.hasOwn(moved, step) ? moved[step] : params.step === opening ? opening : undefined;
	if (target) redirect(308, `${base}${stepPath(target)}${url.search}`);
	if (!isStep(step)) error(404, 'This True Future activity could not be found.');
	return { step };
};
