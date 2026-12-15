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

interface RateLimit {
    readonly maxRequests: number;
    readonly windowSeconds: number;
}

// Login is limited per (username, IP) so a failing client only locks itself
// out. The per-username cap across all IPs is deliberately much looser: it
// slows distributed guessing without letting a single client lock out a
// victim. A determined multi-IP attacker can still trigger it.
const RATE_LIMITS = {
    registerPerIp: {maxRequests: 20, windowSeconds: 60},
    loginPerIp: {maxRequests: 60, windowSeconds: 60},
    loginPerUsernameAndIp: {maxRequests: 10, windowSeconds: 60},
    loginPerUsername: {maxRequests: 100, windowSeconds: 60}
} as const satisfies Record<string, RateLimit>;

async function enforceLimit(
    rateLimiter: RedisRateLimiter | undefined,
    key: string,
    limit: RateLimit
): Promise<void> {
    await rateLimiter?.enforce(key, limit.maxRequests, limit.windowSeconds);
}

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
                await enforceLimit(
                    rateLimiter,
                    `register:ip:${request.ip}`,
                    RATE_LIMITS.registerPerIp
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
                await enforceLimit(
                    rateLimiter,
                    `login:ip:${request.ip}`,
                    RATE_LIMITS.loginPerIp
                );

                return requireJson(request, reply);
            },
            preHandler: async (request) => {
                const username = normalizeUsername(
                    request.body.username
                );

                await enforceLimit(
                    rateLimiter,
                    `login:username-ip:${username}:${request.ip}`,
                    RATE_LIMITS.loginPerUsernameAndIp
                );

                await enforceLimit(
                    rateLimiter,
                    `login:username:${username}`,
                    RATE_LIMITS.loginPerUsername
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