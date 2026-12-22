import type { Reroute } from '@sveltejs/kit';
import { isDiscoveryPath } from '$lib/state/addresses';

// All discovery pages share the same layout and in-memory explorer.
export const reroute: Reroute = ({ url }) => isDiscoveryPath(url.pathname.replace(/\/$/, '')) ? '/' : undefined;
