import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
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
import { PostInstallDate } from "../enums/post_install_date.enum";
import { AppointmentConfirmation } from "../enums/appointment_confirmation.enum";

export class ListingUpdateRequestDTO {
  @IsOptional()
  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  unit_number: string;

  @IsOptional()
  @IsString()
  city: string;

  @IsOptional()
  @IsString()
  state: string;

  @IsOptional()
  @IsString()
  lat: string;

  @IsOptional()
  @IsString()
  lng: string;

  @IsOptional()
  @IsNumber()
  square_footage: number;

  @IsOptional()
  @IsNumber()
  list_price: number;

  @IsOptional()
  @IsString()
  occupancy: Occupancy;

  @IsOptional()
  @IsString()
  access_type: string;

  @IsString()
  access_info: string;

  @IsOptional()
  @IsString()
  contact_selection: ContactSelection;

  @IsOptional()
  @IsString()
  contact_name: string;

  @IsOptional()
  @IsEmail()
  contact_email: string;

  @IsString()
  access_date: string;

  @IsOptional()
  @IsString()
  access_time: string;

  @IsOptional()
  @IsString()
  access_time_date_more_important: AppointmentConfirmation;

  @IsOptional()
  @IsString()
  gate_code: string;

  @IsString()
  alarm_code: string;

  @IsString()
  post_install_date: string;

  @IsOptional()
  @IsString()
  status: Status;

  @IsOptional()
  @IsBoolean()
  is_flyer_enabled: boolean;

  @IsOptional()
  @IsBoolean()
  is_website_enabled: boolean;

  @IsOptional()
  @IsString()
  dog_exists: Pets;

  @IsOptional()
  @IsNumber()
  service_region_id: number;

  @IsOptional()
  @IsString()
  billing_status: BillingStatus;

  @IsOptional()
  @IsString()
  billing_status_ts: string;

  @IsOptional()
  @IsNumber()
  package_id: number;

  @IsOptional()
  @IsNumber()
  bed_number: string;

  @IsOptional()
  @IsNumber()
  bath_number: string;

  @IsOptional()
  @IsNumber()
  mls_number: string;

  @IsOptional()
  @IsEmail()
  client_email: string;

  @IsOptional()
  @IsString()
  community_name: string;

  @IsOptional()
  @IsString()
  amenities_access: string;

  @IsOptional()
  @IsString()
  property_type: PropertyType;

  @IsOptional()
  @IsNumber()
  building_number: string;

  @IsOptional()
  @IsString()
  order_class: OrderClass;
  
  @IsOptional()
  @IsString()
  original_order: number;

  @IsOptional()
  @IsString()
  parent_order: number;

  @IsOptional()
  @IsString()
  at_fault: string;

  @IsOptional()
  @IsBoolean()
  is_hires: boolean;

  @IsOptional()
  @IsString()
  coupon_code: string;

  @IsOptional()
  @IsString()
  rider_text: string;

  @IsOptional()
  @IsString()
  mls_enter: string;

  @IsOptional()
  @IsString()
  sale_type: SaleType;

  @IsOptional()
  @IsString()
  marketing_alt: string;

  @IsOptional()
  @IsNumber()
  market_id: number;

  @IsOptional()
  @IsString()
  listing_ref: string;

  @IsOptional()
  @IsString()
  manual_gps: number;

  @IsOptional()
  @IsBoolean()
  flag: boolean;

  @IsOptional()
  @IsString()
  mls_other_agent_username: string;

  @IsOptional()
  @IsString()
  mls_other_agent_password: string;
}
