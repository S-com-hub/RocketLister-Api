import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PackageHasProduct } from "../entities/package-has-product.entity";
import { IPackageHasProductRepository } from "../interface/package-has-product-repository.interface";

@Injectable()
export class PackageHasProductsRepository extends BaseRepository<PackageHasProduct> implements IPackageHasProductRepository {

  constructor(@InjectRepository(PackageHasProduct) private readonly packageHasProductRepository: Repository<PackageHasProduct>) {
    super(packageHasProductRepository);
  }


}