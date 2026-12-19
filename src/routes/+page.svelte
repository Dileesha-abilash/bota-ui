<script lang="ts">
	import { BotaContainer, BotaForm } from '#lib';
	import type { PageProps } from './$types';
	import type { Field } from '#lib';
	import { BotaClient } from './bota.client';
	let { data }: PageProps = $props();
	const role = $derived(data.role);
	const client = $derived(BotaClient('usersTable.create', role));
	let second = $state(false);
</script>

<main class="mx-auto max-w-lg p-8">
	<h1 class="text-2xl font-semibold">User form preview</h1>
	<p>Validate the fields without saving a record.</p>
	<BotaContainer {client}>
		{#snippet children(form)}
			{#snippet email(field: Field<string>)}
				<input {...field.as('email')} required={field.required} autocomplete="email" />
			{/snippet}
			<BotaForm {form} overrides={{ email }}>
				{#snippet text(field)}
					<input
						{...field.as('text')}
						required={field.required}
						minlength={field.minLength}
						maxlength={field.maxLength}
						placeholder="Full name"
					/>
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
			{#if form.data}<p role="status">Validation passed.</p>{/if}
		{/snippet}
	</BotaContainer>
	<button type="button" onclick={client.reload}>Reload fields</button>
	<label><input type="checkbox" bind:checked={second} /> Show another form</label>
	{#if second}
		{@const other = BotaClient('usersTable.create', role)}
		<BotaContainer client={other}>
			{#snippet children(form)}<BotaForm {form} />{/snippet}
		</BotaContainer>
	{/if}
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
