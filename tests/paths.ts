import type { Path, Role, Values } from '../src/lib/types.js';
import type { validationTree } from '../.bota/bota.validation.generated.js';

type Tree = typeof validationTree;
const custom: Path<Tree> = 'users.read.getNames';
const guest: Role<Tree, 'users.read.getNames'> = 'guest';
const user: Values<Tree, 'usersTable.create', 'guest'> = {
	name: 'Ada',
	age: 30,
	email: 'ada@example.org',
};
// @ts-expect-error roles do not appear in public paths
const wrongPath: Path<Tree> = 'users.read.guest';
// @ts-expect-error role must belong to this route
const wrongRole: Role<Tree, 'usersTable.create'> = 'admin';
const wrongUser: Values<Tree, 'usersTable.create', 'student'> = {
	name: 'Ada',
	// @ts-expect-error age is a number
	age: '30',
	email: 'ada@example.org',
};

import type { BotaClient } from '../src/routes/bota.client.js';
type ActualPath = Parameters<typeof BotaClient>[0];
const routes = [
	'users.create',
	'users.read',
	'users.read.getNames',
	'usersTable.create',
	'usersTable.read',
	'post.create',
	'post.read',
] as const satisfies readonly ActualPath[];
const noExtraRoutes: Exclude<ActualPath, (typeof routes)[number]> extends never ? true : false =
	true;

type OnlyCustom = { users: { read: Pick<Tree['users']['read'], 'getNames'> } };
// @ts-expect-error a custom-only method has no direct validator
const noDirectRoute: Path<OnlyCustom> = 'users.read';
