<script lang="ts">
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { frame, patchA, pictures } from './palaw';
	import { pdf } from './pdf';
	import { drawPack, toJpeg } from './poster';
	import { lessons } from './resources';
	import { prepareSaving, saveFile } from './save';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const plan = [
		['Hook', 5, 'Why are these fields round?', 'fields'],
		['Spot', 10, 'Slide between dates. Say only what you see.', 'spot'],
		['Trust', 10, 'Vote first. How much of the change was haze?', 'trust'],
		['Explain', 10, 'Write three sentences. Swap with another pair.', 'explain'],
		['Share', 15, 'Make the poster. Choose one class question for Bergen.', 'share']
	] as const;
	let cut = $state(50);
	let status = $state('');
	onMount(prepareSaving);
	async function pack() {
		status = 'Making the pack…';
		try {
			const pages = await Promise.all(
				(await drawPack()).map(async (sheet) => ({ jpeg: new Uint8Array(await (await toJpeg(sheet)).arrayBuffer()), width: sheet.width, height: sheet.height }))
			);
			const result = await saveFile('true-future-lesson-pack.pdf', pdf(pages, [210, 297]));
			status = result === 'saved' ? 'Pack saved. Two A4 pages.' : result === 'declined' ? 'Not saved. You can try again.' : 'This page can’t save files here. Open the site itself to get the pack.';
		} catch {
			status = 'The pack couldn’t be made. Check your connection and try again.';
		}
	}
</script>

<section class="stage paper teachers">
	<div class="corner night">
		<Picture {...frame} focus={patchA} bind:cut label="Move the line between 2010 and 2026" before={{ ...pictures[2010], alt: 'Palaw in 2010' }} after={{ ...pictures[2026], alt: 'Palaw in 2026' }} />
		<span class="year one" style:right={100 - cut + '%'}>2010</span>
		<span class="year two" style:left={cut + '%'}>2026</span>
	</div>
	<Bar step="teachers" {discover} />
	<div class="frame intro">
		<h1 class="huge">Did the forest come back?</h1>
		<p><strong>Ages 12–16, in pairs.</strong> A phone between two is enough.<br />No accounts, no uploads, and a paper version if the wi-fi fails.</p>
		<div class="launch">
			<a class="pill" href={lesson('spot')}>Start the lesson →</a>
			<button type="button" class="quiet" onclick={pack}>Get the printed pack</button>
			<span role="status">{status}</span>
		</div>
	</div>
	<div class="frame plan">
		<p class="total"><strong>50</strong> minutes, start to poster</p>
		<ol>
			{#each plan as [name, minutes, task, step] (name)}
				<li style:--share={minutes} class={step}>
					<a href={lesson(step)}><strong>{name}</strong><span>{minutes} min</span></a>
					<p>{task}</p>
				</li>
			{/each}
		</ol>
	</div>
	<p class="frame goal"><strong>By the end</strong> they can tell what they saw from what they think, and name one way a satellite picture can fool you.</p>
</section>
<section class="paper others">
	<div class="frame">
		<h2>More to teach with</h2>
		<div class="grid">
			{#each lessons as [target, name, description] (target)}
				<a href={lesson(target)}><h3>{name} →</h3><p>{description}</p></a>
			{/each}
		</div>
		<p class="look"><strong>What to look for.</strong> A strong report names both years and a visible change, uses NASA’s account to explain it, and says what the pictures alone can’t prove. The timings are a starting point. Try them with your class.</p>
	</div>
</section>

<style>
	.teachers { display: flex; flex-direction: column; }
	.corner { position: absolute; right: 0; top: 69px; width: 40%; height: clamp(300px, 43svh, 460px); }
	.corner :global(.picture) { --zoom: 2100px; --shade: linear-gradient(180deg, #02162580, #02162500 40%); }
	.year { position: absolute; top: 18px; padding-inline: 20px; font-size: clamp(1.8rem, 3.1vw, 3.2rem); font-weight: 600; letter-spacing: -0.05em; line-height: 1; text-shadow: 0 2px 20px #021524; pointer-events: none; }
	.intro { flex: none; padding-block: clamp(10px, 3svh, 34px); }
	h1 { max-width: 6.8em; margin-left: -0.04em; font-size: clamp(2.9rem, min(5.5vw, 12svh), 6rem); }
	.intro > p { margin-top: 18px; font-size: 1.25rem; line-height: 1.42; max-width: 56%; }
	strong { color: var(--ink); }
	.launch { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; margin-top: 20px; max-width: 58%; }
	.launch span { font-weight: 600; color: var(--link); }
	.plan { display: grid; grid-template-columns: minmax(170px, 17%) 1fr; gap: clamp(18px, 2.4vw, 40px); align-items: start; margin-top: clamp(12px, 3svh, 34px); }
	.total { font-size: 1.5rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.12; color: var(--ink); max-width: 7em; }
	.total strong { display: block; white-space: nowrap; color: var(--link); font-size: clamp(7rem, 11.4vw, 13rem); line-height: 0.8; letter-spacing: -0.07em; margin: 0 0 16px -0.05em; }
	ol { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
	li { flex: calc(var(--share) + 1.4) 1 0; min-width: 0; }
	li a { display: flex; flex-direction: column; justify-content: space-between; height: clamp(120px, 18svh, 170px); padding: 16px 18px; color: #fff; background: #0f766e; }
	li a:hover { text-decoration: none; filter: brightness(1.12); }
	li strong { color: inherit; font-size: clamp(1.4rem, 2vw, 2.1rem); letter-spacing: -0.04em; line-height: 1; }
	li.fields a { background: var(--gold); color: #041d2c; }
	li.trust a { background: #041d2c; box-shadow: inset 0 0 0 1px #2f5265; }
	li.share a { background: #23476b; }
	li p { margin-top: 12px; padding-right: 14px; line-height: 1.36; }
	.goal { margin-top: auto; padding-block: 18px; font-size: 1.15rem; border-top: 1px solid var(--rule); }
	.others { padding-block: clamp(30px, 5vw, 64px); border-top: 1px solid var(--rule); }
	.others h2 { font-size: clamp(1.7rem, 2.8vw, 2.8rem); letter-spacing: -0.045em; margin-bottom: 22px; }
	.others .grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); }
	.others a { border-top: 3px solid var(--ink); padding-top: 12px; }
	.others h3 { font-size: 1.3rem; letter-spacing: -0.025em; line-height: 1.2; }
	.others a p { font-weight: 400; margin-top: 6px; }
	.look { margin-top: 28px; max-width: 80ch; }
	@media (max-width: 900px) {
		.corner { position: relative; order: 1; width: 100%; top: 0; height: 250px; }
		.teachers > :global(.bar) { order: 0; }
		.intro { order: 2; }
		.plan { order: 3; grid-template-columns: minmax(0, 1fr); }
		.goal { order: 4; }
		.intro > p, .launch { max-width: none; }
		.launch .pill { width: 100%; }
		ol { flex-direction: column; }
		li { display: grid; grid-template-columns: 38% 1fr; }
		li a { height: auto; min-height: calc(var(--share) * 7px + 40px); padding: 12px 14px; }
		li p { margin: 0; padding: 12px 0 12px 14px; }
		.total { max-width: none; display: flex; align-items: end; gap: 14px; }
		.total strong { margin: 0; }
	}
</style>
