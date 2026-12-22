import { base } from '$app/paths';
import { page } from '$app/state';
import { isDiscoveryPath, isSetting } from '$lib/state/addresses';
import type { Step } from './journey';

export function link(path: string) {
	const params = new URLSearchParams();
	for (const [key, value] of page.url.searchParams) if (!isSetting(key)) params.append(key, value);
	return base + path + (params.size ? '?' + params : '');
}

export function lesson(step: Step) {
	return link('/true-future' + (step === 'start' ? '' : '/' + step));
}

export const art = (name: string) => base + '/true-future/' + name;

// A reload has no navigation origin. Only restore an address on our Discover route.
export function landing(origin?: URL) {
	const key = 'true-future.discover.v1';
	const root = base + '/';
	const target = origin && origin.pathname + origin.search + origin.hash;
	try {
		if (target) sessionStorage.setItem(key, target);
		else {
			const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
			if (navigation?.type === 'reload' || navigation?.type === 'back_forward') {
				const saved = sessionStorage.getItem(key);
				if (saved) {
					const url = new URL(saved, location.origin);
					if (url.origin === location.origin && (url.pathname === root || isDiscoveryPath(url.pathname.slice(base.length)))) return url.pathname + url.search + url.hash;
				}
			}
			sessionStorage.removeItem(key);
		}
	} catch {
		// The live origin still works if storage is blocked.
	}
	return target;
}

export function environment() {
	return link('/explore');
}
