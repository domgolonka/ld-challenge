"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const username_1 = require("../utils/username");
const password_policy_service_1 = require("./password-policy.service");
class AuthService {
    userRepository;
    passwordService;
    dummyPasswordHash;
    constructor(userRepository, passwordService, dummyPasswordHash) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
        this.dummyPasswordHash = dummyPasswordHash;
    }
    async register(credentials) {
        const username = (0, username_1.normalizeUsername)(credentials.username);
        // Reject weak passwords before paying for an Argon2 hash.
        (0, password_policy_service_1.validatePassword)(credentials.password, username);
        const passwordHash = await this.passwordService.hash(credentials.password);
        return this.userRepository.create({
            username,
            passwordHash,
            createdAt: new Date().toISOString()
        });
    }
    async authenticate(credentials) {
        const username = (0, username_1.normalizeUsername)(credentials.username);
        const user = await this.userRepository.findByUsername(username);
        const valid = await this.passwordService.verify(credentials.password, user?.passwordHash ?? this.dummyPasswordHash);
        return user !== null && valid;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map