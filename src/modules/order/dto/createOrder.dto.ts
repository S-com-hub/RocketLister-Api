import {
    IsNumber,
    IsOptional,
    IsString,
    ValidateIf,
} from "class-validator";
import { CreateListingDTO } from "src/modules/listing/dto/createListing.dto";
import { OrderItemDTO } from "./orderItemData.dto";
import { PackageOrderItemDto } from "./packageOrderItem.dto";

export class CreateOrderDTO {
    @IsNumber()
    total: number;

    @ValidateIf((obj) => obj.time !== null)
    @IsNumber()
    time: number | null;

    @IsNumber()
    @IsOptional()
    discount: number;

    @IsNumber()
    @IsOptional()
    distance_charge: number;

    @IsString()
    @IsOptional()
    discount_code: string;

    @IsNumber()
    @IsOptional()
    credits_used: number;

    @IsNumber()
    @IsOptional()
    credit_value: number;
    
    @IsNumber()
    @IsOptional()
    discount_id: number;

    @IsString()
    @IsOptional()
    description: string;

    @IsNumber()
    @IsOptional()
    package_id: number;

    @IsNumber()
    @IsOptional()
    market_id: number;

    @IsNumber()
    @IsOptional()
    square_foot: number;

    @IsString()
    @IsOptional()
    zip_code: string;
    
    @IsOptional()
    payment_details: {
        card_details?: {
            opp_data: string;
            first_name: string;
            last_name: string;
            remember_payment: boolean;
            is_primary: boolean;
            exp_month: number;
            exp_year: number;
        };
        payment_profile_id?: number;
        billing_address?: object;
    };

    @IsOptional()
    additional_order_items: OrderItemDTO[];

    @IsOptional()
    package_order_items: PackageOrderItemDto[];

    @IsOptional()
    package_has_post: boolean;

    @IsOptional()
    send_confirmation_to_occupant: boolean;

    @IsOptional()
    contact_occupant_to_schedule: boolean;

    @IsOptional()
    listing: CreateListingDTO;

    @IsOptional()
    rider: {
        items: {
            rider_id: number;
            qty: number;
            preference: string;
        }[];
        call_to_client_to_inventory_pickup: boolean;
    };

    @IsOptional()
    rental_riders: {
        items: {
            rider_id: number;
            qty: number;
            preference: string;
        }[]
    }

    @IsOptional()
    post: [
        {
            post_type: string;
            color: string;
            qty: number;
        }
    ];

    @IsOptional()
    sign: {
        items: { sign_id: number; qty: number }[];
        call_to_client_to_inventory_pickup: boolean;
    };

    @IsOptional()
    lockbox: {
        items: { type: string; count: number, customer_id: number }[];
        call_to_client_to_inventory_pickup: boolean;
    };

    @IsOptional()
    inventoryInstructions: { invType: string, description: string }[];

    @IsOptional()
    @IsNumber()
    parent_listing_id:number;

    cleanupInventory() {
      if (this.sign.items.length > 0) {
        this.sign.items = this.sign.items.filter(item => item.sign_id !== undefined);
      }

      if (this.rider.items.length > 0) {
        this.rider.items = this.rider.items.filter(item => item.rider_id !== undefined);
      }

      if (this.rental_riders.items.length > 0) {
        this.rental_riders.items = this.rental_riders.items.filter(item => item.rider_id !== undefined);
      }

      if (this.lockbox.items.length > 0) {
        this.lockbox.items = this.lockbox.items.filter(item => item.customer_id !== 0);
      }
    }

    @IsString()
    @IsOptional()
    key_transfer_service_note: string;
}
