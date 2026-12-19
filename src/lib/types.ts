import type { RemoteForm, RemoteFormField, RemoteQuery } from '$app/server';

type Keys<T> = keyof T & string;
type Roles<T> = { [R in Keys<T>]: T[R] extends { infer: unknown } ? R : never }[Keys<T>];
type Entry<P extends string, T> = [Roles<T>] extends [never] ? never : { path: P; node: T };
type Routes<T> = {
	[A in Keys<T>]: {
		[M in Keys<T[A]>]:
			| Entry<`${A}.${M}`, T[A][M]>
			| {
					[F in Exclude<Keys<T[A][M]>, Roles<T[A][M]>>]: Entry<`${A}.${M}.${F}`, T[A][M][F]>;
			  }[Exclude<Keys<T[A][M]>, Roles<T[A][M]>>];
	}[Keys<T[A]>];
}[Keys<T>];
export type Path<T> = Routes<T>['path'];
export type Route<T, P extends string> = Extract<Routes<T>, { path: P }>['node'];
export type Role<T, P extends string> = Roles<Route<T, P>>;
type Input<T> = T extends { inferIn: infer I } ? I : T extends { infer: infer I } ? I : never;
export type Values<T, P extends string, R extends string> = Input<
	Route<T, P>[R & keyof Route<T, P>]
>;

export type FieldInfo = {
	name: string;
	kind: 'text' | 'number' | 'checkbox' | 'select';
	required: boolean;
	nullable: boolean;
	minLength?: number;
	maxLength?: number;
	min?: number;
	max?: number;
	exclusiveMin?: number;
	exclusiveMax?: number;
	step?: 1 | 'any';
	options?: string[];
};
export type Field<V = string | number | boolean> = FieldInfo &
	RemoteFormField<Extract<NonNullable<V>, string | number | boolean>>;
export type Fields<V> = { [K in keyof V]-?: Field<V[K]> };
export type RequestKey = {
	table: string;
	method: string;
	functionName?: string;
	role: string;
	scope?: string;
};
export type Payload = {
	id: string;
	body?: Record<string, string | number | boolean | undefined>;
	optional?: Record<string, string | number | boolean | undefined>;
};
export type Adapter<D> = {
	fields: (request: RequestKey) => RemoteQuery<FieldInfo[]>;
	form: RemoteForm<Payload, D>;
};
export type FormModel<V, D = unknown> = {
	optional: Record<string, RemoteFormField<string | number | boolean>>;
	fields: Fields<V>;
	order: (keyof V & string)[];
	attributes: ReturnType<Adapter<D>['form']['enhance']>;
	readonly submitting: boolean;
	readonly error: string | null;
	readonly issues: string[];
	readonly data: D | undefined;
	submit: () => Promise<void>;
	reset: () => void;
	validate: () => Promise<void>;
};
