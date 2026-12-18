import { test, expect } from '@playwright/test';

test('custom layout, override precedence and remote validation', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('label')).toHaveText(['name', 'email', 'age']);
	await expect(page.getByLabel('email')).toHaveAttribute('type', 'email');
	await page.getByPlaceholder('Full name').fill('Ada');
	await page.getByLabel('email').fill('ada@example.org');
	const age = page.getByLabel('age');
	// Bypass browser constraints to exercise server-side integer validation.
	await age.evaluate((input) => input.setAttribute('step', 'any'));
	await age.fill('12.5');
	await page.getByRole('button').click();
	await expect(page.getByRole('alert')).toBeVisible();
	await expect(page.getByLabel('name')).toHaveValue('Ada');
	await age.fill('21');
	await page.getByRole('button').click();
	await expect(page.getByText('Validation passed.')).toBeVisible();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a failed field request offers a working retry', async ({ page }) => {
	await page.route('**/remote/**describe*', (route) => route.abort(), { times: 1 });
	await page.goto('/');
	await page.getByRole('button', { name: 'Retry' }).click({ timeout: 5000 });
	await expect(page.getByLabel('name')).toBeVisible();
});

test('stale responses cannot replace the current role', async ({ page }) => {
	await page.goto('/');
	const state = await page.evaluate(async () => {
		// Use Vite's compiled client with a delayed metadata adapter.
		const modulePath = '/src/lib/client.svelte.ts';
		const { createBotaClient } = await import(modulePath);
		let release!: () => void;
		const delayed = new Promise<void>((done) => (release = done));
		const client = createBotaClient({
			async describe({ role }: { role: string }) {
				if (role === 'student') await delayed;
				return [{ name: role, kind: 'text', required: true }];
			},
			action: {
				for: () => ({ fields: { body: { guest: {}, student: {} } }, enhance: () => ({}) }),
			},
		})('users.create');
		const first = client.load('student');
		await client.load('guest');
		release();
		await first;
		return [client.role, ...client.form.order];
	});
	expect(state).toEqual(['guest', 'guest']);
});
