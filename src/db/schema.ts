import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users_table", {
    id: int().primaryKey({ autoIncrement: true }),
    name: text().notNull(),
    age: int().notNull(),
    email: text().notNull().unique(),
});


export const pasta = sqliteTable("pasta", {
    id: int().primaryKey({ autoIncrement: true }),
    name: text()
})
export const users = sqliteTable("users", {
    id: int().primaryKey({ autoIncrement: true }),
    name: text()
})
export const post = sqliteTable("post", {
    id: int().primaryKey({ autoIncrement: true }),
    name: text()
})