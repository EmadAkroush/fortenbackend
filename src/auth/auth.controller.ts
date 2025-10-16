import { Body, Controller, Get, HttpException, HttpStatus, Post, Query, Req, UnauthorizedException, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUserDto } from 'src/users/dto/register-user.dto';
import { Request } from 'express';
import { LoginUserDto } from 'src/users/dto/login-user.dto';
import { LocalGuard } from './guards/local.guard';
import { AuthJwtRoles } from './decorators/jwt.decorator';
import * as _ from 'lodash'
import { adminRoles, jwt, responseObj, userData } from 'src/Utility';
import { UsersService } from 'src/users/users.service';
import { AdminRegisterUserDto } from 'src/users/dto/admin-register-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import * as Recaptcha from 'recaptcha2';
import { authenticator } from 'otplib';
import { RecaptchaGuard } from './guards/recaptcha.guard';
import { ChangePasswordDto } from 'src/users/dto/change-password-user.dto';

@Controller('/api/auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private userService: UsersService,
    ) { }

    @Post("register")
    @UseGuards(RecaptchaGuard)
    @UsePipes(new ValidationPipe())
    async register(@Body() registerUserDto: RegisterUserDto) {
        try {
            const newUser = await this.authService.register({ role: "member", ...registerUserDto, admin: false })
            return responseObj(newUser)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("adminRegister")
    @UsePipes(new ValidationPipe())
    @AuthJwtRoles(adminRoles)
    async adminRegister(@Body() registerUserDto: AdminRegisterUserDto) {
        try {
            const newUser = await this.authService.register({ ...registerUserDto, admin: true })
            return responseObj(newUser)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("adminUpdate")
    @UsePipes(new ValidationPipe())
    @AuthJwtRoles(adminRoles)
    async adminUpdate(@Body() registerUserDto: AdminRegisterUserDto) {
        try {
            const user = await this.userService.findOneByEmail(registerUserDto.email)
            if (user) {
                if (user._id != registerUserDto._id)
                    throw Error("The email has been taken before")
            }
            if (!registerUserDto.referral) {
                registerUserDto.referral = null
            }
            const newUser = await this.userService.update({ ...registerUserDto })
            return responseObj(_.pick(newUser, userData))
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("Update")
    @UsePipes(new ValidationPipe())
    @AuthJwtRoles()
    async Update(@Body() updateUserDto: UpdateUserDto) {
        try {
            const newUser = await this.userService.updateProfile(updateUserDto)
            return responseObj(_.pick(newUser, userData))
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    @Get("getCurrentUser")
    @AuthJwtRoles()
    async getCurrentUser(@Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const user = await this.userService.findOne(userID)
            return responseObj(_.pick(user, userData))
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }



    @Post("loginByPassword")
    @UsePipes(new ValidationPipe())
    @UseGuards(RecaptchaGuard)
    @UseGuards(LocalGuard)
    async loginByPassword(@Req() req: Request, @Body() loginUserDto: LoginUserDto) {
        try {
            const token = this.authService.createToken(req.user)
            //add watchlist if has wallet
            const userID = req.user["_id"]
            this.userService.loginAddToWatchlist(userID)
            return responseObj({ ...req.user, token, exp: Math.floor(new Date().getTime() / 1000) + (jwt.expire as number) })
        } catch (error) {
            throw new UnauthorizedException()
        }
    }


    @Post("toggleLock")
    @AuthJwtRoles(adminRoles)
    async toggleLock(@Body() body: any) {
        try {
            const user = await this.userService.toggleLock(body.id)
            let message = "User unlocked"
            if (user.lockoutEnd.getTime() > new Date().getTime()) {
                // this.gatewayService.handleSignOut({ userID: user._id.toString() })
                message = "User locked"
            }
            return responseObj(_.pick(user, userData), message)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("lockUserAndItsRef")
    @AuthJwtRoles(adminRoles)
    async lockUserAndItsRef(@Body() body: any) {
        try {
            await this.userService.lockUserAndItsRef(body.id)
            return responseObj("ok")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    @Get("isLock")
    @AuthJwtRoles()
    async isLock(@Req() req: Request) {
        let result = false
        const userID = req.user["_id"]
        const user = await this.userService.findOne(userID)
        if (user.lockoutEnd.getTime() > new Date().getTime()) {
            // this.gatewayService.handleSignOut({ userID: user._id.toString() })
            result = true
        }
        return responseObj(result)
    }


    @Get("confirm")
    async confirm(@Query() query: any) {
        try {
            await this.authService.confirmEmail(query.id, query.code)
            return responseObj("ok")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("resetPassword")
    async resetPassword(@Query() query: any) {
        try {
            await this.authService.resetPassword(query.email)
            return responseObj("ok")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("changePassword")
    @UsePipes(new ValidationPipe())
    async changePassword(@Body() changePasswordDto: ChangePasswordDto) {
        try {
            await this.authService.changePassword(changePasswordDto)
            return responseObj("ok")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    @Get("status")
    status(@Req() req: Request) {
        return "hi"
    }

    @Post("verifyotp")
    @AuthJwtRoles()
    async verifyotp(@Req() req: Request, @Body() body: any) {
        try {
            const userID = req.user["_id"]
            const user= await this.userService.findOne(userID)
            const { secret, code } = body;
            const isValid = authenticator.check(code, secret);
            if(isValid && (!user.is2FAEnabled)) {
                await this.userService.setOtp(userID, secret)
            }
            console.log( "isValid", isValid)
            return responseObj(isValid)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
