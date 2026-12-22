<script lang="ts">
	import { goto } from '$app/navigation';
	import { examples, routes } from './question';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	function borrow(e: MouseEvent, asked: string) {
		e.preventDefault();
		book.ask(asked);
		void goto(lesson('ask'));
	}
</script>

<section class="stage paper examples">
	<Bar step="examples" {discover} />
	<div class="frame">
		<h1>Borrow one.</h1>
		<p class="lead">Big, odd questions are good. Here’s what they can turn into.</p>
		<ul>
			{#each examples as { asked, final, route } (asked)}
				<li>
					<a href={lesson('ask')} onclick={(e) => borrow(e, asked)}>
						<span class="asked"><span class="visually-hidden">Borrow </span>“{asked}”</span><span class="arrow" aria-hidden="true">→</span><strong>{final}</strong><span class="tag">{routes[route]}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
	<div class="night finished">
		<div class="backdrop"><Picture width={2000} height={1125} focus={{ x: 1300, y: 640 }} after={{ src: 'kansas-2023.webp', small: 'kansas-2023-small.webp' }} /></div>
		<div class="frame">
			<div>
				<p class="tag">Finished example</p>
				<p class="asked">“Were they always here?”</p>
				<h2>Did round fields spread across this part of Kansas between 1975 and 2023?</h2>
			</div>
			<a class="pill" href={lesson('compare')}>Open it →</a>
		</div>
	</div>
</section>

<style>
	.examples { display: grid; grid-template-rows: auto 1fr auto; }
	.examples h1 { text-wrap: wrap; margin-left: -0.03em; font-size: clamp(2.7rem, min(5.25vw, 9.6svh), 6.2rem); letter-spacing: -0.045em; }
	.lead { margin-top: 12px; font-size: clamp(1.15rem, 1.56vw, 1.75rem); }
	ul { margin: clamp(20px, 3.6svh, 36px) 0 clamp(16px, 2.4svh, 30px); padding: 0; list-style: none; border-top: 2px solid var(--rule); }
	li + li { border-top: 1px solid var(--rule); }
	li a { display: grid; grid-template-columns: 30% 3.2% 1fr auto; align-items: center; gap: 6px 0; min-height: clamp(62px, 9.6svh, 92px); padding-block: 8px; color: var(--ink); }
	li a:hover { text-decoration: none; background: linear-gradient(90deg, transparent, var(--tint) 12%, var(--tint) 88%, transparent); }
	.asked { color: var(--secondary); font-weight: 400; font-size: clamp(1.1rem, 1.5vw, 1.75rem); letter-spacing: -0.02em; }
	.arrow { color: var(--link); font-size: 1.4rem; }
	strong { padding-right: 24px; font-size: clamp(1.3rem, 1.93vw, 2.2rem); line-height: 1.12; letter-spacing: -0.03em; }
	li:first-child a { min-height: clamp(84px, 14svh, 134px); }
	li:first-child .asked { font-size: clamp(1.4rem, 2.12vw, 2.4rem); }
	li:first-child strong { font-size: clamp(1.7rem, 2.87vw, 3.3rem); line-height: 1.1; letter-spacing: -0.04em; }
	.finished { position: relative; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.82; --over-w: 0.9; --shade: linear-gradient(90deg, #041d2c 50%, #041d2c80 76%, #041d2c26); }
	.finished .frame { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px 30px; padding-block: clamp(20px, 3.4svh, 34px); }
	.finished .asked { margin-top: 4px; font-size: clamp(1.1rem, 1.5vw, 1.7rem); }
	h2 { max-width: 19em; font-size: clamp(1.5rem, 2.25vw, 2.6rem); line-height: 1.12; letter-spacing: -0.035em; }
	.pill { flex: none; min-height: 64px; }
	@media (max-width: 800px) {
		li a, li:first-child a { grid-template-columns: 1.6rem 1fr; padding-block: 16px; }
		.asked { grid-column: 1 / -1; }
		.tag { grid-column: 2; }
		strong { padding: 0; }
		.finished .frame { flex-direction: column; align-items: stretch; }
		.backdrop :global(.picture) { --shade: linear-gradient(0deg, #041d2ceb, #041d2cd1); }
	}
</style>
