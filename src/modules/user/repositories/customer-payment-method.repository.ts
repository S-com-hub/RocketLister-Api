import {Repository, EntityRepository, Not} from "typeorm";
import { DiscountCode } from "../../discount/entities/discount-code.entity";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomerPaymentMethod } from "../entities/customer-payment-method.entity";
import { ICustomerPaymentMethodRepository } from "../interfaces/customer/customer-payment-method.interface";

@Injectable()
export class CustomerPaymentMethodsRepository extends BaseRepository<CustomerPaymentMethod> implements ICustomerPaymentMethodRepository {

  constructor(@InjectRepository(CustomerPaymentMethod) private readonly customerPaymentMethodRepository: Repository<CustomerPaymentMethod>) {
    super(customerPaymentMethodRepository);
  }

  getOneExcept(id: number, userId: number): Promise<CustomerPaymentMethod> {
    return this.customerPaymentMethodRepository.findOne({ where: { id: Not(id), customer_id: userId } })
  }

  getRLPaymentMethods(userId: number): Promise<CustomerPaymentMethod[]> {
    return this.customerPaymentMethodRepository.find({where: {company_id: 2, customer_id: userId}});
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
