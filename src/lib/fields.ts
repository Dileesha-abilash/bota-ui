import type { FieldInfo } from './types.js';

type Schema = {
	type?: string;
	anyOf?: Schema[];
	properties?: Record<string, Schema>;
	required?: string[];
};
export function describeFields(source: unknown): FieldInfo[] {
	const schema = source as Schema;
	if (!schema || schema.type !== 'object') throw Error('Expected an object schema');
	return Object.entries(schema.properties ?? {}).map(([name, property]) => {
		const options = (property.anyOf ?? [property]).filter((item) => item.type !== 'null');
		const kind = options[0]?.type;
		if (options.length !== 1 || !['string', 'number', 'integer', 'boolean'].includes(kind ?? ''))
			throw Error('Unsupported field ' + name);
		return {
			name,
			kind: kind === 'string' ? 'text' : kind === 'boolean' ? 'checkbox' : 'number',
			required: schema.required?.includes(name) ?? false,
		};
	});
}
