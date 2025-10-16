import { IsNotEmpty, IsOptional, IsString, Min, MinLength } from "class-validator";

export class RegisterUserDto{

    @IsOptional()
    _id?:string

    @IsNotEmpty()
    username:string

    @IsNotEmpty()
    email:string

    @IsNotEmpty()
    @MinLength(6)
    password:string

    @IsNotEmpty()
    confirmPassword?:string

    @IsOptional()
    referral?:string

    @IsString()
    @IsOptional()
    role?:string

    @IsOptional()
    emailConfirmed?:boolean

    @IsOptional()
    admin:boolean

     @IsOptional()
    balance?:number
}