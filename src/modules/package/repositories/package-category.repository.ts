import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PackageCategory } from "../entities/package-category.entity";
import { IPackageCategoryRepository } from "../interface/package-category-repository.interface";

@Injectable()
export class PackagesCategoryRepository extends BaseRepository<PackageCategory> implements IPackageCategoryRepository {

  constructor(@InjectRepository(PackageCategory) private readonly packageCategoryRepository: Repository<PackageCategory>) {
    super(packageCategoryRepository);
  }


}