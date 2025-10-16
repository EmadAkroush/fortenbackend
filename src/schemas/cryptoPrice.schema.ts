import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";


@Schema()
export class CryptoPrice {

    @Prop({required:true})
    title:string;

    @Prop({required:true})
    price:string;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

}

export const cryptoPriceSchema=SchemaFactory.createForClass(CryptoPrice)