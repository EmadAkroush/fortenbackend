import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";


@Schema()
export class File{

    @Prop({required:true})
    title:string;

    @Prop({required:true})
    extension:string;

    @Prop()
    description?:string;

    @Prop({required:true})
    size:number;

    @Prop({required:true})
    path:string;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;

    @Prop({ default:()=> new Date().getTime() })
    modifyDateTime:Date

    @Prop({default:false})
    deleted:boolean

    @Prop()
    mediaDuration?:string
}

export const fileSchema=SchemaFactory.createForClass(File)