import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { PlansService } from './plans.service';
import { adminRoles, getListParamFromQuery, ListParam, responseObj } from 'src/Utility';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import { EditPlanDto } from './dto/edit-plan.dto';
import mongoose from 'mongoose';

@Controller('/api/plans')
export class PlansController {
    constructor(private plansService: PlansService) { }

    @Get(':id')
    async findOne(@Param("id") id: string): Promise<Object> {
        try {
            const result = await this.plansService.findOne(id)
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post()
    @AuthJwtRoles(adminRoles)
    @UsePipes(new ValidationPipe())
    async edit(@Body() editPlanDto: EditPlanDto): Promise<Object> {
        try {
            const result = await this.plansService.edit(editPlanDto)
            return responseObj(result, "data has been saved")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get()
    async list(@Query() query: any) {
        try {
            console.log('plans')
            const listParam: ListParam = getListParamFromQuery(query)
            const result = await this.plansService.list(listParam)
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
            await this.plansService.delete(id)
            return responseObj("", "data has been saved")
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
