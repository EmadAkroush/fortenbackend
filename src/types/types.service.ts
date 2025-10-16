import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as _ from "lodash"
import { FilesService } from 'src/files/files.service';
import { Type } from 'src/schemas/type.schema';
import { EditTypeDto } from './dto/edit-type.dto';
import { getCurrentUTCDate } from 'src/Utility';

@Injectable()
export class TypesService {
    constructor(
        @InjectModel(Type.name) private typeModel: Model<Type>,
        private fileService: FilesService
    ) { }

    private updateJsonTypes = async (module: string) => {
        const types = await this.allTypes(module)
        const json = this.nestedTypes(types, null)
        await this.fileService.jsonToFile(json, `${module}-types.json`)
    }

    private addUpdate = async (data: Type[], parentID: any, module: string, order: number) => {
        for (let item of data) {
            if (item._id) {
                await this.typeModel.findByIdAndUpdate(item._id, {
                    $set: {
                        title: item.title,
                        modifyDateTime: getCurrentUTCDate(),
                        order: order,
                        parentID: parentID
                    }
                }, { new: true })
                order += 1;
            } else {
                item.module = module;
                item.order = order;
                item.parentID = parentID
                let newItem = await this.typeModel.create(item)
                item._id = newItem.id
                order += 1;
            }
            if (item.children) {
                this.addUpdate(item.children, item._id, module, order)
            }
        }
    }

    edit = async (editTypeDto:EditTypeDto) => {
            //update or add
            await this.addUpdate(JSON.parse(editTypeDto.types), null, editTypeDto.module.toLowerCase(), 1)
            //save last updated types
            setTimeout(() => {
                this.updateJsonTypes(editTypeDto.module)
            }, 500);
           return true
    }

    delete = async (_id: string, module: string) => {
        await this.typeModel.findByIdAndUpdate(_id, { $set: { deleted: true } })
        //save last updated types after deleting
        this.updateJsonTypes(module.toLowerCase())
        return true
    }

    private allTypes = async (module: String) => {
        return await this.typeModel.find({ deleted: false, module: module }).sort({ order: 'asc' })
    }

    getByTitle = async (title: string, module: string) => {
        return await this.typeModel.findOne({ title: title, module: module, deleted: false });
    }

    private nestedTypes = (types, parentID) => {
        let result = []
        let newTypes = []
        if (parentID) {
            newTypes = types.filter(x => String(x.parentID) == String(parentID))
        } else {
            newTypes = types.filter(x => x.parentID == null)
        }
        for (const item of newTypes) {
            result.push({
                ...(_.pick(item, ["_id", "title", "module", "parentID", "imagePath", "visible", "order", "createDateTime"])),
                key: item._id,
                children: this.nestedTypes(types, item["_id"])
            })
        }
        return result
    }

    list = async (module) => {
        //read last jsonfile
        let result = await this.fileService.readJsonFile(`${module.toLowerCase()}-types.json`)
        //if file not fount
        if (result == null) {
            const types = await this.allTypes(module.toLowerCase())
            result = this.nestedTypes(types, null)
            console.log('database')
        }
        return result
    }
}
