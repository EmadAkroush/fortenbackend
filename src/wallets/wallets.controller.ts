import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { adminRoles, getListParamFromQuery, ListParam, responseObj, sendTelegramMessage } from 'src/Utility';
import { IpRestrictionGuard } from 'src/auth/guards/ip.guard';
import { Request } from 'express';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { LocalGuard } from 'src/auth/guards/local.guard';

@Controller('/api/wallets')
export class WalletsController {
    constructor(private walletService:WalletsService){}



 

    @Get("list")
    @AuthJwtRoles(adminRoles)
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.walletService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("findOne")
    @UseGuards(LocalGuard)
    async findOne(@Req() req:Request,@Body() body:any) {
        try {
            console.log("req")
            console.log(req.user)
            if(req.user["role"]!="admin")
                throw Error("you can not access this api")
            if(!body.wallet)
                throw Error("wallet is required")
            const result = await this.walletService.findOneByAddress(body.wallet)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("subAmount")
    @UseGuards(LocalGuard)
    async subAmount(@Req() req:Request,@Body() body:any) {
        try {
            console.log("req")
            console.log(req.user)
            if(req.user["role"]!="admin")
                throw Error("you can not access this api")
            if(!body.wallet)
                throw Error("You must select a wallet first")
            if(!body.subAmount)
                throw Error("amount cannot be empty")
            const result = await this.walletService.subAmount(body.wallet,parseFloat(body.subAmount))
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("transferall")
    @AuthJwtRoles(adminRoles)
    async transferall(@Body() body: any) {
        try {
            //telegram message
            sendTelegramMessage("-1002672934332","#transfer all wallets funds to: \n"+body.wallet,false)
            return responseObj("ok")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }




    // @Get("create")
    // async createWallet() {
    //     try {
    //         const result = await this.walletService.createTronHDWallet()
    //         return responseObj(result)
    //     } catch (error) {
    //         throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
    //     }
    // }

}
