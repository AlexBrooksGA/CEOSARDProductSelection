/** A PDF with one full-page JPEG per page. Enough for a poster or worksheet, without a library. */
export function pdf(pages: { jpeg: Uint8Array; width: number; height: number }[], millimetres: readonly [number, number]): Blob {
	const [w, h] = millimetres.map((mm) => +((mm * 72) / 25.4).toFixed(2));
	const parts: Uint8Array[] = [];
	const offsets: number[] = [];
	let length = 0;
	const add = (part: string | Uint8Array) => {
		const bytes = typeof part === 'string' ? Uint8Array.from(part, (c) => c.charCodeAt(0)) : part;
		parts.push(bytes);
		length += bytes.length;
	};
	const object = (id: number, body: string, stream?: Uint8Array) => {
		offsets[id] = length;
		add(`${id} 0 obj\n${body}\n`);
		if (stream) {
			add('stream\n');
			add(stream);
			add('\nendstream\n');
		}
		add('endobj\n');
	};
	add('%PDF-1.4\n');
	object(1, '<< /Type /Catalog /Pages 2 0 R >>');
	object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
	pages.forEach(({ jpeg, width, height }, i) => {
		const id = 3 + i * 3;
		const draw = Uint8Array.from(`q ${w} 0 0 ${h} 0 0 cm /Page Do Q`, (c) => c.charCodeAt(0));
		object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Contents ${id + 1} 0 R /Resources << /XObject << /Page ${id + 2} 0 R >> >> >>`);
		object(id + 1, `<< /Length ${draw.length} >>`, draw);
		object(
			id + 2,
			`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
			jpeg
		);
	});
	const start = length;
	add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
	for (const offset of offsets.slice(1)) add(String(offset).padStart(10, '0') + ' 00000 n \n');
	add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
	return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}
