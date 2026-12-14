import type {
    FastifyInstance,
    FastifyRequest,
    FastifyReply
} from 'fastify';

import type {Credentials} from '../models/user';
import type {AuthService} from '../services/auth.service';
import type {RedisRateLimiter} from '../services/rate-limit.service';
import {normalizeUsername} from '../utils/username';
import {
    registrationSchema,
    authenticationSchema
} from '../schemas/auth.schema';

export type AuthOperations = Pick<
    AuthService,
    'register' | 'authenticate'
>;

async function requireJson(
    request: FastifyRequest,
    reply: FastifyReply
) {
    const contentType = request.headers['content-type']
        ?.split(';')[0]
        ?.trim()
        .toLowerCase();

    if (contentType !== 'application/json') {
        return reply.code(415).send({
            error: 'Content-Type must be application/json'
        });
    }
}

export function registerAuthRoutes(
    app: FastifyInstance,
    authService: AuthOperations,
    rateLimiter?: RedisRateLimiter
) {
    app.post<{ Body: Credentials }>(
        '/users',
        {
            schema: registrationSchema,
            onRequest: async (request, reply) => {
                await rateLimiter?.enforce(
                    `register:ip:${request.ip}`,
                    20,
                    60
                );

                return requireJson(request, reply);
            }
        },
        async (request, reply) => {
            const created = await authService.register(
                request.body
            );

            if (!created) {
                return reply.code(409).send({
                    error: 'Username already exists'
                });
            }

            return reply.code(200).send({
                message: 'User created successfully'
            });
        }
    );

    app.post<{ Body: Credentials }>(
        '/auth/login',
        {
            schema: authenticationSchema,
            onRequest: async (request, reply) => {
                await rateLimiter?.enforce(
                    `login:ip:${request.ip}`,
                    60,
                    60
                );

                return requireJson(request, reply);
            },
            preHandler: async (request) => {
                const username = normalizeUsername(
                    request.body.username
                );

                await rateLimiter?.enforce(
                    `login:username:${username}`,
                    10,
                    60
                );
            }
        },
        async (request, reply) => {
            const authenticated = await authService.authenticate(
                request.body
            );

            if (!authenticated) {
                return reply.code(401).send({
                    error: 'Invalid username or password'
                });
            }

            return reply.code(200).send({
                message: 'Authentication successful'
            });
        }
    );
}