import { BotaClient } from "#lib";
import type { RequestHandler } from "@sveltejs/kit";

export const GET: RequestHandler = async () => {
    BotaClient("")

    return new Response();
};