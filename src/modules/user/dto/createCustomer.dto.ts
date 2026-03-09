import { IsString, IsNotEmpty, IsObject, IsEmpty, IsNumber, IsBoolean } from 'class-validator';

export class CreateCustomerDto {


    @IsNotEmpty()
    @IsNumber()
    photo_filename: string;

    @IsEmpty()
    logo_filename: string;

    @IsEmpty()
    @IsString()
    username: string;

    @IsNotEmpty()
    @IsString()
    password: string;

    @IsEmpty()
    @IsString()
    borkerage_name: string;

    @IsEmpty()
    @IsString()
    borkerage_id: string;

    @IsNotEmpty()
    @IsString()
    email: string;

    @IsEmpty()
    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsString()
    city: string;

    @IsNotEmpty()
    @IsBoolean()
    state: boolean;

    @IsEmpty()
    @IsString()
    website_url: string;

    @IsNotEmpty()
    @IsString()
    license_number: string;


    @IsEmpty()
    @IsString()
    marketing_name: string;


    @IsEmpty()
    @IsString()
    marketing_phone: string;


    @IsEmpty()
    @IsString()
    marketing_email: string;


    @IsEmpty()
    @IsString()
    referral_from: string;


    @IsEmpty()
    @IsString()
    source_name: string;
  }
  
  export default CreateCustomerDto;