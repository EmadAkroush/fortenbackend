import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { TypesService } from './types.service';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { adminRoles, responseObj } from 'src/Utility';
import { EditTypeDto } from './dto/edit-type.dto';
import mongoose from 'mongoose';

@Controller('/api/types')
export class TypesController {
    constructor(private typesService:TypesService){}

    @Post()
    @AuthJwtRoles(adminRoles)
    @UsePipes(new ValidationPipe())
    async edit(@Body() editTypeDto: EditTypeDto) {
        try {
            await this.typesService.edit(editTypeDto)
            return responseObj(true)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get(':module')
    async findAll(@Param("module") module: string): Promise<Object> {
        try {
            const result = await this.typesService.list(module)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Delete("/:module/:id")
    @AuthJwtRoles(adminRoles)
    async delete(@Param("id") id: string,@Param("module") module: string): Promise<Object> {
        try {
            const isValidID = mongoose.Types.ObjectId.isValid(id)
            if (!isValidID) throw new HttpException("Not Found", 404)
            await this.typesService.delete(id,module)
            return responseObj("", "data has been saved")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
