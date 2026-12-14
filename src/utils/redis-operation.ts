import {
    ServiceUnavailableError
} from '../errors/app.errors';

export async function redisOperation<T>(
    operation: () => Promise<T>
): Promise<T> {
    try {
        return await operation();
    } catch (error) {
        throw new ServiceUnavailableError(error);
    }
}