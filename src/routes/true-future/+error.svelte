<script lang="ts">
	import { lesson } from '$lib/true-future/links';
	import { page } from '$app/state';
</script>

<svelte:head><title>Activity unavailable · True Future</title></svelte:head>
<section class="frame page">
	<h1>{page.status} · Activity unavailable</h1>
	<p>{page.error?.message}</p>
	<a href={lesson('pictures')}>Return to Explore</a>
</section>
