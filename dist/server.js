"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
const redis_1 = require("./plugins/redis");
async function start() {
    const app = (0, app_1.buildApp)();
    const redis = (0, redis_1.buildRedisClient)();
    redis.on('error', (error) => {
        app.log.error(error, 'Redis error');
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
        process.once('SIGINT', shutdown);
        process.once('SIGTERM', shutdown);
    }
    catch (error) {
        app.log.error(error);
        await app.close();
        process.exit(1);
    }
}
void start();
//# sourceMappingURL=server.js.map