// Only subscribed on mount. Keep the fallback across client-side navigation.
import { writable } from 'svelte/store';

export const layoutKey = 'ceos-ard:product-layout:v1';
let memoryOnly = false;
const choice = writable(false, (set) => {
	try {
		if (!memoryOnly) set(localStorage.getItem(layoutKey) === 'new');
	} catch {
		memoryOnly = true;
	}
	function receive(event: StorageEvent) {
		if ((event.key === layoutKey || event.key === null) && event.storageArea === window.localStorage) {
			set(event.newValue === 'new');
		}
	}
	window.addEventListener('storage', receive);
	return () => window.removeEventListener('storage', receive);
});

export const layoutPreference = {
	subscribe: choice.subscribe,
	set(enabled: boolean) {
		choice.set(enabled);
		try {
			if (enabled) localStorage.setItem(layoutKey, 'new');
			else localStorage.removeItem(layoutKey);
			memoryOnly = false;
		} catch {
			memoryOnly = true;
		}
	}
};
