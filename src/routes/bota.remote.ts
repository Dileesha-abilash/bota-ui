import { getRequestEvent, query, form } from '$app/server';
import { error, invalid } from '@sveltejs/kit';
import {
	createRequestSchema,
	executeBota,
	extractFields,
	resolveValidation,
} from '../lib/server/index.js';
import { bota } from '../../bota.config';
import { validationTree } from '../../.bota/bota.validation.generated';

const schemas = createRequestSchema(validationTree);

// Verify the requested role on both field lookup and submission.
function authorize(requested: string) {
	const role = getRequestEvent().locals.role ?? 'guest';
	if (requested !== role) error(403, 'Access denied');
	return role;
}

export const getBotaFields = query(schemas.fields, (data) => {
	const role = authorize(data.role);
	const fields = extractFields(resolveValidation(validationTree, { ...data, role }));
	// The app's create routes use database-generated primary keys.
	return data.method === 'create' ? fields.filter((field) => field.name !== 'id') : fields;
});

export const submitBotaForm = form(schemas.form, async (data) => {
	const role = authorize(data.role);
	if (data.method === 'create' && Object.hasOwn(data.body, 'id')) {
		invalid('The database assigns the ID.');
	}
	const result = await executeBota(bota, {
		table: data.table,
		method: data.method,
		customFunction: data.functionName,
		request: { role: { role }, body: data.body, optional: data.optional },
	});
	if (!result.success)
		invalid(...result.issues.map((issue) => ({ ...issue, path: ['body', ...issue.path] })));
	// The default libSQL insert returns a ResultSet instance, which cannot be
	// serialized directly by the remote form transport.
	if (
		data.method === 'create' &&
		!data.functionName &&
		result.data instanceof Object &&
		'rowsAffected' in result.data
	) {
		return { rowsAffected: result.data.rowsAffected };
	}
	return result.data;
});
