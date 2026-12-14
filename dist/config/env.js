"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.config = {
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST ?? '127.0.0.1',
    redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379'
};
//# sourceMappingURL=env.js.map