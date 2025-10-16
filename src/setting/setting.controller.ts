import { Body, Controller, Get, HttpException, HttpStatus, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { SettingService } from './setting.service';
import { EditSettingDto } from './dto/edit-setting.dto';
import { adminRoles, responseObj } from 'src/Utility';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';

@Controller('/api/setting')
export class SettingController {
    constructor(
        private settingService: SettingService,
    ) { }

    @Get()
    async findOne() {
        try {
            const result = await this.settingService.findOne()
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Post()
    @AuthJwtRoles(adminRoles)
    @UsePipes(new ValidationPipe())
    async edit(@Body() editSettingDto: EditSettingDto) {
        try {
            await this.settingService.edit(editSettingDto)
            return responseObj(editSettingDto)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }

    @Get("toggleOpen")
    @AuthJwtRoles(adminRoles)
    async toggleOpen() {
        try {
            const result= await this.settingService.toggleOpen()
            return responseObj(result)
        } catch (error) {
            throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
        }
    }
}
