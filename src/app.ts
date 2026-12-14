import Fastify from 'fastify';
import { registerErrorHandler } from './utils/error-handler';
import {
    registerAuthRoutes,
    type AuthOperations
} from './routes/auth.routes';

export function buildApp(authService: AuthOperations) {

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

    registerErrorHandler(app);
    registerAuthRoutes(app, authService);

    return app;
}