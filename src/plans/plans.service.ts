import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Plan } from 'src/schemas/plan.schema';
import { EditPlanDto } from './dto/edit-plan.dto';
import { ListParam } from 'src/Utility';

@Injectable()
export class PlansService {
    constructor(@InjectModel(Plan.name) private planModel: Model<Plan>) { }

    create = async (editPlanDto: EditPlanDto): Promise<Plan> => {
         const newItem = new this.planModel(editPlanDto)
         await newItem.save()
         return newItem
    }

    edit = async (editPlanDto: EditPlanDto) => {
         let obj: Plan
         if (editPlanDto._id) {
              const isValidID = mongoose.Types.ObjectId.isValid(editPlanDto._id)
              if (!isValidID) throw Error("Not Found")
              console.log('update')
              obj = await this.update(editPlanDto)
         } else {
              console.log('new')
              obj = await this.create(editPlanDto)
         }
         return obj
    }

    async findOne(id: string): Promise<Plan> {
         return await this.planModel.findOne({ _id: id, deleted: false })
    }

    async findOneByTitle(title: string): Promise<Plan> {
         return await this.planModel.findOne({ title: title, deleted: false })
    }

    private total = async (listParam: ListParam): Promise<number> => {
         return await this.planModel.find({ deleted: false }).countDocuments()
    }

    list = async (listParam: ListParam) => {
         const list = await this.planModel.find({ deleted: false })
              .skip((listParam.page - 1) * listParam.perpage)
              .limit(listParam.perpage)
              .sort({ [listParam.order]: (listParam.orderdir == 1 ? 'asc' : 'desc') })
         const total = await this.total(listParam)
         return ({
              list,
              total
         })
    }

    async update(editPlanDto: EditPlanDto): Promise<Plan> {
         return await this.planModel.findOneAndUpdate({ _id: editPlanDto._id, deleted: false }, {
              $set: {
                   ...editPlanDto
              }
         }, { new: true })
    }

    async delete(id: string) {
         await this.planModel.findOneAndUpdate({ _id: id }, {
              $set: {
                   deleted: true
              }
         })
    }

      determinePlan=async(amount: number)=> {
     const plan = await this.planModel
       .findOne({
         min: { $lte: amount },
         max: { $gte: amount },
         visible: true,
         deleted: false,
       })
       .sort({ order: 1 }); // Ensure the correct plan is picked based on priority (order)
   
     if (!plan) {
       throw new Error('No suitable investment plan found for the given amount');
     }
   
     return {
       planId:plan._id,
       planTitle: plan.title,
       profitRate: parseFloat(plan.profitRate.toString()) / 100, // Convert to decimal for calculation
       maxProfit:  parseFloat(plan.maxProfit.toString())/100,
       withdrawFee:parseFloat(plan.withdrawFee.toString())/100,
       maxDailyWithdrawAmount:plan.maxDailyWithdrawAmount,
       maxDailyWithdrawCount:plan.maxDailyWithdrawCount,
       minWithdrawAmount:plan.minWithdrawAmount
     };
   }
}
