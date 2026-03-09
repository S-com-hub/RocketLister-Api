import { Inject } from "@nestjs/common";
import { CustomerPaymentMethod } from "../entities/customer-payment-method.entity";
import { Customer } from "../entities/customer.entity";
import { CustomerPaymentMethodsRepository } from "../repositories/customer-payment-method.repository";
import { CustomersRepository } from "../repositories/customer.repository";
import configuration from "src/core/config/configuration";


export class UserPaymentUtils {
    constructor(
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(CustomerPaymentMethodsRepository.name)
        private readonly customerPaymentRepository: CustomerPaymentMethodsRepository
    ) { }

    public async createCustomerAddress(cardDetails, billingData, customer, ApiContracts) {
        const customerAddress = new ApiContracts.CustomerAddressType();
        customerAddress.setFirstName(cardDetails.first_name);
        customerAddress.setLastName(cardDetails.last_name);
        customerAddress.setAddress(billingData.address);
        customerAddress.setCity(billingData.city);
        customerAddress.setState(billingData.state);
        customerAddress.setZip(billingData.zipcode);
        customerAddress.setPhoneNumber(customer.phone);
        return customerAddress;
    };

    // Helper function to create an opaque data object
    public async createOpaqueData(cardDetails, ApiContracts) {
        const opaqueData = new ApiContracts.OpaqueDataType();
        opaqueData.setDataDescriptor('COMMON.ACCEPT.INAPP.PAYMENT');
        opaqueData.setDataValue(cardDetails.opp_data);
        return opaqueData;
    };

    // Helper function to create a payment type
    public createPaymentType(opaqueData, ApiContracts) {
        const paymentType = new ApiContracts.PaymentType();
        paymentType.setOpaqueData(opaqueData);
        return paymentType;
    };

    // Helper function to create a payment type
    public setMerchantAuthenticationType(ApiContracts) {
        const merchantAuthenticationType = new ApiContracts.MerchantAuthenticationType();
        merchantAuthenticationType.setName(configuration().payment.apiLoginKey);
        merchantAuthenticationType.setTransactionKey(configuration().payment.transactionKey);
        return merchantAuthenticationType;
    };

    async updateCustomerPaymentDetails(
        customerPaymentProfileId: string,
        cardDetails: any,
        customer: Customer,
        cardNo: string,
        cardType: string,
    ): Promise<any> {
        try {
            if (cardDetails.is_primary) {
                //clear out any previous primary
                await this.customerPaymentRepository.updateAll({ customer_id: customer.id }, { is_primary: 0 });
            }

            const customerPayment = new CustomerPaymentMethod();
            const cardMonth = cardDetails.exp_month;
            const cardYear = cardDetails.exp_year;

            //const paymentDescription= cardNo+" "+cardType;
            const paymentDescription = "Credit Card ending in " + cardNo.substring(cardNo.length - 4) + " (Exp. " + cardMonth + "/" + cardYear + ")";
            customerPayment.customer_id = customer.id;
            customerPayment.anet_payment_profile_id = customerPaymentProfileId;
            customerPayment.description = paymentDescription;
            customerPayment.is_primary = cardDetails.is_primary;
            customerPayment.company_id = 2;

            await this.customerPaymentRepository.create(customerPayment);

        } catch (error) {
            throw error;
        }
    }


}