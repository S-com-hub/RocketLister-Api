import { Repository, EntityRepository } from "typeorm";
import { DiscountCode } from "../../discount/entities/discount-code.entity";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PickupLocation } from "../entities/pickup-location.entity";
import { IPickupLocationRepository } from "../interfaces/customer/pickup-location.interface";

@Injectable()
export class PickupLocationsRepository extends BaseRepository<PickupLocation> implements IPickupLocationRepository {

  constructor(@InjectRepository(PickupLocation) private readonly customerRepository: Repository<PickupLocation>) {
    super(customerRepository);
  }

  /**
   * Returns user by email
   * 
   * @param emailAddress {string} user email
   * @returns user exists or not
   */
  async existsByEmailAddress(emailAddress: string): Promise<Boolean> {
    return true
  }

  /**
   * Returns user by phone number
   * 
   * @param phoneNumber {string} user phone number
   * @returns user exists or not
   */
  async existsByPhoneNumber(phoneNumber: string): Promise<Boolean> {
    return true
  }

  /**
   * Returns user by email or phone number
   * 
   * @param username {string} user email or phone number
   * @returns user exists or not
   */
  async existsByUsername(username: string): Promise<Boolean> {
    return true
  }

}