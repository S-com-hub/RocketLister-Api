import { Injectable, Logger } from '@nestjs/common';
import WebSocket from 'ws';
import * as jwt from 'jsonwebtoken';
import { AppointmentSchedule } from 'src/modules/order/entities/appointment-schedule-status.entity';

@Injectable()
export class AzurePubSubService {
  private readonly logger = new Logger(AzurePubSubService.name);

  private host = process.env.PUB_SUB_HOST; 
  private hub = process.env.PUB_SUB_HUB;  
  private secret = process.env.PUB_SUB_SECRET; 

  
  private getAccessToken(user: string, expiry = 3600): string {
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      sub: user,
      iat: now,
      exp: now + expiry,
      aud: `wss://${this.host}/client/hubs/${this.hub}`,
      role: ['webpubsub.sendToGroup', 'webpubsub.joinLeaveGroup'],
    };

    return jwt.sign(payload, this.secret, { algorithm: 'HS256' });
  }

 
  async publish(user: string, group: string, message:any) {
    const token = this.getAccessToken(user);
    const url = `wss://${this.host}/client/hubs/${this.hub}?access_token=${token}`;

    const ws = new WebSocket(url, 'json.webpubsub.azure.v1');

    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'joinGroup', group }));
      ws.send(JSON.stringify({ type: 'sendToGroup', group, data: { message } }));
      ws.close();
      this.logger.log(`Message sent to group "${group}" for user "${user}"`);
    });

    ws.on('error', (err) => {
      this.logger.error('WebSocket error', err);
    });
  }

 
  async publishQueuedMessages(user: string, queuedMessages: { group: string; message: string }[]) {
    if (!queuedMessages.length) return;

    const token = this.getAccessToken(user);
    const url = `wss://${this.host}/client/hubs/${this.hub}?access_token=${token}`;
    const ws = new WebSocket(url, 'json.webpubsub.azure.v1');

    ws.on('open', () => {
      for (const msg of queuedMessages) {
        ws.send(JSON.stringify({ type: 'joinGroup', group: msg.group }));
        ws.send(JSON.stringify({ type: 'sendToGroup', group: msg.group, data: { message: msg.message } }));
      }
      ws.close();
      this.logger.log(`Queued messages sent for user "${user}"`);
    });

    ws.on('error', (err) => {
      this.logger.error('WebSocket error', err);
    });
  }
}
