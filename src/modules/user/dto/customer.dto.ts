import { IsString, IsNotEmpty, IsObject, IsEmpty, IsNumber, IsBoolean } from 'class-validator';

export class CustomerDTO {
    @IsNumber()
    @IsNotEmpty()
    id: number;

    @IsString()
    first_name: string; 

    @IsNotEmpty()
    @IsNumber()
    photo_filename: string;

    @IsString()
    logo_filename: string;

    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsString()
    email: string;

    @IsString()
    city: string;

    @IsString()
    state: string;

    @IsString()
    zip_code: string;
  }
  
  export default CustomerDTO;
