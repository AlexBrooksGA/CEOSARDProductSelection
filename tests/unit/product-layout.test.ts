import { describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { normaliseProduct } from '../../src/lib/domain/catalogue';
import { parseCqasReport } from '../../src/lib/domain/cqas';
import { parseReportV3 } from '../../src/lib/domain/cqas-v3';
import { parseSeries } from '../../src/lib/domain/cqas-sidecars';
import { mimDetailsFor, parseMimSnapshot } from '../../src/lib/domain/mim';
import { conversion, readingProgress } from '../../src/lib/components/product-detail-v2/detail';
import { imageUrl, missionRows, register } from '../../src/lib/components/product-detail-v2/images';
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
				expect(imageUrl(item.file!)).toBeTruthy();
				expect(item.credit && item.source && item.termsUrl).toBeTruthy();
			}
		}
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
