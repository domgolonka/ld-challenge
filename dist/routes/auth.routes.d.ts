import type { FastifyInstance } from 'fastify';
import type { AuthService } from '../services/auth.service';
import type { RedisRateLimiter } from '../services/rate-limit.service';
export type AuthOperations = Pick<AuthService, 'register' | 'authenticate'>;
export declare function registerAuthRoutes(app: FastifyInstance, authService: AuthOperations, rateLimiter?: RedisRateLimiter): void;
//# sourceMappingURL=auth.routes.d.ts.map