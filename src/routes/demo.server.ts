import { defineBota } from 'bota-cms';
import { validationTree } from '../../.bota/bota.validation.generated';

// Keep this public demo independent of the application's database.
// Scope the generated validators once to the inputs these demo handlers accept.
const create = validationTree.usersTable.create;
const guest = create.guest.omit('id').merge({ name: 'string > 10' }).onUndeclaredKey('reject');
const student = create.student.omit('id').onUndeclaredKey('reject');
export const publicTree = {
	usersTable: { create: { guest, student } },
	users: { read: { getNames: validationTree.users.read.getNames } },
};
export const bota = defineBota(
	{
		tables: ['usersTable', 'users'],
		methods: ['create', 'read'],
		roles: ['guest', 'student'],
		defaultRole: 'guest',
		functions: [{ name: 'getNames', tables: ['users'], methods: ['read'] }],
	},
	{
		usersTable: {
			create: {
				guest: { validation: guest },
				student: { validation: student },
				handler() {
					return { valid: true };
				},
			},
		},
		users: {
			read: {
				getNames: {
					validation: publicTree.users.read.getNames.guest,
					handler() {
						return ['Ada', 'Grace'];
					},
				},
			},
		},
	},
);
