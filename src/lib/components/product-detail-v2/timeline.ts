import { missionEnded, type MimMission } from '$lib/domain/mim';

type Dates = Pick<MimMission, 'launch_date' | 'eol_date' | 'status'>;

export function displayDate(value: string | null) {
	if (!value) return 'Unknown';
	if (!/^\d{4}-\d\d-\d\d$/.test(value)) return value;
	return new Date(value).toLocaleDateString('en-AU', { timeZone:'UTC', day:'numeric', month:'short', year:'numeric' });
}

// Truncate operating missions to the MIM snapshot. A planned retirement isn't an observation.
export function lifetimes(missions: Dates[], snapshot: string | null) {
	const cutoff = Date.parse(snapshot ?? '');
	const spans = missions.map(m => {
		const complete = missionEnded(m, snapshot ?? undefined);
		const start = Date.parse(m.launch_date ?? '');
		const end = complete ? Date.parse(m.eol_date ?? '') : /^operational/i.test(m.status ?? '') ? cutoff : NaN;
		return { start, end, complete, valid: Number.isFinite(end) && start <= end && (!Number.isFinite(cutoff) || end <= cutoff) };
	});
	const known = spans.filter(s => s.valid);
	if (!known.length) return null;
	const year = new Date(Math.min(...known.map(s => s.start))).getUTCFullYear();
	const first = Date.UTC(year, 0);
	const end = Math.max(...known.map(s => s.end));
	const last = new Date(end).getUTCFullYear();
	const percent = (time: number) => 100 * (time - first) / Math.max(1, end - first);
	const ticks = [{ label:String(year), left:0 }];
	const step = [1, 2, 5, 10, 20, 50].find(n => n >= (last - year) / 6) ?? 100;
	for (let y = year + 1; y < last; y++) {
		const left = percent(Date.UTC(y, 0));
		if (y % step === 0 && left > 10 && left < 90) ticks.push({ label:String(y), left });
	}
	if (last > year) ticks.push({ label:String(last), left:100 });
	return {
		ticks, year, end: new Date(end).toISOString().slice(0, 10),
		bars: spans.map(s => s.valid ? { left:percent(s.start), width:percent(s.end) - percent(s.start), complete:s.complete } : null)
	};
}
