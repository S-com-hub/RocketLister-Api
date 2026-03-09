import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {SystemParameter} from "../entities/system_parameter.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class SystemParameterRepository extends BaseRepository<SystemParameter> {
    constructor(
        @InjectRepository(SystemParameter)
        private readonly systemParameterRepository: Repository<SystemParameter>,
    ) {
        super(systemParameterRepository);
    }
}
