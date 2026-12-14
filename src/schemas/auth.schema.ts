const usernameSchema = {
    type: 'string',
    minLength: 3,
    maxLength: 64,
    pattern: '^[a-zA-Z0-9_.-]+$'
};

export const registrationSchema = {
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

export const authenticationSchema = {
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