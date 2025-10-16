
import { IsNotEmpty, IsOptional, IsString, Min, MinLength, MaxLength } from "class-validator";
export class UpdateUserDto {
    @IsOptional()
    id: string

    @MaxLength(50)
    @IsOptional()
    firstName: string

    @MaxLength(50)
    @IsOptional()
    lastName: string

    @IsNotEmpty()
    telegramID: string

    @IsNotEmpty()
    bep20Address: string


    @IsNotEmpty()
    trc20Address: string

        @IsNotEmpty()
    mobile: string

    @IsNotEmpty()
    country: string

    @IsNotEmpty()
    city: string

    @MaxLength(50)
    @IsOptional()
    password: string

    @MaxLength(50)
    @IsOptional()
    confirmPassword: string
}