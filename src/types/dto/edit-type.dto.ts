import { IsNotEmpty, IsString } from "class-validator";


export class EditTypeDto{

    @IsNotEmpty()
    @IsString()
    types:string

    @IsNotEmpty()
    @IsString()
    module:string

}