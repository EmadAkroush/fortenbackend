import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class IpRestrictionGuard implements CanActivate {
    private allowedIps: string[] = ['::ffff:127.0.0.1']; // Add your allowed IPs here

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const clientIp = request.ip || request.connection.remoteAddress;
        console.log('your IP',clientIp)

        // Check if the client's IP is in the list of allowed IPs
        if (!this.allowedIps.includes(clientIp)) {
            throw new ForbiddenException('Access denied from your IP address'); 
        }

        return true; // Access allowed for the specific IP
    }
}