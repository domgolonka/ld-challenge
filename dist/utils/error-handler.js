"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerErrorHandler = registerErrorHandler;
function registerErrorHandler(app) {
    app.setErrorHandler((error, request, reply) => {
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
//# sourceMappingURL=error-handler.js.map