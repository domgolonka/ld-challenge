export class ServiceUnavailableError extends Error {
    constructor(cause?: unknown) {
        super('Service temporarily unavailable', { cause });
        this.name = 'ServiceUnavailableError';
    }
}

export class RateLimitError extends Error {
    constructor(public readonly retryAfter: number) {
        super('Too many requests');
        this.name = 'RateLimitError';
    }
}

export class WeakPasswordError extends Error {
    constructor(public readonly reason: string) {
        super('Password does not meet security requirements');
        this.name = 'WeakPasswordError';
    }
}