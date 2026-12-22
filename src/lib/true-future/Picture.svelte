<script lang="ts" module>
	export type Source = { src: string; small: string; alt?: string };
</script>

<script lang="ts">
	/**
	 * A picture that covers its box and keeps one place at a chosen point of it, at any size.
	 * With `before`, a line splits two pictures of the same place. Drag it, or use the arrow keys.
	 */
	import type { Snippet } from 'svelte';
	import { art } from './links';
	type Props = {
		width: number;
		height: number;
		/** The place to keep in view, in picture pixels. */
		focus: { x: number; y: number };
		after: Source;
		before?: Source;
		/** Position of the line, from 0 to 100. */
		cut?: number;
		label?: string;
		eager?: boolean;
		/** On a phone, split the pictures top and bottom instead of left and right. */
		stack?: boolean;
		marks?: Snippet;
		onpick?: (x: number, y: number) => void;
	};
	let { width, height, focus, after, before, cut = $bindable(50), label = 'Move the line between the two pictures', eager = false, stack = false, marks, onpick }: Props = $props();
	let box: HTMLDivElement;
	let map = $state<HTMLDivElement>();
	let dragging = $state(false);
	const srcset = (source: Source) => (source.small === source.src ? undefined : `${art(source.small)} 1000w, ${art(source.src)} ${width}w`);

	function move(e: PointerEvent) {
		if (!dragging) return;
		const rect = box.getBoundingClientRect();
		const across = (e.clientX - rect.left) / rect.width, down = (e.clientY - rect.top) / rect.height;
		cut = Math.round(Math.min(97, Math.max(3, (stack && matchMedia('(max-width: 760px)').matches ? down : across) * 100)) * 10) / 10;
	}
	function pick(e: MouseEvent) {
		const rect = map!.getBoundingClientRect();
		// A key press on the surface has no position.
		if (!e.detail) onpick?.(NaN, NaN);
		else onpick?.(Math.round(((e.clientX - rect.left) / rect.width) * width), Math.round(((e.clientY - rect.top) / rect.height) * height));
	}
</script>

<div class="picture" class:stack bind:this={box} style:--ax={focus.x / width} style:--ay={focus.y / height} style:--ratio={width / height} style:--cut={cut}>
	<div class="view"><div class="map"><img src={art(after.src)} srcset={srcset(after)} sizes="130vw" alt={after.alt ?? ''} draggable="false" {width} {height} fetchpriority={eager ? 'high' : undefined} /></div></div>
	{#if before}
		<div class="view split"><div class="map"><img src={art(before.src)} srcset={srcset(before)} sizes="130vw" alt={before.alt ?? ''} draggable="false" {width} {height} /></div></div>
	{/if}
	<div class="shade"></div>
	{#if onpick}<button class="surface" type="button" aria-label="Mark a place on the picture" onclick={pick}></button>{/if}
	{#if before}
		<input class="slider" type="range" min="3" max="97" step="1" bind:value={cut} aria-label={label} />
		<div class="line" aria-hidden="true">
			<!-- The range input above does the same job for keyboards and screen readers. -->
			<span
				class="knob"
				role="presentation"
				onpointerdown={(e) => {
					dragging = true;
					e.currentTarget.setPointerCapture(e.pointerId);
				}}
				onpointermove={move}
				onpointerup={() => (dragging = false)}
				onpointercancel={() => (dragging = false)}>↔</span
			>
		</div>
	{/if}
	<div class="map marks" bind:this={map}>{@render marks?.()}</div>
</div>

<style>
	.picture {
		/* Where the place sits in the box, and the least the picture may be shown at. Set these from outside. */
		--fx: 0.5;
		--fy: 0.5;
		--zoom: 0px;
		--knob: 50%;
		--over-w: max(calc(var(--fx) / var(--ax)), calc((1 - var(--fx)) / (1 - var(--ax))));
		--over-h: calc(var(--ratio) * max(calc(var(--fy) / var(--ay)), calc((1 - var(--fy)) / (1 - var(--ay)))));
		position: relative;
		width: 100%;
		height: 100%;
		container-type: size;
		overflow: hidden;
		background: #041d2c;
	}
	.view, .shade, .surface { position: absolute; inset: 0; }
	.view { overflow: hidden; }
	.split { clip-path: inset(0 calc(100% - var(--cut) * 1%) 0 0); }
	.map {
		position: absolute;
		left: calc(var(--fx) * 100%);
		top: calc(var(--fy) * 100%);
		width: max(var(--zoom), calc(var(--over-w) * 100cqw), calc(var(--over-h) * 100cqh));
		aspect-ratio: var(--ratio);
		transform: translate(calc(var(--ax) * -100%), calc(var(--ay) * -100%));
	}
	img { display: block; width: 100%; height: 100%; max-width: none; }
	.shade { background: var(--shade, none); pointer-events: none; }
	.surface { width: 100%; border: 0; padding: 0; background: none; cursor: crosshair; }
	.surface:focus-visible { outline: 4px solid var(--gold); outline-offset: -6px; }
	.marks { pointer-events: none; }
	.line { position: absolute; top: var(--line-start, 0px); bottom: var(--line-end, 0px); left: calc(var(--cut) * 1%); width: 4px; margin-left: -2px; background: #fff; pointer-events: none; }
	.knob {
		position: absolute;
		left: 50%;
		top: var(--knob);
		width: 60px;
		height: 60px;
		margin: -30px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: #fff;
		color: #092638;
		font-size: 1.6rem;
		font-weight: 600;
		line-height: 1;
		box-shadow: 0 6px 24px #001e3255;
		cursor: ew-resize;
		touch-action: none;
		user-select: none;
		pointer-events: auto;
	}
	.slider { position: absolute; width: 1px; height: 1px; opacity: 0; left: calc(var(--cut) * 1%); top: var(--knob); }
	.slider:focus-visible + .line .knob { outline: 4px solid #ffda88; outline-offset: 4px; }
	@media (max-width: 760px) {
		.knob { width: 48px; height: 48px; margin: -24px; font-size: 1.3rem; }
		.stack .split { clip-path: inset(0 0 calc(100% - var(--cut) * 1%) 0); }
		.stack .line { inset: calc(var(--cut) * 1%) 0 auto; width: auto; height: 4px; margin: -2px 0 0; }
		.stack .knob { left: auto; right: 40px; top: 50%; transform: rotate(90deg); }
		.stack .slider { left: 50%; top: calc(var(--cut) * 1%); }
	}
</style>
