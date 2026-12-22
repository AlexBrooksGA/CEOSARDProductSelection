/**
 * Per-browser-tab client store. Created once per app instance in the root layout and
 * shared through context, so no shortlist/profile state is ever held server-globally.
 *
 * Public state lives in the URL (source of truth, see url.ts); private state lives in the
 * session adapter (session.ts). Components consume derived domain results from here and
 * never implement their own matching rules.
 */
import { getContext, setContext } from 'svelte';
import { goto } from '$app/navigation';
import { base } from '$app/paths';
import { page } from '$app/state';
import { deduplicateProducts } from '$lib/domain/catalogue';
import { candidates, collectionFor, entryStage, application } from '$lib/domain/collections';
import type { CqasSummary } from '$lib/domain/cqas';
import { criteriaFingerprint } from '$lib/domain/criteria';
import { NEUTRAL_STATE, type ActiveSetting, clearCriteria, matchingCriteria, toFilterState, type ExplorerState } from '$lib/domain/explorer';
import { MIM_SOURCE_TYPE } from '$lib/domain/facts';
import { exclusions, metadataFilter, type Exclusion } from '$lib/domain/filters';
import { groupAndSort } from '$lib/domain/matching';
import type { MimSource, MimSummary, ProductVisual } from '$lib/domain/mim';
import { decode, discoveryTopic, encode, proposeStudy, type Study, type Way, type Method } from '$lib/domain/pilot';
import { presentResults, presentResult, type PresentedResult } from '$lib/domain/presentation';
import { productId, productPath } from '$lib/domain/product-links';
import {
	buildCustomProfile,
	customInputFromState,
	newCustomProfileId,
	normaliseProfileName,
	previewProfile,
	profileModified,
	profileNameError,
	type CustomProfileInput
} from '$lib/domain/profiles';
import { addToCompare, addToShortlist, removeFromCompare, removeFromShortlist, type Selection } from '$lib/domain/selection';
import {
	answersFromKey,
	currentJourneySettings,
	EMPTY_ANSWERS,
	guidanceStatus,
	parsePurposeKey,
	proposePurpose,
	purposeKey,
	purposeSentence,
	resolveChecks,
	sameSettings,
	sanitiseAnswers,
	visualState,
	EXPERIENCE_DISCLOSURE,
	type CheckOutcome,
	type ExperienceLevel,
	type JourneySettings,
	type PurposeAnswers
} from '$lib/domain/purpose';
import type { ProductNote } from '$lib/domain/summary';
import type { Product, Profile, ProvenanceRow } from '$lib/domain/types';
import { GUIDANCE } from '$lib/guidance';
import { addressParams, isSetting, publicAddress } from './addresses';
import { browserStorage, createSessionAdapter, emptySession, type AppliedPurpose, type SessionAdapter, type SessionData } from './session';
import { hasMeaningfulState, parseUrlState, queryString } from './url';

export interface MimStatusView {
	configured: boolean;
	state: 'not_configured' | 'not_loaded' | 'loading' | 'ready' | 'stale' | 'error';
	message: string;
	errorKind: string | null;
	productCount: number;
	fetchedAt: string | null;
	expiresAt: string | null;
	retryAfterSeconds: number | null;
	endpoints: { products: string; instruments: string } | null;
	ttlHours: number;
	host: string | null;
	disabledReason: 'off' | 'misconfigured' | null;
	publicAccess: boolean;
	edition: { edition: string | null; asOf: string | null; licence: { name: string; url: string | null } | null; attribution: string } | null;
}

export interface LayoutPayload {
	products: Product[];
	profiles: Profile[];
	agencyMarks: Record<string, { url: string; monochrome: boolean }>;
	cqasSummaries: Record<string, CqasSummary>;
	mimSummaries: Record<string, MimSummary>;
	productVisuals: Record<string, ProductVisual>;
	mimSource: MimSource | null;
	notFound: Record<string, Record<string, string>>;
	catalogueSource: 'researched' | 'demo-fallback';
	mim: MimStatusView;
}

function localPath(path: string) {
	return !import.meta.env.SSR && base && path.startsWith(base + '/') ? path.slice(base.length) : path;
}
function currentParams() {
	return addressParams(localPath(page.url.pathname), page.url.searchParams);
}

/** The study task that matches a "How will you use the data?" answer from the original questions. */
function studyTask(use: string | null): string | undefined {
	if (use === 'change') return 'monitor';
	return use === 'look' ? undefined : (use ?? undefined);
}

export type History = 'push' | 'replace';

const KEY = Symbol('ceos-ard-app');

export class AppStore {
	// Bundled data is fixed for the life of the page; `$state.raw` keeps it cheap and lets the
	// derived values below be declared as class fields.
	curated = $state.raw<Product[]>([]);
	builtInProfiles = $state.raw<Profile[]>([]);
	agencyMarks = $state.raw<LayoutPayload['agencyMarks']>({});
	/** C-QAS report summaries by product ID (example data until C-QAS produces real reports). */
	cqasSummaries = $state.raw<LayoutPayload['cqasSummaries']>({});
	/** CEOS MIM database facts for curated products (snapshot), and its source for the footnote. */
	mimSummaries = $state.raw<LayoutPayload['mimSummaries']>({});
	mimSource = $state.raw<LayoutPayload['mimSource']>(null);
	productVisuals = $state.raw<LayoutPayload['productVisuals']>({});
	catalogueSource = $state.raw<LayoutPayload['catalogueSource']>('researched');
	notFound = $state.raw<LayoutPayload['notFound']>({});

	session = $state<SessionData>(emptySession());
	sessionIssues = $state<string[]>([]);
	persistent = $state(true);
	hydrated = $state(false);
	mimStatus = $state<MimStatusView>() as MimStatusView;
	mimProducts = $state<Product[]>([]);
	mimBusy = $state(false);
	announcement = $state('');
	undo = $state<{ query: string; label: string; path: string; purposeBefore?: AppliedPurpose | null } | null>(null);
	provenanceCache = $state<Record<string, Record<string, ProvenanceRow>>>({});

	private adapter: SessionAdapter = createSessionAdapter(null);

	constructor(payload: LayoutPayload) {
		this.curated = payload.products;
		this.builtInProfiles = payload.profiles;
		this.agencyMarks = payload.agencyMarks;
		this.cqasSummaries = payload.cqasSummaries ?? {};
		this.mimSummaries = payload.mimSummaries ?? {};
		this.mimSource = payload.mimSource ?? null;
		this.productVisuals = payload.productVisuals ?? {};
		this.catalogueSource = payload.catalogueSource;
		this.notFound = payload.notFound;
		this.mimStatus = payload.mim;
		// Server rendering and first paint: the entry journey shows only on a URL without meaningful state.
		const initial = parseUrlState(currentParams());
		this.journeyOpen = !!initial.state.guide || entryStage(initial.state.explore) || !hasMeaningfulState(initial);
	}

	// ------------------------------------------------------------ public URL state
	// A product identifies the page. Keep the originating search in this tab.
	private standalone = $derived(page.route.id === '/monitoring' || page.route.id?.startsWith('/true-future'));
	private onProduct = $derived(page.route.id === '/products/[id]');
	parsed = $derived.by(() => {
		const params = currentParams();
		if ((!this.onProduct && !this.standalone) || params.has('v') || !this.session.lastQuery) return parseUrlState(params);
		const saved = new URLSearchParams(this.session.lastQuery);
		if (params.has('cqas')) saved.set('cqas', params.get('cqas')!);
		return parseUrlState(saved);
	});
	explorer = $derived(this.parsed.state);
	urlIssues = $derived(this.parsed.issues);

	/** Navigate to a new public state. `replace` for ongoing edits, `push` for deliberate actions. */
	async setExplorer(next: ExplorerState, history: History = 'replace', path = page.url.pathname): Promise<void> {
		const query = queryString(next);
		if (this.onProduct && localPath(path) === localPath(page.url.pathname)) {
			this.session.lastQuery = query;
			this.persist();
		}
		const target = this.navigation(path, query);
		if (target === `${page.url.pathname}${page.url.search}`) return;
		await goto(target, { replaceState: history === 'replace', keepFocus: true, noScroll: true });
	}

	patch(mutator: (draft: ExplorerState) => void, history: History = 'replace'): Promise<void> {
		const draft = structuredClone($state.snapshot(this.explorer)) as ExplorerState;
		mutator(draft);
		return this.setExplorer(draft, history);
	}

	/** Query string for internal links so navigation never loses context. */
	query = $derived(queryString(this.explorer));
	href(path: string): string {
		return this.navigation(path, this.query);
	}
	/** Link to a product page that keeps the current public state. */
	productHref(id: string): string {
		return this.href(`/products/${encodeURIComponent(id)}`);
	}

	// Always stay under the host mount. Passthrough values belong to navigation only.
	navigation(path: string, query: string, passthrough = true) {
		path = localPath(path);
		const product = path.startsWith('/products/');
		const { path: destination, params } = publicAddress(path, product || path === '/monitoring' || path.startsWith('/true-future') ? '' : query);
		path = destination;
		if (product) {
			const id = this.onProduct && path === localPath(page.url.pathname)
				? productId(page.params.id!)
				: decodeURIComponent(path.slice('/products/'.length));
			path = productPath(id);
			if (new URLSearchParams(query).get('cqas') === 'advanced') params.set('quality-view', 'advanced');
		}
		if (passthrough) for (const [k, v] of page.url.searchParams) if (!isSetting(k)) params.append(k, v);
		const mount = import.meta.env.SSR ? '' : base;
		const local = mount && !path.startsWith(mount + '/') ? mount + path : path;
		return params.size ? local + '?' + params : local;
	}

	collection = $derived(collectionFor(this.explorer.explore));
	/** Open an environment stage or topic collection, leaving any guided study behind. */
	async explore(stage: string, interest?: string) {
		this.switchReturn = null;
		this.undo = null;
		await this.patch((d) => {
			d.way = 'env';
			delete d.guide;
			delete d.study;
			d.purpose = null;
			d.guidanceVersion = null;
			d.explore = stage;
			d.application = interest;
		}, 'push');
		this.journeyOpen = entryStage(stage);
		window.scrollTo(0, 0);
	}
	way = $derived(this.explorer.guide ?? this.explorer.way ?? (this.explorer.purpose ? 'v2' : 'env'));
	discovery = $derived(!this.explorer.purpose && this.explorer.study ? discoveryTopic(decode(this.explorer.study)) : undefined);
	study = $derived.by(() =>
		this.explorer.study && this.explorer.way && this.explorer.way !== 'v2' && this.purposeContext?.kind === 'ok'
			? { method: this.explorer.way, answers: decode(this.explorer.study) }
			: null
	);
	pilotDraft = $derived(decode(this.session.pilotDraft));
	saveStudy(s: Study) {
		this.updateSession((data) => (data.pilotDraft = encode(s)));
	}
	// Only explicit pending edits go here. Suggested bands never replace them.
	draftLimits = $derived(parseUrlState(new URLSearchParams(this.session.draftLimits)).state.criteria);
	setDraftLimit(name: keyof ExplorerState['criteria'], setting: ActiveSetting) {
		const criteria = { ...this.draftLimits, [name]: setting };
		this.updateSession((data) => (data.draftLimits = queryString({ ...NEUTRAL_STATE, criteria })));
	}
	studyPlan(method: Method, s: Study) {
		const plan = proposeStudy(method, s, this.explorer, GUIDANCE, this.purposeAnswers ?? this.draft);
		Object.assign(plan.next.criteria, this.draftLimits);
		return plan;
	}
	switchReturn = $state<{ guide?: Way; open: boolean; draft: string; limits: string } | null>(null);
	async undoSwitch() {
		const before = this.switchReturn;
		if (!before) return;
		this.switchReturn = null;
		this.updateSession((data) => {
			data.pilotDraft = before.draft;
			data.draftLimits = before.limits;
		});
		await this.patch((d) => {
			d.guide = before.guide;
		}, 'push');
		this.journeyOpen = before.open;
		this.announce('Restored the previous method and answers.');
	}
	async begin(way: Way, restart = false) {
		this.switchReturn =
			way !== this.way && !restart ? { guide: this.explorer.guide, open: this.journeyOpen, draft: this.session.pilotDraft, limits: this.session.draftLimits } : null;
		if (restart || !this.journeyOpen) this.updateSession((data) => (data.draftLimits = ''));
		if (restart) {
			this.saveStudy({});
			const notes = this.draft.notes;
			this.resetDraft();
			if (notes) this.updateDraft({ notes });
		} else if (!this.journeyOpen) {
			if (this.collection) {
				const c = this.collection;
				const subject = application(c, this.explorer.application)?.subject;
				this.saveStudy({ ...this.pilotDraft, priority: c.priority, topic: c.id, ...(subject ? { subject } : {}) });
			} else if (this.discovery) this.saveStudy({ ...this.pilotDraft, ...decode(this.explorer.study) });
			else if (this.study) this.saveStudy(this.study.answers);
			else if (this.purposeAnswers) {
				const a = this.purposeAnswers;
				const subject = a.need === 'water-colour' ? 'aquatic' : a.theme === 'forests' && a.need === 'vegetation' ? 'forest' : undefined;
				const prior = this.pilotDraft;
				const same = prior.subject && purposeKey(proposeStudy('env', prior, this.explorer, GUIDANCE, a).answers) === purposeKey(a);
				this.saveStudy(same ? prior : { subject, task: studyTask(a.use) });
			}
		}
		if (this.way === 'v2' && this.journeyOpen && way !== 'v2' && !restart) {
			const a = this.draft;
			this.saveStudy({ ...this.pilotDraft, task: this.pilotDraft.task ?? studyTask(a.use) });
			if (a.resolution) this.setDraftLimit('spatial_resolution_m', a.resolution);
			if (a.revisit) this.setDraftLimit('revisit_days', a.revisit);
		}
		if (way === 'v2' && !restart) {
			const s = this.pilotDraft;
			if (s.subject && !discoveryTopic(s)) {
				const { answers } = proposeStudy('env', s, this.explorer, GUIDANCE, this.draft);
				this.updateDraft({ theme: answers.theme, need: answers.need, use: answers.use });
			}
		}
		if (way === 'v2') {
			const settings = currentJourneySettings({ ...this.explorer, criteria: { ...this.explorer.criteria, ...this.draftLimits } });
			const coverage = GUIDANCE.regions.find((r) => r.coverage === settings.geographic_coverage?.value);
			this.updateDraft({
				resolution: settings.spatial_resolution_m ?? this.draft.resolution,
				revisit: settings.revisit_days ?? this.draft.revisit,
				region: coverage?.id ?? this.draft.region
			});
		}
		await this.patch((d) => {
			d.guide = way;
		}, 'push');
		this.journeyOpen = true;
		window.scrollTo(0, 0);
		this.announce('Review your study. Existing criteria, shortlist, comparison and notes are retained.');
	}
	async applyStudy(method: Method, s: Study) {
		const { answers, next } = this.studyPlan(method, s);
		const previous = { ...this.explorer };
		delete previous.guide;
		this.undo = { query: queryString(previous), label: 'Applied study', path: '/', purposeBefore: this.appliedPurposeSnapshot() };
		this.updateSession((data) => {
			data.purpose.applied = next.purpose ? this.appliedPurpose(answers, next.purpose, currentJourneySettings(next)) : null;
			data.appliedCustomProfileId = null;
			data.pilotDraft = encode(s);
		});
		await this.setExplorer(next, 'push', '/');
		this.switchReturn = null;
		this.journeyOpen = false;
		this.announce(next.purpose ? 'Study applied. Compare the measurement groups and unresolved checks.' : 'Showing catalogue products. Suitability for this topic is unverified.');
	}
	async relax(name: keyof ExplorerState['criteria']) {
		this.undo = { query: this.query, label: 'Relaxed requirement', path: '/' };
		await this.patch((d) => {
			const c = d.criteria[name];
			if (c) c.mode = 'preferred';
		}, 'push');
	}

	// ------------------------------------------------------------ derived domain results
	allProducts = $derived(deduplicateProducts([...this.curated, ...this.mimProducts]));
	productsById = $derived(Object.fromEntries(this.allProducts.map((product) => [product.id, product])) as Record<string, Product>);
	mimLoaded = $derived(this.mimProducts.length > 0);
	// Keep direct MIM links resolvable, but show each linked assessment once in browse.
	linkedMimIds = $derived(new Set(Object.values(this.mimSummaries).map((s) => 'mim-product:' + s.productId)));
	available = $derived(this.explorer.includeMim ? this.allProducts.filter((p) => !this.linkedMimIds.has(p.id)) : this.curated);
	criteria = $derived(matchingCriteria(this.explorer));
	/** Criteria plus purpose: a change to either flags existing rationale and checks for review. */
	fingerprint = $derived(
		`${criteriaFingerprint(this.explorer.criteria)}|purpose=${this.explorer.purpose ?? ''}${this.explorer.study ?? ''}${this.collection ? '|collection=' + this.collection.id + '/' + (this.explorer.application ?? '') : ''}`
	);
	filterState = $derived(toFilterState(this.explorer));
	metadataProducts = $derived(metadataFilter(this.available, this.filterState));
	filtered = $derived(this.collection ? candidates(this.metadataProducts, this.collection, this.explorer.application) : this.metadataProducts);
	grouped = $derived(groupAndSort(this.filtered, { criteria: this.criteria }));
	presented = $derived(presentResults(this.grouped, this.criteria));
	// Keep out-of-filter discovery cards separate from matches, counts and study recommendations.
	alternatives = $derived.by(() => {
		if (this.filtered.length || !(this.explorer.purpose || this.discovery || this.collection)) return [];
		const criteria = matchingCriteria(NEUTRAL_STATE);
		const catalogue = metadataFilter(this.curated, toFilterState(NEUTRAL_STATE));
		return presentResults(groupAndSort(catalogue, { criteria }), criteria).sections.flatMap((section) => section.items);
	});
	presentedById = $derived(
		Object.fromEntries(this.presented.sections.flatMap((section) => section.items.map((item) => [item.result.product.id, { item, section: section.key }]))) as Record<
			string,
			{ item: PresentedResult; section: string }
		>
	);
	mimHiddenByFilters = $derived(this.explorer.includeMim ? this.mimProducts.filter((product) => !this.filtered.includes(product)).length : 0);
	providers = $derived([...new Set(this.available.map((p) => p.provider).filter((p): p is string => Boolean(p)))].sort());
	operationalStatuses = $derived([...new Set(this.available.map((p) => p.operational_status).filter((p): p is string => Boolean(p)))].sort());
	sourceTypes = $derived([...new Set(this.available.map((p) => p.source_type))].sort());

	/** Present any product (even outside current results) against the current criteria. */
	presentProduct(product: Product): PresentedResult {
		const existing = this.presentedById[product.id];
		if (existing) return existing.item;
		const result = Object.values(groupAndSort([product], { criteria: this.criteria })).flat()[0]!;
		return presentResult(result, this.criteria);
	}

	/** Why a shortlisted product is outside the current results (or null when it is shown). */
	outsideReasons(product: Product): Exclusion[] | null {
		if (this.filtered.includes(product)) return null;
		const reasons = exclusions(product, this.filterState);
		if (this.collection && !candidates([product], this.collection, this.explorer.application).length) {
			reasons.push({ kind: 'family', reason: 'Outside the selected application or collection for ' + this.collection.title + '.' });
		}
		if (!this.explorer.includeMim && product.source_type === MIM_SOURCE_TYPE) {
			reasons.unshift({ kind: 'source', reason: 'MIM records are not included in the current results.' });
		}
		return reasons;
	}

	unresolvedReason(id: string): string {
		if (id.startsWith('mim-product:')) {
			if (!this.mimStatus.configured) return `MIM record — MIM is ${this.mimStatus.disabledReason === 'off' ? 'turned off' : 'not configured'} for this deployment.`;
			if (!this.mimLoaded) return 'MIM record — MIM products are not loaded in this session.';
			return 'MIM record — not present in the currently loaded MIM data.';
		}
		return 'Not found in the current catalogue (it may have been removed or renamed).';
	}

	// ------------------------------------------------------------ profiles
	customProfiles = $derived(this.session.customProfiles);
	allProfiles = $derived([...this.builtInProfiles, ...this.customProfiles]);
	activeProfile = $derived(
		(this.explorer.profileId && this.builtInProfiles.find((p) => p.id === this.explorer.profileId)) ||
			(this.session.appliedCustomProfileId && this.customProfiles.find((p) => p.id === this.session.appliedCustomProfileId)) ||
			null
	);
	activeProfileModified = $derived(this.activeProfile ? profileModified(this.explorer, this.activeProfile) : false);

	async applyProfile(profile: Profile): Promise<void> {
		const before = this.query;
		const { next } = previewProfile(this.explorer, profile);
		if (!profile.built_in) next.profileId = null;
		this.updateSession((s) => {
			s.appliedCustomProfileId = profile.built_in ? null : profile.id;
		});
		this.undo = { query: before, label: `Applied “${profile.name}”`, path: page.url.pathname };
		await this.setExplorer(next, 'push');
		this.announce(`Applied the profile ${profile.name}. Undo is available.`);
	}

	async restoreProfileDefaults(): Promise<void> {
		if (this.activeProfile) await this.applyProfile(this.activeProfile);
	}

	async clearCriteria(): Promise<void> {
		const before = this.query;
		this.undo = { query: before, label: 'Cleared criteria', path: page.url.pathname };
		this.updateSession((s) => {
			s.appliedCustomProfileId = null;
		});
		await this.setExplorer(clearCriteria(this.explorer), 'push');
		this.announce('Cleared search, family and technical criteria. The catalogue scope and your shortlist are unchanged. Undo is available.');
	}

	async undoLast(): Promise<void> {
		if (!this.undo) return;
		const { query, label, path, purposeBefore } = this.undo;
		this.undo = null;
		if (purposeBefore !== undefined) {
			this.updateSession((s) => {
				s.purpose.applied = purposeBefore;
			});
		}
		const restored = parseUrlState(new URLSearchParams(query)).state;
		restored.shortlist = this.explorer.shortlist;
		restored.compare = this.explorer.compare;
		restored.fields = this.explorer.fields;
		restored.look = this.explorer.look;
		await goto(this.navigation(path, queryString(restored)), { keepFocus: true, noScroll: true });
		this.announce(`Undid: ${label}.`);
	}

	saveCustomProfile(input: CustomProfileInput): { ok: true; profile: Profile } | { ok: false; error: string } {
		const error = profileNameError(normaliseProfileName(input.name), this.allProfiles, input.id);
		if (error) return { ok: false, error };
		const profile = buildCustomProfile(input);
		this.updateSession((s) => {
			const index = s.customProfiles.findIndex((p) => p.id === profile.id);
			if (index >= 0) s.customProfiles[index] = profile;
			else s.customProfiles.push(profile);
			s.profileDraft = null;
		});
		this.announce(`Saved the session profile ${profile.name}.`);
		return { ok: true, profile };
	}

	newProfileInput(): CustomProfileInput {
		return customInputFromState(this.explorer, newCustomProfileId());
	}

	deleteCustomProfile(id: string): void {
		const profile = this.customProfiles.find((p) => p.id === id);
		this.updateSession((s) => {
			s.customProfiles = s.customProfiles.filter((p) => p.id !== id);
			if (s.appliedCustomProfileId === id) s.appliedCustomProfileId = null;
		});
		if (profile) this.announce(`Deleted the session profile ${profile.name}. Current criteria were not changed.`);
	}

	// ------------------------------------------------------------ shortlist and comparison
	selection = $derived<Selection>({ shortlist: this.explorer.shortlist, compare: this.explorer.compare });

	private async applySelection(outcome: { ok: boolean; selection: Selection; message: string }): Promise<boolean> {
		if (outcome.ok) {
			await this.patch((draft) => {
				draft.shortlist = outcome.selection.shortlist;
				draft.compare = outcome.selection.compare;
			});
		}
		this.announce(outcome.message);
		return outcome.ok;
	}

	toggleShortlist(id: string): Promise<boolean> {
		if (this.explorer.shortlist.includes(id)) {
			return this.applySelection({ ok: true, selection: removeFromShortlist(this.selection, id), message: 'Removed from the shortlist.' });
		}
		return this.applySelection(addToShortlist(this.selection, id));
	}

	toggleCompare(id: string): Promise<boolean> {
		if (this.explorer.compare.includes(id)) {
			return this.applySelection({
				ok: true,
				selection: removeFromCompare(this.selection, id),
				message: 'Removed the comparison column. The product stays on your shortlist.'
			});
		}
		return this.applySelection(addToCompare(this.selection, id));
	}

	// ------------------------------------------------------------ notes
	noteFor(id: string): ProductNote {
		return this.session.notes[id] ?? { rationale: '', openChecks: '', criteriaFingerprint: this.fingerprint, updatedAt: '' };
	}

	setNote(id: string, patch: Partial<Pick<ProductNote, 'rationale' | 'openChecks'>>): void {
		this.updateSession((s) => {
			s.notes[id] = { ...this.noteFor(id), ...patch, criteriaFingerprint: this.fingerprint, updatedAt: new Date().toISOString() };
		});
	}

	/** Mark a rationale as reviewed under the current criteria without changing its text. */
	confirmNote(id: string): void {
		this.updateSession((s) => {
			if (s.notes[id]) s.notes[id] = { ...s.notes[id]!, criteriaFingerprint: this.fingerprint, updatedAt: new Date().toISOString() };
		});
	}

	setInvestigationNote(value: string): void {
		this.updateSession((s) => {
			s.investigationNote = value;
		});
	}

	// ------------------------------------------------------------ disclosure and theme
	isOpen(key: string, fallback = false): boolean {
		return this.session.disclosure[key] ?? (this.experience ? EXPERIENCE_DISCLOSURE[this.experience][key] : undefined) ?? fallback;
	}

	setOpen(key: string, open: boolean): void {
		this.updateSession((s) => {
			s.disclosure[key] = open;
		});
	}

	setTheme(theme: 'light' | 'dark'): void {
		this.updateSession((s) => {
			s.theme = theme;
		});
		document.documentElement.dataset.theme = theme;
	}

	// ------------------------------------------------------------ MIM
	async mimRequest(action: 'load' | 'refresh', cachedOnly = false): Promise<void> {
		this.mimBusy = true;
		try {
			const response = await fetch(`/api/mim/${action}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ cachedOnly })
			});
			const body = (await response.json()) as { status: MimStatusView; products: Product[] | null };
			this.mimStatus = body.status;
			if (body.products) {
				this.mimProducts = body.products;
				this.updateSession((s) => {
					s.mimLoaded = true;
				});
			}
			if (!cachedOnly) this.announce(body.status.message);
		} catch {
			this.mimStatus = {
				...this.mimStatus,
				state: this.mimProducts.length ? 'stale' : 'error',
				message: 'The explorer could not reach its own MIM endpoint. The curated catalogue remains available.',
				errorKind: 'unavailable'
			};
			if (!cachedOnly) this.announce(this.mimStatus.message);
		} finally {
			this.mimBusy = false;
		}
	}

	// ------------------------------------------------------------ provenance (curated records only)
	async ensureProvenance(ids: string[]): Promise<void> {
		const missing = ids.filter((id) => !(id in this.provenanceCache) && this.curated.some((p) => p.id === id));
		if (!missing.length) return;
		try {
			const response = await fetch(`/api/provenance?ids=${encodeURIComponent(missing.join(','))}`);
			if (!response.ok) return;
			const body = (await response.json()) as { provenance: Record<string, Record<string, ProvenanceRow>> };
			this.provenanceCache = { ...this.provenanceCache, ...body.provenance };
		} catch {
			// Provenance is supplementary; missing-state wording falls back to "Not established".
		}
	}

	/**
	 * Field evidence for missing-state wording: the full research-log rows when fetched,
	 * otherwise the compact not-found index shipped with the page.
	 */
	provenanceFor(id: string): Record<string, ProvenanceRow> | undefined {
		const full = this.provenanceCache[id];
		if (full) return full;
		const compact = this.notFound[id];
		if (!compact) return undefined;
		const blank = { product_id: id, recorded_value: '', source_title: '', source_url: '', source_type: '', evidence_level: '', notes: '' };
		return Object.fromEntries(Object.entries(compact).map(([field, date]) => [field, { ...blank, field_name: field, confidence: 'not_found', date_checked: date }]));
	}

	provenanceMap = $derived(
		Object.fromEntries(this.allProducts.map((p) => [p.id, this.provenanceFor(p.id)]).filter(([, v]) => v)) as Record<string, Record<string, ProvenanceRow>>
	);

	// ------------------------------------------------------------ purpose journey
	readonly guidance = GUIDANCE;
	/** Whether the large entry journey is shown on Discover. */
	journeyOpen = $state(false);
	/** Unapplied answers. Changing them never changes live filters or selections. */
	draft = $state<PurposeAnswers>(structuredClone(EMPTY_ANSWERS));
	proposal = $derived(proposePurpose(this.draft, GUIDANCE, this.explorer));
	visual = $derived(visualState(this.draft, GUIDANCE));
	draftStatus = $derived(guidanceStatus(GUIDANCE, this.draft));

	/** The purpose currently attached to the public state, resolved against the guidance. */
	purposeContext = $derived.by(() => {
		const key = this.explorer.purpose;
		if (!key) return null;
		if (this.explorer.guidanceVersion && this.explorer.guidanceVersion !== GUIDANCE.version) {
			return { kind: 'version-mismatch' as const, key, version: this.explorer.guidanceVersion };
		}
		const parsed = parsePurposeKey(key, GUIDANCE);
		if (!parsed) return { kind: 'unknown' as const, key, version: this.explorer.guidanceVersion };
		const applied = this.session.purpose.applied;
		const own = applied && applied.key === key ? applied : null;
		const answers = own ? sanitiseAnswers(own.answers, GUIDANCE) : answersFromKey(parsed);
		return { kind: 'ok' as const, key, answers, source: own ? ('session' as const) : ('link' as const), applied: own };
	});
	purposeAnswers = $derived(this.purposeContext?.kind === 'ok' ? this.purposeContext.answers : null);
	/** The purpose was described in this session (not read from a link), so its private wording may be shown. */
	ownPurpose = $derived(this.purposeContext?.kind === 'ok' && this.purposeContext.source === 'session');
	/** The attached purpose as one sentence, and the status of the guidance behind it; empty without a purpose. */
	purposeText = $derived(this.purposeAnswers ? purposeSentence(this.purposeAnswers, GUIDANCE, { includePrivate: this.ownPurpose }) : '');
	purposeStatus = $derived(this.purposeAnswers ? guidanceStatus(GUIDANCE, this.purposeAnswers).label : '');
	/** Self-described experience (applied purpose first, then the draft); sets disclosure defaults only. */
	experience = $derived<ExperienceLevel | null>(this.purposeAnswers?.experience ?? this.draft.experience ?? null);
	purposeChecks = $derived(this.purposeAnswers ? resolveChecks(GUIDANCE, this.purposeAnswers) : []);
	/** Journey-managed filters differ from what was applied (manual edits are authoritative). */
	purposeAdjusted = $derived(
		this.purposeContext?.kind === 'ok' && this.purposeContext.applied ? !sameSettings(this.purposeContext.applied.settings, currentJourneySettings(this.explorer)) : false
	);

	updateDraft(patch: Partial<PurposeAnswers>): void {
		this.draft = { ...this.draft, ...patch };
		this.updateSession((s) => {
			s.purpose.draft = $state.snapshot(this.draft);
		});
	}

	/** Clears the answers but keeps the self-described experience. */
	resetDraft(): void {
		this.draft = { ...structuredClone(EMPTY_ANSWERS), experience: this.draft.experience };
		this.updateSession((s) => {
			s.purpose.draft = this.draft.experience ? $state.snapshot(this.draft) : null;
		});
	}

	/** Open the journey to start or edit; the current shortlist, notes and filters are untouched. */
	openJourney(): void {
		if (this.way !== 'v2') {
			void this.begin(this.way);
			return;
		}
		const current = this.purposeAnswers;
		if (current && this.session.purpose.applied?.key === this.explorer.purpose) this.draft = structuredClone($state.snapshot(current));
		else if (current && !purposeKey(this.draft)) this.draft = structuredClone($state.snapshot(current));
		this.journeyOpen = true;
	}

	closeJourney(): void {
		this.switchReturn = null;
		if (this.explorer.guide)
			void this.patch((d) => {
				delete d.guide;
			}, 'push');
		this.journeyOpen = false;
	}

	/** "Skip to catalogue": changes no criteria; the draft stays in the session. */
	skipJourney(): void {
		this.updateSession((s) => {
			s.purpose.skipped = true;
		});
		this.closeJourney();
		this.announce('Showing the catalogue. Your draft purpose is kept; use “Start with your purpose” to return.');
	}

	private appliedPurpose(answers: PurposeAnswers, key: string | null, settings: JourneySettings): AppliedPurpose {
		return { answers, key, guidanceVersion: GUIDANCE.version, mappingVersion: GUIDANCE.mapping_version, appliedAt: new Date().toISOString(), settings };
	}

	/** A copy of the applied purpose for Undo. */
	private appliedPurposeSnapshot(): AppliedPurpose | null {
		return $state.snapshot(this.session.purpose.applied) as AppliedPurpose | null;
	}

	/** "Find candidate products": apply the reviewed settings exactly once (push history, Undo offered). */
	async applyPurpose(): Promise<void> {
		const before = queryString({ ...this.explorer, guide: undefined });
		const purposeBefore = this.appliedPurposeSnapshot();
		const proposal = this.proposal;
		const answers = structuredClone($state.snapshot(this.draft)) as PurposeAnswers;
		this.updateSession((s) => {
			s.purpose.applied = this.appliedPurpose(answers, purposeKey(answers), structuredClone($state.snapshot(proposal.settings)));
			s.purpose.skipped = false;
			s.appliedCustomProfileId = null;
		});
		this.undo = { query: before, label: 'Applied your purpose', path: '/', purposeBefore };
		this.journeyOpen = false;
		this.switchReturn = null;
		await this.setExplorer({ ...proposal.next, guide: undefined, study: undefined, explore: undefined, application: undefined, way: 'v2' }, 'push', '/');
		this.announce('Applied your purpose. Showing candidate products; your filters are now editable. Undo is available.');
	}

	/** Remove the task context but keep filters, shortlist and notes. */
	async clearPurpose(): Promise<void> {
		const before = queryString({ ...this.explorer, guide: undefined });
		const purposeBefore = this.appliedPurposeSnapshot();
		this.undo = { query: before, label: 'Cleared your purpose', path: page.url.pathname, purposeBefore };
		this.updateSession((s) => {
			s.purpose.applied = null;
		});
		await this.patch((draft) => {
			draft.purpose = null;
			delete draft.study;
			draft.guidanceVersion = null;
		}, 'push');
		this.announce('Cleared your purpose. Filters, shortlist and notes are unchanged. Undo is available.');
	}

	checkOutcome(productId: string, checkId: string) {
		return this.session.purpose.checks[productId]?.[checkId] ?? null;
	}

	setCheckOutcome(productId: string, checkId: string, outcome: CheckOutcome, note?: string): void {
		this.updateSession((s) => {
			const current = s.purpose.checks[productId]?.[checkId];
			(s.purpose.checks[productId] ??= {})[checkId] = { outcome, note: note ?? current?.note ?? '', purpose: this.explorer.purpose };
		});
	}

	// ------------------------------------------------------------ session lifecycle
	updateSession(mutator: (draft: SessionData) => void): void {
		mutator(this.session);
		if (this.hydrated) this.persist();
	}

	private persist(): void {
		const ok = this.adapter.write($state.snapshot(this.session) as SessionData);
		this.persistent = ok;
	}

	announce(message: string): void {
		// Re-setting the same text should still be announced.
		this.announcement = '';
		queueMicrotask(() => (this.announcement = message));
	}

	/**
	 * Client start-up: read private session state, then restore the last public state when
	 * the page was opened without an explicit (v=1) URL. Explicit URL state always wins.
	 */
	async hydrate(): Promise<void> {
		this.adapter = createSessionAdapter(browserStorage());
		const { data, issues } = this.adapter.read();
		this.persistent = this.adapter.persistent;
		const parsed = parseUrlState(currentParams());
		const differentLink = parsed.explicit && queryString(parsed.state) !== data.lastQuery;
		if (differentLink && parsed.state.way && !hasMeaningfulState(parsed) && !parsed.state.guide) {
			// A version link starts at its own first question, including in a reused tab.
			data.pilotDraft = '';
			data.draftLimits = '';
		}
		if (differentLink) {
			// A link from elsewhere: do not attribute it to a custom profile from this session.
			data.appliedCustomProfileId = null;
		}
		this.session = data;
		this.sessionIssues = this.adapter.persistent
			? issues
			: [...issues, 'Browser session storage is unavailable, so profiles, notes and drafts will be lost when this page reloads. Use Copy selection summary to keep a record.'];
		this.hydrated = true;
		this.persist();
		if (data.theme) document.documentElement.dataset.theme = data.theme;
		if (data.mimLoaded && this.mimStatus.configured) void this.mimRequest('load', true);
		this.draft = sanitiseAnswers(data.purpose.draft ?? data.purpose.applied?.answers ?? {}, GUIDANCE);
		const restored = !parsed.explicit && data.lastQuery ? parseUrlState(new URLSearchParams(data.lastQuery)) : null;
		const meaningful = hasMeaningfulState(parsed) || (restored ? hasMeaningfulState(restored) : false);
		// Fresh visit only: never in front of meaningful links, restored sessions, a skip or an applied purpose.
		const versionLink = differentLink && parsed.state.way;
		this.journeyOpen =
			Boolean(parsed.state.guide || restored?.state.guide || entryStage(parsed.state.explore ?? restored?.state.explore)) ||
			(!meaningful && (Boolean(versionLink) || (!data.purpose.skipped && !data.purpose.applied && data.customProfiles.length === 0)));
		if (this.onProduct || (page.route.id && parsed.explicit && !parsed.issues.length)) {
			if ((this.onProduct || this.standalone) && parsed.explicit) this.rememberQuery();
			const target = this.href(page.url.pathname);
			if (target !== page.url.pathname + page.url.search) {
				await goto(target + page.url.hash, { replaceState: true, keepFocus: true, noScroll: true });
			}
		} else if (!parsed.explicit && data.lastQuery && !this.standalone && page.route.id === '/') {
			await goto(this.navigation(page.url.pathname, data.lastQuery), { replaceState: true, keepFocus: true, noScroll: true });
		}
	}

	/** Record the current explicit public state for same-session restoration. */
	rememberQuery(): void {
		if (!this.hydrated || !this.parsed.explicit) return;
		const query = this.query;
		if (this.session.lastQuery !== query) {
			this.session.lastQuery = query;
			this.persist();
		}
	}
}

export function setAppStore(store: AppStore): AppStore {
	return setContext(KEY, store);
}

export function app(): AppStore {
	return getContext<AppStore>(KEY);
}
