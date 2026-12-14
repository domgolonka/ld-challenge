export interface User {
    username: string;
    passwordHash: string;
    createdAt: string;
}

export interface Credentials {
    username: string;
    password: string;
}