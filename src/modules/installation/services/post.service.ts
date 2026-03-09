import {
    BadRequestException,
    Inject,
    InternalServerErrorException,
  } from "@nestjs/common";
  import { MessageResponseDTO } from "../dto/messegeResponse.dto";
import { CreatePostDTO } from "../dto/post/createPost.dto";
import { CreatePostTypeDTO } from "../dto/post/createPostType.dto";
import { PostTypeUpdateRequestDTO } from "../dto/post/postTypeUpdateRequest.dto";
import { PostUpdateRequestDTO } from "../dto/post/postUpdateRequest.dto";
import { PostType } from "../entities/post-type.entity";
import { Post } from "../entities/post.entity";
// import { IPostsRepository, IPostsRepositoryInterface } from "../interfaces/post/post-repository.interface";
// import { IPostTypesRepository, IPostTypesRepositoryInterface } from "../interfaces/post/post-type-repository.interface";
import { PostTypesRepository } from "../repositories/post/post-type.repository";
import { PostsRepository } from "../repositories/post/post.repository";


  export class PostsService {
    constructor(
      @Inject(PostsRepository.name)
      private readonly postRepo: PostsRepository,
      @Inject(PostTypesRepository.name)
      private readonly postTypeRepo: PostTypesRepository
    ) {}
  
    // find all posts
    async findAllPosts() {
      return await this.postRepo.getAll();
    }
  
    // find all postTypes
    async findAllPostTypes() {
      return await this.postTypeRepo.getAll();
    }
  
    // create post
    async createPost(createPostDTO: any) {
      return await this.postRepo
        .create(createPostDTO)
        .catch((e) => {
        });
    }
  
    // create postType
    async createPostType(createPostTypeDTO: CreatePostTypeDTO) {
      return await this.postTypeRepo
        .create(createPostTypeDTO)
        .catch((e) => {
        });
    }
  
    // find post by ID
    async findByPostId(id: number): Promise<Post | undefined> {
      
      // getOneById is used when finding by primary key -
      //  if there is a where clause in the query we need to pass id inside a object
      let result = await this.postRepo.getOneById(id);
      
      return result;
      // return await this.postRepo.getOne(id);
    }

    // find post by ID
    async findByPostTypeId(id: number): Promise<PostType | undefined> {
      
      // getOneById is used when finding by primary key -
      //  if there is a where clause in the query we need to pass id inside a object
      let result = await this.postTypeRepo.getOneById(id);
      
      return result;
      // return await this.postRepo.getOne(id);
    }


    // // update post
    async updatePost(
      id: number,
      requestData: any
    ): Promise<Post> {
      try {
        const post: Post =
          await this.postRepo.getOneById(id)

        if (!post) {
          throw new BadRequestException("Post in not Exists");
        }
        return await this.postRepo.updateAndGetEntity(id, requestData);
      } catch (error) {
        console.error(error)
        throw new InternalServerErrorException(error.message);
      }
    }

    // // update postType
    async updatePostType(
      id: number,
      requestData: PostTypeUpdateRequestDTO
    ): Promise<PostType> {
      try {
        const postType: PostType =
          await this.postTypeRepo.getOneById(id)

        if (!postType) {
          throw new BadRequestException("Post in not Exists");
        }
        return await this.postTypeRepo.updateAndGetEntity(id, requestData);
      } catch (error) {
        console.error(error)
        throw new InternalServerErrorException(error.message);
      }
    }


    // // delete post
    async deletePost(id: number): Promise<MessageResponseDTO> {
      const post = await this.postRepo.getOneById(id);
      if (!post) {
        throw new BadRequestException("Post does not exists!");
      }
      await this.postRepo.softDelete(id);
      const messageResponseDTO = new MessageResponseDTO();
      messageResponseDTO.message = "Successfully deleted";
      return messageResponseDTO;
    }

    // // delete postType
    async deletePostType(id: number): Promise<MessageResponseDTO> {
      const postType = await this.postTypeRepo.getOneById(id);
      if (!postType) {
        throw new BadRequestException("PostType does not exists!");
      }
      await this.postTypeRepo.softDelete(id);
      const messageResponseDTO = new MessageResponseDTO();
      messageResponseDTO.message = "Successfully deleted";
      return messageResponseDTO;
    }

  }
  