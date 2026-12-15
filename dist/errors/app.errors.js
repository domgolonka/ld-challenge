"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeakPasswordError = exports.RateLimitError = exports.ServiceUnavailableError = void 0;
class ServiceUnavailableError extends Error {
    constructor(cause) {
        super('Service temporarily unavailable', { cause });
        this.name = 'ServiceUnavailableError';
    }
}
exports.ServiceUnavailableError = ServiceUnavailableError;
class RateLimitError extends Error {
    retryAfter;
    constructor(retryAfter) {
        super('Too many requests');
        this.retryAfter = retryAfter;
        this.name = 'RateLimitError';
    }
}
exports.RateLimitError = RateLimitError;
class WeakPasswordError extends Error {
    reason;
    constructor(reason) {
        super('Password does not meet security requirements');
        this.reason = reason;
        this.name = 'WeakPasswordError';
    }
}
exports.WeakPasswordError = WeakPasswordError;
//# sourceMappingURL=app.errors.js.map