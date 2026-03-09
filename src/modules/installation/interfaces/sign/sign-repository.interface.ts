import { IBaseRepository } from "src/core/repository/interface";
import { Sign } from "../../entities/sign.entity";



export const ISignsRepositoryInterface = 'ISignsRepository';

export interface ISignsRepository extends IBaseRepository<Sign>  {


//   specific to advertisement
}
