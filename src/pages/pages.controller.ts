import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { PagesService } from './pages.service';
import mongoose from 'mongoose';
import { EditPageDto } from './dto/edit-page.dto';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { adminRoles, getListParamFromQuery, ListParam, responseObj } from 'src/Utility';

@Controller('/api/pages')
export class PagesController {
    constructor(private pagesService: PagesService) { }

    @Get(':permalink')
    async findOne(@Param("permalink") permalink: string): Promise<Object> {
        try {
            const result = await this.pagesService.findOneByPermalink(permalink)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post()
    @AuthJwtRoles(adminRoles)
    @UsePipes(new ValidationPipe())
    async edit(@Body() editPageDto: EditPageDto): Promise<Object> {
        try {
            if(editPageDto.types){
                editPageDto.types=JSON.parse(editPageDto.types)
            }
            const result = await this.pagesService.edit(editPageDto)
            return responseObj(result, "data has been saved")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get()
    async list(@Query() query: any) {
        try {
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.pagesService.list(listParam)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post("delete/:id")
    @AuthJwtRoles(adminRoles)
    async delete(@Param("id") id: string): Promise<Object> {
        try {
            const isValidID = mongoose.Types.ObjectId.isValid(id)
            if (!isValidID) throw new HttpException("Not Found", 404)
            await this.pagesService.delete(id)
            return responseObj("", "data has been saved")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

}
