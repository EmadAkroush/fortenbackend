import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Page } from 'src/schemas/page.schema';
import { EditPageDto } from './dto/edit-page.dto';
import { ListParam } from 'src/Utility';
import { TypesService } from 'src/types/types.service';

@Injectable()
export class PagesService {
     constructor(
          @InjectModel(Page.name) private pageModel: Model<Page>,
          private typeService:TypesService
     ) { }

     private buildPermalink = (title: string): string => {
          if (!title || !title.trim()) {
               throw new Error("Title cannot be null or empty.");
           }
       
           // Build the initial permalink by removing special characters and replacing spaces with hyphens
           let permalink = title
               .toLowerCase()
               .replace(/\s+/g, '-') // Replace spaces with hyphens
               .replace(/[_\.,!?'"()\[\]{}@#$%^&*+=~`|\\\/]/g, '-') // Replace special characters with hyphens
               .replace(/--+/g, '-') // Remove any double hyphens
               .replace(/^-+|-+$/g, ''); // Remove leading and trailing hyphens
       
           return permalink;
     }

     private createPermalink = async (title: string,id?:string): Promise<string> => {
          let permaLink: string = this.buildPermalink(title)
          let checkID:Object={}
          if(id){
              checkID={_id:{ $ne:new mongoose.Types.ObjectId(id) }}
          }
          let exist = await this.pageModel.findOne({ permalink: permaLink, deleted: false ,...checkID})
    
          if (exist !=null) {
            permaLink=  await this.createPermalink(`${permaLink}_${Math.floor(Math.random() * (999 - 1) + 1)}`,id)
          }
          return permaLink;
      }

     create = async (editPageDto: EditPageDto): Promise<Page> => {
          editPageDto.permalink = await this.createPermalink(editPageDto.title)
          const newItem = new this.pageModel(editPageDto)
          await newItem.save()
          return newItem
     }

     edit = async (editPageDto: EditPageDto) => {
          let obj: Page
          if (editPageDto._id) {
               const isValidID = mongoose.Types.ObjectId.isValid(editPageDto._id)
               if (!isValidID) throw Error("Not Found")
               console.log('update')
               obj = await this.update(editPageDto)
          } else {
               console.log('new')
               obj = await this.create(editPageDto)
          }
          return obj
     }

     async findOne(id: string): Promise<Page> {
          return await this.pageModel.findOne({ _id: id, deleted: false })
     }

     async findOneByPermalink(permalink: string): Promise<Page> {
          return await this.pageModel.findOne({ permalink: permalink, deleted: false })
     }

     private total = async (listParam: ListParam): Promise<number> => {
          const filter:Object= await this.typeFilter(listParam.type)
          return await this.pageModel.find({ deleted: false,...filter }).countDocuments()
     }

     private typeFilter=async(type:string):Promise<Object>=>{
          let filter = {};
          if (type) {
              const obj = await this.typeService.getByTitle(type,"page") // Find the type document based on title
              if (obj) {
                  filter = { types: { $in: [obj._id] } }; // Filter by type ID if type exists
              }
          }
          return filter
      }

     list = async (listParam: ListParam) => {
          const filter:Object= await this.typeFilter(listParam.type)
          const list = await this.pageModel.find({ deleted: false,...filter })
               .skip((listParam.page - 1) * listParam.perpage)
               .limit(listParam.perpage)
               .sort({ [listParam.order]: (listParam.orderdir == 1 ? 'asc' : 'desc') })
          const total = await this.total(listParam)
          return ({
               list,
               total
          })
     }

     async update(editPageDto: EditPageDto): Promise<Page> {
          editPageDto.permalink = await this.createPermalink(editPageDto.title,editPageDto._id)
          return await this.pageModel.findOneAndUpdate({ _id: editPageDto._id, deleted: false }, {
               $set: {
                    ...editPageDto
               }
          }, { new: true })
     }

     async delete(id: string) {
          await this.pageModel.findOneAndUpdate({ _id: id }, {
               $set: {
                    deleted: true
               }
          })
     }
}
