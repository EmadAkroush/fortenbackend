import { IsNotEmpty, IsOptional, IsString, Min, MinLength } from "class-validator";

export class AdminRegisterUserDto{

    @IsOptional()
    _id?:string

    @IsNotEmpty()
    username:string

    @IsNotEmpty()
    email:string

    @IsOptional()
    password?:string

    @IsOptional()
    confirmPassword?:string

    @IsOptional()
    referral?:string

    @IsString()
    @IsOptional()
    role:string

    @IsOptional()
    emailConfirmed?:boolean

    @IsOptional()
    admin:boolean

      @IsOptional()
    balance?:number
}