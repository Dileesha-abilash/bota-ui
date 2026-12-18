import { form } from "$app/server";
import { type } from "arktype";

const formRequest = type({
    table: "string",
    method: "string"
});

export const botaRemoteForm = form(
    formRequest,
    async (data) => {
        console.log(data);
    }
);