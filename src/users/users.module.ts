import { forwardRef, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchema } from 'src/schemas/user.schema';
import { SettingModule } from 'src/setting/setting.module';
// import { GatewayModule } from 'src/gateway/gateway.module';
// import { GatewayService } from 'src/gateway/gateway.service';
import { WalletsModule } from 'src/wallets/wallets.module';

@Module({
  imports:[MongooseModule.forFeature([{
    name:User.name,
    schema:userSchema
  }]),
  SettingModule,
  WalletsModule
],
  controllers: [UsersController],
  providers: [UsersService],
  exports:[UsersService]
})
export class UsersModule {}
