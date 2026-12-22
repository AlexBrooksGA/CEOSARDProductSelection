<script lang="ts">
	import { art, lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const replies: Record<string, string> = { more: 'You said more. It looks that way.', less: 'You said less. It’s easy to think so.', same: 'You called it.' };
	let said = $derived(replies[book.choices.picks.floes ?? '']);
</script>

<section class="stage night still">
	<Bar step="ice-cover" {discover} />
	<div class="frame answer">
		<h1 class="huge">Still <em>25%.</em></h1>
		<div class="same" role="img" aria-label="One large floe and four smaller floes cover the same share of their squares.">
			<img src={art('floe-one.webp')} width="900" height="900" alt="" /><span>=</span><img src={art('floe-four.webp')} width="900" height="900" alt="" />
		</div>
		<div class="why">
			<p class="big">{#if said}<strong>{said}</strong>{' '}{/if}One piece or four, it’s the same amount of ice. A satellite that only reports the percentage can’t tell you how many pieces there are.</p>
			<div class="job">
				<p class="tag">The job behind this</p>
				<p><strong>Sea ice scientist.</strong> Works out how much ice there is, and why it changes.</p>
			</div>
		</div>
	</div>
	<div class="real">
		<div class="backdrop">
			<Picture width={1646} height={1097} focus={{ x: 1180, y: 700 }}
				after={{ src: 'greenland.webp', small: 'greenland.webp', alt: 'Real sea ice off East Greenland. White swirls and countless small pieces drift on black water.' }} />
		</div>
		<div class="frame words">
			<div><h2>So how would you count these?</h2><p>You’d need a picture that recorded finer detail.</p></div>
			<a class="pill" href={lesson('wonder-ice')}>What else is bugging me? →</a>
		</div>
		<p class="credit">East Greenland · Terra MODIS, 4 June 2024 · NASA Earth Observatory</p>
	</div>
</section>

<style>
	.still { display: grid; grid-template-rows: auto 1fr auto; }
	.answer { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.67fr); grid-template-rows: auto 1fr; gap: 0 40px; padding-block: 4px 34px; }
	.still h1 { text-wrap: wrap; margin-left: -0.05em; font-size: clamp(5.4rem, min(13.2vw, 25svh), 17rem); line-height: 0.95; letter-spacing: -0.065em; white-space: nowrap; }
	.same { grid-column: 2; grid-row: 1 / 3; align-self: start; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: clamp(12px, 1.4vw, 26px); padding-top: 14px; }
	.same img { height: auto; border-radius: var(--radius-panel); }
	.same span { color: var(--gold); font-weight: 600; font-size: clamp(2.2rem, 3.4vw, 4rem); line-height: 1; }
	.why { display: grid; align-content: start; gap: clamp(18px, 3svh, 30px); margin-top: clamp(8px, 2svh, 22px); }
	.big { max-width: 27em; font-size: clamp(1.2rem, 1.56vw, 1.75rem); line-height: 1.36; }
	.big strong { color: var(--gold); }
	.real { position: relative; display: grid; align-items: center; min-height: clamp(230px, 30.5svh, 340px); }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.7; --fy: 0.42; --shade: linear-gradient(90deg, #041d2ce0, #041d2c99 42%, #041d2c1a 72%); }
	.words { position: relative; display: grid; grid-template-columns: 39% auto; align-items: center; justify-content: start; gap: 20px clamp(20px, 2vw, 40px); }
	h2 { font-size: clamp(1.7rem, 2.5vw, 2.9rem); line-height: 1.12; letter-spacing: -0.04em; }
	.real p { margin-top: 10px; font-size: clamp(1.05rem, 1.25vw, 1.4rem); }
	.real .credit { position: absolute; right: 28px; bottom: 20px; margin: 0; font-size: 0.88rem; color: #fff; }
	.pill { min-height: 64px; }
	@media (max-width: 900px) {
		.answer { display: block; }
		.still h1 { font-size: clamp(4.4rem, 24vw, 10rem); }
		.same { margin-block: 18px 22px; padding: 0; }
		.words { grid-template-columns: minmax(0, 1fr); padding-block: 28px 62px; }
		.real .credit { left: 16px; right: auto; bottom: 14px; font-size: 0.78rem; }
	}
</style>
