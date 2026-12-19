<script lang="ts" generics="F">
	import type { Snippet } from 'svelte';
	let {
		client,
		children,
		loading,
		error,
	}: {
		client: { readonly form: F | undefined; readonly error: string | null; retry: () => void };
		children: Snippet<[F]>;
		loading?: Snippet;
		error?: Snippet<[string, () => void]>;
	} = $props();
	function retry() {
		client.retry();
	}
</script>

{#if client.error !== null}
	{#if error}
		{@render error(client.error, retry)}
	{:else}
		<p role="alert">{client.error}</p>
		<button type="button" onclick={retry}>Retry</button>
	{/if}
{:else if client.form !== undefined}
	{@render children(client.form)}
{:else if loading}
	{@render loading()}
{:else}
	<p role="status">Loading…</p>
{/if}
