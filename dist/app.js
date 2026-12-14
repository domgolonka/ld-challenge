"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildApp = buildApp;
const fastify_1 = __importDefault(require("fastify"));
function buildApp() {
    const app = (0, fastify_1.default)({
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
//# sourceMappingURL=app.js.map