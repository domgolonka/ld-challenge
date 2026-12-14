import type { FastifyInstance } from 'fastify';
import type { AuthService } from '../services/auth.service';
export type AuthOperations = Pick<AuthService, 'register' | 'authenticate'>;
export declare function registerAuthRoutes(app: FastifyInstance, authService: AuthOperations): void;
//# sourceMappingURL=auth.routes.d.ts.map