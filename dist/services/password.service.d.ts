export declare class PasswordService {
    hash(password: string): Promise<string>;
    verify(password: string, passwordHash: string): Promise<boolean>;
}
//# sourceMappingURL=password.service.d.ts.map