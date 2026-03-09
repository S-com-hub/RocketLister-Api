import { IBaseRepository } from "src/core/repository/interface";
import { PostType } from "../../entities/post-type.entity";

export const IPostTypesRepositoryInterface = 'IPostTypesRepository';

export interface IPostTypesRepository extends IBaseRepository<PostType>  {


//   specific to advertisement
}
