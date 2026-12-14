import {createClient} from 'redis';
import {config} from '../config/env';

export function buildRedisClient() {
    return createClient({
        url: config.redisUrl,
        socket: {
            connectTimeout: 5000,
            reconnectStrategy: false
        }
    });
}