"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRedisClient = buildRedisClient;
const redis_1 = require("redis");
const env_1 = require("../config/env");
function buildRedisClient() {
    return (0, redis_1.createClient)({
        url: env_1.config.redisUrl,
        disableOfflineQueue: true,
        socket: {
            connectTimeout: 5000,
            reconnectStrategy: false
        }
    });
}
//# sourceMappingURL=redis.js.map