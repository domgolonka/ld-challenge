"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_crypto_1 = require("node:crypto");
const app_1 = require("./app");
const env_1 = require("./config/env");
const redis_1 = require("./plugins/redis");
const rate_limit_service_1 = require("./services/rate-limit.service");
const users_repository_1 = require("./repositories/users.repository");
const password_service_1 = require("./services/password.service");
const auth_service_1 = require("./services/auth.service");
async function start() {
    const redis = (0, redis_1.buildRedisClient)();
    const userRepository = new users_repository_1.RedisUserRepository(redis);
    const passwordService = new password_service_1.PasswordService();
    const dummyPasswordHash = await passwordService.hash((0, node_crypto_1.randomBytes)(32).toString('hex'));
    const authService = new auth_service_1.AuthService(userRepository, passwordService, dummyPasswordHash);
    const rateLimiter = new rate_limit_service_1.RedisRateLimiter(redis);
    const app = (0, app_1.buildApp)(authService, rateLimiter);
    redis.on('error', () => {
        app.log.error('Redis connection error');
    });
    app.addHook('onClose', async () => {
        if (redis.isOpen) {
            await redis.close();
        }
    });
    try {
        await redis.connect();
        app.log.info('Redis connected');
        await app.listen({
            port: env_1.config.port,
            host: env_1.config.host
        });
        const shutdown = async () => {
            await app.close();
        };
        process.once('SIGINT', () => {
            void shutdown().catch(() => {
                process.exitCode = 1;
            });
        });
        process.once('SIGTERM', () => {
            void shutdown().catch(() => {
                process.exitCode = 1;
            });
        });
    }
    catch (error) {
        await app.close();
        throw error;
    }
}
void start().catch(() => {
    console.error('Application failed to start');
    process.exitCode = 1;
});
//# sourceMappingURL=server.js.map