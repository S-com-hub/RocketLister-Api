import { IBaseRepository } from 'src/core/repository/interface';
import { CartItem } from '../entities/cart.entity';
import { ServiceRegion } from '../entities/service-region.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IServiceRegionRepository extends IBaseRepository<ServiceRegion>  {

}
