"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAuthRoutes = registerAuthRoutes;
const auth_schema_1 = require("../schemas/auth.schema");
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
function registerAuthRoutes(app, authService) {
    app.post('/users', {
        schema: auth_schema_1.registrationSchema,
        onRequest: requireJson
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
        onRequest: requireJson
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