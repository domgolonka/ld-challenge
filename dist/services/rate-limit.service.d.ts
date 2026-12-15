import type { buildRedisClient } from '../plugins/redis';
type RedisClient = ReturnType<typeof buildRedisClient>;
export declare class RedisRateLimiter {
    private readonly redis;
    private readonly prefix;
    constructor(redis: RedisClient, prefix?: string);
    enforce(identifier: string, maxRequests: number, windowSeconds: number): Promise<void>;
}
export {};
//# sourceMappingURL=rate-limit.service.d.ts.map