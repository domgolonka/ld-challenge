"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAuthRoutes = registerAuthRoutes;
const username_1 = require("../utils/username");
const auth_schema_1 = require("../schemas/auth.schema");
// Login is limited per (username, IP) so a failing client only locks itself
// out. The per-username cap across all IPs is deliberately much looser: it
// slows distributed guessing without letting a single client lock out a
// victim. A determined multi-IP attacker can still trigger it.
const RATE_LIMITS = {
    registerPerIp: { maxRequests: 20, windowSeconds: 60 },
    loginPerIp: { maxRequests: 60, windowSeconds: 60 },
    loginPerUsernameAndIp: { maxRequests: 10, windowSeconds: 60 },
    loginPerUsername: { maxRequests: 100, windowSeconds: 60 }
};
async function enforceLimit(rateLimiter, key, limit) {
    await rateLimiter?.enforce(key, limit.maxRequests, limit.windowSeconds);
}
async function requireJson(request, reply) {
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
function registerAuthRoutes(app, authService, rateLimiter) {
    app.post('/users', {
        schema: auth_schema_1.registrationSchema,
        onRequest: async (request, reply) => {
            await enforceLimit(rateLimiter, `register:ip:${request.ip}`, RATE_LIMITS.registerPerIp);
            return requireJson(request, reply);
        }
    }, async (request, reply) => {
        const created = await authService.register(request.body);
        if (!created) {
            return reply.code(409).send({
                error: 'Username already exists'
            });
        }
        return reply.code(200).send({
            message: 'User created successfully'
        });
    });
    app.post('/auth/login', {
        schema: auth_schema_1.authenticationSchema,
        onRequest: async (request, reply) => {
            await enforceLimit(rateLimiter, `login:ip:${request.ip}`, RATE_LIMITS.loginPerIp);
            return requireJson(request, reply);
        },
        preHandler: async (request) => {
            const username = (0, username_1.normalizeUsername)(request.body.username);
            await enforceLimit(rateLimiter, `login:username-ip:${username}:${request.ip}`, RATE_LIMITS.loginPerUsernameAndIp);
            await enforceLimit(rateLimiter, `login:username:${username}`, RATE_LIMITS.loginPerUsername);
        }
    }, async (request, reply) => {
        const authenticated = await authService.authenticate(request.body);
        if (!authenticated) {
            return reply.code(401).send({
                error: 'Invalid username or password'
            });
        }
        return reply.code(200).send({
            message: 'Authentication successful'
        });
    });
}
//# sourceMappingURL=auth.routes.js.map