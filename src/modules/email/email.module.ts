import { EmailService } from './services/email.service';
import { forwardRef, Module } from '@nestjs/common';
import { EmailUtils } from './utils/email.util';
import { InstallationsModule } from "../installation/installation.module";
import { OrderModule } from "../order/order.module";
import {registerHandlebarsHelpers} from "../../core/config/handlebars.helpers";
import {EmailController} from "./controllers/email.controller";
import { TemplateService } from "./services/template.service";

@Module({
  imports: [
    InstallationsModule,
    forwardRef(() => OrderModule)
  ],
  controllers: [EmailController],
  providers: [EmailService, EmailUtils, TemplateService],
  exports: [EmailService],
})
export class EmailModule {
    constructor() {
        registerHandlebarsHelpers();
    }
}
