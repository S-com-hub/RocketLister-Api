import {
  IsString,
  IsDateString,
  IsNumber,
  IsNotEmpty,
  IsEmail,
  IsPhoneNumber,
  IsBoolean,
  IsOptional,
} from "class-validator";
import { AccessTime } from "../enums/access_time.enum";
import { BillingStatus } from "../enums/billing_status.enum";
import { ContactSelection } from "../enums/contact_selection.enum";
import { Occupancy } from "../enums/occupancy.enum";
import { OrderClass } from "../enums/order_class.enum";
import { Pets } from "../enums/pets.enum";
import { PropertyType } from "../enums/property_type.enum";
import { SaleType } from "../enums/sale_type.enum";
import { Status } from "../enums/status.enum";
import { AppointmentConfirmation } from "../enums/appointment_confirmation.enum";

export class CreateListingDTO {
  @IsString()
  address: string;

  @IsString()
  unit_number: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  @IsOptional()
  lat: string;

  @IsString()
  @IsOptional()
  lng: string;

  @IsNumber()
  square_footage: number;

  @IsNumber()
  list_price: number;

  @IsNotEmpty()
  @IsString()
  occupancy: Occupancy;

  @IsString()
  @IsOptional()
  access_type: string;

  @IsString()
  @IsOptional()
  access_info: string;

  @IsString()
  contact_selection: ContactSelection;

  @IsNotEmpty()
  @IsString()
  contact_name: string;

  @IsNotEmpty()
  @IsEmail()
  contact_email: string;

  @IsString()
  access_date: string;

  @IsNotEmpty()
  @IsString()
  access_time: string;

  @IsString()
  access_time_date_more_important: AppointmentConfirmation;

  @IsString()
  @IsOptional()
  gate_code: string;

  @IsString()
  @IsOptional()
  alarm_code: string;

  @IsString()
  post_install_date: string;

  @IsString()
  post_install_day:string;

  @IsBoolean()
  @IsOptional()
  is_flyer_enabled: boolean;

  @IsBoolean()
  @IsOptional()
  is_website_enabled: boolean;

  @IsNotEmpty()
  @IsString()
  dog_exists: Pets;

 @IsOptional()
  @IsNumber()
  bed_number: string;

  @IsOptional()
  @IsNumber()
  bath_number: string;

  @IsOptional()
  @IsNumber()
  mls_number: string;

  @IsEmail()
  @IsOptional()
  client_email: string;

  @IsString()
  community_name: string;

  @IsString()
  amenities_access: string;

  @IsNotEmpty()
  @IsString()
  property_type: PropertyType;

  @IsNumber()
  building_number: string;

  @IsOptional()
  @IsString()
  mls_other_agent_username: string;

  @IsOptional()
  @IsString()
  mls_other_agent_password: string;

  @IsOptional()
    @IsString()
    order_on_behalf_of: string;

  @IsOptional()
    @IsString()
    sale_type: string;

   @IsOptional()
   @IsString()
   source: string;
}
