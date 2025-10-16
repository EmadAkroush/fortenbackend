import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { jwt } from 'src/Utility';
import { SettingModule } from 'src/setting/setting.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports:
    [
      JwtModule.register({
        secret: jwt.key,
        signOptions: { expiresIn: jwt.expire }
      }),
      UsersModule,
      SettingModule,
      MailModule
    ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy]
})
export class AuthModule { }
