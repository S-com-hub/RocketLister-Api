import {IBaseRepository} from 'src/core/repository/interface';
import { PickupLocation } from '../../entities/pickup-location.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IPickupLocationRepository extends IBaseRepository<PickupLocation>  {

  existsByEmailAddress(emailAddress: string): Promise<Boolean>;

  existsByPhoneNumber(phoneNumber: string): Promise<Boolean>;

  existsByUsername(username: string): Promise<Boolean>;
  
}
