<script lang="ts">
	import { BotaContainer, BotaForm } from '#lib';
	import type { PageProps } from './$types';
	import { BotaClient } from './bota.client';
	let { data }: PageProps = $props();
	const role = $derived(data.role);
	const client = $derived(BotaClient('usersTable.create', role));
</script>

<main class="mx-auto max-w-lg p-8">
	<h1 class="text-2xl font-semibold">{client.path}</h1>
	<BotaContainer {client}>
		{#snippet children(form)}
			<BotaForm {form}>
				{#snippet text(field)}
					<input
						{...field.as(field.name === 'email' ? 'email' : 'text')}
						required={field.required}
						minlength={field.minLength}
						maxlength={field.maxLength}
					/>
				{/snippet}
			</BotaForm>
			{#if form.data !== undefined}<p role="status">Request completed.</p>{/if}
		{/snippet}
	</BotaContainer>
	<button type="button" onclick={client.reload}>Reload fields</button>
</main>

<style>
	main :global(form) {
		display: grid;
		gap: 1rem;
		margin-block: 1rem;
	}
	main :global(label) {
		display: grid;
		gap: 0.3rem;
		text-transform: capitalize;
	}
	main :global(input) {
		border-radius: 0.4rem;
	}
	main :global(button) {
		background: #155e55;
		color: white;
		padding: 0.65rem 1rem;
		border-radius: 0.4rem;
	}
	main :global([role='alert']) {
		color: #a21515;
	}
</style>
