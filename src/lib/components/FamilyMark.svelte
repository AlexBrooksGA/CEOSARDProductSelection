<script lang="ts">
	import { familyVisual } from '$lib/domain/guidance';
	let { family, compact = false }: { family: string | null; compact?: boolean } = $props();
	let visual = $derived(familyVisual(family));
</script>

<span class="family-mark cat-{visual.slug}"><span class="family-icon" aria-hidden="true">{visual.icon}</span><span>{compact && visual.icon === 'SAR' ? 'Synthetic aperture radar' : visual.label}</span></span>
