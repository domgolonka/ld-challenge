"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisUserRepository = void 0;
const redis_operation_1 = require("../utils/redis-operation");
class RedisUserRepository {
    redis;
    constructor(redis) {
        this.redis = redis;
    }
    getKey(username) {
        return `user:${username}`;
    }
    async create(user) {
        const result = await (0, redis_operation_1.redisOperation)(() => this.redis.set(this.getKey(user.username), JSON.stringify(user), { NX: true }));
        return result === 'OK';
    }
    async findByUsername(username) {
        const value = await (0, redis_operation_1.redisOperation)(() => this.redis.get(this.getKey(username)));
        if (value === null) {
            return null;
        }
        return JSON.parse(value);
    }
}
exports.RedisUserRepository = RedisUserRepository;
//# sourceMappingURL=users.repository.js.map