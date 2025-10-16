import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}


  async sendActivationEmail(to: string,userID:string, activationCode: number) {
    const activationLink = `https://vestavex.com/activate?id=${userID}&code=${activationCode}`;

    const info = await this.mailerService.sendMail({
      from: '"Vestavex" <info@vestavex.com>',
      to,
      subject: 'Activate Your Account',
      html: `
        <h3>Welcome to Vestavex!</h3>
        <p>To activate your account, please click the link below:</p>
        <a href="${activationLink}">${activationLink}</a>
        <p>This code will expire soon.</p>
      `,
    });

    return info;
  }

  async sendWelcomeEmail(to: string) {
  const info = await this.mailerService.sendMail({
    from: '"Vestavex" <info@vestavex.com>',
    to,
    subject: '🎉 Welcome to Vestavex!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4CAF50;">Welcome to Vestavex! 🎉</h2>
        <p>Hi there,</p>
        <p>We're excited to have you on board. Your journey with <strong>Vestavex</strong> starts now!</p>
        <p>To get started, just click the button below:</p>
        <a href="http://vestavex.com/" 
           style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0;">
          Activate My Account
        </a>
        <hr style="margin: 30px 0;">
        <p style="font-size: 12px; color: #aaa;">If you didn’t create an account, please ignore this email.</p>
      </div>
    `,
  });

  return info;
}


  async sendResetPasswordEmail(to: string,userID:string, resetCode: number) {
    const resetLink = `https://vestavex.com/reset-password?id=${userID}&code=${resetCode}`;

    const info = await this.mailerService.sendMail({
      from: '"Vestavex" <info@vestavex.com>',
      to,
      subject: 'Reset Your Password',
      html: `
        <h3>Forgot Your Password?</h3>
        <p>You requested to reset your password. Click below to reset it:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>If you didn't request this, just ignore this email.</p>
      `,
    });

    return info;
  }

}