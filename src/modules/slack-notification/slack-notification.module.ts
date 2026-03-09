import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SlackNotificationServices } from './services/slack-notification.service';

@Module({
  imports: [ConfigModule],
  providers: [SlackNotificationServices],
  exports: [SlackNotificationServices],
})
export class SlackNotificationModule {}
