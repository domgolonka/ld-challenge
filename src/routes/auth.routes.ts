import type {
    FastifyInstance,
    FastifyRequest,
    FastifyReply
} from 'fastify';

import type { Credentials } from '../models/user';
import type { AuthService } from '../services/auth.service';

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
    authService: AuthOperations
) {
    app.post<{ Body: Credentials }>(
        '/users',
        {
            schema: registrationSchema,
            onRequest: requireJson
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
            onRequest: requireJson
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