# Bota UI

Use a Bota CMS route and role to render a SvelteKit form. The application owns its remote functions, session checks and route permissions. Bota UI supplies reusable server helpers, a headless client and two optional Svelte components.

## Try the example

Use Node 24, npm and Bun. This checkout uses the published `bota-cms@0.1.2` and its compatible ArkType 2 and Drizzle versions.

```sh
npm install
npm run dev
```

The [demo](src/routes/+page.svelte) accepts a guest name longer than ten characters. Toggle **Show another form** to try the built-in inputs beside a custom layout. Both forms share field metadata and keep separate input values. The [demo handlers](src/routes/demo.server.ts) validate without saving a record. The SQLite test writes only to an isolated in-memory database.

Run `npm run check`, `npx playwright install chromium`, `npm test` and `npm run build`. Set `CHROMIUM_PATH` to use an installed Chromium executable.

## 1. Define the remote functions in your application

Enable SvelteKit remote functions as in [vite.config.ts](vite.config.ts). See [bota.remote.ts](src/routes/bota.remote.ts) for the complete integration. Import the four helpers from `bota-ui/server` when using the package.

```ts
import { form, query, getRequestEvent } from '$app/server';
import { error, invalid } from '@sveltejs/kit';
import { createRequestSchema, resolveValidation, extractFields, executeBota } from 'bota-ui/server';
import { bota, publicTree } from './demo.server';

const schemas = createRequestSchema(publicTree);

function authorize(requested: string) {
  const role = getRequestEvent().locals.role ?? 'guest';
  if (requested !== role) error(403, 'Access denied');
  return role;
}

export const getBotaFields = query(schemas.fields, data => {
  const role = authorize(data.role);
  return extractFields(resolveValidation(publicTree, { ...data, role }));
});

export const submitBotaForm = form(schemas.form, async data => {
  const role = authorize(data.role);
  const result = await executeBota(bota, {
    table: data.table, method: data.method, customFunction: data.functionName,
    request: { role: { role }, body: data.body, optional: data.optional }
  });
  if (!result.success) {
    invalid(...result.issues.map(issue => ({ ...issue, path: ['body', ...issue.path] })));
  }
  return result.data;
});
```

Replace the demo imports with your CMS instance and the portion of the generated validation tree allowed for these operations. Apply your own session, tenant and permission checks on **both** requests. A route's presence in the generated tree alone does not establish access. Check the write schema in the CMS as well. For example, the demo removes the generated ID and rejects undeclared properties for both metadata and submission.

- `schemas.fields` checks table, method, optional function name and role together. `resolveValidation` looks up a single validator using own properties.
- `extractFields` converts the selected validator to plain field descriptions on demand. Only return fields the caller may see. Request-dependent validators may require your own metadata provider.
- `schemas.form` decodes the SvelteKit form instance key, validates the route and separates `body` from the optional, application-defined `optional` object. The key and all form fields are untrusted. Use the authenticated role when calling the CMS.
- `executeBota` resolves the CMS hooks, runs the validator on the body, passes transformed values to the handler and awaits the success hook. Validation failures return issues. Exceptions from validation or execution run the error hook and propagate. Return only serializable data the caller may see.

For an HTTP endpoint, validate the JSON envelope yourself and call the same server helpers with the authenticated request. The bundled client adapter targets SvelteKit remote queries and forms.

## 2. Export one client

```ts
// bota.client.ts
import { createBotaClient } from 'bota-ui';
import { getBotaFields, submitBotaForm } from './bota.remote';
import type { publicTree } from './demo.server';

export const BotaClient = createBotaClient<typeof publicTree>({
  fields: getBotaFields,
  form: submitBotaForm
});
```

The type-only import keeps the runtime validators on the server. Use `table.method` or `table.method.functionName`, for example `BotaClient('users.read.getNames', 'guest')`.

## 3. Render a form

```svelte
<script lang="ts">
  import { BotaContainer, BotaForm } from 'bota-ui';
  import { BotaClient } from './bota.client';
  const client = BotaClient('usersTable.create', 'guest');
</script>

<BotaContainer {client}>
  {#snippet children(form)}
    <BotaForm {form} />
  {/snippet}
</BotaContainer>
```

Use Svelte conditions such as `{#if client.role === 'student'}` for custom views. Override `loading()` and `error(message, retry)` on the container. Retry refreshes metadata without submitting the form.

SvelteKit shares an active field query by its arguments. Each client uses its own remote form instance. When the role changes, construct a new client as shown on the demo page. If permissions vary within a role, pass a non-secret scope identifier as the third argument. Change it when the session, tenant or permissions change and discard the previous form. Avoid putting secrets in query arguments. No additional registry or persistent cache is generated.

## 4. Customize only what changes

Inside the container's children snippet, a field override takes priority over a kind snippet and then the default input. Keep labels and errors in the automatic renderer. Include every required field in a custom layout.

```svelte
{#snippet email(field: import('bota-ui').Field<string>)}
  <input {...field.as('email')} required={field.required} />
{/snippet}

<BotaForm {form} overrides={{ email }}>
  {#snippet text(field)}
    <input {...field.as('text')} required={field.required}
      minlength={field.minLength} maxlength={field.maxLength} />
  {/snippet}
  {#snippet layout(field, submit)}
    {@render field('name')}
    <div class="row">
      {@render field('email')}
      {@render field('age')}
    </div>
    {@render submit()}
  {/snippet}
  {#snippet submit(state)}
    <button disabled={state.submitting}>Save</button>
  {/snippet}
</BotaForm>
```

Flat strings, numbers, booleans and string enums are supported. ArkType `string > 10` becomes `minLength: 11`. The built-in input applies that constraint automatically. Custom inputs choose which attributes to forward. Exclusive numeric bounds remain server-enforced. Nested input objects and arbitrary transforms require custom handling.

## Headless access and extra parameters

Once `client.form` is available, spread `form.attributes` onto a form element and use `form.fields.name.as('text')` for an input. Read `field.issues()`, `form.issues`, `form.error`, `form.submitting` and `form.data` reactively. Use `form.submit()`, `form.reset()`, `form.validate()` or `client.reload()` as needed.

An application can opt into extra parameter names through `form.optional.someKey.as('text')`. They arrive in `data.optional`, separately from validated body fields. Names are unrestricted. Validate their values in your application before use. Bota UI assigns no search, filter or pagination behavior to them.
