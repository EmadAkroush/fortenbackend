import { Controller, Get, HttpException, HttpStatus, Param } from '@nestjs/common';
import { CryptoPricesService } from './crypto-prices.service';
import { responseObj } from 'src/Utility';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';

@Controller('/api/prices')
export class CryptoPricesController {
    constructor(private cryptoPricesService: CryptoPricesService) { }

    @Get(":title")
    @AuthJwtRoles()
    async findOne(@Param("title") title: string) {
        try {
            const result = await this.cryptoPricesService.findOne(title)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
