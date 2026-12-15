import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

import {
    WeakPasswordError
} from '../errors/app.errors';

const file = resolve(
    __dirname,
    '../../data/common-passwords.txt'
);

const blockedPasswords = new Set(
    readFileSync(file, 'utf8')
        .split(/\r?\n/)
        .filter(Boolean)
        .map(password => password.toLowerCase())
);

// Additional predictable passwords.
blockedPasswords.add('1234567890123456');
blockedPasswords.add('passwordpassword');
blockedPasswords.add('qwertyuiopasdfgh');

export function validatePassword(
    password: string,
    username: string
): void {

    const comparable = password.toLowerCase();

    if (
        blockedPasswords.has(comparable) ||
        comparable === username.toLowerCase()
    ) {
        throw new WeakPasswordError();
    }
}