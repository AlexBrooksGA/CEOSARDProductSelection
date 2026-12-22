import { error } from '@sveltejs/kit';
import { bundledData, layoutPayload } from '$lib/server/catalogue';
import { getMimService } from '$lib/server/mim';
import type { LayoutServerLoad } from './$types';

// The layout does not read the URL, so client-side state changes never re-run it.
export const load: LayoutServerLoad = () => {
	const result = bundledData();
	if ('error' in result) error(500, `The bundled catalogue could not be loaded: ${result.error}`);
	return { ...layoutPayload(result.data), mim: getMimService().status() };
};
