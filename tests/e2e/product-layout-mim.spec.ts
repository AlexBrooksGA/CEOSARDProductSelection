import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { open } from './helpers';

// Keep this cache isolated from mim.spec.ts, which tests a cold start and failed loads.
test('cached dynamic MIM product supports both layouts with no report', async ({page,request}) => {
	const origin = 'http://127.0.0.1:4184';
	const mock = spawn(process.execPath, ['tests/e2e/mock-mim.mjs', '4589']);
	const app = spawn(process.execPath, ['build'], { env: {
		...process.env, HOST:'127.0.0.1', PORT:'4184', ORIGIN:origin,
		MIMS_API_BASE_URL:'http://127.0.0.1:4589/api', MIMS_API_USERNAME:'e2e-user', MIMS_API_PASSWORD:'e2e-secret', MIMS_API_KEY:''
	} });
	try {
		await once(app.stdout, 'data');
		await request.post(origin + '/api/mim/load', { data: {} });
		await open(page, origin + '/products/mim-product:900?v=1');
		const control = page.getByLabel('Use new layout for all products');
		await control.check();
		await expect(page.locator('h1')).toHaveText('E2E Optical 10m SR');
		await expect(page.getByRole('link',{name:'Quality',exact:true})).toHaveAttribute('href','#quality-heading');
		await expect(page.locator('#cqas')).toHaveCount(0);
		await expect(page.getByRole('link',{name:/View MIM record/})).toHaveAttribute('href','https://ceos-capabilities.org/product/900');
		await control.uncheck();
		await expect(page.locator('nav.jump')).toBeVisible();
	} finally {
		app.kill();
		mock.kill();
	}
});
