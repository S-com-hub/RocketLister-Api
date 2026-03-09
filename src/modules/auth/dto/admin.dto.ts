import { IsNotEmpty, IsOptional } from "class-validator";

import { Affiliate } from "src/modules/affiliate/entities/affiliate.entity";
import { Admin } from "src/modules/user/entities/admin.entity";
import { Customer } from "src/modules/user/entities/customer.entity";

export class AdminDTO {
    @IsNotEmpty()
    id: number;

    @IsNotEmpty()
    username: string;

    @IsNotEmpty()
    name: string;

    @IsNotEmpty()
    time_access: number;

    @IsNotEmpty()
    office_location: number;

    @IsNotEmpty()
    group_id: number;

    @IsNotEmpty()
    company_id: number;

    @IsNotEmpty()
    email: string;
}
