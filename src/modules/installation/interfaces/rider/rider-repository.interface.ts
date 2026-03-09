import { IBaseRepository } from "src/core/repository/interface";
import { Rider } from "../../entities/rider.entity";

export const IRidersRepositoryInterface = 'IRidersRepository';

export interface IRidersRepository extends IBaseRepository<Rider>  {


//   specific to advertisement
}
