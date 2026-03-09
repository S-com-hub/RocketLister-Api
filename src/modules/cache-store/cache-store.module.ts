import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { CacheStoreService } from './services/cache-store.service';
import configuration from 'src/core/config/configuration';
import { ConfigModule } from '@nestjs/config';
import KeyvRedis from "@keyv/redis";

@Module({
    imports: [
      ConfigModule,
      CacheModule.registerAsync({
          useFactory: async () => {
              const host = configuration().redis.host;
              const port = configuration().redis.port;
              const password = configuration().redis.password;
              const auth = password ? `:${encodeURIComponent(password)}@` : '';
              const url = `redis://${auth}${host}:${port}`;
              return {
                  stores: [
                    new KeyvRedis(url)
                  ]
              }
          }
      })
    ],
    providers: [
        CacheStoreService
    ],
    exports: [CacheStoreService, CacheModule],
})
export class CacheStoreModule { }