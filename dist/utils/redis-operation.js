"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisOperation = redisOperation;
const app_errors_1 = require("../errors/app.errors");
async function redisOperation(operation) {
    try {
        return await operation();
    }
    catch (error) {
        throw new app_errors_1.ServiceUnavailableError(error);
    }
}
//# sourceMappingURL=redis-operation.js.map