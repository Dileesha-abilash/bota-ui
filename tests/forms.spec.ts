import { test, expect } from '@playwright/test';

test('custom layout, override precedence and remote validation', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('form label')).toHaveText(['name', 'email', 'age']);
	await expect(page.getByLabel('email')).toHaveAttribute('type', 'email');
	await page.getByPlaceholder('Full name').fill('Ada Lovelace');
	await page.getByLabel('email').fill('ada@example.org');
	const age = page.getByLabel('age');
	// Bypass browser constraints to exercise server-side integer validation.
	await age.evaluate((input) => input.setAttribute('step', 'any'));
	await age.fill('12.5');
	await page.getByRole('button', { name: 'Submit' }).click();
	await expect(page.getByRole('alert')).toBeVisible();
	await expect(page.getByLabel('name')).toHaveValue('Ada Lovelace');
	await age.fill('21');
	await page.getByRole('button', { name: 'Submit' }).click();
	await expect(page.getByText('Validation passed.')).toBeVisible();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a failed field request offers a working retry', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByLabel('name')).toBeVisible();
	await page.route('**/remote/**getBotaFields*', (route) => route.abort(), { times: 1 });
	await page.getByText('Reload fields').click();
	await page.getByRole('button', { name: 'Retry' }).click({ timeout: 5000 });
	await expect(page.getByLabel('name')).toBeVisible();
});

test('active forms share one query and keep independent values', async ({ page }) => {
	let calls = 0;
	page.on('request', (r) => {
		if (r.url().includes('/remote/') && r.url().includes('getBotaFields')) calls++;
	});
	await page.goto('/');
	const first = page.getByPlaceholder('Full name');
	await expect(first).toHaveAttribute('minlength', '11');
	await Promise.all([
		page.waitForResponse((r) => r.url().includes('/remote/') && r.url().includes('getBotaFields')),
		page.getByText('Reload fields').click(),
	]);
	const baseline = calls;
	await first.fill('0123456789');
	expect(await first.evaluate((input) => (input as HTMLInputElement).validity.tooShort)).toBe(true);
	await page.getByLabel('Show another form').check();
	await expect(page.locator('form')).toHaveCount(2);
	const other = page.locator('form').last().getByLabel('name');
	await expect(other).toHaveValue('');
	await expect(other).toHaveAttribute('minlength', '11');
	expect(baseline).toBeGreaterThan(0);
	expect(calls).toBe(baseline);
});
