import {describe, it, expect, beforeEach} from 'vitest';

import {buildApp} from '../../src/app';
import {AuthService} from '../../src/services/auth.service';
import {validatePassword} from '../../src/services/password-policy.service';
import {RateLimitError, ServiceUnavailableError} from '../../src/errors/app.errors';
import type {UserRepository} from '../../src/repositories/users.repository';
import type {PasswordService} from '../../src/services/password.service';
import type {RedisRateLimiter} from '../../src/services/rate-limit.service';
import type {User} from '../../src/models/user';

process.env.LOG_LEVEL = 'silent';

class MemoryUserRepository implements UserRepository {
    users = new Map<string, User>();

    async create(user: User) {
        if (this.users.has(user.username)) {
            return false;
        }
        this.users.set(user.username, user);
        return true;
    }

    async findByUsername(username: string) {
        return this.users.get(username) ?? null;
    }
}

const fakeHasher = {
    hash: async (password: string) => `hashed:${password}`,
    verify: async (password: string, hash: string) => hash === `hashed:${password}`
} as PasswordService;

function reason(password: string, username = 'alice') {
    try {
        validatePassword(password, username);
        return 'ok';
    } catch (error: any) {
        return error.reason;
    }
}

describe('validatePassword', () => {

    it('accepts good passwords', () => {
        expect(reason('correct horse battery staple')).toBe('ok');
        expect(reason('my dog ate 3 blue kites')).toBe('ok');
    });

    it('rejects common passwords', () => {
        expect(reason('films+pic+galeries')).toBe('is too common');
        expect(reason('Monkey123456789!')).toBe('is too common');
    });

    it('rejects passwords containing the username', () => {
        expect(reason('alicewonderland99')).toBe('must not contain your username');
    });

    it('rejects repeated patterns', () => {
        expect(reason('abcabcabcabcabcabc')).toBe('must not be a repeated pattern');
        expect(reason('passwordpassword1')).toBe('must not be a repeated pattern');
    });

    it('rejects sequences', () => {
        expect(reason('qwertyuiopasdfgh')).toBe('must not be a keyboard or alphabetical sequence');
        expect(reason('1234567890123456')).toBe('must not be a keyboard or alphabetical sequence');
        expect(reason('zyxwvutsrqponmlk')).toBe('must not be a keyboard or alphabetical sequence');
    });

    it('rejects too few different characters', () => {
        expect(reason('aaaaaaaaaaaaaaab')).toBe('must contain at least 5 different characters');
    });
});

describe('AuthService', () => {
    let repo: MemoryUserRepository;
    let service: AuthService;

    beforeEach(() => {
        repo = new MemoryUserRepository();
        service = new AuthService(repo, fakeHasher, 'hashed:dummy');
    });

    it('stores a hash, not the password', async () => {
        await service.register({username: 'bob', password: 'correct horse battery staple'});

        expect(repo.users.get('bob')?.passwordHash).toBe('hashed:correct horse battery staple');
    });

    it('lowercases usernames', async () => {
        expect(await service.register({username: ' Bob ', password: 'correct horse battery staple'})).toBe(true);
        expect(await service.register({username: 'bob', password: 'correct horse battery staple'})).toBe(false);
    });

    it('does not hash weak passwords', async () => {
        let hashed = 0;
        const counting = {...fakeHasher, hash: async (p: string) => { hashed++; return p; }} as PasswordService;
        service = new AuthService(repo, counting, 'hashed:dummy');

        await expect(service.register({username: 'bob', password: 'passwordpassword'})).rejects.toThrow();
        expect(hashed).toBe(0);
        expect(repo.users.size).toBe(0);
    });

    it('authenticates', async () => {
        await service.register({username: 'bob', password: 'correct horse battery staple'});

        expect(await service.authenticate({username: 'BOB', password: 'correct horse battery staple'})).toBe(true);
        expect(await service.authenticate({username: 'bob', password: 'wrong password'})).toBe(false);
        expect(await service.authenticate({username: 'nobody', password: 'correct horse battery staple'})).toBe(false);
    });

    it('still checks a hash when the user does not exist', async () => {
        const checked: string[] = [];
        const spy = {...fakeHasher, verify: async (_p: string, hash: string) => { checked.push(hash); return false; }} as PasswordService;
        service = new AuthService(repo, spy, 'hashed:dummy');

        await service.authenticate({username: 'nobody', password: 'whatever'});

        expect(checked).toEqual(['hashed:dummy']);
    });
});

describe('routes', () => {
    const good = {username: 'bob', password: 'correct horse battery staple'};

    function post(app: ReturnType<typeof buildApp>, url: string, body: unknown) {
        return app.inject({method: 'POST', url, payload: body as object});
    }

    it('registers and logs in', async () => {
        const app = buildApp(new AuthService(new MemoryUserRepository(), fakeHasher, 'hashed:dummy'));

        expect((await post(app, '/users', good)).statusCode).toBe(200);
        expect((await post(app, '/users', good)).statusCode).toBe(409);
        expect((await post(app, '/auth/login', good)).statusCode).toBe(200);

        const wrong = await post(app, '/auth/login', {...good, password: 'nope'});
        expect(wrong.statusCode).toBe(401);
        expect(wrong.json()).toEqual({error: 'Invalid username or password'});
    });

    it('returns 400 with details for bad input', async () => {
        const app = buildApp(new AuthService(new MemoryUserRepository(), fakeHasher, 'hashed:dummy'));

        const short = await post(app, '/users', {username: 'bob', password: 'short'});
        expect(short.statusCode).toBe(400);
        expect(short.json().details[0].field).toBe('password');

        const extra = await post(app, '/users', {...good, admin: true});
        expect(extra.json().details[0].field).toBe('admin');

        const weak = await post(app, '/users', {username: 'bob', password: 'qwertyuiopasdfgh'});
        expect(weak.statusCode).toBe(400);
        expect(weak.json().details[0].message).toBe('must not be a keyboard or alphabetical sequence');

        const number = await post(app, '/users', {username: 'bob', password: 123456789012345});
        expect(number.statusCode).toBe(400);
    });

    it('needs json', async () => {
        const app = buildApp(new AuthService(new MemoryUserRepository(), fakeHasher, 'hashed:dummy'));

        const res = await app.inject({
            method: 'POST',
            url: '/users',
            headers: {'content-type': 'text/plain'},
            payload: 'hello'
        });

        expect(res.statusCode).toBe(415);
    });

    it('returns 404 as json', async () => {
        const app = buildApp(new AuthService(new MemoryUserRepository(), fakeHasher, 'hashed:dummy'));

        const res = await app.inject({method: 'GET', url: '/nope'});

        expect(res.statusCode).toBe(404);
        expect(res.json()).toEqual({error: 'Route not found'});
    });

    it('returns 429 with Retry-After when rate limited', async () => {
        const limiter = {
            enforce: async () => { throw new RateLimitError(30); }
        } as unknown as RedisRateLimiter;
        const app = buildApp(new AuthService(new MemoryUserRepository(), fakeHasher, 'hashed:dummy'), limiter);

        const res = await post(app, '/auth/login', good);

        expect(res.statusCode).toBe(429);
        expect(res.headers['retry-after']).toBe('30');
    });

    it('returns 503 when redis is down', async () => {
        const broken = {
            create: async () => { throw new ServiceUnavailableError(); },
            findByUsername: async () => { throw new ServiceUnavailableError(); }
        };
        const app = buildApp(new AuthService(broken, fakeHasher, 'hashed:dummy'));

        expect((await post(app, '/users', good)).statusCode).toBe(503);
        expect((await post(app, '/auth/login', good)).statusCode).toBe(503);
    });
});
