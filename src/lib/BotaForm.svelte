<script lang="ts" generics="V, D">
	import type { Snippet } from 'svelte';
	import type { Field, FormModel } from './types.js';
	type Key = keyof V & string;
	type Props = {
		form: FormModel<V, D>;
		layout?: Snippet<[Snippet<[Key]>, Snippet]>;
		overrides?: { [K in Key]?: Snippet<[Field<V[K]>]> };
		text?: Snippet<[Field<string>]>;
		number?: Snippet<[Field<number>]>;
		checkbox?: Snippet<[Field<boolean>]>;
		submit?: Snippet<[FormModel<V, D>]>;
	};
	let { form, layout, overrides, text, number, checkbox, submit }: Props = $props();
</script>

{#snippet renderField(key: Key)}
	{@const field = form.fields[key] as Field}
	{@const override = overrides?.[key]}
	<div>
		<label>
			<span>{field.name}</span>
			{#if override}
				{@render override(form.fields[key])}
			{:else if field.kind === 'text' && text}
				{@render text(field as Field<string>)}
			{:else if field.kind === 'number' && number}
				{@render number(field as Field<number>)}
			{:else if field.kind === 'checkbox' && checkbox}
				{@render checkbox(field as Field<boolean>)}
			{:else if field.kind === 'select'}
				<select {...field.as('select')} required={field.required}>
					{#each field.options ?? [] as value}<option {value}>{value}</option>{/each}
				</select>
			{:else}
				<input
					{...field.as(field.kind)}
					minlength={field.minLength}
					maxlength={field.maxLength}
					min={field.min}
					max={field.max}
					step={field.step}
					required={field.required && field.kind !== 'checkbox'}
				/>
			{/if}
		</label>
		{#each field.issues() ?? [] as issue}
			<p role="alert">{issue.message}</p>
		{/each}
	</div>
{/snippet}

{#snippet renderSubmit()}
	{#if submit}
		{@render submit(form)}
	{:else}
		<button type="submit" disabled={form.submitting}>
			{form.submitting ? 'Submitting…' : 'Submit'}
		</button>
	{/if}
{/snippet}

<form {...form.attributes}>
	{#if layout}
		{@render layout(renderField, renderSubmit)}
	{:else}
		{#each form.order as key}
			{@render renderField(key)}
		{/each}
		{@render renderSubmit()}
	{/if}
	{#each form.issues as message}<p role="alert">{message}</p>{/each}
	{#if form.error}<p role="alert">{form.error}</p>{/if}
</form>
