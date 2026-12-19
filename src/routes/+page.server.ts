import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => ({ role: locals.role ?? 'guest' });
