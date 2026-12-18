import {
    defineBota,
    defineBotaFunctions,
    defineBotaTables,
    forbidden,
    type Method,
} from "bota-cms";

import * as schema from "./src/db/schema";
import { db } from "./src/db";
import { type } from "arktype";

const methods = [
    "create",
    "read",
] as const satisfies readonly Method[];

const tables = defineBotaTables(schema)
    .exclude(["pasta"])


const {
    defaultValidation,
    defaultHandler,
    defaultCreate,
    defaultRead,
    defaultUpdate,
    defaultDelete,
} = defineBotaFunctions(db, schema, methods);

export const bota = defineBota(
    {
        tables,
        methods,
        roles: ["student", "guest"],
        defaultRole: "guest",
        functions: [
            {
                name: "getNames",
                methods: ["read"],
                tables: ["users"],
            },
        ],
    },
    {
        validation: defaultValidation,
        handler: defaultHandler,
        onSuccess(args) { },
        onError(args) { },
        post: {
            create: {
                handler: forbidden
            },
        },
    },
);