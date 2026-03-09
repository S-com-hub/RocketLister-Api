import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import {CacheStoreService} from "src/modules/cache-store/services/cache-store.service";
import {EmailService} from "src/modules/email/services/email.service";
import {CustomerService} from "src/modules/user/services/customer.service";
import {commonConstants} from "../constants/constants";
import {MessageResponseDTO} from "../dto/messageResponse.dto";
import {PasswordResetCacheDTO} from "../dto/passwordResetCache.dto";
import {ResetPasswordVerifyRequestDTO} from "../dto/resetPasswordVerifyRequest.dto";
import {AuthUtils} from "../utils/auth.util";
import {TokenService} from "./token.service";
import {UserUtils} from "src/modules/user/utils/user.util";
import {UpdatePasswordRequestDTO} from "../dto/updatePasswordRequest.dto";
import Password from "node-php-password";
import {BrokeragesRepository} from 'src/modules/user/repositories/brokerage.repository';
import {PhotosRepository} from 'src/modules/user/repositories/photo.repository';
import {AdminsRepository} from "src/modules/user/repositories/admin.repository";
import {Admin} from "src/modules/user/entities/admin.entity";
import configuration from '../../../core/config/configuration';
import {AdminService} from "src/modules/user/services/admin.service";
import {UpdateAdminDTO} from "src/modules/user/dto/updateAdmin.dto";
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
@Injectable()
export class AdminAuthService {

  constructor(
    private readonly customerService: CustomerService,
    private readonly tokenService: TokenService,
    private readonly adminService: AdminService,
    private readonly emailService: EmailService,
    private readonly authUtils: AuthUtils,
    private readonly cacheService: CacheStoreService,
    private readonly userUtils: UserUtils,
    @Inject(BrokeragesRepository.name)
    private readonly brokeragesRepository: BrokeragesRepository,
    @Inject(PhotosRepository.name)
    private readonly photoRepository: PhotosRepository,
    @Inject(AdminsRepository.name)
    private readonly adminRepository: AdminsRepository,
    @Inject(CACHE_MANAGER) 
    private readonly cacheManager: Cache
  ) {
  }

  // async validateUser(username: string, pass: string): Promise<any> {
  //   try {
  //     const customer: Customer = await this.customerService.findByUsername(
  //       username
  //     );

  //     if (customer) {
  //       const isValidPassword: boolean = await Password.verify(
  //         pass,
  //         customer.password_hash
  //       ); //compare(pass, customer.password_hash);

  //       if (isValidPassword) {
  //         const { password_hash, ...result } = customer;
  //         return customer;
  //       }else{
  //         throw new NotFoundException("Password does not match");
  //       }
  //     }else{
  //       const admin: Admin = await this.adminRepository.getOne(
  //         {username, company_id:2},null,["admin_roles"]
  //       );


  //         if(admin){
  //           if(!admin.is_disabled){
  //             const isValidPassword: boolean = await Password.verify(
  //               pass,
  //               admin.password_hash
  //             ); //compare(pass, customer.password_hash);

  //             if (isValidPassword) {
  //               const { password_hash, ...result } = admin;
  //               return admin;
  //             }else{
  //               throw new NotFoundException("Password does not match");
  //             }

  //           }else{
  //             throw new ForbiddenException("Sorry, Your account have been disabled")
  //           }


  //         }else{
  //           throw new NotFoundException("Sorry, User not found");
  //         }


  //     }
  //   } catch (error) {
  //     throw error
  //   }
  // }

  // public async login(loginUser: LoginUserDTO): Promise<TokenResponseDTO> {
  //   return await this.tokenService.generateTokens(loginUser);
  // }

  // public async provideNewAccessToken(
  //   refreshToken: string
  // ): Promise<RefreshTokenResponseDTO> {
  //   const refreshTokenResponse: RefreshTokenResponseDTO = {
  //     accessToken: await this.tokenService.createAccessTokenFromRefreshToken(
  //       refreshToken
  //     ),
  //   };
  //   return refreshTokenResponse;
  // }

  async updateAdminUser(updateAdminDTO: UpdateAdminDTO, userId: number) {
    try {


      let adminChange: Admin = await this.adminRepository.getOne({id: userId}, null, ["admin_roles"]);
      if (adminChange) {

        if (updateAdminDTO.email)
          adminChange.email = updateAdminDTO.email

        if (updateAdminDTO.username && adminChange.username != updateAdminDTO.username) {
          let adminUserNameExsit: Admin = await this.adminRepository.getOne({username: updateAdminDTO.username});
          if (adminUserNameExsit) {
            throw new BadRequestException("User name already exsists")
          }

          adminChange.username = updateAdminDTO.username
        }


        if (updateAdminDTO.name)
          adminChange.name = updateAdminDTO.name


        if (updateAdminDTO.password_hash)
          adminChange.password_hash = await this.userUtils.encryptPassword(updateAdminDTO.password_hash);

        if (updateAdminDTO.emergency_address)
          adminChange.emergency_address = updateAdminDTO.emergency_address

        if (updateAdminDTO.emergency_email)
          adminChange.emergency_email = updateAdminDTO.emergency_email

        if (updateAdminDTO.emergency_name)
          adminChange.emergency_name = updateAdminDTO.emergency_name

        if (updateAdminDTO.emergency_phone)
          adminChange.emergency_phone = updateAdminDTO.emergency_phone

        if (updateAdminDTO.is_disabled || updateAdminDTO.is_disabled == 0) {
          adminChange.is_disabled = updateAdminDTO.is_disabled
        }

        if (updateAdminDTO.personal_address)
          adminChange.personal_address = updateAdminDTO.personal_address

        if (updateAdminDTO.personal_email)
          adminChange.personal_email = updateAdminDTO.personal_email

        if (updateAdminDTO.personal_phone)
          adminChange.personal_phone = updateAdminDTO.personal_phone

        if (updateAdminDTO.profile_image)
          adminChange.profile_image = updateAdminDTO.profile_image


        const adminSaved: Admin = await this.adminRepository.create(adminChange);

        return adminSaved;


      } else {
        throw new BadRequestException("User not found")
      }

    } catch (error) {
      throw error;
    }
  }


  public async resetAdminPasswordRequest(email: string): Promise<MessageResponseDTO> {
    const admin: Admin = await this.adminRepository.getOne({username: email});

    if (!admin) {
      throw new NotFoundException("Sorry, User not found with provided email");
    }

    const verificationCode: string = this.authUtils.generateRandomNumber(32);

    const resetCache: PasswordResetCacheDTO = {
      code: verificationCode,
      isVerified: false,
    };

    await this.cacheManager.set(
      `${commonConstants.admin_password_reset_cache_prefix}:${admin.id}`,
      resetCache,
      1
    );

    const link = `${configuration().password_reset.email_url}/reset-password/password-verify?token=${verificationCode}&id=${
      admin.id
    }`;


    const isSent: boolean = await this.emailService.sendPasswordResetLink(email, link);

    if (!isSent) {
      throw new InternalServerErrorException("Email send failed");
    }

    const response: MessageResponseDTO = {message: "A verification URL sent to your email. Please check your inbox"};
    return response;
  }

  public async resetAdminPasswordVerify(requestData: ResetPasswordVerifyRequestDTO): Promise<MessageResponseDTO> {
    const admin: Admin = await this.adminRepository.getOne({id: requestData.userId});

    if (!admin) {
      throw new NotFoundException("Sorry, User not found with provided email");
    }

    const resetCache = <PasswordResetCacheDTO>await this.cacheService.get(
      `${commonConstants.admin_password_reset_cache_prefix}:${requestData.userId}`);


    if (!resetCache || !resetCache.code) {
      throw new NotFoundException(
        "Sorry, We didn't found a password reset or it is expired"
      );
    } else if (resetCache.isVerified === true) {
      throw new BadRequestException("Already verified");
    }

    if (requestData.verificationCode !== resetCache.code) {
      throw new BadRequestException("Sorry, Verification code does not match");
    }

    resetCache.isVerified = true;

    await this.cacheManager.set(
      `${commonConstants.admin_password_reset_cache_prefix}:${admin.id}`,
      resetCache,
      1
    );

    const response: MessageResponseDTO = {
      message: "You have successfully verified the verification code",
    };
    return response;
  }

  public async resetAdminPassword(requestData: any): Promise<MessageResponseDTO> {
    const {username, newPassword, userId} = requestData;
    const admin: Admin = await this.adminRepository.getOne({username: username});

    if (!admin) {
      throw new NotFoundException("Sorry, User not found with provided email");
    }

    if (admin.id != userId) {
      throw new NotFoundException("Sorry, Provide URL user mismatch");
    }

    const resetCache = <PasswordResetCacheDTO>await this.cacheService.get(
      `${commonConstants.admin_password_reset_cache_prefix}:${admin.id}`);

    if (!resetCache || !resetCache.code) {
      throw new NotFoundException(
        "Sorry, We didn't found a password reset or it is expired"
      );
    } else if (resetCache.isVerified === false) {
      throw new BadRequestException("Verification code not verified");
    }

    const {affected} = await this.adminService.updatePassword(
      admin,
      newPassword
    );

    if (affected === 0) {
      throw new InternalServerErrorException("Pasword update failed");
    }

    await this.cacheService.delete(
      `${commonConstants.admin_password_reset_cache_prefix}:${admin.id}`
    );

    const response: MessageResponseDTO = {
      message: "You have successfully updated your password. Please login",
    };
    return response;
  }


  public async updateAdminPassword(userId: number, requestData: UpdatePasswordRequestDTO): Promise<MessageResponseDTO> {
    const {old_password, new_password} = requestData;
    


    const admin = await this.adminRepository.getOneById(userId);
    if (old_password === new_password) {
      throw new BadRequestException("This password already used.");
    }

    
    if (admin) {
      const isValidPassword: boolean = await Password.verify(
        requestData.old_password,
        admin.password_hash
      );


      if (isValidPassword) {
        const {affected} = await this.adminService.updatePassword(
          admin,
          requestData.new_password
        );

        if (affected === 0) {
          throw new InternalServerErrorException("Password update failed");
        }

        await this.cacheService.delete(
          `${commonConstants.admin_password_reset_cache_prefix}:${admin.id}`
        );
      } else {
        
        throw new BadRequestException("Old password is Invalid");
      }
    }
    if (!admin) {
      throw new NotFoundException("Sorry, User not found with provided email");
    }

    const response: MessageResponseDTO = {
      message: "You have successfully updated your password. Please login",
    };
    return response;
  }
}
  