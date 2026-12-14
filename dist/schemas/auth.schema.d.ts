export declare const registrationSchema: {
    body: {
        type: string;
        required: string[];
        additionalProperties: boolean;
        properties: {
            username: {
                type: string;
                minLength: number;
                maxLength: number;
                pattern: string;
            };
            password: {
                type: string;
                minLength: number;
                maxLength: number;
            };
        };
    };
};
export declare const authenticationSchema: {
    body: {
        type: string;
        required: string[];
        additionalProperties: boolean;
        properties: {
            username: {
                type: string;
                minLength: number;
                maxLength: number;
                pattern: string;
            };
            password: {
                type: string;
                minLength: number;
                maxLength: number;
            };
        };
    };
};
//# sourceMappingURL=auth.schema.d.ts.map