import { IsNotEmpty } from "class-validator";


export class LoginUserDto{

    @IsNotEmpty()
    Captcha:string

    @IsNotEmpty()
    email:string

    @IsNotEmpty()
    password:string
}