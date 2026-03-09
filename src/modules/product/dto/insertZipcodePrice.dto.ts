import { IsArray } from "class-validator";

class ZipCodelist{
    market:string;
    price:number;
    zipcode:number;
    note:string
}

export class InsertZipCodePrice {
    @IsArray()
    zip_codes: ZipCodelist[];
}