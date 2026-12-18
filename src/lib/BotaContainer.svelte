<script lang="ts" generics="R extends string, F">
	import type { Snippet } from 'svelte';
	import { untrack } from 'svelte';

	type Client = {
		readonly form: F | undefined;
		readonly error: string | null;
		readonly role: R | undefined;
		load(role: R): Promise<void>;
	};
	let {
		client,
		role,
		children,
		loading,
		error,
	}: {
		client: Client;
		role: NoInfer<R>;
		children: Snippet<[F]>;
		loading?: Snippet;
		error?: Snippet<[string, () => void]>;
	} = $props();

	$effect(() => {
		const target = client,
			selected = role;
		untrack(() => {
			if (target.role !== selected) void target.load(selected);
		});
	});
	function retry() {
		void client.load(role);
	}
</script>

{#if client.role === role && client.error !== null}
	{#if error}
		{@render error(client.error, retry)}
	{:else}
		<p role="alert">{client.error}</p>
		<button type="button" onclick={retry}>Retry</button>
	{/if}
{:else if client.role === role && client.form !== undefined}
	{@render children(client.form)}
{:else if loading}
	{@render loading()}
{:else}
	<p role="status">Loading…</p>
{/if}
