import { expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { chair, cases } from '../../src/lib/domain/chair';
import { questions, type Study } from '../../src/lib/domain/pilot';
import { scenes, selectedScene, sceneForOption } from '../../src/lib/components/purpose/scenes';

it('ships every referenced scene with a public source and credit', () => {
	for (const [id, scene] of Object.entries(scenes)) {
		for (const size of ['', '-small']) expect(existsSync('static/images/purpose-journey/' + id + size + '.webp')).toBe(true);
		expect(scene.source).toBeTruthy();
		expect(scene.credit).toBeTruthy();
	}
});

it('provides distinct previews for both priorities, every topic and every case', () => {
	for (const [priority, p] of Object.entries(chair.priorities)) {
		const parent = sceneForOption('env', 'priority', priority);
		expect(parent).toBeDefined();
		expect(selectedScene('env', { priority })).toBe(parent);
		for (const [topic, [, subjects]] of Object.entries(p.topics)) {
			const next = sceneForOption('env', 'topic', topic);
			expect(next).toBeDefined();
			expect(next).not.toBe(parent);
			expect(selectedScene('env', { priority, topic })).toBe(next);
			for (const subject of subjects) {
				const s = { priority, topic, subject };
				expect(selectedScene('env', s)).toBe(selectedScene('measure', s));
				expect(selectedScene('env', s)).not.toBe(next);
			}
		}
	}
	for (const subject of Object.keys(cases)) expect(sceneForOption('measure', 'subject', subject)).toBeDefined();
	for (const [id] of questions('task', {})[0]!.options) expect(sceneForOption('task', 'task', id!)).toBeDefined();
	for (const focus of ['both', 'water', 'canopy']) expect(selectedScene('task', { subject: 'mangrove', focus })).toBe(focus);
});
it('keeps inactive answers without showing an incompatible landscape', () => {
	const study: Study = { priority: 'green', topic: 'ice', subject: 'mangrove', focus: 'water', task: 'detect' };
	expect(selectedScene('env', study)).toBe('green');
	expect(selectedScene('env', { ...study, priority: 'blue' })).toBe('ice');
	expect(selectedScene('task', study)).toBe('water');
	expect(selectedScene('measure', { ...study, subject: 'forest' })).toBe('forest');
});
