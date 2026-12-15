"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePassword = validatePassword;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const app_errors_1 = require("../errors/app.errors");
const file = (0, node_path_1.resolve)(__dirname, '../../data/common-passwords.txt');
const blockedPasswords = new Set((0, node_fs_1.readFileSync)(file, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map(password => password.toLowerCase()));
const sequences = [
    'abcdefghijklmnopqrstuvwxyz',
    '0123456789',
    'qwertyuiopasdfghjklzxcvbnm'
];
function isSequence(value) {
    return sequences.some(sequence => {
        const forward = sequence.repeat(Math.ceil(value.length / sequence.length) + 1);
        const backward = [...forward].reverse().join('');
        return forward.includes(value) || backward.includes(value);
    });
}
function validatePassword(password, username) {
    const comparable = password.toLowerCase();
    const user = username.toLowerCase();
    // "Monkey123456789!" -> "monkey"
    const base = comparable.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
    if (base === user || (user.length >= 4 && comparable.includes(user))) {
        throw new app_errors_1.WeakPasswordError('must not contain your username');
    }
    if (blockedPasswords.has(comparable) || blockedPasswords.has(base)) {
        throw new app_errors_1.WeakPasswordError('is too common');
    }
    const candidates = base.length >= 8 ? [comparable, base] : [comparable];
    if (candidates.some(value => /^(.+?)\1+$/s.test(value))) {
        throw new app_errors_1.WeakPasswordError('must not be a repeated pattern');
    }
    if (candidates.some(isSequence)) {
        throw new app_errors_1.WeakPasswordError('must not be a keyboard or alphabetical sequence');
    }
    if (new Set(comparable).size < 5) {
        throw new app_errors_1.WeakPasswordError('must contain at least 5 different characters');
    }
}
//# sourceMappingURL=password-policy.service.js.map