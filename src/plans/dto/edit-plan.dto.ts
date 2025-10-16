import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class EditPlanDto{

    @IsOptional()
    _id?:string

    @IsNotEmpty()
    @IsString()
    title:string;

    @IsNotEmpty()
    profitRate:any

    @IsNotEmpty()
    min:number

    @IsNotEmpty()
    max:number


}