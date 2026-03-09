import {Controller, Get, HttpCode, Param, Res} from "@nestjs/common";
import {Response} from "express";
import {EmailService} from "../services/email.service";

@Controller('email')
export class EmailController {
    constructor(private readonly emailService: EmailService) {}

    @Get('/preview/:template')
    @HttpCode(200)
    emailPreview(@Param("template") template: string, @Res() res: Response) {
        try {
            const context = this.emailService.getPreviewContext(template);
            let html = this.emailService.renderTemplate(template, context);
            res.setHeader('Content-Type', 'text/html');
            res.send(html);
        } catch (e) {
            res.status(404).send(`<pre>${e.message}</pre>`);
        }
    }
}