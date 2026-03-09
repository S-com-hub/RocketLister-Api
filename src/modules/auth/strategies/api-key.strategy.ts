import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { Request } from 'express';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
    constructor() {
        super();
    }

    async validate(req: Request): Promise<boolean> {
        const apiKey = req.headers['x-api-key'] as string;
        const designServerApiKey = process.env.RL_DESIGN_SERVER_API_KEY;
        const validApiKeys = [
            designServerApiKey
        ];

        if (!apiKey || !validApiKeys.includes(apiKey)) {
            throw new UnauthorizedException('Invalid API Key');
        }
        return true; // Authentication successful
    }
}
