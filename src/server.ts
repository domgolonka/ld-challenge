import {buildApp} from './app';
import {config} from './config/env';
import {buildRedisClient} from './plugins/redis';

async function start() {
    const app = buildApp();
    const redis = buildRedisClient();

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
            port: config.port,
            host: config.host
        });

        const shutdown = async () => {
            await app.close();
        };

        process.once('SIGINT', shutdown);
        process.once('SIGTERM', shutdown);

    } catch (error) {
        app.log.error(error);
        await app.close();
        process.exit(1);
    }
}

void start();