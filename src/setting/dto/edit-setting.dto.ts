import { IsNotEmpty, IsOptional, IsString } from "class-validator";


export class EditSettingDto{

    @IsNotEmpty()
    @IsString()
    title:string

    @IsOptional()
    description?:string
}