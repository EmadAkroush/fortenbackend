import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-local";
import { AuthService } from "../auth.service";


@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super({
            usernameField: "email",
            passwordField: "password"
        })
    }
    async validate(email: string, password: string) {
        console.log('test')
        const user = await this.authService.loginByPassword({email, password, Captcha: ""})
        if (!user)
            throw new UnauthorizedException("Wrong email or password")
        if (new Date(user.lockoutEnd)?.getTime() > new Date().getTime())
            throw new UnauthorizedException("Wrong email or password")
        return user
    }
}