import type {FastifyInstance} from 'fastify';

import {
    RateLimitError,
    ServiceUnavailableError,
    WeakPasswordError
} from '../errors/app.errors';

export function registerErrorHandler(app: FastifyInstance) {

    app.setErrorHandler((error, request, reply) => {

        if (error instanceof RateLimitError) {
            return reply
                .header('Retry-After', error.retryAfter)
                .code(429)
                .send({
                    error: 'Too many requests'
                });
        }

        if (error instanceof ServiceUnavailableError) {

            request.log.error('Redis operation failed');

            return reply.code(503).send({
                error: 'Service temporarily unavailable'
            });
        }

        if (error instanceof WeakPasswordError) {
            return reply.code(400).send({
                error: 'Please choose a less common password'
            });
        }

        if (error instanceof Error) {

            if ('validation' in error && error.validation) {
                return reply.code(400).send({
                    error: 'Invalid request data'
                });
            }

            if ('statusCode' in error) {

                switch (error.statusCode) {

                    case 400:
                        return reply.code(400).send({
                            error: 'Invalid request'
                        });

                    case 413:
                        return reply.code(413).send({
                            error: 'Request body too large'
                        });

                    case 415:
                        return reply.code(415).send({
                            error: 'Unsupported media type'
                        });
                }
            }
        }

        request.log.error('Unexpected request failure');

        return reply.code(500).send({
            error: 'Internal server error'
        });
    });
}