<script lang="ts">
	import { BotaContainer, BotaForm, createBotaClient } from '#lib';
	import type { PageProps } from './$types';
	import type { Field } from '#lib';
	import { describe, preview, type DemoTree } from './form.remote';

	const BotaClient = createBotaClient<DemoTree, { valid: boolean }>({
		describe,
		action: preview,
	});
	const client = BotaClient('usersTable.create');
	let { data }: PageProps = $props();
</script>

<main class="mx-auto max-w-lg p-8">
	<h1 class="text-2xl font-semibold">User form preview</h1>
	<p>Validate the fields without saving a record.</p>
	<BotaContainer {client} role={data.role}>
		{#snippet children(form)}
			{#snippet email(field: Field<string>)}
				<input {...field.as('email')} required={field.required} autocomplete="email" />
			{/snippet}
			<BotaForm {form} overrides={{ email }}>
				{#snippet text(field)}
					<input {...field.as('text')} required={field.required} placeholder="Full name" />
				{/snippet}
				{#snippet layout(field, submit)}
					<div class="grid gap-4 py-4">
						{@render field('name')}
						{@render field('email')}
						{@render field('age')}
						{@render submit()}
					</div>
				{/snippet}
			</BotaForm>
			{#if form.data?.valid}<p role="status">Validation passed.</p>{/if}
		{/snippet}
	</BotaContainer>
</main>

<style>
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
