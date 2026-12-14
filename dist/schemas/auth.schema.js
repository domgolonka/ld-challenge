"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticationSchema = exports.registrationSchema = void 0;
const usernameSchema = {
    type: 'string',
    minLength: 3,
    maxLength: 64,
    pattern: '^[a-zA-Z0-9_.-]+$'
};
exports.registrationSchema = {
    body: {
        type: 'object',
        required: ['username', 'password'],
        additionalProperties: false,
        properties: {
            username: usernameSchema,
            password: {
                type: 'string',
                minLength: 15,
                maxLength: 128
            }
        }
    }
};
exports.authenticationSchema = {
    body: {
        type: 'object',
        required: ['username', 'password'],
        additionalProperties: false,
        properties: {
            username: usernameSchema,
            password: {
                type: 'string',
                minLength: 1,
                maxLength: 128
            }
        }
    }
};
//# sourceMappingURL=auth.schema.js.map