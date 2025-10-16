import { Prop,Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types,HydratedDocument } from "mongoose";
import { User } from "./user.schema";


@Schema()
export class Watchlist{

    @Prop({required:true})
    address: string;

    @Prop({default:"erc"})
    type: string;

    @Prop({ default:()=> new Date().getTime() })
    createDateTime: Date;
    
    @Prop({ default:()=> (new Date().getTime()+(8*60*60*1000)) })
    expireDateTime:Date
}

export const watchlistShcema=SchemaFactory.createForClass(Watchlist)