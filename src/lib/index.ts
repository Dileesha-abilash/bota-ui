import { botaRemoteForm } from "./bota/custom-remote.remote";
import { bota } from '../../bota.config'
import { json } from "@sveltejs/kit";

// Reexport your entry components here
export function BotaClient(path: string) {
    const paths = path.split(".")
    const table = paths[0]
    const method = paths[1]
    const customFunction = paths[2]
    // bota.api({table:""})
    const l = bota.api({ table: "users", method: "create", request: { body: "pasta", role: { role: "guest" } } })
    console.log(l)
    return json({ working: true })
}