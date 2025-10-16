import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types, HydratedDocument } from "mongoose";
import { User } from "./user.schema";
import { File } from "./file.schema";


@Schema()
export class Plan {

    _id: string

    @Prop({ required: true })
    title: string;

    @Prop()
    description?: string;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "User" })
    creator?: User

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "File" })
    image: File;

    @Prop()
    imagePath: string

    @Prop({ default: false })
    deleted: boolean;

    @Prop({ default: true })
    visible: boolean

    @Prop()
    order: number;

    @Prop({ default: () => new Date().getTime() })
    createDateTime: Date;

    @Prop({ default: () => new Date().getTime() })
    modifyDateTime: Date

    @Prop({ type: mongoose.Schema.Types.Decimal128, required: true })
    profitRate: number; //profitRate for each day in percent ex:1.5 | 2 | 2.5 | ...

    @Prop({ required: true, default: 0 })
    maxProfit: number //max package total profit in percent ex:40 | 60 | 90 | ...

    @Prop({ required: true, default: 0 })
    min: number;

    @Prop({ required: true, default: 0 })
    max: number;

    @Prop({ required: true, default: 0 })
    withdrawFee: number; //percent

    @Prop({ required: true, default: 0 })
    maxDailyWithdrawAmount: number

    @Prop({ required: true, default: 0 })
    minWithdrawAmount: number

    @Prop({ required: true, default: 0 })
    maxDailyWithdrawCount: number

    @Prop({ default: 0 })
    days: number
}

export const planShcema = SchemaFactory.createForClass(Plan)