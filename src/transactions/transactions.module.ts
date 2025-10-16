import { forwardRef, Module } from '@nestjs/common';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Transaction, transactionShcema } from 'src/schemas/transaction.schema';
import { UsersModule } from 'src/users/users.module';
import { User, userSchema } from 'src/schemas/user.schema';
import { Invest, investSchema } from 'src/schemas/invest.schema';
import { CryptoPricesModule } from 'src/crypto-prices/crypto-prices.module';
import { PlansModule } from 'src/plans/plans.module';
import { SettingModule } from 'src/setting/setting.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Transaction.name, schema: transactionShcema },
      {
        name: User.name,
        schema: userSchema
      },
      {
        name: Invest.name,
        schema: investSchema
      }
    ]),
    CryptoPricesModule,
      SettingModule,
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TransactionsService]
})
export class TransactionsModule { }
