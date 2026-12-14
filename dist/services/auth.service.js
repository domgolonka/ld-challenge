"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
class AuthService {
    userRepository;
    passwordService;
    constructor(userRepository, passwordService) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
    }
    async register(credentials) {
        // Registration logic
        throw new Error('Not implemented');
    }
    async authenticate(credentials) {
        // Authentication logic
        throw new Error('Not implemented');
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map