import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: 'mail.vestavex.com',
        port: 587,
        secure: false,
        auth: {
          user: 'info@vestavex.com',
          pass: 'd2Kmpk7@C',
        },
      },
      defaults: {
        from: '"Vestavex" <info@vestavex.com>',
      },
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule { }
