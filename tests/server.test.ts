import assert from 'node:assert/strict';
import test from 'node:test';
import { type } from 'arktype';
import {
	createRequestSchema,
	executeBota,
	extractFields,
	resolveValidation,
} from '../src/lib/helpers/index';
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
	const schemas = createRequestSchema(validationTree);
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
		'pasta.create',
		'usersTable.create.getNames',
		'users.delete',
		'users.read.toString',
		'users.read.getNames.extra',
	]) {
		assert.ok(validate({ id: JSON.stringify([path, 'guest', 1]) }).issues);
	}
	assert.throws(() =>
		resolveValidation(validationTree, { ...parsePath('usersTable.create'), role: 'admin' }),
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

test('all configured paths resolve for both roles', () => {
	const { fields } = createRequestSchema(validationTree);
	for (const path of [
		'users.create',
		'users.read',
		'users.read.getNames',
		'usersTable.create',
		'usersTable.read',
		'post.create',
		'post.read',
	]) {
		for (const role of ['student', 'guest']) {
			const request = { ...parsePath(path), role };
			assert.deepEqual(fields.assert(request), request);
			assert.ok(Array.isArray(extractFields(resolveValidation(validationTree, request))));
		}
	}
});
