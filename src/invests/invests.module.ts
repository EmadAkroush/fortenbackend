import { Module } from '@nestjs/common';
import { InvestsController } from './invests.controller';
import { InvestsService } from './invests.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Invest, investSchema } from 'src/schemas/invest.schema';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { PlansModule } from 'src/plans/plans.module';
import { User, userSchema } from 'src/schemas/user.schema';
import { ProductsModule } from 'src/products/products.module';
import { SettingModule } from 'src/setting/setting.module';

@Module({
  imports: [MongooseModule.forFeature([{
    name: Invest.name,
    schema: investSchema
  },
  {
    name: User.name,
    schema: userSchema
  }
]),
    TransactionsModule,
    SettingModule,
    PlansModule
  ],
  controllers: [InvestsController],
  providers: [InvestsService],
  exports: [InvestsService]
})
export class InvestsModule { }
