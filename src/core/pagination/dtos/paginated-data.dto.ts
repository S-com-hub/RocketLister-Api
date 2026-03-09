import { IsNotEmpty, IsNumber } from "class-validator";
import { IPagination } from "../interfaces/page.interface";

export class PaginatedDataDTO<T> {

    @IsNotEmpty()
    list: T[];

    @IsNotEmpty()
    _meta: IPagination;
}
