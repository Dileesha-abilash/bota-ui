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
