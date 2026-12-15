"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildApp = buildApp;
const fastify_1 = __importDefault(require("fastify"));
const error_handler_1 = require("./utils/error-handler");
const auth_routes_1 = require("./routes/auth.routes");
function buildApp(authService, rateLimiter) {
    const app = (0, fastify_1.default)({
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
    app.addHook('onSend', async (request, reply, payload) => {
        reply.header('Cache-Control', 'no-store');
        return payload;
    });
    (0, error_handler_1.registerErrorHandler)(app);
    (0, error_handler_1.registerNotFoundHandler)(app);
    (0, auth_routes_1.registerAuthRoutes)(app, authService, rateLimiter);
    return app;
}
//# sourceMappingURL=app.js.map