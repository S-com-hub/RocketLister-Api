import { IBaseRepository } from "src/core/repository/interface";
import { Post } from "../../entities/post.entity";

export const IPostsRepositoryInterface = 'IPostsRepository';

export interface IPostsRepository extends IBaseRepository<Post>  {


//   specific to advertisement
}
