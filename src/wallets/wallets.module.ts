import { Module } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { WalletsController } from './wallets.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Wallet, walletShcema } from 'src/schemas/wallet.schema';
import { Watchlist, watchlistShcema } from 'src/schemas/watchlist.schema';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { InvestsModule } from 'src/invests/invests.module';
import { UsersModule } from 'src/users/users.module';
import { User, userSchema } from 'src/schemas/user.schema';
import { SettingModule } from 'src/setting/setting.module';
import { CryptoPricesModule } from 'src/crypto-prices/crypto-prices.module';

@Module({
  imports: [MongooseModule.forFeature([{
    name: Wallet.name,
    schema: walletShcema
  },
  {
    name: Watchlist.name,
    schema: watchlistShcema
  },
  {
    name: User.name,
    schema: userSchema
  }
  ]),
    TransactionsModule,
    SettingModule,
    CryptoPricesModule,
    InvestsModule,
  ],
  providers: [WalletsService],
  controllers: [WalletsController],
  exports: [WalletsService]
})
export class WalletsModule { }
