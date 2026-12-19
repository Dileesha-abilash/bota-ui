export function parsePath(path: string) {
	const parts = path.split('.');
	if (
		parts.length < 2 ||
		parts.length > 3 ||
		parts.some((part) => !part.trim() || part.trim() !== part)
	)
		throw Error('Invalid Bota path');
	const [table, method, functionName] = parts;
	return { table, method, ...(functionName ? { functionName } : {}) };
}
