import type { FieldInfo } from '../types.js';
type Property = {
	type?: string;
	anyOf?: Property[];
	not?: object;
	enum?: unknown[];
	minLength?: number;
	maxLength?: number;
	minimum?: number;
	maximum?: number;
	exclusiveMinimum?: number;
	exclusiveMaximum?: number;
};
type Schema = { type?: string; properties?: Record<string, Property>; required?: string[] };

export function extractFields(validator: { toJsonSchema(): unknown }): FieldInfo[] {
	// Optional ArkType properties can include undefined. That branch cannot be sent as JSON.
	const schema = (validator.toJsonSchema as (options: unknown) => Schema)({
		fallback: {
			unit: ({ unit }: { unit: unknown }) => {
				if (unit === undefined) return { not: {} };
				throw Error('Unsupported literal');
			},
		},
	});
	if (schema.type !== 'object') throw Error('Expected an object validator');
	return Object.entries(schema.properties ?? {}).map(([name, property]) => {
		const branches = property.anyOf ?? [property];
		const choices = branches.filter((p) => p.type !== 'null' && !p.not);
		const p = choices[0];
		const info = {
			name,
			required: schema.required?.includes(name) ?? false,
			nullable: branches.some((p) => p.type === 'null'),
		};
		if (choices.length !== 1) throw Error('Unsupported union for ' + name);
		if (p.enum?.every((v): v is string => typeof v === 'string'))
			return { ...info, kind: 'select', options: p.enum };
		switch (p.type) {
			case 'string':
				return { ...info, kind: 'text', minLength: p.minLength, maxLength: p.maxLength };
			case 'number':
			case 'integer':
				return {
					...info,
					kind: 'number',
					min: p.minimum,
					max: p.maximum,
					step: p.type === 'integer' ? 1 : 'any',
					exclusiveMin: p.exclusiveMinimum,
					exclusiveMax: p.exclusiveMaximum,
				};
			case 'boolean':
				return { ...info, kind: 'checkbox' };
			default:
				throw Error('Unsupported form field ' + name);
		}
	});
}
