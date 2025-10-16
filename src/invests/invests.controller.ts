import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Query, Req } from '@nestjs/common';
import { InvestsService } from './invests.service';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { adminRoles, getListParamFromQuery, ListParam, responseObj } from 'src/Utility';
import { Request } from 'express';

@Controller('/api/invests')
export class InvestsController {
    constructor(private readonly investsService: InvestsService) { }

    @Get('active')
    @AuthJwtRoles()
    async activeInvest(@Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const list =await this.investsService.activeInvest(userID)
            return responseObj(list)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    @Get('claim')
    @AuthJwtRoles()
    async claimProfit(@Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const list =await this.investsService.claimProfit(userID)
            return responseObj(list)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    // @Post('cancel')
    // @AuthJwtRoles()
    // async cancelDecrease(@Req() req: Request) {
    //     try {
    //         const userID = req.user["_id"]
    //         const list =await this.investsService.cancel(userID)
    //         return responseObj(list)
    //     } catch (error) {
    //         throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
    //     }
    // }

    @Post('internalTopUP')
    @AuthJwtRoles()
    async internalTopUP(@Req() req: Request,@Body() body: any) {
        try {
            const userID = req.user["_id"]
            const list =await this.investsService.internalTopUP(userID,parseFloat(body.amount))
            return responseObj(list)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("list")
    @AuthJwtRoles(adminRoles)
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.investsService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
