import Fastify from 'fastify';
import {
    registerErrorHandler,
    registerNotFoundHandler
} from './utils/error-handler';
import {
    registerAuthRoutes,
    type AuthOperations
} from './routes/auth.routes';

import type {RedisRateLimiter} from './services/rate-limit.service';

export function buildApp(authService: AuthOperations, rateLimiter?: RedisRateLimiter) {

    const app = Fastify({
        logger: {
            level: process.env.LOG_LEVEL ?? 'info',
            redact: [
                'req.headers.authorization',
                'req.headers.cookie',
                'req.body.password'
            ]
        },
        bodyLimit: 8192,
        ajv: {
            customOptions: {
                coerceTypes: false,
                removeAdditional: false
            }
        }
    });

    app.get('/health', async () => {
        return {
            status: 'ok'
        };
    });

    app.addHook('onSend', async (request, reply, payload) => {
        reply.header('Cache-Control', 'no-store');

        return payload;
    });

    registerErrorHandler(app);
    registerNotFoundHandler(app);
    registerAuthRoutes(app, authService, rateLimiter);

    return app;
}