import { IsBooleanString, IsOptional } from "class-validator";

export class PackageListFilterDto {

    @IsOptional()
    @IsBooleanString()
    status: boolean;

    @IsOptional()
    parentId: number;

    @IsOptional()
    sort: number;

    @IsOptional()
    page: number;

    @IsOptional()
    limit: number;

    @IsOptional()
    skip: number;

}

export default PackageListFilterDto;