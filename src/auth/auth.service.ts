import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/schemas/user.schema';
import { LoginUserDto } from 'src/users/dto/login-user.dto';
import { RegisterUserDto } from 'src/users/dto/register-user.dto';
import { UsersService } from 'src/users/users.service';
import * as _ from 'lodash'
import * as bcrypt from 'bcrypt'
import { AdminRegisterUserDto } from 'src/users/dto/admin-register-user.dto';
import { SettingService } from 'src/setting/setting.service';
import { MailService } from 'src/mail/mail.service';
import { getCurrentUTCDate, Response, userData } from 'src/Utility';
import { ChangePasswordDto } from 'src/users/dto/change-password-user.dto';

@Injectable()
export class AuthService {
    constructor(
        private userService: UsersService,
        private jwtService: JwtService,
        private settingService: SettingService,
        private mailService: MailService
    ) { }

    confirmEmail = async (id: string, code: number) => {
        const user = await this.userService.findOne(id)
        if (!user)
            throw Error("user not found")
        if ((user.confirmCode != code) || (user.confirmCode == 0)) {
            user.confirmCode = 0
            await user.save();
            throw Error("The link is invalid or has expired")
        }
        user.emailConfirmed = true
        user.confirmCode = 0
        await user.save();
    }

    resetPassword = async (email: string) => {
        const user = await this.userService.findOneByEmail(email)
        if (!user)
            throw Error("user not found")
        await this.sendEmailLink(user._id, "reset")
    }

    changePassword = async (changePasswordDto: ChangePasswordDto) => {
        const user = await this.userService.findOne(changePasswordDto.id)
        if (!user)
            throw Error("user not found")
        if ((user.confirmCode != changePasswordDto.code) || (user.confirmCode == 0)) {
            user.confirmCode = 0
            await user.save();
            throw Error("The link is invalid or has expired")
        }
        if (changePasswordDto.password != changePasswordDto.confirmPassword)
            throw Error("Please repeat the password correctly.")

        const salt = await bcrypt.genSalt(10)
        user.password = await bcrypt.hash(changePasswordDto.password, salt)
        user.confirmCode = 0
        await user.save();
    }

    sendEmailLink = async (userID: string, type: string) => {
        const user = await this.userService.findOne(userID)
        if (!user)
            throw Error("user not found")

        // Get today's date (UTC, no time)
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        // Get user's last request date (UTC, no time)
        let lastRequestDate = user.lastRequestForConfirmCode ? new Date(user.lastRequestForConfirmCode) : null;
        if (lastRequestDate) lastRequestDate.setUTCHours(0, 0, 0, 0);

        // If last request is not today, reset counter
        if (!lastRequestDate || (lastRequestDate.getTime() !== today.getTime())) {
            user.todayRequestsForConfirmCode = 1;
        } else {
            user.todayRequestsForConfirmCode += 1
        }

        // Check if user has requested more than 5 codes today
        if (user.todayRequestsForConfirmCode >= 5) {
            throw Error("Too many requests today")
        }

        const code = Math.floor(100000 + Math.random() * 900000);
        user.confirmCode = code;
        user.lastRequestForConfirmCode = getCurrentUTCDate()
        await user.save();
        if (type == "register") {
            await this.mailService.sendActivationEmail(user.email, userID, code);
        }
        if (type == "reset") {
            await this.mailService.sendResetPasswordEmail(user.email, userID, code);
        }
    }

    register = async (registerUserDto: RegisterUserDto | AdminRegisterUserDto): Promise<Partial<User>> => {
        const setting = await this.settingService.findOne()
        if (setting) {
            if (setting.bonus)
                registerUserDto.balance = setting.bonus
            else
                registerUserDto.balance = 0
        }
        if (!registerUserDto.referral) {
            if (setting)
                if (setting.registerRef)
                    throw Error("You cannot register without a referral link")
        } else {
            const refUser = await this.userService.findOne(registerUserDto.referral ?? "")
            if (!refUser)
                throw Error("You cannot register without a referral link")
        }
        if (registerUserDto.admin == false) {
            if (registerUserDto.password != registerUserDto.confirmPassword)
                throw Error("Please repeat the password correctly.")
        }

        const username = await this.userService.findOneByUsername(registerUserDto.username)
        if (username)
            throw Error("This username has already been taken. Please try another one")

        const user = await this.userService.findOneByEmail(registerUserDto.email)
        if (user)
            throw Error("Your email has been registered before,if you forget your password click on forget password button")
        const newUser = await this.userService.create(registerUserDto)
        if (!newUser.emailConfirmed) {
            //send email
            await this.sendEmailLink(newUser._id, "register")
        }else{
            //welcome
            await this.mailService.sendWelcomeEmail(newUser.email)
        }
        return _.pick(newUser, userData)
    }

    loginByPassword = async (loginUserDto: LoginUserDto): Promise<Partial<User>> => {
        const user = await this.userService.findOneByEmailOrUsername(loginUserDto.email)
        if (!user)
            return null
        const result = await bcrypt.compare(loginUserDto.password, user.password)
        if (!result)
            return null
        if (user.lockoutEnd.getTime() > new Date().getTime()) {
            return null
        }
        return _.pick(user, userData)
    }

    createToken = (payload: any): string => {
        return this.jwtService.sign(payload)
    }
}
