import { Module } from '@nestjs/common';
import { TypesController } from './types.controller';
import { TypesService } from './types.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Type, typeSchema } from 'src/schemas/type.schema';
import { FilesModule } from 'src/files/files.module';

@Module({
  imports:[
    MongooseModule.forFeature([{name:Type.name,schema:typeSchema}]),
    FilesModule
  ],
  controllers: [TypesController],
  providers: [TypesService],
  exports:[TypesService]
})
export class TypesModule {}
