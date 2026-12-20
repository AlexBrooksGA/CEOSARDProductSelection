import { describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { normaliseProduct } from '../../src/lib/domain/catalogue';
import { parseCqasReport } from '../../src/lib/domain/cqas';
import { parseReportV3 } from '../../src/lib/domain/cqas-v3';
import { parseSeries } from '../../src/lib/domain/cqas-sidecars';
import { mimDetailsFor, parseMimSnapshot } from '../../src/lib/domain/mim';
import { conversion, readingProgress } from '../../src/lib/components/product-detail-v2/detail';
import { existsSync } from 'node:fs';
import { imageUrl, missionRows, register, sceneFor } from '../../src/lib/components/product-detail-v2/images';
import { lifetimes } from '../../src/lib/components/product-detail-v2/timeline';
import observations from '../../assets/product-detail-v2/observations.json';
import ProductDetail from '../../src/lib/components/product-detail-v2/ProductDetail.svelte';
import products from '../../data/ceos_ard_products.json';
import snapshot from '../../data/mim/snapshot.json';
import example from '../../data/cqas/landsat-c2-sr.json';
import report from '../fixtures/cqas-v3/report.json';
import series from '../fixtures/cqas-v3/series.json';

vi.mock('$lib/state/app.svelte', () => ({
	app: () => ({ explorer: { cqasDetail: 'simple' }, agencyMarks: {}, href: (path: string) => path })
}));

const product = normaliseProduct(products.find(p => p.id === 'landsat-c2-sr')!);
const legacy = parseCqasReport(example);
const props = {
	product, presented: null, outside: null, mim: null, mimSummary: null,
	access: null, links: [], mimLinks: [], shortlisted: false, compared: false, cqas: null,
	reports: [], series: [], alerts: [], checkedDates: [], evidenceFields: []
};

describe('alternate product page', () => {
	it('formats the USGS conversion only for the reviewed bands and exact source wording', () => {
		const scale = conversion(product)!;
		expect(scale.source).toContain('usgs.gov/faqs/how-do-i-use-a-scale-factor');
		expect(scale.bands).toContain('reflectance');
		expect(product.measurement_detail).toContain('multiply the stored value by ' + scale.scale + ' and subtract ' + scale.offset.slice(1));
		expect(conversion({ ...product, measurement_detail: 'new encoding' })).toBeNull();
		expect(conversion({ ...product, id: 'landsat-c2-st' })).toBeNull();
	});
	it('clamps the reading line and completes the last link at the document end', () => {
		expect(readingProgress([180,280],60,false,600)).toEqual({index:0,fraction:0});
		expect(readingProgress([10,110],60,false,600)).toEqual({index:0,fraction:0.5});
		expect(readingProgress([10,110],60,true,600)).toEqual({index:1,fraction:1});
	});
	it('covers every catalogue alias and linked MIM mission, independently of list order', () => {
		const data = parseMimSnapshot(snapshot, products.map(p => p.id));
		for (const p of products) {
			const missions = mimDetailsFor(data,p.id)?.missions ?? [];
			const rows = missionRows(p, [...missions].reverse());
			for (const name of p.missions) expect(rows.find(row => row.name === name)?.artwork, name).toBeDefined();
			for (const mission of missions) expect(rows.filter(row => row.mission === mission)).toHaveLength(1);
			if (p.id === product.id) expect(rows.map(row => row.sensors)).toEqual([['TM'], ['TM'], ['ETM+'], ['OLI'], ['OLI-2']]);
		}
		for (const item of register) {
			if (item.status === 'unresolved') expect(item.file).toBeNull();
			else {
				expect(existsSync('assets/product-detail-v2/' + item.file)).toBe(true);
				expect(imageUrl(item.file!)).toBeUndefined();
				expect(item.credit && item.source && item.termsUrl).toBeTruthy();
			}
		}
	});
	it('matches credited observations by both product and mission', () => {
		for (const s of observations) {
			expect(imageUrl(s.file), s.file).toBeTruthy();
			expect(s.credit && s.source && s.licence && s.alt && s.acquired).toBeTruthy();
			expect(s.status).toBe('verified');
			for (const id of s.productIds) expect(products.some(p => p.id === id)).toBe(true);
		}
		expect(products.filter(p => sceneFor(p.id))).toHaveLength(22);
		expect(sceneFor(product.id, 'Landsat 8')?.sensor).toBe('OLI');
		expect(sceneFor('landsat-c2-st', 'Landsat 8')?.sensor).toBe('TIRS');
		expect(sceneFor('ga-sentinel1-nrb', 'Sentinel-1C')?.sensor).toBe('C-SAR');
		expect(sceneFor('nrcan-rcm-nrb', 'RCM-1')).toBeUndefined();
		expect(sceneFor('theos1-sr')).toBeUndefined();
	});
	it('plots completed and operating missions only to known dates', () => {
		const operating = { launch_date:'2013-02-11', status:'Operational', eol_date:'2030-01-01' };
		const timeline = lifetimes([
			{ launch_date:'1982-07-16', status:'Mission complete', eol_date:'1993-08-01' },
			operating, { ...operating, launch_date:null }
		], '2026-10-23')!;
		expect(timeline.year).toBe(1982);
		expect(timeline.end).toBe('2026-10-23');
		expect(timeline.bars[0]?.complete).toBe(true);
		expect(timeline.bars[1]!.left + timeline.bars[1]!.width).toBeCloseTo(100);
		expect(timeline.bars[2]).toBeNull();
		expect(lifetimes([operating], null)).toBeNull();
	});
	it('preserves measured quality without a report and gives monitoring alone one target', () => {
		const empty = render(ProductDetail, { props }).body;
		expect(empty).not.toContain('href="#cqas"');
		expect(empty).toContain('href="#quality-heading"');
		const only = render(ProductDetail, { props: { ...props, series: [parseSeries(series)] } }).body;
		expect(only.match(/id="cqas"/g)).toHaveLength(1);
		expect(only).toContain('Monitoring evidence');
	});
	it('prefers V3 over legacy, retaining monitoring and the monitoring link', () => {
		const html = render(ProductDetail, { props: { ...props, series: [parseSeries(series)], cqas: legacy, reports: [parseReportV3(report)] } }).body;
		expect(html.match(/id="cqas"/g)).toHaveLength(1);
		expect(html).toContain('href="/monitoring"');
		expect(html).toContain('Monitoring evidence');
		expect(html).not.toContain('Simulated');
	});
	it('distinguishes simulated, matching and provisional reports', () => {
		const matching = { ...product, pfs_version:'v' + legacy.pfs.version };
		const html = render(ProductDetail, { props:{...props,product:matching,cqas:legacy} }).body;
		expect(html).toContain('Simulated');
		expect(html).not.toContain('Different PFS version');
		const provisional = render(ProductDetail, {props:{...props,product:matching,cqas:{...legacy,data_status:'provisional',status_note:'Review pending'}}}).body;
		expect(provisional).toContain('Review pending');
		expect(provisional).not.toContain('Simulated');
		expect(provisional).not.toContain('report-info');
	});
});
