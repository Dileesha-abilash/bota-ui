import { getRequestEvent, query, form } from '$app/server';
import { error, invalid } from '@sveltejs/kit';
import { type } from 'arktype';
import { describeFields, type Payload } from '#lib';
import { validationTree } from '../../.bota/bota.validation.generated';

const request = type({ path: 'string', role: 'string' });
const keySchema = type(['string', 'string', 'number']);

// Public form routes are explicitly selected. Keep generated fields like id server-owned.
const create = validationTree.usersTable.create;
const schemas = {
	guest: create.guest.omit('id'),
	student: create.student.omit('id'),
};
export type DemoTree = { usersTable: { create: typeof schemas } };

function resolve(path: string, role: string) {
	const authenticated = getRequestEvent().locals.role ?? 'guest';
	if (role !== authenticated || path !== 'usersTable.create') error(403, 'Access denied');
	return schemas[authenticated];
}

export const describe = query(request, ({ path, role }) =>
	describeFields(resolve(path, role).toJsonSchema()),
);

export const preview = form('unchecked', async (data: Payload) => {
	let raw: unknown;
	try {
		raw = JSON.parse(data.id);
	} catch {
		error(400, 'Invalid form');
	}
	const key = keySchema(raw);
	if (key instanceof type.errors) error(400, 'Invalid form');
	const schema = resolve(key[0], key[1]);
	const { name, age, email } = data.body ?? {};
	const result = await schema['~standard'].validate({ name, age, email });
	if (result.issues) {
		invalid(
			...result.issues.map((issue) => ({
				path: ['body', ...(issue.path ?? []).map(String)],
				message: issue.message,
			})),
		);
	}
	return { valid: true };
});
