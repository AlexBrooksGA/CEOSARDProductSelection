import { productId } from '$lib/domain/product-links';
import type { Product } from '$lib/domain/types';
import { productPayload } from '$lib/server/catalogue';
import { getMimService } from '$lib/server/mim';
import type { PageServerLoad } from './$types';

/** Bundled details for curated records, and a cached MIM record when the server already holds one (never fetches upstream). */
export const load: PageServerLoad = async ({ params }) => {
	const payload = productPayload(productId(params.id));
	let mimProduct: Product | null = null;
	if (payload.valid && payload.id.startsWith('mim-product:')) {
		const cached = await getMimService().load({ cachedOnly: true });
		mimProduct = cached.products?.find((product) => product.id === payload.id) ?? null;
	}
	return { ...payload, mimProduct };
};
