import type { User } from '../models/user';
import type { buildRedisClient } from '../plugins/redis';
type RedisClient = ReturnType<typeof buildRedisClient>;
export interface UserRepository {
    create(user: User): Promise<boolean>;
    findByUsername(username: string): Promise<User | null>;
}
export declare class RedisUserRepository implements UserRepository {
    private readonly redis;
    constructor(redis: RedisClient);
    private getKey;
    create(user: User): Promise<boolean>;
    findByUsername(username: string): Promise<User | null>;
}
export {};
//# sourceMappingURL=users.repository.d.ts.map