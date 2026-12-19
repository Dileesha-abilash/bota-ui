import { createClient } from '@libsql/client';
import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

test('generated inputs validate and persist through the configured database', async ({ page }) => {
	if (!process.env.DB_FILE_NAME) process.loadEnvFile();
	const db = createClient({ url: process.env.DB_FILE_NAME! });
	const email = `bota-${randomUUID()}@example.org`;
	const lookup = () =>
		db.execute({ sql: 'select name, age from users_table where email = ?', args: [email] });
	try {
		await page.goto('/');
		await expect(page.locator('form label')).toHaveCount(3);
		await expect(page.getByLabel('email')).toHaveAttribute('type', 'email');
		await page.getByLabel('name').fill('Ada Lovelace');
		await page.getByLabel('email').fill(email);
		const age = page.getByLabel('age');
		// Bypass browser constraints to exercise server-side integer validation.
		await age.evaluate((input) => input.setAttribute('step', 'any'));
		await age.fill('12.5');
		await page.getByRole('button', { name: 'Submit' }).click();
		await expect(page.getByRole('alert')).toBeVisible();
		await expect(page.getByLabel('name')).toHaveValue('Ada Lovelace');
		expect((await lookup()).rows).toHaveLength(0);
		await age.fill('21');
		await page.getByRole('button', { name: 'Submit' }).click();
		await expect(page.getByText('Request completed.')).toBeVisible();
		await expect(page.getByRole('alert')).toHaveCount(0);
		const { rows } = await lookup();
		expect(rows).toHaveLength(1);
		expect(rows[0].name).toBe('Ada Lovelace');
		expect(rows[0].age).toBe(21);
	} finally {
		try {
			await db.execute({ sql: 'delete from users_table where email = ?', args: [email] });
		} finally {
			db.close();
		}
	}
});

test('a failed field request offers a working retry', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByLabel('name')).toBeVisible();
	await page.route('**/remote/**getBotaFields*', (route) => route.abort(), { times: 1 });
	await page.getByText('Reload fields').click();
	await page.getByRole('button', { name: 'Retry' }).click({ timeout: 5000 });
	await expect(page.getByLabel('name')).toBeVisible();
});

test('active clients reuse the field query', async ({ page }) => {
	let calls = 0;
	page.on('request', (r) => {
		if (r.url().includes('/remote/') && r.url().includes('getBotaFields')) calls++;
	});
	await page.goto('/');
	await expect(page.getByLabel('name')).toBeVisible();
	await Promise.all([
		page.waitForResponse((r) => r.url().includes('/remote/') && r.url().includes('getBotaFields')),
		page.getByText('Reload fields').click(),
	]);
	const baseline = calls;
	const names = await page.evaluate(async () => {
		const path = '/src/routes/bota.remote.ts';
		const { getBotaFields } = await import(path);
		const fields = await getBotaFields({ table: 'usersTable', method: 'create', role: 'guest' });
		return fields.map((field: { name: string }) => field.name);
	});
	expect(names).toEqual(expect.arrayContaining(['name', 'age', 'email']));
	expect(baseline).toBeGreaterThan(0);
	expect(calls).toBe(baseline);
});
