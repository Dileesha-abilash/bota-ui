import type { Adapter, Field, Fields, FormModel, Path, Role, Values } from './types.js';
import { parsePath } from './shared/parse-path.js';

function message(error: unknown) {
	return error instanceof Error ? error.message : 'Request failed. Please try again.';
}

let instanceId = 0;
export function createBotaClient<Tree, Data = unknown>(adapter: Adapter<Data>) {
	return function BotaClient<P extends Path<Tree>, R extends Role<Tree, P>>(
		path: P,
		role: R,
		scope?: string,
	) {
		type V = Values<Tree, P, R>;
		const route = parsePath(path);
		// Keep the native query alive for the lifetime of this client. Never share form state.
		const metadata = adapter.fields({ ...route, role, ...(scope !== undefined ? { scope } : {}) });
		const action = adapter.form.for(JSON.stringify([path, role, ++instanceId]));
		let submitError = $state<string | null>(null);
		let succeeded = $state(false);
		async function send(run: () => Promise<boolean>) {
			submitError = null;
			succeeded = false;
			try {
				succeeded = await run();
			} catch (e) {
				submitError = message(e);
			}
		}
		const attributes = action.enhance((instance) =>
			action.pending > 1 ? undefined : send(() => instance.submit()),
		);
		const form = $derived.by((): FormModel<V, Data> | undefined => {
			if (!metadata.ready || metadata.error) return;
			const fields = Object.create(null) as Record<string, Field>;
			for (const meta of metadata.current) {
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
			return {
				attributes,
				optional: action.fields.optional as unknown as FormModel<V, Data>['optional'],
				fields: fields as Fields<V>,
				order: metadata.current.map((f) => f.name) as (keyof V & string)[],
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
				reset() {
					action.element?.reset();
					submitError = null;
					succeeded = false;
				},
				validate: () => action.validate({ all: true }),
			};
		});
		async function reload() {
			try {
				await metadata.refresh();
			} catch {
				/* metadata.error drives the container */
			}
		}
		return {
			path,
			...route,
			role,
			reload,
			retry: reload,
			get ready() {
				return !!form;
			},
			get form() {
				return form;
			},
			get loading() {
				return metadata.loading;
			},
			get submitting() {
				return action.pending > 0;
			},
			get error() {
				return metadata.error ? message(metadata.error) : null;
			},
			get data() {
				return form?.data;
			},
		};
	};
}
