import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';
import { User } from './user.schema';
import { Plan } from './plan.schema';

@Schema()
export class Invest{
    _id: mongoose.Schema.Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Plan'})
    plan?: Plan; // Reference to the plan

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"User"})
    user?: User

    @Prop({ required: true }) // Assuming package can only be 1, 2, or 3
    planTitle: string; // Invest package

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    amount:number;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    profitRate: number; // Daily profit rate in percentage

    @Prop({ required: true })
    maxProfit: number; // Maximum profit in percentage

    @Prop({required:true,default:0})
    withdrawFee:number; //percent

    @Prop({required:true,default:0})
    maxDailyWithdrawAmount:number

    @Prop({required:true,default:0})
    maxDailyWithdrawCount:number

    @Prop({required:true,default:0})
    minWithdrawAmount:number

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    currentProfit: number; // Total earned profit so far

    @Prop({ type: Date, default: null })
    claimedAt: Date; // Last time profit was claimed

    @Prop({ required: true})
    status: string // active | completed

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

    @Prop({ default:()=> new Date().getTime() })
    modifyDateTime:Date


}

export const investSchema = SchemaFactory.createForClass(Invest);