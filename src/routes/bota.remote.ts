import { getRequestEvent, query, form } from '$app/server';
import { error, invalid } from '@sveltejs/kit';
import {
	createRequestSchema,
	executeBota,
	extractFields,
	resolveValidation,
} from '../lib/server/index.js';
import { bota, publicTree } from './demo.server';

const schemas = createRequestSchema(publicTree);

// This application exposes only publicTree. Resolve permissions again on submission.
function authorize(requested: string) {
	const role = getRequestEvent().locals.role ?? 'guest';
	if (requested !== role) error(403, 'Access denied');
	return role;
}

export const getBotaFields = query(schemas.fields, (data) => {
	const role = authorize(data.role);
	return extractFields(resolveValidation(publicTree, { ...data, role }));
});

export const submitBotaForm = form(schemas.form, async (data) => {
	const role = authorize(data.role);
	const result = await executeBota(bota, {
		table: data.table,
		method: data.method,
		customFunction: data.functionName,
		request: { role: { role }, body: data.body, optional: data.optional },
	});
	if (!result.success)
		invalid(...result.issues.map((issue) => ({ ...issue, path: ['body', ...issue.path] })));
	return result.data;
});
