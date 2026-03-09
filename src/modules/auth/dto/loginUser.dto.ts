import { IsNotEmpty, IsOptional } from "class-validator";
import { LoginType } from "src/enums/login-type.enum";
import { AffiliateDTO } from "src/modules/affiliate/dto/affiliate.dto";
import { AdminDTO } from "src/modules/auth/dto/admin.dto";
import { CustomerDTO } from "src/modules/user/dto/customer.dto";

export class LoginUserDTO {

    @IsNotEmpty()
    id: number;

    @IsNotEmpty()
    login_type: LoginType = LoginType.none;

    @IsOptional()
    admin: AdminDTO;

    @IsOptional()
    customer: CustomerDTO;

    @IsOptional()
    affiliate: AffiliateDTO;

    @IsNotEmpty()
    login_device: string;

    @IsOptional()
    accessToken: string;

    @IsOptional()
    refreshToken: string;
}