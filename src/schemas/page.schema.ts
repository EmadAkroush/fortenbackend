import { Prop,Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types,HydratedDocument } from "mongoose";
import { User } from "./user.schema";
import { Type } from "./type.schema";
import { File } from "./file.schema";


@Schema()
export class Page{

    @Prop({required:true})
    title: string;

    @Prop()
    permalink:string;

    @Prop()
    content?:string;

    @Prop()
    description?:string

    @Prop()
    icon:string

    @Prop()
    tags:string[];

    @Prop()
    viewCount:number;
    
    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"User"})
    creator?: User

    @Prop({type:[{type:mongoose.Schema.Types.ObjectId,ref:"Type"}]})
    types:Type[]

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"File"})
    coverImage: File;

    @Prop()
    coverImagePath: string;

    @Prop({type:mongoose.Schema.Types.ObjectId,ref:"File"})
    image: File;

    @Prop()
    imagePath:string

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
}

export const pageShcema=SchemaFactory.createForClass(Page)