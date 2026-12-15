import {randomBytes} from 'node:crypto';

import {buildApp} from './app';
import {config} from './config/env';
import {buildRedisClient} from './plugins/redis';
import {RedisRateLimiter} from './services/rate-limit.service';

import {
    RedisUserRepository
} from './repositories/users.repository';

import {PasswordService} from './services/password.service';
import {AuthService} from './services/auth.service';

async function start() {

    const redis = buildRedisClient();

    const userRepository = new RedisUserRepository(redis);

    const passwordService = new PasswordService();

    const dummyPasswordHash = await passwordService.hash(
        randomBytes(32).toString('hex')
    );

    const authService = new AuthService(
        userRepository,
        passwordService,
        dummyPasswordHash
    );

    const rateLimiter = new RedisRateLimiter(redis);
    const app = buildApp(authService, rateLimiter);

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
            port: config.port,
            host: config.host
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

    } catch (error) {
        await app.close();
        throw error;
    }
}

void start().catch(() => {
    console.error('Application failed to start');
    process.exitCode = 1;
});