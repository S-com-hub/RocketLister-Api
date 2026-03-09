import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AzurePubSubService } from './services/azure-pubsub.service';

@Module({
  imports: [ConfigModule],
  providers: [AzurePubSubService],
  exports: [AzurePubSubService],
})
export class AzurePubSubModule {}
