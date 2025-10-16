import { ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import { Observable } from "rxjs";

@Injectable()
export class JwtGuard extends AuthGuard('jwt') {
    constructor(private reflector: Reflector) {
        super()
    }
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        return super.canActivate(context)
    }

    handleRequest<TUser = any>(err: any, user: any, info: any, context: ExecutionContext, status?: any): TUser {
        if (err || (!user))
            throw err || new UnauthorizedException()
        const roles = this.reflector.get<string[]>('roles', context.getHandler())
        if (roles) {
            if (!roles.includes(user.role))
                throw new UnauthorizedException("You do not have the required role to access this resource")
        }
        return user
    }
}