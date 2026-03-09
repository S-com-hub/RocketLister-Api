import { Injectable, Inject, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { CustomerPaymentMethod } from '../entities/customer-payment-method.entity';
import { Customer } from '../entities/customer.entity';
import { CustomerPaymentMethodsRepository } from '../repositories/customer-payment-method.repository';
import { CustomersRepository } from '../repositories/customer.repository';
import { UserUtils } from '../utils/user.util';
import { UserPaymentUtils } from '../utils/user.payment.util';
import configuration from '../../../core/config/configuration';
import { CustomerAuthorizeProfile } from "../entities/customer-authorize-profile.entity";
import { CustomerAuthorizeProfileRepository } from "../repositories/customer-authorize-profile.repository";
import { APIContracts, APIControllers, Constants as SDKConstants } from 'authorizenet';


@Injectable()
export class CustomerPaymentService {
    constructor(
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(CustomerAuthorizeProfileRepository)
        private readonly customerAuthorizeProfileRepository: CustomerAuthorizeProfileRepository,
        @Inject(UserPaymentUtils.name)
        private readonly userPaymentUtils: UserPaymentUtils,
        @Inject(CustomerPaymentMethodsRepository.name)
        private readonly customerPaymentRepository: CustomerPaymentMethodsRepository,
    ) {
    }

    async createCustomerProfile(customer: Customer, cardDetails: any, billingData: any) {
        return (
            new Promise(async (resolve, reject) => {

                const opaqueData = await this.userPaymentUtils.createOpaqueData(cardDetails, APIContracts);

                const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

                const paymentType = new APIContracts.PaymentType();
                paymentType.setOpaqueData(opaqueData);

                const customerAddress = await this.userPaymentUtils.createCustomerAddress(cardDetails, billingData, customer, APIContracts);

                const customerPaymentProfileType = new APIContracts.CustomerPaymentProfileType();
                customerPaymentProfileType.setCustomerType(APIContracts.CustomerTypeEnum.INDIVIDUAL);
                customerPaymentProfileType.setPayment(paymentType);
                customerPaymentProfileType.setBillTo(customerAddress);

                let paymentProfilesList = [];
                paymentProfilesList.push(customerPaymentProfileType);

                const customerProfileType = new APIContracts.CustomerProfileType();
                customerProfileType.setMerchantCustomerId(customer.id);
                customerProfileType.setEmail(customer.email);
                customerProfileType.setDescription(customer.name);
                customerProfileType.setPaymentProfiles(paymentProfilesList);


                const createRequest = new APIContracts.CreateCustomerProfileRequest();
                createRequest.setProfile(customerProfileType);
                createRequest.setValidationMode(APIContracts.ValidationModeEnum.TESTMODE);
                createRequest.setMerchantAuthentication(merchantAuthenticationType);

                const ctrl = new APIControllers.CreateCustomerProfileController(createRequest.getJSON());
                if (configuration().app.isProd) {
                    ctrl.setEnvironment(SDKConstants.endpoint.production);
                } else {
                    ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                }

                ctrl.execute(async function () {

                    var apiResponse = ctrl.getResponse();

                    var response = new APIContracts.CreateCustomerProfileResponse(apiResponse);

                    //pretty print response

                    resolve(response);
                })
            }).then((response: any) => {
                return (
                    new Promise(async (resolve, reject) => {

                        if (response != null) {
                            if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                                const customerPaymentProfileId = response?.customerPaymentProfileIdList?.numericString?.[0].toString();

                                const paymentProfileDetails: any = await this.getCustomerPaymentProfileDetails(response.getCustomerProfileId(), customerPaymentProfileId);

                                if (paymentProfileDetails) {
                                    const cardNo = paymentProfileDetails.paymentProfile?.payment?.creditCard?.cardNumber;
                                    const cardType = paymentProfileDetails.paymentProfile?.payment?.creditCard?.cardType;

                                    await this.customerRepository.update(customer.id, { anet_customer_profile_id: response.getCustomerProfileId() });
                                    await this.customerAuthorizeProfileRepository.create({ customer_id: customer.id, company_id: 2, auth_profile_id: response.getCustomerProfileId() });
                                    await this.userPaymentUtils.updateCustomerPaymentDetails(
                                        customerPaymentProfileId,
                                        cardDetails,
                                        customer,
                                        cardNo,
                                        cardType
                                    );

                                    const customerPaymentProfileList = await this.customerPaymentRepository.getAll({ customer_id: customer.id });
                                    resolve(customerPaymentProfileList)
                                }
                            } else {
                                const responseData = {
                                    error: true,
                                    code: response.getMessages().getMessage()[0].getCode(),
                                    message: response.getMessages().getMessage()[0].getText()
                                }
                                reject(responseData);
                            }
                        } else {

                        }
                    }))
            })
        )
    }

    async createCustomerPaymentProfile(customer: Customer, cardDetails: any, billingData: any, orderDetails?: any, listingId?: number) {
        return (
            new Promise(async (resolve, reject) => {
                const opaqueData = await this.userPaymentUtils.createOpaqueData(cardDetails, APIContracts);
                const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

                const paymentType = new APIContracts.PaymentType();
                paymentType.setOpaqueData(opaqueData);

                const customerAddress = await this.userPaymentUtils.createCustomerAddress(cardDetails, billingData, customer, APIContracts);

                var profile = new APIContracts.CustomerPaymentProfileType();
                profile.setBillTo(customerAddress);
                profile.setPayment(paymentType);
                profile.setDefaultPaymentProfile(cardDetails.is_primary);

                var createRequest = new APIContracts.CreateCustomerPaymentProfileRequest();

                createRequest.setMerchantAuthentication(merchantAuthenticationType);
                createRequest.setCustomerProfileId(customer.anet_customer_profile_id);
                createRequest.setPaymentProfile(profile);

                var ctrl = new APIControllers.CreateCustomerPaymentProfileController(createRequest.getJSON());

                //Auth Env
                if (configuration().app.isProd) {
                    ctrl.setEnvironment(SDKConstants.endpoint.production);
                } else {
                    ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                }

                ctrl.execute(function () {
                    var apiResponse = ctrl.getResponse();

                    var response = new APIContracts.CreateCustomerPaymentProfileResponse(apiResponse);

                    //pretty print response
                    resolve(response);
                })
            }).then(async (response: any) => {
                return (new Promise(async (resolve, reject) => {
                    if (response != null) if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                        const customerPaymentId = response.getCustomerPaymentProfileId();

                        let paymentResponse = {};
                        if (orderDetails && orderDetails.total) {
                            paymentResponse = await this.callPaymentFromCustomerProfile(
                                customer.anet_customer_profile_id,
                                customerPaymentId,
                                orderDetails,
                                customer,
                                listingId
                            )
                        }

                        const cardNo = cardDetails.last_four;
                        const cardType = "";

                        await this.userPaymentUtils.updateCustomerPaymentDetails(
                            customerPaymentId,
                            cardDetails,
                            customer,
                            cardNo,
                            cardType
                        );

                        const customerPaymentProfileList = await this.customerPaymentRepository.getRLPaymentMethods(customer.id);

                        if (orderDetails && orderDetails.total) {
                            resolve(paymentResponse)
                        } else {
                            resolve(customerPaymentProfileList)
                        }
                        // return response;
                    } else {
                        const responseData = {
                            error: true,
                            code: response.getMessages().getMessage()[0].getCode(),
                            message: response.getMessages().getMessage()[0].getText()
                        }
                        resolve(responseData);
                    } else {

                    }

                }))


            })
        )
    }


    async getCustomerPaymentProfileDetails(customerProfileId: any, customerPaymentProfileId: any) {
        return (new Promise((resolve, reject) => {
            var getRequest = new APIContracts.GetCustomerPaymentProfileRequest();
            const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

            getRequest.setMerchantAuthentication(merchantAuthenticationType);
            getRequest.setCustomerProfileId(customerProfileId);
            if (customerPaymentProfileId) {
                getRequest.setCustomerPaymentProfileId(customerPaymentProfileId);
            }

            var ctrl = new APIControllers.GetCustomerProfileController(getRequest.getJSON());

            if (configuration().app.isProd) {
                ctrl.setEnvironment(SDKConstants.endpoint.production);
            } else {
                ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
            }

            ctrl.execute(function () {
                var apiResponse = ctrl.getResponse();
                let response: any;
                if (customerPaymentProfileId) {
                    response = new APIContracts.GetCustomerPaymentProfileResponse(apiResponse);
                } else {
                    response = new APIContracts.GetCustomerProfileResponse(apiResponse);
                }

                resolve(response);
            });
        }).then((response: any) => {
            return (
                new Promise((resolve, reject) => {
                    if (response != null) {
                        if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                            resolve(response);
                        } else {
                            const responseData = {
                                code: response.getMessages().getMessage()[0].getCode(),
                                message: response.getMessages().getMessage()[0].getText()
                            }
                            reject(responseData);
                        }
                    } else {

                    }
                })
            )
        }).catch((error) => {
            console.error(error);
            throw error;
        })
        )
    }


    async createAnAcceptPaymentTransaction(customer: Customer, cardDetails: any, billingData: any, order: any, listingId: number) {
        try {
            return (
                new Promise(async (resolve, reject) => {

                    const opaqueData = await this.userPaymentUtils.createOpaqueData(cardDetails, APIContracts);
                    const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

                    const paymentType = new APIContracts.PaymentType();
                    paymentType.setOpaqueData(opaqueData);

                    const billTo = await this.userPaymentUtils.createCustomerAddress(cardDetails, billingData, customer, APIContracts);

                    const orderDetails = new APIContracts.OrderType();
                    orderDetails.setInvoiceNumber(listingId);
                    orderDetails.setDescription(customer.name);

                    const transactionSetting1 = new APIContracts.SettingType();
                    transactionSetting1.setSettingName('duplicateWindow');
                    transactionSetting1.setSettingValue('120');

                    const transactionSetting2 = new APIContracts.SettingType();
                    transactionSetting2.setSettingName('recurringBilling');
                    transactionSetting2.setSettingValue('false');

                    const transactionSettingList = [];
                    transactionSettingList.push(transactionSetting1);
                    transactionSettingList.push(transactionSetting2);

                    const transactionSettings = new APIContracts.ArrayOfSetting();
                    transactionSettings.setSetting(transactionSettingList);

                    const transactionRequestType = new APIContracts.TransactionRequestType();
                    transactionRequestType.setTransactionType(APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
                    transactionRequestType.setPayment(paymentType);
                    transactionRequestType.setBillTo(billTo);
                    transactionRequestType.setAmount(order.total);
                    transactionRequestType.setOrder(orderDetails);
                    transactionRequestType.setTransactionSettings(transactionSettings);

                    const createRequest = new APIContracts.CreateTransactionRequest();
                    createRequest.setMerchantAuthentication(merchantAuthenticationType);
                    createRequest.setTransactionRequest(transactionRequestType);

                    //pretty print request

                    const ctrl = new APIControllers.CreateTransactionController(createRequest.getJSON());
                    //Defaults to sandbox
                    if (configuration().app.isProd) {
                        ctrl.setEnvironment(SDKConstants.endpoint.production);
                    } else {
                        ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                    }

                    ctrl.execute(async function () {

                        const apiResponse = ctrl.getResponse();

                        const response = new APIContracts.CreateTransactionResponse(apiResponse);

                        //pretty print response
                        resolve(response);
                    });
                }).then(async (response: any) => {
                    return (new Promise(async (resolve, reject) => {
                        if (response != null) {
                            if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                                if (response.getTransactionResponse().getMessages() != null) {
                                    if (cardDetails.remember_payment) {
                                        await this.createCustomerProfileFromTransaction(response, customer, cardDetails)

                                    }

                                    const responseData = {
                                        code: "I00001",
                                        message: response.getTransactionResponse().getMessages().getMessage()[0].getDescription(),
                                        response
                                    }
                                    resolve(responseData)

                                } else {
                                    const transactionId = response.getTransactionResponse().getTransId();
                                    const failedTransDetails: APIContracts.TransactionDetailsType = await this.getTransactionDetailsById(transactionId);

                                    if (response.getTransactionResponse().getErrors() != null) {
                                        const responseData = {
                                            code: response.getTransactionResponse().getErrors().getError()[0].getErrorCode(),
                                            message: response.getTransactionResponse().getErrors().getError()[0].getErrorText() +
                                                " " + failedTransDetails.getResponseReasonDescription(),
                                        }
                                        resolve(responseData)
                                    }
                                }
                            } else {
                                if (response.getTransactionResponse() != null && response.getTransactionResponse().getErrors() != null) {
                                    const responseData = {
                                        code: response.getTransactionResponse().getErrors().getError()[0].getErrorCode(),
                                        message: response.getTransactionResponse().getErrors().getError()[0].getErrorText()
                                    }
                                    resolve(responseData)
                                } else {
                                    const responseData = {
                                        code: response.getMessages().getMessage()[0].getCode(),
                                        message: response.getMessages().getMessage()[0].getText()
                                    }
                                    resolve(responseData);
                                }
                            }
                        } else {
                            resolve('Null Response.');

                        }
                    }))
                })

            )


        } catch (error) {

        }


    }

    async createCustomerProfileFromTransaction(paymentResponse: any, customer: any, cardDetails: any) {
        return (
            new Promise(async (resolve, reject) => {
                const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

                const createRequest = new APIContracts.CreateCustomerProfileFromTransactionRequest();
                createRequest.setTransId(paymentResponse.transactionResponse.transId);
                createRequest.setMerchantAuthentication(merchantAuthenticationType);

                const ctrl = new APIControllers.CreateCustomerProfileFromTransactionController(createRequest.getJSON());
                if (configuration().app.isProd) {
                    ctrl.setEnvironment(SDKConstants.endpoint.production);
                } else {
                    ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                }

                ctrl.execute(function () {

                    const apiResponse = ctrl.getResponse();

                    const response = new APIContracts.CreateCustomerProfileResponse(apiResponse);
                    console.log('create customer profile response:', response);
                    resolve(response);

                });
            }).then(async (response: any) => {
                return (new Promise(async (resolve, reject) => {
                    if (response != null) {
                        if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                            try {
                                //insert to customer payment profile
                                const paymentProfileResponse = response.getJSON().createCustomerProfileResponse;
                                await this.customerAuthorizeProfileRepository.create({ customer_id: customer.id, company_id: 2, auth_profile_id: paymentProfileResponse.customerProfileId })
                                await this.userPaymentUtils.updateCustomerPaymentDetails(
                                    paymentProfileResponse.customerPaymentProfileIdList.numericString,
                                    cardDetails,
                                    customer,
                                    paymentResponse.transactionResponse.accountNumber,
                                    paymentResponse.transactionResponse.accountType
                                );

                                const responseData = {
                                    code: "I00001",
                                    message: paymentResponse.transactionResponse.messages.message[0].description,
                                    paymentResponse: paymentResponse.transactionResponse
                                }

                                resolve(responseData);
                            } catch (error) {
                                console.error(error);
                                reject(error);
                            }

                        } else {
                            const responseData = {
                                code: response.getMessages().getMessage()[0].getCode(),
                                message: response.getMessages().getMessage()[0].getText()
                            }
                            resolve(responseData)
                        }
                    } else {

                    }
                }))
            })
        )
    }

    async callPaymentFromCustomerProfile(customerProfileId: string, customerPaymentProfileId: string, order: any, customer: Customer, listingId: number) {
        return (
            new Promise((resolve, reject) => {
                const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);
                const profileToCharge = new APIContracts.CustomerProfilePaymentType();
                profileToCharge.setCustomerProfileId(customerProfileId);

                const paymentProfile = new APIContracts.PaymentProfile();
                paymentProfile.setPaymentProfileId(customerPaymentProfileId);
                profileToCharge.setPaymentProfile(paymentProfile);

                const orderDetails = new APIContracts.OrderType();
                orderDetails.setInvoiceNumber(listingId);
                orderDetails.setDescription(customer.name);

                const transactionRequestType = new APIContracts.TransactionRequestType();
                transactionRequestType.setTransactionType(APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
                transactionRequestType.setProfile(profileToCharge);
                transactionRequestType.setAmount(order.total);
                transactionRequestType.setOrder(orderDetails);

                const createRequest = new APIContracts.CreateTransactionRequest();
                createRequest.setMerchantAuthentication(merchantAuthenticationType);
                createRequest.setTransactionRequest(transactionRequestType);

                //pretty print request
                const ctrl = new APIControllers.CreateTransactionController(createRequest.getJSON());
                if (configuration().app.isProd) {
                    ctrl.setEnvironment(SDKConstants.endpoint.production);
                } else {
                    ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                }

                ctrl.execute(function () {

                    const apiResponse = ctrl.getResponse();

                    const response = new APIContracts.CreateTransactionResponse(apiResponse);

                    //pretty print response

                    if (response != null) {
                        if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                            if (response.getTransactionResponse().getMessages() != null) {
                                const responseData = {
                                    code: response.messages.message[0].getCode(),
                                    message: response.getTransactionResponse().getMessages().getMessage()[0].getDescription(),
                                    response
                                }
                                resolve(responseData)
                            } else {

                                if (response.getTransactionResponse().getErrors() != null) {
                                    const responseData = {
                                        code: response.getTransactionResponse().getErrors().getError()[0].getErrorCode(),
                                        message: response.getTransactionResponse().getErrors().getError()[0].getErrorText()
                                    }
                                    resolve(responseData);
                                }

                            }
                        } else {

                            if (response.getTransactionResponse() != null && response.getTransactionResponse().getErrors() != null) {
                                const responseData = {
                                    code: response.getTransactionResponse().getErrors().getError()[0].getErrorCode(),
                                    message: response.getTransactionResponse().getErrors().getError()[0].getErrorText()
                                }
                                resolve(responseData);
                            } else {
                                const responseData = {
                                    code: response.getMessages().getMessage()[0].getCode(),
                                    message: response.getMessages().getMessage()[0].getText()
                                }
                                resolve(responseData);
                            }
                        }
                        resolve(response);
                    } else {
                        resolve(response);

                    }


                });
            }))
    }

    async updateCustomerPaymentProfile(customer, customerPaymentProfile, userDetails) {


        return (

            new Promise((resolve, reject) => {

                const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);
                const cardDetails = userDetails?.card_details;
                const billingDetails = userDetails?.billing_address;

                const cardNo = customerPaymentProfile.description;
                let cardMask = cardNo.match(/\b\d{4}\b/)


                var creditCardForUpdate = new APIContracts.CreditCardType();
                creditCardForUpdate.setCardNumber('XXXX' + cardMask[0]);
                // //'2023-12'
                creditCardForUpdate.setExpirationDate('XXXX');

                var paymentType = new APIContracts.PaymentType();
                paymentType.setCreditCard(creditCardForUpdate);

                var customerAddress = new APIContracts.CustomerAddressType();
                customerAddress.setFirstName(cardDetails.first_name);
                customerAddress.setLastName(cardDetails.last_name);
                customerAddress.setAddress(billingDetails.address);
                customerAddress.setCity(billingDetails.city);
                customerAddress.setState(billingDetails.state);
                customerAddress.setZip(billingDetails.zipcode);

                var customerForUpdate = new APIContracts.CustomerPaymentProfileExType();

                customerForUpdate.setPayment(paymentType);
                customerForUpdate.setDefaultPaymentProfile(cardDetails.is_primary);

                customerForUpdate.setCustomerPaymentProfileId(customerPaymentProfile.anet_payment_profile_id);
                customerForUpdate.setBillTo(customerAddress);

                var updateRequest = new APIContracts.UpdateCustomerPaymentProfileRequest();
                updateRequest.setMerchantAuthentication(merchantAuthenticationType);
                updateRequest.setCustomerProfileId(customer.anet_customer_profile_id);
                updateRequest.setPaymentProfile(customerForUpdate);
                updateRequest.setValidationMode(APIContracts.ValidationModeEnum.LIVEMODE);

                var ctrl = new APIControllers.UpdateCustomerPaymentProfileController(updateRequest.getJSON());
                if (configuration().app.isProd) {
                    ctrl.setEnvironment(SDKConstants.endpoint.production);
                } else {
                    ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
                }

                ctrl.execute(function () {

                    var apiResponse = ctrl.getResponse();

                    var response = new APIContracts.UpdateCustomerPaymentProfileResponse(apiResponse);

                    if (response != null) {
                        if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                            console.log('Successfully updated a customer payment profile with id: ' + customer.anet_customer_profile_id);
                        } else {
                            console.log('Error Code: ' + response.getMessages().getMessage()[0].getCode());
                            console.log('Error message: ' + response.getMessages().getMessage()[0].getText());
                        }
                    } else {

                    }

                    resolve(response);
                });
            })
        )
    }

    async deleteCustomerProfile(customerProfileId: any, customerPaymentProfileId?: any) {

        new Promise((resolve, reject) => {
            var deleteRequest = new APIContracts.DeleteCustomerPaymentProfileRequest();


            const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

            deleteRequest.setMerchantAuthentication(merchantAuthenticationType);
            deleteRequest.setCustomerProfileId(customerProfileId);
            deleteRequest.setCustomerPaymentProfileId(customerPaymentProfileId);

            //pretty print request

            const ctrl = new APIControllers.DeleteCustomerProfileController(deleteRequest.getJSON());
            if (configuration().app.isProd) {
                ctrl.setEnvironment(SDKConstants.endpoint.production);
            } else {
                ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
            }

            ctrl.execute(function () {

                const apiResponse = ctrl.getResponse();

                const response = new APIContracts.DeleteCustomerProfileResponse(apiResponse);

                if (response != null) {
                    if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
                        console.log('Successfully deleted a customer profile with id: ' + customerProfileId);
                    } else {
                        console.log('Error Code: ' + response.getMessages().getMessage()[0].getCode());
                        console.log('Error message: ' + response.getMessages().getMessage()[0].getText());
                    }
                } else {

                }

                resolve(response);
            });
        })
    }

    async refundTransaction(transactionId: string, payment_description, amount): Promise<any> {
        return new Promise(async (resolve, reject) => {

            var creditCard = new APIContracts.CreditCardType();
            let cardMask = payment_description.match(/\b\d{4}\b/)
            creditCard.setCardNumber('XXXX' + cardMask[0]);
            creditCard.setExpirationDate('xxxx');

            const merchantAuthenticationType = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

            const paymentType = new APIContracts.PaymentType();
            paymentType.setCreditCard(creditCard);

            const transactionRequestType = new APIContracts.TransactionRequestType();
            transactionRequestType.setTransactionType(APIContracts.TransactionTypeEnum.REFUNDTRANSACTION);
            transactionRequestType.setPayment(paymentType);
            transactionRequestType.setAmount(amount);
            transactionRequestType.setRefTransId(transactionId);

            const createRequest = new APIContracts.CreateTransactionRequest();
            createRequest.setMerchantAuthentication(merchantAuthenticationType);
            createRequest.setTransactionRequest(transactionRequestType);

            // Pretty print request
            console.log(JSON.stringify(createRequest.getJSON(), null, 2));

            const ctrl = new APIControllers.CreateTransactionController(createRequest.getJSON());

            ctrl.execute(() => {
                const apiResponse = ctrl.getResponse();
                const response = new APIContracts.CreateTransactionResponse(apiResponse);

                // Pretty print response
                console.log(JSON.stringify(response, null, 2));

                if (response) {
                    if (response.getMessages().getResultCode() === APIContracts.MessageTypeEnum.OK) {
                        if (response.getTransactionResponse().getMessages()) {
                            console.log('Successfully created transaction with Transaction ID: ' + response.getTransactionResponse().getTransId());
                            console.log('Response Code: ' + response.getTransactionResponse().getResponseCode());
                            console.log('Message Code: ' + response.getTransactionResponse().getMessages().getMessage()[0].getCode());
                            console.log('Description: ' + response.getTransactionResponse().getMessages().getMessage()[0].getDescription());
                            resolve(response);
                        } else {
                            console.log('Failed Transaction.');
                            if (response.getTransactionResponse().getErrors()) {
                                console.log('Error Code: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorCode());
                                console.log('Error message: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorText());
                            }
                            reject(new Error('Failed Transaction'));
                        }
                    } else {
                        console.log('Failed Transaction.');
                        if (response.getTransactionResponse() && response.getTransactionResponse().getErrors()) {
                            console.log('Error Code: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorCode());
                            console.log('Error message: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorText());
                        } else {
                            console.log('Error Code: ' + response.getMessages().getMessage()[0].getCode());
                            console.log('Error message: ' + response.getMessages().getMessage()[0].getText());
                        }
                        reject(new Error('Failed Transaction'));
                    }
                } else {
                    console.log('Null Response.');
                    reject(new Error('Null Response'));
                }
            });
        });
    }

    async getTransactionDetailsById(transactionId: any) {
        // Create merchant authentication
        const merchantAuthentication = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);

        // Create transaction details request
        const request = new APIContracts.GetTransactionDetailsRequest();
        request.setMerchantAuthentication(merchantAuthentication);
        request.setTransId(transactionId);

        // Prepare request controller
        const ctrl = new APIControllers.GetTransactionDetailsController(request.getJSON());

        // Execute request
        return new Promise((resolve, reject) => {
            ctrl.execute((err: any, apiResponse: any) => {
                if (err) {
                    reject(err);
                } else {
                    const response = ctrl.getResponse();
                    const result = new APIContracts.GetTransactionDetailsResponse(response);

                    if (result.getMessages().getResultCode() === APIContracts.MessageTypeEnum.OK) {
                        resolve(result.getTransaction());
                    } else {
                        reject(result.getMessages().getMessage()[0].getText());
                    }
                }
            });
        });
    }

    async voidTransaction(transactionId: string): Promise<any> {

        const merchantAuthentication = this.userPaymentUtils.setMerchantAuthenticationType(APIContracts);
        const transactionRequest = new APIContracts.TransactionRequestType();
        transactionRequest.setTransactionType(APIContracts.TransactionTypeEnum.VOIDTRANSACTION);
        transactionRequest.setRefTransId(transactionId);

        const request = new APIContracts.CreateTransactionRequest();
        request.setMerchantAuthentication(merchantAuthentication);
        request.setTransactionRequest(transactionRequest);


        const ctrl = new APIControllers.CreateTransactionController(request.getJSON());

        return new Promise((resolve, reject) => {    
            ctrl.execute(() => {
                const apiResponse = ctrl.getResponse();

                if (!apiResponse) {
                    const apiError = ctrl.getError();
                    return reject(new Error('Null response from Authorize.Net'));
                }

                const response = new APIContracts.CreateTransactionResponse(apiResponse);

                const resultCode = response.getMessages().getResultCode();

                if (resultCode === APIContracts.MessageTypeEnum.OK) {
                    const transResponse = response.getTransactionResponse();
                    if (transResponse?.getMessages()) {
                        const msg = transResponse.getMessages().getMessage()[0];
                        return resolve({
                            success: true,
                            transactionId: transResponse.getTransId(),
                            message: msg.getDescription(),
                        });
                    } else {
                        return reject(new Error('Transaction failed with no messages.'));
                    }
                } else {
                    const transResponse = response.getTransactionResponse();
                    if (transResponse?.getErrors()) {
                        const error = transResponse.getErrors().getError()[0];
                        return reject(new Error(error.getErrorText()));
                    } else {
                        const errorMsg = response.getMessages().getMessage()[0].getText();
                        return reject(new Error(errorMsg));
                    }
                }
            });
        });
    }
    
    async checkTransactionStatus(transactionId: string): Promise<any> {
    try {
        const transaction: any = await this.getTransactionDetailsById(transactionId);

        if (!transaction) {
            throw new Error('No transaction details found');
        }

        const status = transaction.getTransactionStatus();
        const transType = transaction.getTransactionType();
        const settleAmount = transaction.getSettleAmount?.() || 0;

        let action: 'VOID' | 'REFUND' | 'NONE' = 'NONE';

        if (['authorizedPendingCapture', 'capturedPendingSettlement'].includes(status)) {
            action = 'VOID';
        } else if (status === 'settledSuccessfully') {
            action = 'REFUND';
        }
        return {
            success: true,
            action,
            status,
            transType,
            settleAmount,
        };

    } catch (error: any) {
        throw new Error(error.message || 'Failed to check transaction status');
    }
}

}