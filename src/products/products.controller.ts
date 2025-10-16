import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Query, Req, UsePipes, ValidationPipe } from '@nestjs/common';
import { adminRoles, getListParamFromQuery, ListParam, responseObj } from 'src/Utility';
import { EditProductDto } from './dto/edit-product.dto';
import { ProductsService } from './products.service';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { Request } from 'express';

@Controller('/api/products')
export class ProductsController {
    constructor(
        private readonly productsService: ProductsService
    ) { }

    @Post()
    @UsePipes(new ValidationPipe())
    @AuthJwtRoles(adminRoles)
    async edit(@Body() editProductDto: EditProductDto) {
        try {
            const result = await this.productsService.edit(editProductDto)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get()
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.productsService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get(":id")
    async findOneByPermalink(@Param("id") id: string) {
        try {
            const result = await this.productsService.findOne(id)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("delete/:id")
    @AuthJwtRoles(adminRoles)
    async delete(@Param("id") id: string) {
        try {
            await this.productsService.delete(id)
            return responseObj(true)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("purchase/:id")
    @AuthJwtRoles()
    async purchaseProduct(@Req() req: Request,@Param("id") id: string) {
        try {
            const userID = req.user["_id"]
            const result = await this.productsService.purchaseProduct(userID,id)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}


