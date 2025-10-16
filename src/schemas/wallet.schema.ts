import { Prop,Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types,HydratedDocument } from "mongoose";
import { User } from "./user.schema";


@Schema()
export class Wallet{

    @Prop({required:true})
    address: string;

    @Prop({required:true})
    walletIndex:number;

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"User"})
    user?: User

    @Prop({default:false})
    used:boolean

    @Prop({default:"erc"})
    type: string;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    currentBalance:number;

    @Prop({type:mongoose.Schema.Types.Decimal128,default:0})
    totalDeposit:number;

    @Prop({default:0})
    totalDepositCount:number;

    @Prop({default:false})
    deleted:boolean;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

    @Prop({ default:()=> new Date().getTime() })
    modifyDateTime:Date
}

export const walletShcema=SchemaFactory.createForClass(Wallet)