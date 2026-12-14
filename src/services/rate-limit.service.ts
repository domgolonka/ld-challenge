import type { buildRedisClient } from '../plugins/redis';
import { redisOperation } from '../utils/redis-operation';
import { RateLimitError } from '../errors/app.errors';

type RedisClient = ReturnType<typeof buildRedisClient>;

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

export class RedisRateLimiter {

    constructor(
        private readonly redis: RedisClient,
        private readonly prefix = 'rate-limit'
    ) {}

    async enforce(
        identifier: string,
        maxRequests: number,
        windowSeconds: number
    ): Promise<void> {

        const result = await redisOperation(() =>
            this.redis.eval(RATE_LIMIT_SCRIPT, {
                keys: [`${this.prefix}:${identifier}`],
                arguments: [
                    String(windowSeconds),
                    String(maxRequests)
                ]
            })
        );

        if (typeof result !== 'number') {
            throw new Error('Unexpected rate limit result');
        }

        if (result > 0) {
            throw new RateLimitError(result);
        }
    }
}