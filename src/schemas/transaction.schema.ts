import { Prop,Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types,HydratedDocument } from "mongoose";
import { User } from "./user.schema";


@Schema()
export class Transaction{

    _id:string

    @Prop({required:true})
    type: string; //deposit | claim | withdraw | purchase | referral

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"User"})
    user?: User

    @Prop()
    tx1:string

    @Prop()
    tx2:string

    @Prop()
    wallet:string

    @Prop({default:false})
    external: boolean

    @Prop({default:false})
    addBalance: boolean

    @Prop()
    status:string //confirmed | rejected | waiting 

    @Prop()
    description:string

    @Prop()
    adminDescription?: string;

    @Prop()
    code:string;

    @Prop()
    network:string;

    @Prop()
    currency:string;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    amount:number;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    amount2:number;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    fee:number;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

    @Prop({ default:()=> new Date().getTime() })
    modifyDateTime:Date

    @Prop({ default: false })
    deleted: boolean
}

export const transactionShcema=SchemaFactory.createForClass(Transaction)