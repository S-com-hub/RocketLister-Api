import { IsNotEmpty, IsNumber } from "class-validator";

export class SetPrimaryContactDTO {
    @IsNumber()
    @IsNotEmpty()
    contact_id: number;

    @IsNumber()
    @IsNotEmpty()
    customer_id: number;
}
