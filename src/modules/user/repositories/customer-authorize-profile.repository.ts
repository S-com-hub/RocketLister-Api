import {Injectable} from "@nestjs/common";
import {BaseRepository} from "src/core/repository";
import {CustomerAuthorizeProfile} from "../entities/customer-authorize-profile.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {CustomerAuthorizeProfileInterface} from "../interfaces/customer/customer-authorize-profile.interface";

@Injectable()
export class CustomerAuthorizeProfileRepository extends BaseRepository<CustomerAuthorizeProfile> implements CustomerAuthorizeProfileInterface {
    constructor(
        @InjectRepository(CustomerAuthorizeProfile)
        private readonly customerAuthorizeProfileRepository: Repository<CustomerAuthorizeProfile>) {
        super(customerAuthorizeProfileRepository);
    }

    getRLAuthProfile(userId: number) {
        return this.customerAuthorizeProfileRepository.findOne({where: {customer_id: userId, company_id: 2}});
    }
}