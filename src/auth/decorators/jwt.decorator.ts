import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { JwtGuard } from "../guards/jwt.guard";


export function AuthJwtRoles(roles?:string[]){
    return applyDecorators(
        UseGuards(JwtGuard),
        SetMetadata("roles",roles)
    )
}