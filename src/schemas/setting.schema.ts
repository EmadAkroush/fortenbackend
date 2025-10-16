import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { File } from "./file.schema";

@Schema()
export class Setting {

    @Prop({ required: true })
    title: string;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "File" })
    logo: File;

    @Prop()
    logoPath: string;

    @Prop()
    telegram: string;

    @Prop()
    telegram2: string;

    @Prop()
    instagram: string;

    @Prop()
    facebook: string;

    @Prop()
    youtube: string;

    @Prop()
    x: string;

    @Prop()
    linkedin: string;

    @Prop()
    mobile: string;

    @Prop()
    phone: string;

    @Prop()
    address: string;

    @Prop()
    description: string;

    @Prop()
    location: string;

    @Prop({ default: new Date().getTime() })
    modifyDateTime: Date

    @Prop({ default: false })
    open: boolean;

    @Prop({ default: false })
    registerRef: boolean;

    @Prop()
    openDescription: string;

    @Prop({ default: false })
    emailConfirm: boolean

    @Prop({ default: false })
    trcWallet: boolean

    @Prop({ default: 0 })
    registerByRefGift1: number

    @Prop({ default: 0 })
    registerByRefGift2: number

    @Prop({ default: 0 })
    bonus: number

    @Prop({ default: 0 })
    fee: number

    @Prop()
    polAddress: string

    @Prop()
    bscAddress: string

    @Prop()
    trcAddress: string

    @Prop()
    email: string

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level1: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level2: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level3: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level4: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level5: number;
}

export const settingSchema = SchemaFactory.createForClass(Setting)