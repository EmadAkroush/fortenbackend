import { Module } from '@nestjs/common';
import { PagesController } from './pages.controller';
import { PagesService } from './pages.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Page, pageShcema } from 'src/schemas/page.schema';
import { TypesModule } from 'src/types/types.module';

@Module({
  imports: [MongooseModule.forFeature([{
    name: Page.name,
    schema: pageShcema
  }]),
    TypesModule,
  ],
  controllers: [PagesController],
  providers: [PagesService]
})
export class PagesModule { }
