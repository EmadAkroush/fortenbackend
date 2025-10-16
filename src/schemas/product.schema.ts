import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { File } from "./file.schema";


@Schema()
export class Product {
    
    _id: any

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    price: number;

    @Prop({ default: new Date().getTime() })
    createDateTime: Date;

    @Prop({ default: new Date().getTime() })
    modifyDateTime: Date;

    @Prop()
    code?: string;

    @Prop()
    description?: string;

    @Prop()
    tags: string[];

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "File" })
    image: File;

    @Prop()
    imagePath: string;

    @Prop({ default: false })
    deleted: boolean

    @Prop({ default: true })
    visible: boolean

    @Prop()
    order: number;

}

export const productSchema = SchemaFactory.createForClass(Product)