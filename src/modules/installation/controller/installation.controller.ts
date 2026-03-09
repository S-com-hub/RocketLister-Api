import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Request,
  Inject, Query,
} from "@nestjs/common";
import { CreatePostDTO } from "../dto/post/createPost.dto";
import { CreatePostTypeDTO } from "../dto/post/createPostType.dto";
import { PostTypeUpdateRequestDTO } from "../dto/post/postTypeUpdateRequest.dto";
import { PostUpdateRequestDTO } from "../dto/post/postUpdateRequest.dto";
import { CreateRiderDTO } from "../dto/rider/createRider.dto";
import { CreateRiderTypeDTO } from "../dto/rider/createRiderType.dto";
import { RiderTypeUpdateRequestDTO } from "../dto/rider/riderTypeUpdateRequest.dto";
import { RiderUpdateRequestDTO } from "../dto/rider/riderUpdateRequest.dto";
import { CreateSignDTO } from "../dto/sign/createSign.dto";
import { CreateSignTypeDTO } from "../dto/sign/createSignType.dto";
import { SignTypeUpdateRequestDTO } from "../dto/sign/signTypeUpdateRequest.dto";
import { SignUpdateRequestDTO } from "../dto/sign/signUpdateRequest.dto";
import { PostsService } from "../services/post.service";
import { RidersService } from "../services/rider.service";
import { SignsService } from "../services/sign.service";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { IPagination, Pager } from "src/core/pagination";
import { CreateLockboxDTO } from "../dto/lockbox/createLockbox.dto";
import { LockboxesService } from "../services/lockbox.service";
import { LockboxUpdateRequestDTO } from "../dto/lockbox/lockboxUpdateRequest.dto";

import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
@Controller("installation")
export class InstallationController {
  constructor(
    private readonly postsService: PostsService,
    private readonly ridersService: RidersService,
    private readonly signsService: SignsService,
    private readonly lockboxesService: LockboxesService,

    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
  ) { }

  // create post
  @Post("/post")
  createPost(@Body() createPostDTO: CreatePostDTO) {
    return this.postsService.createPost(createPostDTO);
  }

  // create post-type
  @Post("/post-type")
  createPostType(@Body() createPostTypeDTO: CreatePostTypeDTO) {
    return this.postsService.createPostType(createPostTypeDTO);
  }

  // create sign
  @Post("/sign")
  createSign(@Body() createSignDTO: CreateSignDTO) {
    return this.signsService.createSign(createSignDTO);
  }

  // create sign type
  @Post("/sign-type")
  createSignType(@Body() createSignTypeDTO: CreateSignTypeDTO) {
    return this.signsService.createSignType(createSignTypeDTO);
  }

  // create rider
  @Post("/rider")
  createRider(@Body() createRiderDTO: CreateRiderDTO) {
    return this.ridersService.createRider(createRiderDTO);
  }

  // create rider type
  @Post("/rider-type")
  createRiderType(@Body() createRiderTypeDTO: CreateRiderTypeDTO) {
    return this.ridersService.createRiderType(createRiderTypeDTO);
  }
  // create lockbox
  @Post("/lockbox")
  createLockbox(@Body() createLockboxDTO: CreateLockboxDTO) {
    return this.lockboxesService.createLockbox(createLockboxDTO);
  }

  // get all posts
  @Get("/post")
  findAllPosts() {
    return this.postsService.findAllPosts();
  }

  @Get("/post-type")
  findAllPostTypes() {
    return this.postsService.findAllPostTypes();
  }

  @Get("/sign")
  findAllSigns() {
    return this.signsService.findAllSigns();
  }

  @UseGuards(JwtAuthGuard)
  @Get("/sign-type")
  @HttpCode(200)
  async findAllSignTypes(
    @Request() req,
    @Pager() pagination: IPagination,
    @Query('zip_code') zip_code: string
  ) {
    return this.signsService.findAllSignTypesForCustomer(req?.user?.userId, zip_code, pagination);

  }

  @Get("/rider")
  findAllRiders() {
    return this.ridersService.findAllRiders();
  }

  @UseGuards(JwtAuthGuard)
  @Get("/rider-type")
  @HttpCode(200)
  findAllRiderTypes(@Request() req, @Pager() pagination: IPagination, @Query('zip_code') zip_code: string) {
    return this.ridersService.findAllRiderTypesForCustomer(req?.user?.userId, zip_code, pagination);
  }

  @UseGuards(JwtAuthGuard)
  @Get("/rental-rider-type")
  @HttpCode(200)
  findAllRentalRiderTypes(@Request() req, @Pager() pagination: IPagination, @Query('market_id') marketId: number) {
    return this.ridersService.findAllRentalRiderTypes(req?.user?.userId, pagination, marketId);
  }

  // get all lockboxes
  @UseGuards(JwtAuthGuard)
  @Get("/lockbox")
  findAllLockboxes(@Request() req, @Pager() pagination: IPagination, @Query('zip_code') zip_code: string) {
    return this.lockboxesService.findAllLockboxForCustomer(req?.user?.userId, zip_code, pagination);
  }

  @Get("post/:id")
  findOnePost(@Param("id") id: number) {
    return this.postsService.findByPostId(id);
  }

  @Get("post-type/:id")
  findOnePostType(@Param("id") id: number) {
    return this.postsService.findByPostTypeId(id);
  }
  @Get("sign/:id")
  findOneSign(@Param("id") id: number) {
    return this.signsService.findBySignId(id);
  }

  @Get("post-type/:id")
  findOneSignType(@Param("id") id: number) {
    return this.signsService.findBySignTypeId(id);
  }

  @Get("rider/:id")
  findOneRider(@Param("id") id: number) {
    return this.ridersService.findByRiderId(id);
  }

  @Get("rider-type/:id")
  findOneRiderType(@Param("id") id: number) {
    return this.ridersService.findByRiderTypeId(id);
  }

  // find lockbox by id
  @Get("lockbox/:id")
  findOneLockbox(@Param("id") id: number) {
    return this.lockboxesService.findByLockboxId(id);
  }

  @Patch("/post/:id")
  updatePost(
    @Param("id") id: number,
    @Body() postUpdateRequestDTO: PostUpdateRequestDTO
  ) {
    return this.postsService.updatePost(+id, postUpdateRequestDTO);
  }

  @Patch("/post-type/:id")
  updatePostType(
    @Param("id") id: number,
    @Body() postTypeUpdateRequestDTO: PostTypeUpdateRequestDTO
  ) {
    return this.postsService.updatePostType(+id, postTypeUpdateRequestDTO);
  }

  @Patch("/sign/:id")
  updateSign(
    @Param("id") id: number,
    @Body() signUpdateRequestDTO: SignUpdateRequestDTO
  ) {
    return this.signsService.updateSign(+id, signUpdateRequestDTO);
  }

  @Patch("/sign-type/:id")
  updateSignType(
    @Param("id") id: number,
    @Body() signTypeUpdateRequestDTO: SignTypeUpdateRequestDTO
  ) {
    return this.signsService.updateSignType(+id, signTypeUpdateRequestDTO);
  }

  @Patch("/rider/:id")
  updateRider(
    @Param("id") id: number,
    @Body() riderUpdateRequestDTO: RiderUpdateRequestDTO
  ) {
    return this.ridersService.updateRider(+id, riderUpdateRequestDTO);
  }

  @Patch("/rider-type/:id")
  updateRiderType(
    @Param("id") id: number,
    @Body() riderTypeUpdateRequestDTO: RiderTypeUpdateRequestDTO
  ) {
    return this.ridersService.updateRiderType(+id, riderTypeUpdateRequestDTO);
  }

  // update lockboxdet by id
  @Patch("/lockbox/:id")
  updateLockbox(
    @Param("id") id: number,
    @Body() lockboxUpdateRequestDTO: LockboxUpdateRequestDTO
  ) {
    return this.lockboxesService.updateLockbox(+id, lockboxUpdateRequestDTO);
  }

  @Delete("/post/:id")
  removePost(@Param("id") id: number) {
    return this.postsService.deletePost(+id);
  }

  @Delete("/post-type/:id")
  removePostType(@Param("id") id: number) {
    return this.postsService.deletePostType(+id);
  }

  @Delete("/sign/:id")
  removeSign(@Param("id") id: number) {
    return this.signsService.deleteSign(+id);
  }

  @Delete("/sign-type/:id")
  removeSignType(@Param("id") id: number) {
    return this.signsService.deleteSignType(+id);
  }

  @Delete("/rider/:id")
  removeRider(@Param("id") id: number) {
    return this.ridersService.deleteRider(+id);
  }

  @Delete("/rider-type/:id")
  removeRiderType(@Param("id") id: number) {
    return this.ridersService.deleteRiderType(+id);
  }

  @Delete("/lockbox/:id")
  removeLockbox(@Param("id") id: number) {
    return this.lockboxesService.deleteLockbox(+id);
  }
}
