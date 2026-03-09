import {Inject, Injectable} from "@nestjs/common";
import {SystemParameterRepository} from "../repositories/system_parameter.repository";
import {SystemParameter} from "../entities/system_parameter.entity";
import {EntityManager, QueryRunner} from "typeorm";

@Injectable()
export class SystemParameterService {
    constructor(
        @Inject(SystemParameterRepository)
        private readonly systemParameterRepo: SystemParameterRepository,
    ) {}

    async getSystemParameterMap(): Promise<Map<string, string>> {
        const [parameters,count] = await this.systemParameterRepo.getAll();
        const paramMap = new Map<string, string>();
        parameters.forEach(param => {
            paramMap.set(param.parameter_class + '/' + param.parameter_path, param.parameter_value);
        });
        return paramMap;
    }
}