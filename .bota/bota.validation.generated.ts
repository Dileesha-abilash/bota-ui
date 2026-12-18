import { type } from "arktype";
import { createInsertSchema, createUpdateSchema } from "drizzle-orm/arktype";
import * as schema0 from "../src/db/schema";

export const validationTree = {
        "usersTable": {
            "create": {
                "student": createInsertSchema(schema0["usersTable"]),
                "guest": createInsertSchema(schema0["usersTable"]),
            }
            ,
            "read": {
                "student": type({ "+": "reject" }),
                "guest": type({ "+": "reject" }),
            }
            ,
        }
        ,
        "users": {
            "create": {
                "student": createInsertSchema(schema0["users"]),
                "guest": createInsertSchema(schema0["users"]),
            }
            ,
            "read": {
                "student": type({ "+": "reject" }),
                "guest": type({ "+": "reject" }),
                "getNames": {
                    "student": type({ "+": "reject" }),
                    "guest": type({ "+": "reject" }),
                }
                ,
            }
            ,
        }
        ,
        "post": {
            "create": {
                "student": type({"id?":["undefined","|","number"],"name?":[["undefined","|","null"],"|","string"]}),
                "guest": type({"id?":["undefined","|","number"],"name?":[["undefined","|","null"],"|","string"]}),
            }
            ,
            "read": {
                "student": type({ "+": "reject" }),
                "guest": type({ "+": "reject" }),
            }
            ,
        }
        ,
    };
