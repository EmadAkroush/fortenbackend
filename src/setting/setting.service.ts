import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FilesService } from 'src/files/files.service';
import { Setting } from 'src/schemas/setting.schema';
import { EditSettingDto } from './dto/edit-setting.dto';
import { getCurrentUTCDate } from 'src/Utility';

@Injectable()
export class SettingService {
    constructor(
        @InjectModel(Setting.name) private settingModel: Model<Setting>,
        private fileService: FilesService
    ) { }

    edit = async (editSettingDto: EditSettingDto) => {
        if (editSettingDto.description) {
            editSettingDto.description = this.fileService.findAndReplaceBase64Files(editSettingDto.title, editSettingDto.description)
        }
        let setting = await this.findOne()
        //update
        if (setting) {
            setting = await this.settingModel.findByIdAndUpdate(setting._id, {
                $set: {
                    modifyDateTime: getCurrentUTCDate(),
                    ...editSettingDto
                }
            }, { new: true })
            //create
        } else {
            setting = await new this.settingModel(editSettingDto).save()
        }
    }

    toggleOpen = async ():Promise<Setting> => {
        let setting = await this.findOne()
        return await this.settingModel.findByIdAndUpdate(setting._id, {
            $set: {
                open: !setting.open
            }
        }, { new: true })
    }

    findOne = async () => {
        return await this.settingModel.findOne()
    }
}
