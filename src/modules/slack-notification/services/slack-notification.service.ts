import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IncomingWebhook } from '@slack/webhook';
import configuration from "../../../core/config/configuration";

@Injectable()
export class SlackNotificationServices {
    private webhooks: { [channel: string]: IncomingWebhook };
    constructor(private configService: ConfigService) {
        this.webhooks = {
            rescheduling: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_RESCHEDULING')),
            la_text_messages: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_LA_TEXT_MESSAGES')),
            rl_text_messages: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_RL_TEXT_MESSAGES')),
            urgent_rescheduling: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_URGENT_RESCHEDULING')),
            sales: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_SALES')),
            sale_operations: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_SALE_OPERATIONS')),
            testing: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_TESTING')),
            contact_us: new IncomingWebhook(this.configService.get<string>('SLACK_WEBHOOK_CONTACT_US')),
          }
    }
    async SlackNotificationFunction(message: string, channel: string) {
        try {
            const envName = this.configService.get<string>('NODE_ENV');
            const formattedMessage = envName === 'prod'
                ? `<!channel> ${message}`
                : `INTENDED CHANNEL: ${channel} \nTESTING: ${message}`;

            let webhook = this.webhooks[channel];
            if (envName !== 'prod') webhook = this.webhooks['testing'];

            if (!webhook) {
                throw new Error(`Webhook for channel "${channel}" not found.`);
            }

            await webhook.send({
                text: formattedMessage,
            });

        } catch (error) {
            throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    codeBlock(text: string, newLine: boolean = false) {
        return `\`\`\`${text}\`\`\`` + (newLine ? '\n' : '');
    }
    inlineCode(text: string, newLine: boolean = false) {
        return `\`${text}\`` + (newLine ? '\n' : '');
    }
    dashboardLink(type: 'customer'|'listing',data: any, newLine: boolean = false) {
        let url: string;
        let name:string;
        if (type === 'customer') {
            url = configuration().rl_dashboard_url + '/admin/customer/detail/' + data.id;
            name = data.name;
        } else if (type === 'listing') {
            url = configuration().rl_dashboard_url + '/admin/listing/detail/' + data.id;
            name = data.address;
        }

        return `<${url}|${name}>` + (newLine ? '\n' : '');
    }
}


