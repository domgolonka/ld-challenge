import type { UserRepository } from '../repositories/users.repository';
import type { Credentials } from '../models/user';
import { PasswordService } from './password.service';
export declare class AuthService {
    private readonly userRepository;
    private readonly passwordService;
    private readonly dummyPasswordHash;
    constructor(userRepository: UserRepository, passwordService: PasswordService, dummyPasswordHash: string);
    register(credentials: Credentials): Promise<boolean>;
    authenticate(credentials: Credentials): Promise<boolean>;
}
//# sourceMappingURL=auth.service.d.ts.map