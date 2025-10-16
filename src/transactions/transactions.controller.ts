import { Body, Controller, Get, HttpException, HttpStatus, Post, Query, Req, UsePipes, ValidationPipe } from '@nestjs/common';
import { Request } from 'express';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { TransactionsService } from './transactions.service';
import { adminRoles, getListParamFromQuery, ListParam, responseObj, stringToBoolean } from 'src/Utility';
import { Transaction } from 'src/schemas/transaction.schema';

@Controller('/api/transactions')
export class TransactionsController {
    constructor(private readonly transactionsService: TransactionsService) { }

    @Post('withdraw')
    @AuthJwtRoles()
    async withdraw(@Req() req: Request,@Body() body: any) {
        try {
            const userID = req.user["_id"]
            const list =await this.transactionsService.withdraw(userID,parseFloat(body.amount),body.wallet,body.network,body.currency,body.code)
            return responseObj(list)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get()
    @AuthJwtRoles(adminRoles)
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.transactionsService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("myTransactions")
    @AuthJwtRoles()
    async myTransactions(@Req() req: Request,@Query() query: any) {
        try {
            const userID = req.user["_id"]
            const listParam: ListParam = getListParamFromQuery(query)
            listParam.user=userID;
            const result = await this.transactionsService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("update")
    @UsePipes(new ValidationPipe())
    @AuthJwtRoles(adminRoles)
    async adminUpdate(@Req() req: Request, @Body() transaction: Partial<Transaction>) {
        try {
            const result = await this.transactionsService.update(transaction)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("adminAddSub")
    @AuthJwtRoles(adminRoles)
    async adminAddSub(@Body() body: any) {
        try {
            const result = await this.transactionsService.create(body.userID,"system",parseFloat(body.amount),null,null,null,body.description,stringToBoolean(body.addBalance))
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("/leaderboard/list")
    @AuthJwtRoles()
    async getLeaderboard(@Req() req: Request) {
        try {
            const userID = req.user["_id"]
            const list =await this.transactionsService.getLeaderboard(userID)
            return responseObj(list)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }


    // @Get("/ridemon/list")
    // async ridemon() {
    //     try {
    //         const list =await this.transactionsService.ridemon2()
    //         return responseObj(list)
    //     } catch (error) {
    //         throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
    //     }
    // }
}
