import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { json, urlencoded } from 'express';
import * as morgan from 'morgan'
import { RequestLoggerMiddleware } from './middlewares/request-logger.middleware';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FilesModule } from './files/files.module';
import { SettingModule } from './setting/setting.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { PagesModule } from './pages/pages.module';
import { TypesModule } from './types/types.module';
import { PlansModule } from './plans/plans.module';
import { dbconnection } from './Utility';
import { ProductsModule } from './products/products.module';
import { WalletsModule } from './wallets/wallets.module';
import { TransactionsModule } from './transactions/transactions.module';
import { InvestsModule } from './invests/invests.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [MongooseModule.forRoot(dbconnection),
    AuthModule,
    UsersModule,
    FilesModule,
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'client'),
    }),
    SettingModule,
    PagesModule,
    TypesModule,
    PlansModule,
    ProductsModule,
    WalletsModule,
    TransactionsModule,
    InvestsModule,
    ScheduleModule.forRoot(),
    MailModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(json(), urlencoded({ extended: true })).forRoutes("*")
    consumer.apply(morgan("dev")).forRoutes("*")
    consumer.apply(RequestLoggerMiddleware).forRoutes("*")
  }
}
