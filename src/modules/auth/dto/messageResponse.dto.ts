import {IsNotEmpty, IsOptional} from "class-validator";

export class MessageResponseDTO {

    @IsNotEmpty()
    message: string;

    @IsOptional()
    resetPasswordEmail?: string;

    @IsOptional()
    to_email?: string;

    @IsOptional()
    userType?: string;
}