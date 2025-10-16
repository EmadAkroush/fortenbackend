import { Controller, Get, HttpException, HttpStatus, Param, Query, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { Request } from 'express';
import * as _ from 'lodash'
import { adminRoles, getListParamFromQuery, ListParam, responseObj, userData } from 'src/Utility';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';

@Controller('/api/users')
export class UsersController {
    constructor(
        private userService: UsersService,
    ) { }

    @Get()
    @AuthJwtRoles(adminRoles)
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.userService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("findOne/:id")
    @AuthJwtRoles(adminRoles)
    async findOne(@Param("id") id: string) {
        try {
            const result = await this.userService.findOne(id)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("onlineUsers")
    @AuthJwtRoles(adminRoles)
    async onlineUsers() {
        try {
            // const users = this.gatewayService.getOnlineUsers()
            return responseObj(0)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("/wallet/get/:type")
    @AuthJwtRoles()
    async getWallet(@Param("type") type: string, @Req() req: Request) {
        try {
            console.log('get wallet')
            const userID = req.user["_id"]
            const wallet = await this.userService.getWallet(userID, type)
            return responseObj(wallet)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("/wallet/addwatchlist")
    @AuthJwtRoles()
    async loginAddToWatchlist(@Param("type") type: string, @Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const wallet = await this.userService.loginAddToWatchlist(userID)
            return responseObj(wallet)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("/referral/list")
    @AuthJwtRoles()
    async getUserReferral(@Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const item = await this.userService.findOne(userID)
            return responseObj(_.pick(item, ["_id", "username", "email", "firstName", "lastName", "level1", "level2", "level3", "level4", "level5", "allLevel", "level1Amount", "level2Amount", "level3Amount", "level4Amount", "level5Amount", "allAmount", "receivedAmount", "level1DepositAmount", "level2DepositAmount", "level3DepositAmount", "level4DepositAmount", "level5DepositAmount", "allDepositAmount", "teamDepositAmount", "level1WithdrawAmount", "level2WithdrawAmount", "level3WithdrawAmount", "allWithdrawAmount", "teamWithdrawAmount", "myWithdraw", "myDeposit"]))
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("setTasks/:task")
    @AuthJwtRoles()
    async setTasks(@Req() req: Request, @Param("task") task: string) {
        try {
            const userID = req.user["_id"]
            const user = await this.userService.setTasks(userID, task)
            return responseObj(_.pick(user, userData))
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    @Get("reportUsers")
    @AuthJwtRoles(adminRoles)
    async reportUsers() {
        try {
            const users = await this.userService.reportUsers()
            return responseObj(users)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("treeUser/:id")
    @AuthJwtRoles(adminRoles)
    async getUserWithChildren(@Param("id") id: string) {
        try {
            const users = await this.userService.getUserWithChildren(id)
            return responseObj(users)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("myTeam")
    @AuthJwtRoles()
    async myTeam(@Req() req: Request) {
        try {
            const users = await this.userService.getUserWithChildren(req.user["_id"])
            return responseObj(users)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


}

