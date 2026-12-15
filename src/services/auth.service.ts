import type { UserRepository } from '../repositories/users.repository';
import type { Credentials } from '../models/user';
import { PasswordService } from './password.service';
import {normalizeUsername} from "../utils/username";
import {validatePassword} from './password-policy.service';

export class AuthService {

    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordService: PasswordService,
        private readonly dummyPasswordHash: string
    ) {}

    async register(credentials: Credentials): Promise<boolean> {
        const username = normalizeUsername(credentials.username);

        // Reject weak passwords before paying for an Argon2 hash.
        validatePassword(
            credentials.password,
            username
        );

        const passwordHash = await this.passwordService.hash(
            credentials.password
        );

        return this.userRepository.create({
            username,
            passwordHash,
            createdAt: new Date().toISOString()
        });
    }

    async authenticate(credentials: Credentials): Promise<boolean> {
        const username = normalizeUsername(credentials.username);

        const user = await this.userRepository.findByUsername(
            username
        );


        const valid = await this.passwordService.verify(
            credentials.password,
            user?.passwordHash ?? this.dummyPasswordHash
        );

        return user !== null && valid;
    }
}