import {IBaseRepository} from "src/core/repository/interface";
import {CustomerAuthorizeProfile} from "../../entities/customer-authorize-profile.entity";
export const UserRepositoryInterface = 'ICustomerRepository';

export interface CustomerAuthorizeProfileInterface extends IBaseRepository<CustomerAuthorizeProfile> {

}