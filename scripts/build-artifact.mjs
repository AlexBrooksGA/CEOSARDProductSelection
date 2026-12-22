#!/usr/bin/env node
/**
 * Build a static, server-free copy of the explorer to publish as a Claude Artifact (or any static host).
 *
 *   node scripts/build-artifact.mjs [output-dir]      default: artifact-build/
 *
 * The repository app is not changed. A patched copy is built in .artifact-work/:
 * - Bundled data (curated catalogue, C-QAS reports, MIM snapshot, pictures) loads in the browser through
 *   universal load functions; there are no server routes, so live MIM loading is off.
 * - Client-side rendering only, relative asset paths, internal links prefixed with the runtime base,
 *   and no Content Security Policy meta (the host sets its own).
 * The output's index.html is a single-page shell; navigation happens in the page. The same shell is
 * written at every public address, so reloads and shared links work on hosts without SPA rewrites.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(ROOT, '.artifact-work');
const OUT = resolve(process.argv[2] ?? resolve(ROOT, 'artifact-build'));

rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
for (const entry of ['src', 'data', 'assets', 'static', 'package.json', 'tsconfig.json', 'vite.config.ts'])
	cpSync(resolve(ROOT, entry), resolve(WORK, entry), { recursive: true });
// Node resolves dependencies from the parent project. No privileged directory link is needed.

const path = (relative) => resolve(WORK, relative);
function patch(relative, pairs) {
	let text = readFileSync(path(relative), 'utf8');
	for (const [from, to] of pairs) {
		if (!text.includes(from)) throw new Error(`build-artifact: ${relative} no longer contains: ${from.slice(0, 80)}`);
		text = text.replace(from, to);
	}
	writeFileSync(path(relative), text);
}

// --- data loading moves from server-only modules to universal load functions
mkdirSync(path('src/lib/data'), { recursive: true });
cpSync(path('src/lib/server/catalogue.ts'), path('src/lib/data/catalogue.ts'));
rmSync(path('src/routes/+layout.server.ts'));
rmSync(path('src/routes/products/[id]/+page.server.ts'));
rmSync(path('src/routes/api'), { recursive: true, force: true });

writeFileSync(
	path('src/routes/+layout.ts'),
	`import { error } from '@sveltejs/kit';
import { bundledData, layoutPayload } from '$lib/data/catalogue';
import type { LayoutLoad } from './$types';

export const ssr = false;
export const prerender = false;

/** Offline copy: the bundled snapshot is shown; live MIM loading needs the server version. */
const MIM_OFFLINE = {
	configured: false,
	state: 'not_configured' as const,
	message: 'Live loading from the CEOS MIM database needs the server version of the explorer. This offline copy still shows the bundled MIM values, marked with a purple asterisk.',
	errorKind: 'not_configured',
	productCount: 0,
	fetchedAt: null,
	expiresAt: null,
	lastAttemptAt: null,
	ttlHours: 6,
	retryAfterSeconds: null,
	endpoints: null,
	host: null,
	disabledReason: 'off' as const,
	publicAccess: true,
	edition: null
};

export const load: LayoutLoad = () => {
	const result = bundledData();
	if ('error' in result) error(500, \`The bundled catalogue could not be loaded: \${result.error}\`);
	(globalThis as Record<string, unknown>).__ARTIFACT_PROVENANCE__ = result.data.provenance;
	return { ...layoutPayload(result.data), mim: MIM_OFFLINE };
};
`
);

writeFileSync(
	path('src/routes/products/[id]/+page.ts'),
	`import { productId } from '$lib/domain/product-links';
import { productPayload } from '$lib/data/catalogue';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({ ...productPayload(productId(params.id)), mimProduct: null });
`
);

// Carry the same reporting and monitoring state into the offline build.
const monitor = 'src/routes/monitoring/+page.server.ts';
writeFileSync(path('src/routes/monitoring/+page.ts'), readFileSync(path(monitor), 'utf8').replace('$lib/server/catalogue', '$lib/data/catalogue'));
rmSync(path(monitor));
// The store handles the runtime base for both links and programmatic navigation.
patch('src/lib/state/app.svelte.ts', [
	[
		"const response = await fetch(`/api/provenance?ids=${encodeURIComponent(missing.join(','))}`);",
		'const bundle = ((globalThis as Record<string, unknown>).__ARTIFACT_PROVENANCE__ ?? {}) as Record<string, unknown>;\n\t\t\tconst response = new Response(JSON.stringify({ provenance: Object.fromEntries(missing.filter((id) => bundle[id]).map((id) => [id, bundle[id]])) }));'
	]
]);
patch('src/lib/components/purpose/depth-scene.ts', [
	[
		"export const IMAGE_BASE = '/images/purpose-journey';",
		"import { assets } from '$app/paths';\nexport const IMAGE_BASE = `${assets}/images/purpose-journey`;"
	]
]);
// Match addresses without the runtime base, and without the trailing slash that directory hosts add.
patch('src/hooks.ts', [
	["import { isDiscoveryPath } from '$lib/state/addresses';", "import { base } from '$app/paths';\nimport { isDiscoveryPath } from '$lib/state/addresses';"],
	[
		"export const reroute: Reroute = ({ url }) => isDiscoveryPath(url.pathname.replace(/\\/$/, '')) ? '/' : undefined;",
		`export const reroute: Reroute = ({ url }) => {
	const path = url.pathname.slice(base.length).replace(/\\/$/, '') || '/';
	return base + (isDiscoveryPath(path) ? '/' : path);
};`
	]
]);
patch('src/routes/products/[id]/+page.svelte', [
	// Without server rendering, a page opened directly has a previous page with no address.
	['if (from?.url.pathname !== to?.url.pathname)', 'if (from?.url?.pathname !== to?.url?.pathname)'],
	["		cameFromResults = from?.url?.pathname === '/';", '		cameFromResults = from?.url?.pathname === `${base}/`;'],
	["	import { afterNavigate } from '$app/navigation';", "	import { afterNavigate } from '$app/navigation';\n\timport { base } from '$app/paths';"]
]);

// The artifact host passes only a plain #name into the page. Let #trust, or any other step, open that screen.
patch('src/routes/+layout.svelte', [
	["	import { afterNavigate } from '$app/navigation';", "	import { afterNavigate, goto } from '$app/navigation';\n	import { base } from '$app/paths';\n	import { isStep, moved } from '$lib/true-future/journey';"],
	[
		"	onMount(() => {",
		`	function openNamedStep() {
		const name = location.hash.slice(1);
		if (name === 'true-future' || name === 'start') void goto(base + '/true-future', { replaceState: true });
		else if (isStep(name) || Object.hasOwn(moved, name)) void goto(base + '/true-future/' + name, { replaceState: true });
	}
	onMount(() => {
		addEventListener('hashchange', openNamedStep);
		return () => removeEventListener('hashchange', openNamedStep);
	});
	onMount(() => {
		openNamedStep();`
	]
]);

// --- no nonce in a static page
patch('src/app.html', [['<script nonce="%sveltekit.nonce%">', '<script>']]);

// --- static build: a single-page shell with relative paths
writeFileSync(
	path('svelte.config.js'),
	`import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const out = ${JSON.stringify(resolve(WORK, 'artifact-out'))};

/** Minimal static adapter: client files plus a single-page fallback shell. */
const adapter = {
	name: 'artifact-static',
	async adapt(builder) {
		builder.rimraf(out);
		builder.writeClient(out);
		builder.writePrerendered(out);
		await builder.generateFallback(out + '/index.html');
	}
};

/** @type {import('@sveltejs/kit').Config} */
export default {
	preprocess: vitePreprocess(),
	compilerOptions: { runes: true },
	kit: {
		adapter,
		// Some static hosts (including Claude Artifacts) reserve names starting with "_".
		appDir: 'app',
		paths: { relative: true },
		// One script and one stylesheet keep the page within the host's limit on files per upload.
		output: { bundleStrategy: 'single' },
		prerender: { entries: [] },
		version: { pollInterval: 0 }
	}
};
`
);

execFileSync(process.execPath, [resolve(ROOT, 'node_modules/@sveltejs/kit/svelte-kit.js'), 'sync'], { cwd: WORK, stdio: 'inherit' });
execFileSync(process.execPath, [resolve(ROOT, 'node_modules/vite/bin/vite.js'), 'build'], {
	cwd: WORK,
	stdio: 'inherit',
	env: { ...process.env, MIMS_API_BASE_URL: 'off' }
});

// --- copy out; make index.html a complete page the artifact host can serve
rmSync(OUT, { recursive: true, force: true });
cpSync(resolve(WORK, 'artifact-out'), OUT, { recursive: true });
let html = readFileSync(resolve(OUT, 'index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] ?? '';
if (!body.includes('app.start(')) throw new Error('build-artifact: unexpected fallback page shape');
// The fallback shell is written with absolute paths; make them relative and compute the base at runtime
// from the page's own location, so the copy works from any folder on any host.
const relative = (text) =>
	text
		.replaceAll('href="/app/', 'href="./app/')
		.replaceAll('import("/app/', 'import("./app/')
		.replaceAll('href="/favicon.svg"', 'href="data:image/svg+xml,' + encodeURIComponent(readFileSync(resolve(OUT, 'favicon.svg'), 'utf8')) + '"')
		.replace(/base: ""/, 'base: new URL(".", location).pathname.slice(0, -1)');
const SEARCH =
	'A prototype for finding, shortlisting and comparing satellite datasets assessed as CEOS Analysis Ready Data. Its True Future section is for students: guess what made a strange satellite picture, go closer to find out, then ask any question, shape it into one they can check and make a poster. It also has five picture stories, quick puzzles and a lesson plan for teachers.';
const headTags = relative(head)
	.replace(/<meta charset="utf-8" \/>|<meta name="viewport"[^>]*>|<title>[^<]*<\/title>/g, '')
	.trim();
html = [
	'<!DOCTYPE html>\n<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CEOS-ARD Product Explorer</title>',
	`<meta name="claude:search" content="${SEARCH}">`,
	headTags,
	`</head><body><div data-sveltekit-preload-data="hover" style="display: contents">${relative(body).trim()}</div></body></html>`,
	''
].join('\n');
if (/(href=|import\()"\/app\//.test(html) || html.includes('base: ""')) throw new Error('build-artifact: absolute paths remain in index.html');
// Plain directory hosts have no SPA rewrite. Emit a shell at every public address, read from the app's own route tables.
const { outputFiles } = await build({
	stdin: {
		contents: `export { discoveryPaths } from '$lib/state/addresses';
export { productPath } from '$lib/domain/product-links';
export { screens, moved } from '$lib/true-future/journey';`,
		resolveDir: ROOT
	},
	alias: { $lib: resolve(ROOT, 'src/lib') },
	bundle: true,
	write: false,
	format: 'esm',
	platform: 'node'
});
const { discoveryPaths, productPath, screens, moved } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const products = JSON.parse(readFileSync(resolve(ROOT, 'data/ceos_ard_products.json'), 'utf8'));
const addresses = new Set([
	'/shortlist',
	'/monitoring',
	...discoveryPaths(),
	// Both the public name and the catalogue ID, which older links use.
	...products.flatMap(({ id }) => [productPath(id), '/products/' + encodeURIComponent(id)]),
	...[...Object.keys(screens), ...Object.keys(moved)].map((step) => '/true-future' + (step === 'start' ? '' : '/' + step))
]);
for (const address of addresses) {
	const route = address.slice(1);
	const prefix = '../'.repeat(route.split('/').length);
	mkdirSync(resolve(OUT, route), { recursive: true });
	writeFileSync(
		resolve(OUT, route, 'index.html'),
		html.replaceAll('"./app/', '"' + prefix + 'app/').replace('new URL(".", location)', 'new URL("' + prefix + '", location)')
	);
}
writeFileSync(resolve(OUT, 'index.html'), html);
if (!existsSync(resolve(OUT, 'app'))) throw new Error('build-artifact: no app/ output');
console.log(`Artifact build written to ${OUT}`);
