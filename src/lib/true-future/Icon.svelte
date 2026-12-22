<script lang="ts">
	const paths = {
		book: 'M16 8Q10 4 2 6V25Q10 23 16 27Q22 23 30 25V6Q22 4 16 8V27',
		Patterns: 'M7 25C-1 5 19 9 27 3Q30 30 7 25M4 29L21 12M14 19V13M12 21L20 21',
		Pixels: 'M2 9q4 -4 9 0t9 0t10 0M2 16q4 -4 9 0t9 0t10 0M2 23q4 -4 9 0t9 0t10 0',
		Change: 'M4 10V4H10M22 4H28V10M28 22V28H22M10 28H4V22M12 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
		Careers: 'M2 16a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M9 23L13 13L23 9L19 19ZM13 13L19 19',
		camera: 'M2 9H11L13 5H19L21 9H30V26H2ZM10 17a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
		write: 'M4 28L6 21L23 4L28 9L11 26ZM20 7L25 12',
		people: 'M2 27V23Q2 17 10 17T18 23V27M5 9a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M21 4a5 5 0 0 1 0 10M22 17Q30 17 30 25V27'
	};
	let { name }: { name: keyof typeof paths } = $props();
</script>
<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	<path d={paths[name]} />
</svg>
<style>
	svg { width: 1.35em; height: 1.35em; flex: none; vertical-align: middle; }
</style>
