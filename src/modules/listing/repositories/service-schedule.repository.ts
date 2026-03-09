import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import {  Repository } from "typeorm";
import { ServiceSchedule } from "../entities/service_schedule.entity";

@Injectable()
export class ServiceScheduleRepository
  extends BaseRepository<ServiceSchedule>
{
    constructor(@InjectRepository(ServiceSchedule) private readonly serviceScheduleRepository: Repository<ServiceSchedule>) {
      super(serviceScheduleRepository);
    }
    
  }