import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";


export class RequestQuoteDTO {

    @IsString()
    @IsNotEmpty()
    request_type: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    phone: string;

    @IsString()
    @IsNotEmpty()
    property_type: string;

    @IsString()
    @IsNotEmpty()
    square_footage: string;

    @IsOptional()
    @IsString()
    additional_comments?: string;

}
