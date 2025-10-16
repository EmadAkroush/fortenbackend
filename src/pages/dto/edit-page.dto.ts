import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class EditPageDto{

    @IsOptional()
    _id?:string

    @IsNotEmpty()
    @IsString()
    title:string;

    @IsOptional()
    content?:string;

    @IsOptional()
    types?:any

    @IsOptional()
    permalink?:string
}