type Call = {
	table: string;
	method: string;
	customFunction?: string;
	request: { body: unknown; role: { role: string; [key: string]: unknown }; optional?: unknown };
};
type Hooks = {
	validation?: (request: Call['request']) => unknown;
	handler: (value: unknown) => unknown;
	onSuccess?: (value: unknown) => unknown;
	onError?: (error: Error) => unknown;
};
type Issue = { message: string; path?: readonly (PropertyKey | { key: PropertyKey })[] };
type Schema = {
	'~standard': {
		validate: (
			value: unknown,
		) =>
			| { issues?: readonly Issue[]; value?: unknown }
			| PromiseLike<{ issues?: readonly Issue[]; value?: unknown }>;
	};
};

export async function executeBota(bota: { api: (input: never) => unknown }, call: Call) {
	// CMS call signatures specialize on literal route names. Dynamic names
	// are checked by bota.api at runtime.
	const hooks = (bota.api as (input: Call) => Hooks)(call);
	try {
		const schema = (await hooks.validation?.(call.request)) as Schema | undefined;
		if (!schema?.['~standard']) throw Error('A form requires a validator');
		const result = await schema['~standard'].validate(call.request.body);
		if (result.issues)
			return {
				success: false as const,
				issues: result.issues.map((issue) => ({
					message: issue.message,
					path: Array.from(issue.path ?? [], (p) =>
						typeof p === 'number' ? p : String(typeof p === 'object' ? p.key : p),
					),
				})),
			};
		const data = await hooks.handler(result.value);
		await hooks.onSuccess?.(data);
		return { success: true as const, data };
	} catch (error) {
		await hooks.onError?.(error instanceof Error ? error : new Error(String(error)));
		throw error;
	}
}
