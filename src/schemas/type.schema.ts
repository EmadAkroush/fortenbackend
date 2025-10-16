import {  Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { File } from "./file.schema";

@Schema()
export class Type{

    _id:any

    @Prop({required:true})
    title:string

    @Prop({required:true})
    module:string //page,product...
    
    @Prop()
    parentID?:mongoose.Schema.Types.ObjectId;

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"File"})
    image?: File

    @Prop()
    imagePath?:string

    @Prop({default:false})
    deleted:boolean;

    @Prop({default:true})
    visible: boolean

    @Prop()
    order:number;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

    @Prop({ default:()=> new Date().getTime() })
    modifyDateTime:Date

    @Prop()
    key?:string

    children:any[]
}

export const typeSchema=SchemaFactory.createForClass(Type)