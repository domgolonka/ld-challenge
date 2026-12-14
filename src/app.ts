import Fastify from 'fastify';

export function buildApp() {
    const app = Fastify({
        logger: true,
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

    return app;
}