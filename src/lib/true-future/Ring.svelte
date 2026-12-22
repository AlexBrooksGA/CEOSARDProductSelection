<script lang="ts">
	/** A gold ring on a picture. Its position is a share of the picture, so it stays on its place. */
	let { x, y, name, size = 'large' }: { x: number; y: number; name: string; size?: 'large' | 'small' } = $props();
</script>

<span class="ring {size}" style:left={x * 100 + '%'} style:top={y * 100 + '%'}><b>{name}</b></span>

<style>
	.ring {
		position: absolute;
		width: var(--ring, clamp(96px, 12vw, 200px));
		aspect-ratio: 1;
		transform: translate(-50%, -50%);
		border: 4px solid #ffda88;
		border-radius: 50%;
		box-shadow: 0 0 0 2px #02152466, inset 0 0 0 2px #02152444;
	}
	.small { width: clamp(56px, 6vw, 96px); border-width: 3px; }
	b {
		position: absolute;
		left: 50%;
		top: -2px;
		transform: translate(-50%, -50%);
		min-width: 32px;
		height: 32px;
		padding-inline: 6px;
		border-radius: 16px;
		display: grid;
		place-items: center;
		background: #ffda88;
		color: #041d2c;
		font: 700 1rem/1 var(--font-mono);
	}
	.small b { min-width: 27px; height: 27px; font-size: 0.85rem; }
</style>
