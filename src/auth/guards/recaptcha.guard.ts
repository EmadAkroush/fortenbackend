import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import * as Recaptcha from 'recaptcha2';
import { recaptcha } from 'src/Utility';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  private recaptcha;

  constructor() {
    // Initialize the reCAPTCHA validator with your secret key
    this.recaptcha = new Recaptcha({
      secret: recaptcha.secret,  // Replace with your secret key
    });
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const recaptchaResponse = request.body['g-recaptcha-response'];

    if (!recaptchaResponse) {
      throw new ForbiddenException('reCAPTCHA response is missing.');
    }

    // Verify the reCAPTCHA response using the recaptcha2 package
    // return this.recaptcha.verify(recaptchaResponse).then((isValid) => {
    //   if (!isValid) {
    //     throw new ForbiddenException('Invalid reCAPTCHA.');
    //   }
    //   return true; // Allow the request to proceed if reCAPTCHA is valid
    // });
    return true
  }
}
