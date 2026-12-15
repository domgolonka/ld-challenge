"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisRateLimiter = void 0;
const redis_operation_1 = require("../utils/redis-operation");
const app_errors_1 = require("../errors/app.errors");
const RATE_LIMIT_SCRIPT = `
    local count = redis.call('INCR', KEYS[1])
    local ttl = redis.call('TTL', KEYS[1])

    if count == 1 or ttl < 0 then
        redis.call('EXPIRE', KEYS[1], ARGV[1])
    end

    if count > tonumber(ARGV[2]) then
        return math.max(1, redis.call('TTL', KEYS[1]))
    end

    return 0
`;
class RedisRateLimiter {
    redis;
    prefix;
    constructor(redis, prefix = 'rate-limit') {
        this.redis = redis;
        this.prefix = prefix;
    }
    async enforce(identifier, maxRequests, windowSeconds) {
        const result = await (0, redis_operation_1.redisOperation)(() => this.redis.eval(RATE_LIMIT_SCRIPT, {
            keys: [`${this.prefix}:${identifier}`],
            arguments: [
                String(windowSeconds),
                String(maxRequests)
            ]
        }));
        if (typeof result !== 'number') {
            throw new Error('Unexpected rate limit result');
        }
        if (result > 0) {
            throw new app_errors_1.RateLimitError(result);
        }
    }
}
exports.RedisRateLimiter = RedisRateLimiter;
//# sourceMappingURL=rate-limit.service.js.map