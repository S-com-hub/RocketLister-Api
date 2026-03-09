import { Injectable } from "@nestjs/common";
import { BaseRepository } from "../../../core/repository";
import { CustomerMetadata } from "../entities/customer_metadata.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Customer } from "../entities/customer.entity";

@Injectable()
export class CustomerMetadataRepository extends BaseRepository<CustomerMetadata>
{
  constructor(@InjectRepository(CustomerMetadata) private readonly metadataRepository: Repository<CustomerMetadata>) {
    super(metadataRepository);
  }

  async getMetadata(customerId: number, tag: string): Promise<CustomerMetadata> {
      let query = this.metadataRepository.createQueryBuilder('md')
      .where('customer_id = :customerId', {customerId})
      .andWhere('tag = :tag', {tag});
      return await query.getOne();
  }

  async setMetadata(customer: Customer, tag: string, value: string) {
    let record = await this.getMetadata(customer.id, tag);

    try {
      if (record) {
        await this.metadataRepository.update({customer, tag}, {value});
      } else {
        await this.metadataRepository.save({ customer, tag, value })
      }
    } catch (e) {
      console.error(e)
    }
  }
}