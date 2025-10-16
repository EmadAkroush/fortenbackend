import { IsNotEmpty, IsOptional, IsString } from "class-validator";



export class EditProductDto{

    @IsOptional()
    _id:string

    @IsNotEmpty()
    @IsString()
    title:string

    @IsNotEmpty()
    price:any

    @IsOptional()
    description:string

    @IsNotEmpty()
    order:any
}