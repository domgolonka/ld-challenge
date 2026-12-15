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

const sequences = [
    'abcdefghijklmnopqrstuvwxyz',
    '0123456789',
    'qwertyuiopasdfghjklzxcvbnm'
];

function isSequence(value: string) {
    return sequences.some(sequence => {
        const forward = sequence.repeat(Math.ceil(value.length / sequence.length) + 1);
        const backward = [...forward].reverse().join('');

        return forward.includes(value) || backward.includes(value);
    });
}

export function validatePassword(
    password: string,
    username: string
): void {

    const comparable = password.toLowerCase();
    const user = username.toLowerCase();

    // "Monkey123456789!" -> "monkey"
    const base = comparable.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');

    if (base === user || (user.length >= 4 && comparable.includes(user))) {
        throw new WeakPasswordError('must not contain your username');
    }

    if (blockedPasswords.has(comparable) || blockedPasswords.has(base)) {
        throw new WeakPasswordError('is too common');
    }

    const candidates = base.length >= 8 ? [comparable, base] : [comparable];

    if (candidates.some(value => /^(.+?)\1+$/s.test(value))) {
        throw new WeakPasswordError('must not be a repeated pattern');
    }

    if (candidates.some(isSequence)) {
        throw new WeakPasswordError('must not be a keyboard or alphabetical sequence');
    }

    if (new Set(comparable).size < 5) {
        throw new WeakPasswordError('must contain at least 5 different characters');
    }
}
