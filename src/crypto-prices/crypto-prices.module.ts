import { Module } from '@nestjs/common';
import { CryptoPricesController } from './crypto-prices.controller';
import { CryptoPricesService } from './crypto-prices.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CryptoPrice, cryptoPriceSchema } from 'src/schemas/cryptoPrice.schema';

@Module({
  imports:[MongooseModule.forFeature([{
      name: CryptoPrice.name,
      schema: cryptoPriceSchema
    }])],
  controllers: [CryptoPricesController],
  providers: [CryptoPricesService],
  exports:[CryptoPricesService]
})
export class CryptoPricesModule {}
