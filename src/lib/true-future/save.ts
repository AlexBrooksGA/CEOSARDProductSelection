/** Give the reader a file. Claude Artifacts block page downloads and offer their own instead. */
type Downloads = { save(file: { filename: string; data: Blob }): Promise<unknown> };
type Host = { use?: (name: string) => Promise<unknown> };
const host = () => (globalThis as { claude?: Host }).claude;

let downloads: Promise<Downloads | null> | undefined;
/** Ask early. The host can take a while to answer, and a save must follow the click that asked for it. */
export function prepareSaving() {
	const use = host()?.use;
	if (use) downloads ??= (use('downloads') as Promise<Downloads | null>).catch(() => null);
}

export async function saveFile(filename: string, data: Blob): Promise<'saved' | 'declined' | 'unavailable'> {
	prepareSaving();
	if (downloads) {
		const service = await Promise.race([downloads, new Promise<null>((done) => setTimeout(() => done(null), 8000))]);
		if (!service) return 'unavailable';
		try {
			await service.save({ filename, data });
			return 'saved';
		} catch {
			return 'declined';
		}
	}
	const a = document.createElement('a');
	a.href = URL.createObjectURL(data);
	a.download = filename;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	return 'saved';
}
