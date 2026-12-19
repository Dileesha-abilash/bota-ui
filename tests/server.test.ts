import assert from 'node:assert/strict';
import test from 'node:test';
import { type } from 'arktype';
import {
	createRequestSchema,
	executeBota,
	extractFields,
	resolveValidation,
} from '../src/lib/helpers/index';
import { bota, publicTree } from '../src/routes/demo.server';
import { validationTree } from '../.bota/bota.validation.generated';
import { parsePath } from '../src/lib/shared/parse-path';

test('extract bounds and options without sending validators', () => {
	const [field] = extractFields(type({ name: '10 < string <= 20' }));
	assert.equal(field.minLength, 11);
	assert.equal(field.maxLength, 20);
	const [choice] = extractFields(type({ status: '"open"|"closed"' }));
	assert.deepEqual(choice.options, ['closed', 'open']);
	assert.equal(
		extractFields(validationTree.post.create.guest).find((f) => f.name === 'name')?.nullable,
		true,
	);
});

test('check complete paths and isolate arbitrary optional parameters', () => {
	const schemas = createRequestSchema(publicTree);
	const validate = schemas.form['~standard'].validate;
	const body = { name: 'Ada Lovelace', age: 21, email: 'ada@example.org' };
	const optional = { search: 'A', filters: { age: 21 }, page: 3 };
	const id = JSON.stringify(['usersTable.create', 'guest', 1]);
	assert.deepEqual(validate({ id, body, optional }).value, {
		table: 'usersTable',
		method: 'create',
		role: 'guest',
		body,
		optional,
	});
	assert.ok(validate({ id, body, role: 'admin' }).issues);
	for (const path of [
		'users.create',
		'usersTable.create.getNames',
		'users.read',
		'users.read.toString',
		'users.read.getNames.extra',
	]) {
		assert.ok(validate({ id: JSON.stringify([path, 'guest', 1]) }).issues);
	}
	assert.throws(() =>
		resolveValidation(publicTree, { ...parsePath('usersTable.create'), role: 'admin' }),
	);
});
test('CMS 0.1.2 validates both sides of the string bound and routes a custom function', async () => {
	const submit = (name: string) =>
		executeBota(bota, {
			table: 'usersTable',
			method: 'create',
			request: { body: { name, age: 20, email: 'abc' }, role: { role: 'guest' } },
		});
	const failure = await submit('0123456789');
	assert.equal(failure.success, false);
	if (!failure.success) assert.deepEqual(failure.issues[0].path, ['name']);
	assert.deepEqual(await submit('01234567890'), { success: true, data: { valid: true } });
	assert.deepEqual(
		await executeBota(bota, {
			table: 'users',
			method: 'read',
			customFunction: 'getNames',
			request: { body: {}, role: { role: 'guest' } },
		}),
		{ success: true, data: ['Ada', 'Grace'] },
	);
});
test('validated input reaches handler and error hook runs on failure', async () => {
	const call = {
		table: 't',
		method: 'create',
		request: { body: { value: '3' }, role: { role: 'guest' } },
	};
	const events: unknown[] = [];
	const api = () => ({
		validation: () => type({ value: 'string.numeric.parse' }),
		handler: async (v: unknown) => {
			events.push(v);
			return 7;
		},
		onSuccess: (v: unknown) => events.push(v),
		onError: () => events.push('error'),
	});
	await executeBota({ api }, call);
	await assert.rejects(
		executeBota(
			{
				api: () => ({
					...api(),
					handler() {
						throw Error('failed');
					},
				}),
			},
			call,
		),
		/failed/,
	);
	assert.deepEqual(events, [{ value: 3 }, 7, 'error']);
});

test('invalid values do not reach the SQLite insert', async () => {
	const { createClient } = await import('@libsql/client');
	const { drizzle } = await import('drizzle-orm/libsql');
	const { defineBota, defineBotaFunctions } = await import('bota-cms');
	const tables = await import('../src/db/schema');
	const client = createClient({ url: ':memory:' });
	try {
		await client.execute(
			'CREATE TABLE users_table (id INTEGER PRIMARY KEY, name TEXT, age INTEGER, email TEXT)',
		);
		const db = drizzle({ client });
		const { defaultHandler, defaultValidation } = defineBotaFunctions(db, tables, ['create']);
		const cms = defineBota(
			{ tables: ['usersTable'], methods: ['create'], roles: ['guest'], defaultRole: 'guest' },
			{ validation: defaultValidation, handler: defaultHandler },
		);
		const save = (age: unknown) =>
			executeBota(cms, {
				table: 'usersTable',
				method: 'create',
				request: { body: { name: 'Ada', age, email: 'a@example.org' }, role: { role: 'guest' } },
			});
		assert.equal((await save('bad')).success, false);
		assert.equal((await save(21)).success, true);
		assert.equal((await db.select().from(tables.usersTable)).length, 1);
	} finally {
		client.close();
	}
});
