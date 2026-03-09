import {
  Injectable,
  Inject,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  ForbiddenException,
  Module
} from '@nestjs/common';
import {classToPlain, plainToClass} from 'class-transformer';
import {IPagination} from 'src/core/pagination';
import {PaginatedDataDTO} from 'src/core/pagination/dtos/paginated-data.dto';
import {ValidationException} from 'src/core/validation';
import {In, Like} from 'typeorm';
import {CreateAffiliateDTO} from '../dto/createAffiliate.dto';
import {UpdateAffiliateDTO} from '../dto/updateAffiliate.dto';
import {CreateAffiliateReferralDTO} from '../dto/createAffiliateReferral.dto';
import {UpdateAffiliateReferralDTO} from '../dto/updateAffiliateReferral.dto';
import {Affiliate} from '../entities/affiliate.entity';
import {AffiliateConfig, AffiliateTierConfig, LandingPageAssetSourceConfig, defaultAffiliateConfig} from 'src/constants/affiliate.constant';
import {AffiliateReferral} from '../entities/affiliate-referral.entity';
import {AffiliateTransaction} from '../entities/affiliate-transaction.entity';
import {AffiliateRepository} from '../repositories/affiliate.repository';
import {AffiliateReferralRepository} from '../repositories/affiliate-referral.repository';
import {AffiliateTransactionRepository} from '../repositories/affiliate-transaction.repository';
import {LandingPageRepository} from '../repositories/landing-page.repository';
import {LandingPageAssetRepository} from '../repositories/landing-page-asset.repository';
import {LandingPageBindingRepository} from '../repositories/landing-page-binding.repository';
import {LandingPageComponentRepository} from '../repositories/landing-page-component.repository';
import {LandingPageComponentBindingRepository} from '../repositories/landing-page-component-binding.repository';
import {CustomersRepository} from '../../user/repositories/customer.repository';
import { SystemParameterRepository } from 'src/modules/system-parameter/repositories/system_parameter.repository';
import { SystemParameterService } from 'src/modules/system-parameter/services/system_parameter.service';
import {Customer} from '../../user/entities/customer.entity';
import { BrokeragesRepository } from 'src/modules/user/repositories/brokerage.repository';
import {Brokerage} from '../../user/entities/brokerage.entity';
import {TitleCompany} from '../../user/entities/title-company.entity';
import {TitleCompanysRepository} from '../../user/repositories/title-company.repository';
import { UserUtils } from '../../user/utils/user.util';
import { UserModule } from 'src/modules/user/user.module';
import { create } from 'domain';
import { Market } from 'src/modules/product/entities/markets.entity';
import { AffiliateType } from 'src/enums/affiliate-type.enum';
import { AffiliateStatus } from 'src/enums/affiliate-status.enum';
import { AffiliateTier } from 'src/enums/affiliate-tier.enum';
import { AffiliateTransactionStatus } from 'src/enums/affiliate-transaction-status.enum';
import { AffiliateTransactionType } from 'src/enums/affiliate-transaction-type.enum';
import { AffiliateNotificationType } from 'src/enums/affiliate-notification-type.enum';
import { AffiliateSystemParameterPath } from 'src/enums/affiliate-system-parameter-path.enum';
import { LandingPage } from 'src/modules/affiliate/entities/landing-page.entity';
import { LandingPageBinding } from 'src/modules/affiliate/entities/landing-page-binding.entity';
import { LandingPageAsset } from 'src/modules/affiliate/entities/landing-page-asset.entity';
import { LandingPageComponent } from 'src/modules/affiliate/entities/landing-page-component.entity';
import { LandingPageComponentBinding } from 'src/modules/affiliate/entities/landing-page-component-binding.entity';
import { ReferralStatus } from 'src/enums/referral-status.enum';
import { ReferralMilestone } from 'src/enums/referral-milestone.enum';
import { EmailService } from 'src/modules/email/services/email.service';
import { EmailUtils } from 'src/modules/email/utils/email.util';
import { UpdateLandingPageBindingDTO } from '../dto/updateLandingPageBinding.dto';
import { DefaultLandingPageBindingDTO } from '../dto/defaultLandingPageBinding.dto';
import { DefaultLandingPageComponentBindingDTO } from '../dto/defaultLandingPageComponentBinding.dto';
import { UpdateLandingPageComponentBindingDTO } from '../dto/updateLandingPageComponentBinding.dto';
import { LandingPageAssetType } from 'src/enums/landing-page-asset-type.enum';
import { LandingPageAssetSource } from 'src/enums/landing-page-asset-source.enum';
import { LandingPageSource } from 'src/enums/landing-page-source.enum';
import { CreateLandingPageAssetDTO } from '../dto/createLandingPageAsset.dto';
import { FileStoreService } from "../../../modules/file-store/services/file-store.service";
import { url } from 'inspector';
import { CreateLandingPageDTO } from '../dto/createLandingPage.dto';
import { UpdateLandingPageDTO } from '../dto/updateLandingPage.dto';
import builderioAxios from '../builderioAxios';
import { builder } from '@builder.io/sdk';
import { get } from 'http';
import { UpdateLandingPageComponentDTO } from '../dto/updateLandingPageComponent.dto';
import { UpdatePasswordRequestDTO } from 'src/modules/auth/dto/updatePasswordRequest.dto';
import { MessageResponseDTO } from 'src/modules/auth/dto/messageResponse.dto';
import Password from "node-php-password";

@Injectable()
export class AffiliateService {


  constructor(
    @Inject(AffiliateRepository)
    private readonly affiliateRepository: AffiliateRepository,
    @Inject(AffiliateReferralRepository)
    private readonly affiliateReferralRepository: AffiliateReferralRepository,
    @Inject(AffiliateTransactionRepository)
    private readonly affiliateTransactionRepository: AffiliateTransactionRepository,
    @Inject(CustomersRepository)
    private readonly customerRepository: CustomersRepository,
    @Inject(BrokeragesRepository.name)
    private readonly brokerageRepository: BrokeragesRepository,
    @Inject(TitleCompanysRepository.name)
    private readonly titleCompanyRepository: TitleCompanysRepository,
    private readonly landingPageRepository: LandingPageRepository,
    private readonly landingPageAssetRepository: LandingPageAssetRepository,
    private readonly landingPageBindingRepository: LandingPageBindingRepository,
    private readonly landingPageComponentRepository: LandingPageComponentRepository,
    private readonly landingPageComponentBindingRepository: LandingPageComponentBindingRepository,
    private readonly emailService: EmailService,
    private readonly fileStoreService: FileStoreService,
    private readonly systemParameterService: SystemParameterService,
    private readonly userUtils: UserUtils,
  ) {
  }
  private currentAffiliateConfig: AffiliateConfig

  async createUnregisteredAffiliate(customer: Customer) {
    try {
      let affiliate = new Affiliate();
      affiliate.customer = customer;
      affiliate.affiliate_status = AffiliateStatus.unregistered;
      affiliate.created_at = new Date();
      affiliate.updated_at = new Date();
      affiliate.deleted_at = null;
      affiliate.credit_cap = defaultAffiliateConfig.creditCap;
      affiliate.affiliate_type = AffiliateType.agent;
      affiliate.name = customer.name;
      affiliate.email = customer.email ? String(customer.email) : null;
      affiliate.phone = customer.phone ? String(Number(customer.phone)) : null;
      affiliate.market = customer.primary_market ? { id: customer.primary_market } as Market : null;

      const newAffiliate: Affiliate = await this.affiliateRepository.create(affiliate);
      return newAffiliate;
    } catch (error) {
      console.log("Error creating unregistered affiliate", error);
      throw error;
    }
  }

  async getCurrentAffiliateConfig(force : boolean = false) : Promise<AffiliateConfig> {
    if(this.currentAffiliateConfig && !force) {
      return this.currentAffiliateConfig;
    }
    const config = await this.systemParameterService.getSystemParameterMap();
    let affiliateConfig = defaultAffiliateConfig;
    affiliateConfig.creditValue = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_CREDIT_VALUE));
    affiliateConfig.orderThreshold = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_ORDER_THRESHOLD));
    affiliateConfig.referralExpiry = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_REFERRAL_EXPIRY));
    affiliateConfig.discountThreshold = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_DISCOUNT_THRESHOLD));
    affiliateConfig.creditCap = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_CREDIT_CAP));
    affiliateConfig.orderNotificationLimit = Number(config.get(AffiliateSystemParameterPath.AFFILIATE_ORDER_NOTIFICATION_LIMIT));
    affiliateConfig.tierConfigs[AffiliateTier.normal] = {
      creditsPerOrder: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_NORMAL_CREDITS_PER_ORDER)),
      referralThreshold: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_NORMAL_REFERRAL_THRESHOLD)),
    };
    affiliateConfig.tierConfigs[AffiliateTier.bronze] = {
      creditsPerOrder: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_BRONZE_CREDITS_PER_ORDER)),
      referralThreshold: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_BRONZE_REFERRAL_THRESHOLD)),
    };
    affiliateConfig.tierConfigs[AffiliateTier.silver] = {
      creditsPerOrder: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_SILVER_CREDITS_PER_ORDER)),
      referralThreshold: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_SILVER_REFERRAL_THRESHOLD)),
    };
    affiliateConfig.tierConfigs[AffiliateTier.gold] = {
      creditsPerOrder: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_GOLD_CREDITS_PER_ORDER)),
      referralThreshold: Number(config.get(AffiliateSystemParameterPath.AFFILIATE_TIER_GOLD_REFERRAL_THRESHOLD)),
    };

    this.currentAffiliateConfig = affiliateConfig;
    return affiliateConfig;
  }
  async createAffiliate(createAffiliateDTO: CreateAffiliateDTO) {
    try {
      const currentConfig = await this.getCurrentAffiliateConfig();
      let affiliate = new Affiliate();
      affiliate.name = createAffiliateDTO.name;
      affiliate.first_name = createAffiliateDTO.first_name;
      affiliate.last_name = createAffiliateDTO.last_name;
      affiliate.password_hash = createAffiliateDTO.password ? await this.userUtils.encryptPassword(createAffiliateDTO.password) : null;
      affiliate.is_login_enabled = createAffiliateDTO.is_login_enabled ?? false;
      affiliate.affiliate_type = createAffiliateDTO.affiliate_type;
      affiliate.affiliate_status = createAffiliateDTO.affiliate_status ?? AffiliateStatus.active;
      affiliate.affiliate_tier = createAffiliateDTO.affiliate_tier ?? AffiliateTier.normal;
      affiliate.email = createAffiliateDTO.email ? String(createAffiliateDTO.email) : null;
      affiliate.phone = createAffiliateDTO.phone ? String(Number(createAffiliateDTO.phone)) : null;
      affiliate.market = createAffiliateDTO.market_id ? { id: createAffiliateDTO.market_id } as Market : null;
      affiliate.created_at = new Date();
      affiliate.updated_at = new Date();
      affiliate.deleted_at = null;
      affiliate.customer = createAffiliateDTO.customer_id ? { id: createAffiliateDTO.customer_id}  as Customer : null;
      affiliate.brokerage = createAffiliateDTO.brokerage_id ? { id: createAffiliateDTO.brokerage_id} as Brokerage : null;
      affiliate.title_company = createAffiliateDTO.title_company_id ? { id: createAffiliateDTO.title_company_id} as TitleCompany : null;
      affiliate.credit_cap = createAffiliateDTO.credit_cap;
      affiliate.affiliate_link = createAffiliateDTO.affiliate_link ? String(createAffiliateDTO.affiliate_link) : null;
      affiliate.is_login_enabled = createAffiliateDTO.is_login_enabled ?? false;
      if(createAffiliateDTO.password) {
        affiliate.password_hash = await this.userUtils.encryptPassword(createAffiliateDTO.password);
      }

      const emailExists = await this.affiliateRepository.getOne({email: affiliate.email});
      if(emailExists) {
        throw new BadRequestException("Affiliate with this email already exists.");
      }
      if(!affiliate.customer) {
        const customerWithEmail = await this.customerRepository.getOne({email: affiliate.email});
        if(customerWithEmail) {
          throw new BadRequestException("No customer associated with this affiliate, but a customer with the same email already exists. Please associate with the existing customer or use a different email.");
        }
      }
      const newAffiliate: Affiliate = await this.affiliateRepository.createAffiliate(affiliate);
      if(newAffiliate) {
        const landingPage = await this.landingPageRepository.getOne({name: currentConfig.defaultLandingPageName});
        if(landingPage) {
          const landingPageBinding = await this.bindLandingPage(newAffiliate.id, landingPage.id);
          if(landingPageBinding) {
            const componentBindings = await this.bindLandingPageComponents(landingPageBinding);
          }
        }
      }

      return newAffiliate;
    } catch (error) {
      console.log("Error creating affiliate", error);
      throw error
    }
  }

  async createAffiliateReferral(createAffiliateReferralDTO: CreateAffiliateReferralDTO) {
    try {
      let affiliateReferral = new AffiliateReferral();
      affiliateReferral.affiliate = createAffiliateReferralDTO.affiliate_id ? { id: createAffiliateReferralDTO.affiliate_id } as Affiliate : null;
      affiliateReferral.customer = createAffiliateReferralDTO.customer_id ? { id: createAffiliateReferralDTO.customer_id } as Customer : null;
      affiliateReferral.registered_date = new Date();

      const existingReferral = await this.affiliateReferralRepository.getAffiliateReferralById("customer.id=:customerId",{ customerId: createAffiliateReferralDTO.customer_id });
      if(existingReferral) {
        throw new BadRequestException("Affiliate referral for this customer already exists.");
      }
      const newAffiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.create(affiliateReferral);
      return newAffiliateReferral;
    } catch (error) {
      console.log("Error creating affiliate reference", error);
      throw error
    }
  }

  async getAffiliateList(pagination: IPagination, name: string, market: number, affiliate_type: string, affiliate_status: string): Promise<PaginatedDataDTO<Affiliate>> {
    try {
        const filters: any = {};
        if(market) {
          filters.market_id = market;
        }
        if (name) {
            filters.name = name;
        }
        if( affiliate_type) {
          filters.affiliate_type = affiliate_type;
        }
        if( affiliate_status) {
          filters.affiliate_status = affiliate_status;
        } 
        const result = await this.affiliateRepository.getAffiliateList(pagination, filters);
        pagination.totalPages = Math.floor(result.total / pagination.limit);
        pagination.totalCount = result.total;
        pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
        return {
          list: result.data,
          _meta: pagination,
        };
    } catch (error) {
      throw error

    }
  }

  async getAffiliateReferrals(affiliateId: number, pagination: IPagination, name: string, status: string): Promise<PaginatedDataDTO<AffiliateReferral>> {
    try {
      let affiliateQuery = null;
      const result = await this.affiliateReferralRepository.getReferralsByAffiliate(affiliateId, pagination, name, status);
      pagination.totalPages = Math.floor(result.total / pagination.limit);
      pagination.totalCount = result.total;
      pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
      return {
        list: result.data,
        _meta: pagination,
      };
    } catch (error) {
      throw error
    }
  }
  async getAffiliateTransactions(affiliateId: number, pagination: IPagination, name: string, status: string): Promise<PaginatedDataDTO<AffiliateReferral>> {
    try {
      let affiliateQuery = null;
      const result = await this.affiliateTransactionRepository.getTransactionsByAffiliate(affiliateId, pagination, name, status);
      pagination.totalPages = Math.floor(result.total / pagination.limit);
      pagination.totalCount = result.total;
      pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
      return {
        list: result.data,
        _meta: pagination,
      };
    } catch (error) {
      throw error
    }
  }
  async getAffiliateLinks() {
    try {
      const result = await this.affiliateRepository.getAffiliateLinks();
      return result;
    } catch (error) {
      throw error
    }
  } 

  async updateAffiliate(updateAffiliateDTO: UpdateAffiliateDTO, affiliateId: number) {
    try {
      const affiliateRequest: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      if (affiliateRequest) {
        let affiliateChange: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
        if (affiliateChange) {
          affiliateChange.market = { id: updateAffiliateDTO.market_id } as Market;
          affiliateChange.customer = updateAffiliateDTO.customer_id ? { id: updateAffiliateDTO.customer_id } as Customer : null;
          affiliateChange.brokerage = updateAffiliateDTO.brokerage_id ? { id: updateAffiliateDTO.brokerage_id } as Brokerage : null;
          affiliateChange.title_company = updateAffiliateDTO.title_company_id ? { id: updateAffiliateDTO.title_company_id } as TitleCompany : null;
          affiliateChange.name = updateAffiliateDTO.name;
          affiliateChange.first_name = updateAffiliateDTO.first_name;
          affiliateChange.last_name = updateAffiliateDTO.last_name;
          affiliateChange.email = updateAffiliateDTO.email;
          affiliateChange.phone = updateAffiliateDTO.phone ? String(Number(updateAffiliateDTO.phone)) : null;
          affiliateChange.affiliate_type = updateAffiliateDTO.affiliate_type;
          affiliateChange.affiliate_status = updateAffiliateDTO.affiliate_status;
          affiliateChange.affiliate_tier = updateAffiliateDTO.affiliate_tier;
          affiliateChange.credit_cap = updateAffiliateDTO.credit_cap;
          affiliateChange.affiliate_link = updateAffiliateDTO.affiliate_link ? String(updateAffiliateDTO.affiliate_link) : null;
          affiliateChange.is_login_enabled = updateAffiliateDTO.is_login_enabled;
          if(updateAffiliateDTO.password) {
            affiliateChange.password_hash = await this.userUtils.encryptPassword(updateAffiliateDTO.password);
          }

          const affiliateSaved: Affiliate = await this.affiliateRepository.updateAndGetEntity(affiliateChange.id, affiliateChange);

          const affiliateType = affiliateSaved.affiliate_type;
          if(affiliateType === AffiliateType.broker) {
            let brokerageChange = await this.brokerageRepository.getOne({id: affiliateSaved.brokerage.id});
            if(brokerageChange) {
              brokerageChange.icon = updateAffiliateDTO.brokerage_icon;
              brokerageChange.address = updateAffiliateDTO.address;
              brokerageChange.city = updateAffiliateDTO.city;
              brokerageChange.state = updateAffiliateDTO.state;
              brokerageChange.zipcode = updateAffiliateDTO.zipcode;
              if(!brokerageChange.phone) {
                brokerageChange.phone = affiliateSaved.phone;
              }
              if(!brokerageChange.email) {
                brokerageChange.email = affiliateSaved.email;
              }
              await this.brokerageRepository.update(brokerageChange.id, brokerageChange);
            }
          } else if(affiliateType === AffiliateType.title_company || affiliateType === AffiliateType.title_company_rep) {
            let titleCompanyChange = await this.titleCompanyRepository.getOne({id: affiliateSaved.title_company.id});
            if(titleCompanyChange) {
              titleCompanyChange.icon = updateAffiliateDTO.title_company_icon;
              titleCompanyChange.address = updateAffiliateDTO.address;
              titleCompanyChange.city = updateAffiliateDTO.city;
              titleCompanyChange.state = updateAffiliateDTO.state;
              titleCompanyChange.zipcode = updateAffiliateDTO.zipcode;
              if(!titleCompanyChange.phone) {
                titleCompanyChange.phone = affiliateSaved.phone;
              }
              if(!titleCompanyChange.email) {
                titleCompanyChange.email = affiliateSaved.email;
              }
              await this.titleCompanyRepository.update(titleCompanyChange.id, titleCompanyChange);
            }
          }
          return affiliateSaved;
        } else {
          throw new NotFoundException()
        }
      }

    } catch (error) {
      throw error;
    }
  }

  async notifyAffiliate(affiliateId: number, customerId: number, notificationType: AffiliateNotificationType) {
    try {
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getAffiliateReferralById("customer.id=:customerId",{ customerId: customerId });
      if (affiliateReferral) {
        const referralData = {
          affiliate_name: affiliateReferral.affiliate.name,
          affiliate_email: affiliateReferral.affiliate.email,
          affiliate_phone: EmailUtils.formatPhoneNumber(affiliateReferral.affiliate.phone),
          referral_name: affiliateReferral.customer.name,
          referral_email: affiliateReferral.customer.email,
          referral_phone: EmailUtils.formatPhoneNumber(affiliateReferral.customer.phone),
          referral_milestone: EmailUtils.humanize(affiliateReferral.referral_milestone),
        }
        if(notificationType === AffiliateNotificationType.new_referral) {
          this.emailService.sendNewAffiliateReferralNotification(affiliateReferral.affiliate.email, referralData);
        } else if(notificationType === AffiliateNotificationType.new_referral_milestone) {
          this.emailService.sendNewAffiliateReferralMilestoneNotification(affiliateReferral.affiliate.email, referralData);
        }
      } else {
        throw new NotFoundException("Affiliate referral not found.");
      }
    } catch (error) {
      console.error("Error notifying affiliate", error);
      throw error;
    }
  }
  async updateAffiliateReferral(updateAffiliateReferralDTO: UpdateAffiliateReferralDTO, affiliateReferralId: number) {
    try {
      const affiliateReferralRequest: AffiliateReferral = await this.affiliateReferralRepository.getOne({id: affiliateReferralId});
      if (affiliateReferralRequest) {
        let affiliateReferralChange: AffiliateReferral = await this.affiliateReferralRepository.getOne({id: affiliateReferralId});
        if (affiliateReferralChange) {
          if(updateAffiliateReferralDTO.affiliate_id && (!affiliateReferralChange.affiliate || affiliateReferralChange.affiliate.id !== updateAffiliateReferralDTO.affiliate_id)) {
            const newAffiliate = await this.affiliateRepository.getOne({id: updateAffiliateReferralDTO.affiliate_id});
            if(newAffiliate) {
              affiliateReferralChange.affiliate = newAffiliate;
              await this.subtractAffiliateReferral(affiliateReferralChange.id);
              await this.sumAffiliateReferral(newAffiliate.id, affiliateReferralChange.id);
            }
          }
          affiliateReferralChange.first_order_date = updateAffiliateReferralDTO.first_order_date ? new Date(updateAffiliateReferralDTO.first_order_date) : null;
          affiliateReferralChange.last_order_date = updateAffiliateReferralDTO.last_order_date ? new Date(updateAffiliateReferralDTO.last_order_date) : null;
          affiliateReferralChange.order_count = updateAffiliateReferralDTO.order_count;
          affiliateReferralChange.credits_earned = updateAffiliateReferralDTO.credits_earned;
          affiliateReferralChange.total_order_value = updateAffiliateReferralDTO.total_order_value;
          affiliateReferralChange.referral_status = updateAffiliateReferralDTO.referral_status;
          affiliateReferralChange.referral_milestone = updateAffiliateReferralDTO.referral_milestone;

          const affiliateReferralSaved: AffiliateReferral = await this.affiliateReferralRepository.updateAndGetEntity(affiliateReferralChange.id, affiliateReferralChange);

          return affiliateReferralSaved;

        } else {
          throw new NotFoundException()
        }
      }

    } catch (error) {
      throw error;
    }
  }

  async removeAffiliate(affiliateId: number) {
    try {
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      if (affiliate) {
          const affiliateDeleted = await this.affiliateRepository.update(affiliateId, { deleted_at: new Date() });
        } else {
          throw new NotFoundException()
        }
    } catch (error) {
      throw error;
    }
  }

  async removeAffiliateReferral(affiliateReferralId: number) {
    try {
      await this.subtractAffiliateReferral(affiliateReferralId);      
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getOne({id: affiliateReferralId});
      if (affiliateReferral) {
          const affiliateDeleted = await this.affiliateReferralRepository.update(affiliateReferralId, { deleted_at: new Date() });
        } else {
          throw new NotFoundException()
        }
    } catch (error) {
      throw error;
    }
  }

  async getAffiliateByLink(affiliateLink: string) {
    try {
      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateByLink(affiliateLink);
      if (affiliate) {
        return affiliate;
      } else {
        throw new NotFoundException("Affiliate not found.");
      }
    } catch (error) {
      throw error;
    } 
  }

  async getLandingPageById(id: number): Promise<LandingPage> {
    try {
      const landingPage: LandingPage = await this.landingPageRepository.getOne({id: id});
      if (landingPage) {
        return landingPage;
      } else {
        throw new NotFoundException("Landing page not found.");
      }
    } catch (error) {
      console.error("Error fetching landing page by ID", error);
      throw new InternalServerErrorException("Failed to fetch landing page.");
    }
  }

  async getLandingPageByContentId(content_id: string): Promise<LandingPage> {
    try {
      const landingPage: LandingPage = await this.landingPageRepository.getOne({content_id: content_id});
      if (landingPage) {
        return landingPage;
      } else {
        throw new NotFoundException("Landing page not found.");
      }
    } catch (error) {
      console.error("Error fetching landing page by ID", error);
      throw new InternalServerErrorException("Failed to fetch landing page.");
    }
  }

  async getLandingPages(pagination: IPagination = null, name: string = null): Promise<PaginatedDataDTO<LandingPage>> {
    try {
      const filters: any = {};
      if (name) {
        filters.name = Like(`%${name}%`);
        filters.title = Like(`%${name}%`);
        filters.description = Like(`%${name}%`);
      }
      const [landingPages, count] = await this.landingPageRepository.getAll(filters, null, null, null, pagination);
      if (landingPages && landingPages.length > 0) {
        if(pagination) {
          pagination.totalPages = Math.floor(count / pagination.limit);
          pagination.totalCount = count;
          pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
        } else {
          pagination = {
            page: 1,
            limit: count,
            totalPages: 1,
            totalCount: count,
            skip: 0,
          };
        }
        return {
          list: landingPages,
          _meta: pagination,
        };
      } else {
        throw new NotFoundException("No landing pages found.");
      }
    } catch(error) {
      console.error("Error fetching landing pages", error);
      throw new InternalServerErrorException("Failed to fetch landing pages.");
    }
  }

  async getLandingPageAssets(affiliateId: number, assetType: LandingPageAssetType) {
    try {
      const landingPageAssets = await this.landingPageAssetRepository.getLandingPageAssets(affiliateId, assetType);
      if (landingPageAssets) {
        return landingPageAssets;
      } else {
        throw new NotFoundException("No landing page assets found.");
      }
    } catch(error) {
      console.error("Error fetching landing page assets", error);
      throw new InternalServerErrorException("Failed to fetch landing page assets.");
    }
  }

  getLandingPageAssetRelativeUrl(sourceType: LandingPageAssetSource, absoluteUrl: string): string {
    let url = absoluteUrl;
    let baseUrl = this.currentAffiliateConfig.landingPageAssetSourceConfigs[sourceType].baseUrl;
    if(baseUrl) {
      if(url.startsWith(baseUrl)) {
        url = url.substring(baseUrl.length + 1);
      }
      return url;
    }
  }
  async uploadLandingPageAsset(affiliateId: number, assetType: LandingPageAssetType, file: Express.Multer.File, name: string, title: string): Promise<LandingPageAsset> {
    try {
      await this.getCurrentAffiliateConfig(true);
      file.originalname = name;
      const uploadResponse = await this.fileStoreService.upload(file,process.env.AWS_S3_FILE_BUCKET_NAME, 'landing-page-assets');
      if (!uploadResponse || !uploadResponse.Location || uploadResponse.Location.length === 0) {
        throw new BadRequestException("File upload failed.");
      }
      const url = uploadResponse.Location;
      const createLandingPageAssetDTO: CreateLandingPageAssetDTO = {
        name: name || file.originalname,
        title: title || file.originalname,
        source_type: LandingPageAssetSource.affiliate,
        relative_url: this.getLandingPageAssetRelativeUrl(LandingPageAssetSource.affiliate, url),
        asset_type: assetType,
        props: JSON.stringify({
          file_size: file.size,
          mime_type: file.mimetype,
          original_name: file.originalname,
        }),
        affiliate: { id: Number(affiliateId) } as Affiliate,
      }
      const landingPageAsset: LandingPageAsset = await this.landingPageAssetRepository.create(createLandingPageAssetDTO);
      if (landingPageAsset) {
        return landingPageAsset;
      } else {
        throw new NotFoundException("Landing page asset not found.");
      }
    } catch (error) {
      console.error("Error uploading landing page asset", error);
      throw new InternalServerErrorException("Failed to upload landing page asset.");
    }
  }
  async getAffiliateLandingPage(affiliateId: number) {
    try {
      const landingPageBinding: LandingPageBinding = await this.landingPageBindingRepository.getLandingPageBinding(affiliateId);
      if (landingPageBinding) {
        return landingPageBinding;
      } else {
        throw new NotFoundException("Landing page not found.");
      }
    } catch (error) {
      throw error;
    }
  }

  async updateLandingPageBinding(affiliateId: number, dto: UpdateLandingPageBindingDTO) {
    try {
      await this.landingPageBindingRepository.updateBinding(affiliateId, dto);
    } catch (error) {
      throw error
    }
  }

  async updateLandingPageComponentBindings(affiliateId: number, dtos: UpdateLandingPageComponentBindingDTO[]) {
    try {
      const landingPageBinding: LandingPageBinding = await this.landingPageBindingRepository.getLandingPageBinding(affiliateId);
      if(landingPageBinding) {
        await this.landingPageComponentBindingRepository.removeComponentBindings(landingPageBinding.id);
        await this.landingPageComponentBindingRepository.addComponentBindings(landingPageBinding.id, dtos);
      }
    } catch (error) {
      throw error
    }
  }

  async addLandingPage(createLandingPageDTO: CreateLandingPageDTO): Promise<LandingPage> {
    try {
      const landingPage = await this.landingPageRepository.addUniqueLandingPage(createLandingPageDTO);
      if(landingPage && landingPage.source_type == LandingPageSource.builderio) {
        const content = await this.getBuilderIOContent(landingPage);
        if(content) {
          landingPage.content_id = content.id;
          return await this.updateLandingPage(landingPage.id, landingPage);
        }
        return await this.addBuilderIOContent(landingPage);
      }
      return landingPage;
    } catch (error) {
      throw new InternalServerErrorException("Failed to add landing page.");
    }
  }

  async updateLandingPage(landingPageId: number, updateLandingPageDTO: UpdateLandingPageDTO): Promise<LandingPage> {
    try {
      const landingPage = await this.landingPageRepository.updateLandingPage(landingPageId, updateLandingPageDTO);
      return landingPage;
    } catch (error) {
      throw new InternalServerErrorException("Failed to update landing page.");
    }
  }

  async deleteLandingPage(landingPageId: number) {
    try {
      const landingPage = await this.landingPageRepository.getLandingPage(landingPageId);
      await this.landingPageRepository.deleteLandingPage(landingPageId).then(
        async () => {
          if(landingPage && landingPage.source_type == LandingPageSource.builderio && landingPage.content_id) {
            await this.deleteBuilderIOContent(landingPage);
          }
        }
      );
    } catch (error) {
      throw new InternalServerErrorException("Failed to delete landing page.");
    }
  }

  getLandingPageUrl(landingPage: LandingPage): string {
    let env = process.env.NODE_ENV || 'dev';
    if(env == 'prod') {
      return `/landing-page/${landingPage.name}`;
    } else {
      return `/${env}/landing-page/${landingPage.name}`;
    }
  }

  getLangingPageName(landingPage: LandingPage): string {
    let env = process.env.NODE_ENV || 'dev';
    if(env == 'prod') {
      return `${landingPage.name}`;
    } else {
      return `${landingPage.name}(${env})`;
    }
  }

  async getBuilderIOContent(landingPage: LandingPage): Promise<any> {
    try {
      const modelPage = "page"
      builder.init(process.env.BUILDER_IO_PUBLIC_API_KEY!);
      return builder.get(modelPage, {
        userAttributes: {
          urlPage: this.getLandingPageUrl(landingPage),
        }
      });
    } catch (error) {
      throw new InternalServerErrorException("Failed to get Builder.io content.");
    }
  }

  async addBuilderIOContent(landingPage: LandingPage): Promise<LandingPage> {
    try {
      const url = `/write/page`;
      const pageUrl = this.getLandingPageUrl(landingPage);
      const postData = {
        name: this.getLangingPageName(landingPage),
        data: {
          title: landingPage.title,
          description: landingPage.description,
        },
        query: [
            {
              "property": "urlPath",
              "operator": "is", 
              "value": pageUrl
            }
          ],  
        };
      const contentResponse = await builderioAxios().post(url, postData);
      if(contentResponse) {
        const contentData = contentResponse.data;
        landingPage.content_id = contentData.id;
        return this.landingPageRepository.updateLandingPage(landingPage.id, landingPage);
      }
    } catch (error) {
      console.error("Error adding Builder.io content", error);
      throw new InternalServerErrorException("Failed to add landing page content.");
    }
  }

    async deleteBuilderIOContent(landingPage: LandingPage) {
    try {
      const contentId = landingPage.content_id;
      const url = `/write/page/${contentId}`;
      const result = await builderioAxios().delete(url);
    } catch (error) {
      throw new InternalServerErrorException("Failed to add landing page content.");
    }
  }

  async bindLandingPage(affiliateId: number, landingPageId: number) {
    try {
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      if (!affiliate) {
        throw new NotFoundException("Affiliate not found.");
      }
      const landingPage: LandingPage = await this.landingPageRepository.getOne({id: landingPageId});
      if (!landingPage) {
        throw new NotFoundException("Landing page not found.");
      }
      const existingBinding: LandingPageBinding = await this.landingPageBindingRepository.getLandingPageBinding(affiliateId);
      let binding = null;
      if (existingBinding) {
        const dto: UpdateLandingPageBindingDTO = {
          affiliate_id: affiliateId,
          landing_page: landingPage,
        };
        binding =  await this.landingPageBindingRepository.updateBinding(affiliateId, dto);
      } else {
        const newBinding = new LandingPageBinding();
        newBinding.affiliate = affiliate;
        newBinding.landing_page = landingPage;
        binding = await this.landingPageBindingRepository.create(newBinding);
      }
      binding = await this.landingPageBindingRepository.getLandingPageBinding(affiliateId);
      if(binding) {
        this.bindLandingPageComponents(binding);
      }
      return binding;
    } catch (error) {
      console.error("Error binding landing page", error);
      throw new InternalServerErrorException("Failed to bind landing page.");
    }
  } 
  async getLandingPageComponents(landingPageId: number): Promise<LandingPageComponent[]> {
    try {
      const components: LandingPageComponent[] = await this.landingPageComponentRepository.getLandingPageComponentsByLandingPageId(landingPageId);
      if (components) {
        return components;
      } else {
        throw new NotFoundException("No landing page components found.");
      }
    } catch (error) {
      console.error("Error fetching landing page components", error);
      throw new InternalServerErrorException("Failed to fetch landing page components.");
    }
  }

  async updateLandingPageComponents(landingPageId: number, components: UpdateLandingPageComponentDTO[]): Promise<void> {
    try {
      await this.landingPageComponentRepository.updateLandingPageComponents(landingPageId, components);
    } catch (error) {
      console.error("Error updating landing page components", error);
      throw new InternalServerErrorException("Failed to update landing page components.");
    }
  }

  async getDefaultLandingPageBinding(landingPageName: string): Promise<DefaultLandingPageBindingDTO | null> {
    try {
      const landingPage = await this.landingPageRepository.getOne({name: landingPageName});
      if (!landingPage) {
        throw new NotFoundException("Landing page not found.");
      }
      let binding = new DefaultLandingPageBindingDTO();
      binding.landing_page = landingPage;
      const components: LandingPageComponent[] = await this.landingPageComponentRepository.getLandingPageComponentsByLandingPageId(landingPage.id);
      binding.component_bindings = [];
      for (const component of components) {
        const componentBinding = new DefaultLandingPageComponentBindingDTO();
        componentBinding.component = component;
        componentBinding.value = component.default_value;
        componentBinding.props = component.props;
        binding.component_bindings.push(componentBinding);
      }
      return binding;
    } catch (error) {
      console.error("Error fetching default landing page binding", error);
      throw new InternalServerErrorException("Failed to fetch default landing page binding.");
    }
  }

  async bindLandingPageComponents(binding: LandingPageBinding) {
    try {
      const components: LandingPageComponent[] = await this.landingPageComponentRepository.getLandingPageComponentsByLandingPageId(binding.landing_page.id);
      const existingBindings: LandingPageComponentBinding[] = await this.landingPageComponentBindingRepository.getComponentBindingsByLandingPageBindingId(binding.id);
      const newBindings: LandingPageComponentBinding[] = [];
      for (const component of components) {
        const existingBinding = existingBindings.find(b => b.component.name == component.name);
        if (!existingBinding) {
          const newComponentBinding = new LandingPageComponentBinding();
          newComponentBinding.landing_page_binding = binding;
          newComponentBinding.component = component;
          newComponentBinding.value = component.default_value;
          newComponentBinding.props = component.props;
          newBindings.push(newComponentBinding);
        }
      }
      if (newBindings.length > 0) {
        await this.landingPageComponentBindingRepository.addComponentBindings(binding.id, newBindings);
      }
    }
    catch (error) {
      console.error("Error binding landing page components", error);
      throw new InternalServerErrorException("Failed to bind landing page components.");
    }
  }
  async getAffiliateByEmail(email: string) {
    try {
      let query = ` affiliate.email= :email`
      let filter = {email: email}
      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);
      return affiliate;
    } catch (error) {
      throw error
    }
  }
  async getAffiliateById(affiliateId: number) {
    try {
      let query = ` affiliate.id= ${affiliateId}`
      let filter = {affiliateId: affiliateId}

      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);

      if (affiliate) {
        return affiliate;
      } else {
        throw new NotFoundException("Affiliate not found.")
      }
    } catch (error) {
      throw error
    }
  }

  async getAffiliatePublicById(affiliateId: number) {
    try {
      let query = ` affiliate.id= ${affiliateId}`
      let filter = {affiliateId: affiliateId}

      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);

      if (affiliate) {
        const {
          id,
          created_at,
          updated_at,
          name,
          email,
          phone,
          affiliate_link,
          referral_count,
          order_count,
          market,
        } = affiliate;
        let affiliatePublicData = {
          id,
          created_at,
          updated_at,
          name,
          email,
          phone,
          affiliate_link,
          referral_count,
          order_count,
          market
        };
        affiliatePublicData['market_id'] = affiliate.market?.id;
        affiliatePublicData['headshot'] = affiliate.customer?.photo_filename;
        affiliatePublicData['brokerage_logo'] = affiliate.customer?.logo_filename;
        affiliatePublicData['brokerage_name'] = affiliate.brokerage?.name;
        return affiliatePublicData;
      } else {
        throw new NotFoundException("Affiliate not found.")
      }
    } catch (error) {
      throw error
    }
  }

  async getAffiliateByCustomerId(customerId: number) {
    try {
      let query = `affiliate.customer.id=:customerId`;
      let filter = {customerId: customerId};
      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);
      if (affiliate) {
        return affiliate;
      } else {
        return null;
      }
    } catch (error) {
      throw error
    }
  }

  async getAffiliateByBrokerageId(brokerageId: number) {
    try {
      let query = `affiliate.brokerage.id=:brokerageId`;
      let filter = {brokerageId: brokerageId};
      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);
      if (affiliate) {
        return affiliate;
      } else {
        return null;
      }
    } catch (error) {
      throw error
    }
  }

  async getAffiliateByTitleCompanyId(titleCompanyId: number) {
    try {
      let query = `affiliate.title_company.id=:titleCompanyId`;
      let filter = {titleCompanyId: titleCompanyId};
      const affiliate: Affiliate = await this.affiliateRepository.getAffiliateById(query, filter);
      if (affiliate) {
        return affiliate;
      } else {
        return null;
      }
    } catch (error) {
      throw error
    }
  }

  async sumAffiliateReferral(affiliateId: number, affiliateReferralId: number) {
    try {
      await this.getCurrentAffiliateConfig();
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getAffiliateReferralById("affiliate-referral.id=:id",{ id: affiliateReferralId });
      if (affiliateReferral) {
        affiliate.referral_count += 1;
        affiliate.affiliate_tier = this.getReferralTier(affiliate.referral_count);
        affiliate.order_count += affiliateReferral.order_count;
        affiliate.total_order_value += affiliateReferral.total_order_value;
        affiliate.credits_pending += affiliateReferral.credits_pending;
        affiliate.credit_balance += affiliateReferral.credits_earned;
        affiliate.credits_earned += affiliateReferral.credits_earned;
        if(affiliateReferral.credits_earned > 0) {
          const affiliateTransaction = new AffiliateTransaction();
          affiliateTransaction.affiliate = affiliate;
          affiliateTransaction.transaction_type = AffiliateTransactionType.transfer_in;
          affiliateTransaction.credit_value = affiliateReferral.credits_earned;
          affiliateTransaction.credit_balance = affiliate.credit_balance;
          affiliateTransaction.transaction_status = AffiliateTransactionStatus.completed;
          affiliateTransaction.description = `Added ${affiliateReferral.credits_earned} affiliate credits due to referral transfer.`;
          const newAffiliateTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(affiliateTransaction);
        }
        await this.affiliateRepository.update(affiliate.id, affiliate);
      } else {
        throw new NotFoundException("Affiliate referral not found.");
      }
    } catch (error) {
      throw error
    }
  }

  async subtractAffiliateReferral(affiliateReferralId: number) {
    try {
      await this.getCurrentAffiliateConfig();
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getAffiliateReferralById("affiliate-referral.id=:id",{ id: affiliateReferralId });
      if (affiliateReferral) {
        const affiliate: Affiliate = affiliateReferral.affiliate;
        affiliate.referral_count -= 1;
        affiliate.affiliate_tier = this.getReferralTier(affiliate.referral_count);
        affiliate.order_count -= affiliateReferral.order_count;
        affiliate.total_order_value -= affiliateReferral.total_order_value;
        affiliate.credits_pending -= affiliateReferral.credits_pending;
        affiliate.credit_balance -= affiliateReferral.credits_earned;
        affiliate.credits_earned -= affiliateReferral.credits_earned;
        if(affiliateReferral.credits_earned > 0) {
          const affiliateTransaction = new AffiliateTransaction();
          affiliateTransaction.affiliate = affiliate;
          affiliateTransaction.transaction_type = AffiliateTransactionType.transfer_out;
          affiliateTransaction.credit_value = affiliateReferral.credits_earned;
          affiliateTransaction.credit_balance = affiliate.credit_balance;
          affiliateTransaction.transaction_status = AffiliateTransactionStatus.completed;
          affiliateTransaction.description = `Subtracted ${affiliateReferral.credits_earned} affiliate credits due to referral removal or transfer.`;
          const newAffiliateTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(affiliateTransaction);
        }
        await this.affiliateRepository.update(affiliate.id, affiliate);
      } else {
        throw new NotFoundException("Affiliate referral not found.");
      }
    } catch (error) {
      throw error
    }
  }

  async addAffiliateReferral(affiliateId: number, customerId: number) {
    try {
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      const customer: Customer = await this.customerRepository.getOne({id: customerId});

      if (affiliate && customer) {
        let affiliateReferral = new AffiliateReferral();
        affiliateReferral.affiliate = affiliate;
        affiliateReferral.customer = customer;
        affiliateReferral.registered_date = new Date();

        const newAffiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.create(affiliateReferral);
        this.updateAffiliateReferralCount(affiliateId);
        this.notifyAffiliate(affiliateId, customerId, AffiliateNotificationType.new_referral);
        return newAffiliateReferral;
      } else {
        throw new NotFoundException("Affiliate or Customer not found.")
      }
    } catch (error) {
      throw error
    }
  }

  async updateAffiliateReferralCount(affiliateId: number, referralCount: number = 1) {
      await this.getCurrentAffiliateConfig();
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      if (affiliate) {
        affiliate.referral_count = (affiliate.referral_count || 0) + referralCount;
        affiliate.affiliate_tier = this.getReferralTier(affiliate.referral_count);
        await this.affiliateRepository.update(affiliate.id, affiliate);
      }
  }

  async updateAffiliateOrder(affiliateId: number, customerId: number, orderDate: Date, orderValue: number, credits: number) {
    let affiliateConfig = await this.getCurrentAffiliateConfig();
    try {
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getAffiliateReferralById("customer.id=:customerId",{ customerId: customerId });
      if (affiliateReferral) {
        if(affiliateReferral.referral_status == ReferralStatus.new) {
          affiliateReferral.first_order_date = orderDate;
          affiliateReferral.referral_status = ReferralStatus.order_placed;
        }
        affiliateReferral.last_order_date = orderDate;
        affiliateReferral.order_count += 1;
        affiliateReferral.total_order_value += orderValue;
        affiliateReferral.credits_pending += credits;
        let notify = affiliateReferral.order_count <= affiliateConfig.orderNotificationLimit;
        switch(affiliateReferral.order_count) {
          case 1:
            affiliateReferral.referral_milestone = ReferralMilestone.first_order;
            break;
          case 2:
            affiliateReferral.referral_milestone = ReferralMilestone.second_order;
            break;
          case 3:
            affiliateReferral.referral_milestone = ReferralMilestone.third_order;
            break;
          case 4:
            affiliateReferral.referral_milestone = ReferralMilestone.fourth_order;
            break;
          default:
            break;
        }
        const updatedAffiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.updateAndGetEntity(affiliateReferral.id, affiliateReferral);
        if (notify) {
          this.notifyAffiliate(affiliateId, customerId, AffiliateNotificationType.new_referral_milestone);
        }
      } else {
        throw new NotFoundException("Affiliate referral not found.");
      }
      const affiliate: Affiliate = await this.affiliateRepository.getOne({id: affiliateId});
      if(affiliate) {
        affiliate.total_order_value += orderValue;
        affiliate.order_count += 1;
        affiliate.credits_pending += credits;
        const updatedAffiliate: Affiliate = await this.affiliateRepository.updateAndGetEntity(affiliate.id, affiliate);
      }
    } catch (error) {
      console.error("Error updating affiliate referral metrics", error);
      throw new InternalServerErrorException("Failed to update affiliate referral metrics.");
    }
  }
  async useAffiliateCredits(customerId: number, listingId: number, usedCredits: number) {
    try {
      const affiliate: Affiliate = await this.getAffiliateByCustomerId(customerId);
      if (affiliate) {
        if (affiliate.credit_balance >= usedCredits) {
          affiliate.credit_balance -= usedCredits;
          affiliate.credits_used += usedCredits;
          await this.affiliateRepository.update(affiliate.id, affiliate);
          const affiliateTransaction = new AffiliateTransaction();
          affiliateTransaction.affiliate = affiliate;
          affiliateTransaction.listing = { id: listingId } as any;
          affiliateTransaction.transaction_type = AffiliateTransactionType.used;
          affiliateTransaction.credit_value = usedCredits;
          affiliateTransaction.credit_balance = affiliate.credit_balance;
          affiliateTransaction.transaction_status = AffiliateTransactionStatus.completed;
          affiliateTransaction.description = `Customer ${customerId} used ${usedCredits} affiliate credits for listing ${listingId}.`;
          const newAffiliateTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(affiliateTransaction);
          return newAffiliateTransaction;
        } else {
          throw new BadRequestException("Insufficient credits.");
        }
      } else {
        throw new NotFoundException("Affiliate not found.");
      }
    } catch (error) {
      console.error("Error using affiliate credits", error);
      throw new InternalServerErrorException("Failed to use affiliate credits.");
    }
  }
  async addAffiliateOrderTransaction(customerId: number, listingId: number, orderValue: number, discountValue: number, invoiceDiscounhtValue: number = 0) {
    let affiliateConfig = await this.getCurrentAffiliateConfig();
    try {
      const affiliateReferral: AffiliateReferral = await this.affiliateReferralRepository.getAffiliateReferralById("customer.id=:customerId",{ customerId: customerId });
      if (affiliateReferral) {
        const affiliate = affiliateReferral.affiliate;
        const referralCreditLimit = Math.max(0,affiliateConfig.creditCap - Number(affiliateReferral.credits_earned));
        const affiliateTransaction = new AffiliateTransaction();
        affiliateTransaction.affiliate = affiliate;
        affiliateTransaction.referral = affiliateReferral;
        affiliateTransaction.listing = { id: listingId } as any;
        affiliateTransaction.transaction_type = AffiliateTransactionType.earned;
        affiliateTransaction.credit_balance = affiliate.credit_balance;
        let adjustedOrderValue = orderValue + invoiceDiscounhtValue;
        if(adjustedOrderValue >= affiliateConfig.orderThreshold) {
          if(affiliate.affiliate_status == AffiliateStatus.active) {
            const credits = this.getCreditsPerOrder(affiliate.affiliate_tier);
            const maxCredits = adjustedOrderValue - affiliateConfig.orderThreshold
            const adjustedCredits = affiliateTransaction.credit_value = Math.min(credits,maxCredits,referralCreditLimit);
            affiliateTransaction.transaction_status = AffiliateTransactionStatus.qualified;
            affiliateTransaction.description = `Qualified affiliate referral for customer ${customerId} on listing ${listingId}. Adjusted order value: ${adjustedOrderValue}; Credits earned: ${adjustedCredits}`;
          } else {
            affiliateTransaction.transaction_status = AffiliateTransactionStatus.unqualified;
            affiliateTransaction.description = `Unqualified affiliate referral for customer ${customerId} on listing ${listingId}. Adjusted order value: $${adjustedOrderValue}. Affiliate is not active.`;
          }
        } else {
          affiliateTransaction.transaction_status = AffiliateTransactionStatus.unqualified;
          affiliateTransaction.description = `Unqualified affiliate referral for customer ${customerId} on listing ${listingId}. Adjusted order value: $${adjustedOrderValue}. Order below threshold.`;
        }
        const newAffiliateTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(affiliateTransaction);
        if(newAffiliateTransaction.transaction_status === AffiliateTransactionStatus.qualified) {
              this.updateAffiliateOrder(affiliate.id, customerId, newAffiliateTransaction.created_at, orderValue, newAffiliateTransaction.credit_value);
        }
        return newAffiliateTransaction;
      } else {
        throw new NotFoundException("Affiliate not found.");
      }
    } catch (error) {
      throw error;
    }
  }

  getReferralThreshold(affiliateTier: AffiliateTier): number {

    const tier = this.currentAffiliateConfig.tierConfigs[affiliateTier];
    return tier ? tier.referralThreshold : 0;
  }

  getCreditsPerOrder(affiliateTier: AffiliateTier): number {
    const tier = this.currentAffiliateConfig.tierConfigs[affiliateTier];
    return tier ? tier.creditsPerOrder : 0;
  }

  getReferralTier(referralCount: number): AffiliateTier {
    for(const tier of [AffiliateTier.gold, AffiliateTier.silver, AffiliateTier.bronze]) {
      if(referralCount > this.currentAffiliateConfig.tierConfigs[tier].referralThreshold) {
        return tier;
      }
    }
    return AffiliateTier.normal;
  }

  async transferAffiliateCredits(affiliateId: number, receivingCustomerId: number, amount: number, isAdmin: boolean = false) {
     try {
      const sendingAffiliate = await this.getAffiliateById(affiliateId);
      if(!sendingAffiliate) {
        throw new NotFoundException("Sending affiliate not found.");
      } 
      const receivingCustomer = await this.customerRepository.getOne({id: receivingCustomerId});
      if (!receivingCustomer) {
        throw new NotFoundException("Receiving customer not found.");
      }
      let receivingAffiliate = await this.getAffiliateByCustomerId(receivingCustomerId);
      if(!receivingAffiliate) {
        receivingAffiliate = await this.createUnregisteredAffiliate(receivingCustomer);
      }
      if(!receivingAffiliate) {
        throw new NotFoundException("Receiving affiliate not found.");
      }
      if(sendingAffiliate.credit_balance < amount) {
        throw new BadRequestException("Insufficient credits to send.");
      }
      if(sendingAffiliate.id === receivingAffiliate.id) {
        throw new BadRequestException("Cannot send credits to the same affiliate.");
      }
      if(receivingAffiliate.credit_balance + amount > receivingAffiliate.credit_cap) {
        throw new BadRequestException("Recipient affiliate has reached their credit cap.");
      }
      const sendingAffiliateDTO: any = {
        credit_balance: sendingAffiliate.credit_balance - amount,
        credits_used: sendingAffiliate.credits_used + amount,
      };
      const updatedSendingAffiliate = await this.affiliateRepository.updateAndGetEntity(sendingAffiliate.id, sendingAffiliateDTO);
      const receivingAffiliateDTO: any = {
        credit_balance: receivingAffiliate.credit_balance + amount,
      };
      let adminNote = isAdmin ? " (Admin transfer)" : "";
      const updatedReceivingAffiliate = await this.affiliateRepository.updateAndGetEntity(receivingAffiliate.id, receivingAffiliateDTO);
      const sendingTransaction = new AffiliateTransaction();
      sendingTransaction.affiliate = sendingAffiliate;
      sendingTransaction.transaction_type = AffiliateTransactionType.transfer_out;
      sendingTransaction.credit_value = -amount;
      sendingTransaction.credit_balance = updatedSendingAffiliate.credit_balance;
      sendingTransaction.transaction_status = AffiliateTransactionStatus.completed;
      sendingTransaction.description = `Sent ${amount} credits to affiliate ${receivingAffiliate.name}(#${receivingAffiliate.id}).` + adminNote;
      const newSendingTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(sendingTransaction);
      const receivingTransaction = new AffiliateTransaction();
      receivingTransaction.affiliate = receivingAffiliate;
      receivingTransaction.transaction_type = AffiliateTransactionType.transfer_in;
      receivingTransaction.credit_value = amount;
      receivingTransaction.credit_balance = updatedReceivingAffiliate.credit_balance;
      receivingTransaction.transaction_status = AffiliateTransactionStatus.completed;
      receivingTransaction.description = `Received ${amount} credits from affiliate ${sendingAffiliate.name}(#${sendingAffiliate.id}).` + adminNote;
      const newReceivingTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(receivingTransaction);
    } catch (error) {
      console.error("Error sending affiliate credits", error);
      throw new InternalServerErrorException("Failed to send affiliate credits: " + error.message);
    }
  }

  async adjustAffiliateCredits(affiliateId: number, creditAdjustment: number, description: string = "") {
     try {
      const affiliate = await this.getAffiliateById(affiliateId);
      if(!affiliate) {
        throw new NotFoundException("Affiliate not found.");
      } 
      const affiliateDTO: any = {
        credit_balance: affiliate.credit_balance + creditAdjustment,
      };
      const adminNote = description && description.trim() ? `${description}` : "Credit adjustment";
      const updatedAffiliate = await this.affiliateRepository.updateAndGetEntity(affiliate.id, affiliateDTO);
      const adjustmentTransaction = new AffiliateTransaction();
      adjustmentTransaction.affiliate = affiliate;
      adjustmentTransaction.transaction_type = AffiliateTransactionType.adjustment;
      adjustmentTransaction.credit_value = creditAdjustment;
      adjustmentTransaction.credit_balance = updatedAffiliate.credit_balance;
      adjustmentTransaction.transaction_status = AffiliateTransactionStatus.completed;
      adjustmentTransaction.description = adminNote;
      const newTransaction: AffiliateTransaction = await this.affiliateTransactionRepository.create(adjustmentTransaction);
    } catch (error) {
      console.error("Error adjusting affiliate credits", error);
      throw new InternalServerErrorException("Failed to adjust affiliate credits: " + error.message);
    }
  }

  public async resetPassword(affiliateId: number, newPassword: string): Promise<MessageResponseDTO> {
      const affiliate = await this.affiliateRepository.getOneById(affiliateId);
      if (affiliate) {
          const hash = await this.userUtils.encryptPassword(newPassword);
          await this.affiliateRepository.update(affiliate.id, { password_hash: hash });
      }
      if (!affiliate) {
          throw new NotFoundException("Sorry, Affiliate not found with provided email");
      }
      const response: MessageResponseDTO = {
          message: "You have successfully reset your password. Please login",
      };
      return response;
  }
  public async updatePassword(affiliateId: number, requestData: UpdatePasswordRequestDTO): Promise<MessageResponseDTO> {
      const { old_password, new_password } = requestData;

      const affiliate = await this.affiliateRepository.getOneById(affiliateId);
      if (old_password === new_password) {
          throw new BadRequestException("This password already used.");
      }
      if (affiliate) {
          const isValidPassword: boolean = await Password.verify(
              requestData.old_password,
              affiliate.password_hash
          );


          if (isValidPassword) {
            const hash = await this.userUtils.encryptPassword(requestData.new_password);
            await this.affiliateRepository.update(affiliate.id, { password_hash: hash });
          } else {
              throw new BadRequestException("Old password is Invalid");
          }
      }
      if (!affiliate) {
          throw new NotFoundException("Sorry, Affiliate not found with provided email");
      }

      const response: MessageResponseDTO = {
          message: "You have successfully updated your password. Please login",
      };
      return response;
  }
}