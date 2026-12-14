import type { User } from '../models/user';
import type { buildRedisClient } from '../plugins/redis';
import { redisOperation } from '../utils/redis-operation';

type RedisClient = ReturnType<typeof buildRedisClient>;

export interface UserRepository {
    create(user: User): Promise<boolean>;
    findByUsername(username: string): Promise<User | null>;
}

export class RedisUserRepository implements UserRepository {

    constructor(private readonly redis: RedisClient) {}

    private getKey(username: string): string {
        return `user:${username}`;
    }

    async create(user: User): Promise<boolean> {
        const result = await redisOperation(() =>
            this.redis.set(
                this.getKey(user.username),
                JSON.stringify(user),
                { NX: true }
            )
        );

        return result === 'OK';
    }

    async findByUsername(username: string): Promise<User | null> {
        const value = await redisOperation(() =>
            this.redis.get(this.getKey(username))
        );

        if (value === null) {
            return null;
        }

        return JSON.parse(value) as User;
    }
}