import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';


@Injectable()
export class CacheStoreService {
    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) { }

    async setCache(key: string, value: any, expireHours?: number): Promise<void> {
        try {
            expireHours = expireHours || 0;
            const ttl = expireHours * 3600 * 1000;
            const dd = await this.cacheManager.set(key, value, ttl);
        } catch (error) {
            console.error('Error setting cache:', error);
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public async get(key: string): Promise<object> {
        try {
            return await this.cacheManager.get(key);
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public async delete(key: string): Promise<any> {
        try {
            return await this.cacheManager.del(key);
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    public async keys(): Promise<any> {
        const cacheKey = ' ';
        const ttl = 3600;

        try {
            return await this.cacheManager.wrap(cacheKey, async () => {
            }, ttl);
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}
