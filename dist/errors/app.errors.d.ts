export declare class ServiceUnavailableError extends Error {
    constructor(cause?: unknown);
}
export declare class RateLimitError extends Error {
    readonly retryAfter: number;
    constructor(retryAfter: number);
}
export declare class WeakPasswordError extends Error {
    readonly reason: string;
    constructor(reason: string);
}
//# sourceMappingURL=app.errors.d.ts.map