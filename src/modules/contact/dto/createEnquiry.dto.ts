import { IsOptional, IsString } from "class-validator";


export class CreateEnquiryDTO {

    @IsString()
    fullName: string;

    @IsString()
    email: string;

    @IsString()
    mobile: string;

    @IsString()
    message: string;

    @IsString()
    serviceLocation: string;

    @IsString()
    @IsOptional()
    captchaToken: string

}