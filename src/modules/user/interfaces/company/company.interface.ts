import {IBaseRepository} from 'src/core/repository/interface';
import { Company } from '../../entities/company.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface ICompanyRepository extends IBaseRepository<Company>  {

 
  
}
