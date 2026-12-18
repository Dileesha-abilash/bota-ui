import "bota-cms";

declare module "bota-cms" {
    interface BotaRegistry {
        "validation"?: { readonly __botaKind: "validation" };
        "handler"?: { readonly __botaKind: "handler" };
        "onSuccess"?: (args: Awaited<unknown>) => void;
        "onError"?: (args: Error) => void;
        "usersTable"?: {
                "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                ;
                "handler"?: (args: unknown) => unknown
                ;
                "onSuccess"?: (args: Awaited<unknown>) => void
                ;
                "onError"?: (args: Error) => void
                ;
                "create"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } })
                    ;
                    "handler"?: (args: { name: string; age: number; email: string; id?: number | undefined; }) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<any>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } })
                        ;
                        "handler"?: (args: { name: string; age: number; email: string; id?: number | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { name: string; age: number; email: string; id?: number | undefined; } })
                        ;
                        "handler"?: (args: { name: string; age: number; email: string; id?: number | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                }
                ;
                "read"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                    ;
                    "handler"?: (args: {}) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<{ id: number; name: string; age: number; email: string; }[]>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string; age: number; email: string; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string; age: number; email: string; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                }
                ;
            };
        "users"?: {
                "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                ;
                "handler"?: (args: unknown) => unknown
                ;
                "onSuccess"?: (args: Awaited<unknown>) => void
                ;
                "onError"?: (args: Error) => void
                ;
                "create"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                    ;
                    "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<any>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                        ;
                        "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                        ;
                        "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                }
                ;
                "read"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                    ;
                    "handler"?: (args: {}) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "getNames"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                        "getNames"?: {
                            "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                            ;
                            "handler"?: (args: {}) => unknown
                            ;
                            "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                            ;
                            "onError"?: (args: Error) => void
                            ;
                        }
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                        "getNames"?: {
                            "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                            ;
                            "handler"?: (args: {}) => unknown
                            ;
                            "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                            ;
                            "onError"?: (args: Error) => void
                            ;
                        }
                        ;
                    }
                    ;
                }
                ;
            };
        "post"?: {
                "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                ;
                "handler"?: (args: unknown) => unknown
                ;
                "onSuccess"?: (args: Awaited<unknown>) => void
                ;
                "onError"?: (args: Error) => void
                ;
                "create"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                    ;
                    "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<any>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                        ;
                        "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: { id?: number | undefined; name?: string | null | undefined; } }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: { id?: number | undefined; name?: string | null | undefined; } })
                        ;
                        "handler"?: (args: { id?: number | undefined; name?: string | null | undefined; }) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<any>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                }
                ;
                "read"?: {
                    "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                    ;
                    "handler"?: (args: {}) => unknown
                    ;
                    "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                    ;
                    "onError"?: (args: Error) => void
                    ;
                    "student"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                    "guest"?: {
                        "validation"?: (Function & { readonly "~standard": { readonly vendor: string }; readonly infer: unknown }) | ((args: import("bota-cms").BotaRequest) => { (data: unknown): unknown; readonly infer: unknown })
                        ;
                        "handler"?: (args: {}) => unknown
                        ;
                        "onSuccess"?: (args: Awaited<{ id: number; name: string | null; }[]>) => void
                        ;
                        "onError"?: (args: Error) => void
                        ;
                    }
                    ;
                }
                ;
            };
    }
}
