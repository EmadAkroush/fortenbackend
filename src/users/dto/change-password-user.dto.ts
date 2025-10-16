
import { IsNotEmpty, IsOptional, IsString, Min, MinLength, MaxLength } from "class-validator";
export class ChangePasswordDto {
     @IsNotEmpty()
    id: string

    @IsNotEmpty()
    code: number

    @MaxLength(50)
    @IsNotEmpty()
    password: string

    @MaxLength(50)
    @IsNotEmpty()
    confirmPassword: string
}