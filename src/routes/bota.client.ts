import { createBotaClient } from '#lib';
import { getBotaFields, submitBotaForm } from './bota.remote';
import type { publicTree } from './demo.server';

export const BotaClient = createBotaClient<typeof publicTree>({
	fields: getBotaFields,
	form: submitBotaForm,
});
