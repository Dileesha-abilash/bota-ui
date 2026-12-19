import { type } from 'arktype';
import type { Payload, RequestKey } from '../types.js';
import { parsePath } from '../shared/parse-path.js';

type Validator = { toJsonSchema(): unknown };
export function resolveValidation(tree: object, request: RequestKey): Validator {
	const { table, method, functionName, role } = request;
	const parts = [table, method, ...(functionName === undefined ? [] : [functionName]), role];
	let node: unknown = tree;
	for (const key of parts) {
		if (!key || typeof node !== 'object' || !node || !Object.hasOwn(node, key))
			throw Error('Unknown Bota route');
		node = Reflect.get(node, key);
	}
	if (typeof node !== 'function' || typeof Reflect.get(node, 'toJsonSchema') !== 'function')
		throw Error('Invalid Bota validator');
	return node as unknown as Validator;
}

const route = type({
	table: 'string',
	method: 'string',
	'functionName?': 'string',
	role: 'string',
	'scope?': 'string',
	'+': 'reject',
});
const envelope = type({ id: 'string', 'body?': 'object', 'optional?': 'object', '+': 'reject' });
const key = type(['string', 'string', 'number']);

export function createRequestSchema(tree: object) {
	const fields = route.narrow((data, ctx) => {
		try {
			resolveValidation(tree, data);
			return true;
		} catch {
			return ctx.reject({ expected: 'a configured Bota route' });
		}
	});
	// SvelteKit adds the .for() instance id to the form payload. The role in it
	// is a presentation hint that the application must verify against its session.
	function validate(input: unknown) {
		const data = envelope(input);
		if (data instanceof type.errors) return { issues: [{ message: 'Invalid form envelope' }] };
		let raw: unknown;
		try {
			raw = JSON.parse(data.id);
		} catch {
			return { issues: [{ message: 'Invalid form key' }] };
		}
		const parts = key(raw);
		if (parts instanceof type.errors) return { issues: [{ message: 'Invalid form key' }] };
		try {
			const target = fields({ ...parsePath(parts[0]), role: parts[1] });
			if (target instanceof type.errors) throw Error();
			const body = data.body ?? {};
			if (Array.isArray(body) || Array.isArray(data.optional)) throw Error();
			return {
				value: { ...target, body, optional: data.optional as Record<string, unknown> | undefined },
			};
		} catch {
			return { issues: [{ message: 'Invalid form route' }] };
		}
	}
	const form = {
		'~standard': {
			version: 1 as const,
			vendor: 'bota-ui',
			validate,
			types: undefined as
				| {
						input: Payload;
						output: RequestKey & { body: object; optional?: Record<string, unknown> };
				  }
				| undefined,
		},
	};
	return { fields, form };
}
