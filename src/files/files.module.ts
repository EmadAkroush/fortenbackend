import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { MongooseModule } from '@nestjs/mongoose';
import { fileSchema,File } from 'src/schemas/file.schema';

@Module({
  imports:[MongooseModule.forFeature([{
    name:File.name,
    schema:fileSchema
  }])],
  controllers: [FilesController],
  providers: [FilesService],
  exports:[FilesService]
})
export class FilesModule {}