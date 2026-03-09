import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {SystemParameter} from "./entities/system_parameter.entity";
import { SystemParameterController } from "./controllers/system_parameter.controller";
import { SystemParameterService } from './services/system_parameter.service';
import {SystemParameterRepository} from "./repositories/system_parameter.repository";
@Module({
    imports: [TypeOrmModule.forFeature([SystemParameter])],
    controllers: [SystemParameterController],
    providers: [SystemParameterRepository, SystemParameterService],
    exports: [SystemParameterRepository, SystemParameterService]
})
export class SystemParameterModule {}
