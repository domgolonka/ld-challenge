"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerErrorHandler = registerErrorHandler;
exports.registerNotFoundHandler = registerNotFoundHandler;
const app_errors_1 = require("../errors/app.errors");
function registerErrorHandler(app) {
    app.setErrorHandler((error, request, reply) => {
        if (error instanceof app_errors_1.RateLimitError) {
            return reply
                .header('Retry-After', error.retryAfter)
                .code(429)
                .send({
                error: 'Too many requests'
            });
        }
        if (error instanceof app_errors_1.ServiceUnavailableError) {
            request.log.error('Redis operation failed');
            return reply.code(503).send({
                error: 'Service temporarily unavailable'
            });
        }
        if (error instanceof app_errors_1.WeakPasswordError) {
            return reply.code(400).send({
                error: 'Password does not meet security requirements',
                details: [{ field: 'password', message: error.reason }]
            });
        }
        if (error instanceof Error) {
            if ('validation' in error && Array.isArray(error.validation)) {
                return reply.code(400).send({
                    error: 'Invalid request data',
                    details: error.validation.map(issue => ({
                        field: issue.instancePath.slice(1) ||
                            issue.params.missingProperty ||
                            issue.params.additionalProperty ||
                            'body',
                        message: issue.message
                    }))
                });
            }
            if ('code' in error && error.code === 'FST_ERR_CTP_EMPTY_JSON_BODY') {
                return reply.code(400).send({
                    error: 'Request body must not be empty'
                });
            }
            if ('code' in error && error.code === 'FST_ERR_CTP_INVALID_JSON_BODY') {
                return reply.code(400).send({
                    error: 'Request body is not valid JSON'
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
function registerNotFoundHandler(app) {
    app.setNotFoundHandler((request, reply) => {
        return reply.code(404).send({
            error: 'Route not found'
        });
    });
}
//# sourceMappingURL=error-handler.js.map