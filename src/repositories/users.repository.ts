import type { User } from '../models/user';
import type { buildRedisClient } from '../plugins/redis';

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
        // TODO: create a user in redis
        throw new Error('Not implemented');
    }

    async findByUsername(username: string): Promise<User | null> {
        // TODO: Retrieve and deserialize the user
        throw new Error('Not implemented');
    }
}