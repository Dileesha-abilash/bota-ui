import { createBotaClient } from '#lib';
import { getBotaFields, submitBotaForm } from './bota.remote';
import type { validationTree } from '../../.bota/bota.validation.generated';

export const BotaClient = createBotaClient<typeof validationTree>({
	fields: getBotaFields,
	form: submitBotaForm,
});
