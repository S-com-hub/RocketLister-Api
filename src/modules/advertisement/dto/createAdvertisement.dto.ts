import { IsString, IsDateString, IsNumber, IsNotEmpty } from "class-validator";

export class CreateAdvertisementDTO {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsDateString({ strict: true } as any)
  start_date: Date;

  @IsNotEmpty()
  @IsDateString({ strict: true } as any)
  end_date: Date;


  @IsNotEmpty()
  @IsNumber()
  price: number;


  @IsString()
  badge: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;

}
