import { IBaseRepository } from "src/core/repository/interface";
import { SignType } from "../../entities/sign-type.entity";


export const ISignTypesRepositoryInterface = 'ISignTypesRepository';

export interface ISignTypesRepository extends IBaseRepository<SignType>  {


//   specific to advertisement
}
