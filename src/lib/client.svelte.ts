import type { Adapter, Field, Fields, FormModel, Path, Role, Values } from './types.js';

function message(error: unknown) {
	return error instanceof Error ? error.message : 'Request failed. Please try again.';
}

let instanceId = 0;
export function createBotaClient<Tree, Data = unknown>(adapter: Adapter<Data>) {
	return function BotaClient<P extends Path<Tree>, R extends Role<Tree, P> = Role<Tree, P>>(
		path: P,
	) {
		type V = Values<Tree, P, R>;
		let form = $state.raw<FormModel<V, Data>>();
		let error = $state<string | null>(null);
		let role = $state.raw<R | undefined>();
		let generation = 0;

		async function load(next: R) {
			const current = ++generation;
			role = next;
			error = null;
			form = undefined;
			try {
				const query = adapter.describe({ path, role: next });
				// SvelteKit can return the same rejected query on retry.
				if (query.error) await query.refresh?.();
				const info = await query;
				if (current !== generation) return;
				// Key each mounted form independently, including two instances of the same path.
				const action = adapter.action.for(JSON.stringify([path, next, ++instanceId]));
				const fields = Object.create(null) as Record<string, Field>;
				for (const meta of info) {
					const input = action.fields.body[meta.name] as unknown as Field;
					fields[meta.name] = {
						...meta,
						as: input.as,
						set: input.set,
						value: input.value,
						touched: input.touched,
						dirty: input.dirty,
						issues: input.issues,
					};
				}
				let succeeded = $state(false);
				let submitError = $state<string | null>(null);
				async function send(run: () => Promise<boolean>) {
					if (current !== generation) return;
					submitError = null;
					succeeded = false;
					try {
						succeeded = await run();
					} catch (e) {
						submitError = message(e);
					}
				}
				form = {
					fields: fields as Fields<V>,
					order: info.map((f) => f.name) as (keyof V & string)[],
					attributes: action.enhance((instance) =>
						action.pending > 1 ? undefined : send(() => instance.submit()),
					),
					get submitting() {
						return action.pending > 0;
					},
					get error() {
						return submitError;
					},
					get issues() {
						return (action.fields.allIssues() ?? [])
							.filter((i) => i.path[0] !== 'body' || !Object.hasOwn(fields, String(i.path[1])))
							.map((i) => i.message);
					},
					get data() {
						return succeeded ? action.result : undefined;
					},
					async submit() {
						if (!action.pending) await send(() => action.submit());
					},
				};
			} catch (e) {
				if (current === generation) error = message(e);
			}
		}

		return {
			path,
			load,
			reload() {
				if (role !== undefined) return load(role);
			},
			get role() {
				return role;
			},
			get form() {
				return form;
			},
			get loading() {
				return !form && error === null;
			},
			get submitting() {
				return form?.submitting ?? false;
			},
			get error() {
				return error;
			},
			get data() {
				return form?.data;
			},
		};
	};
}
