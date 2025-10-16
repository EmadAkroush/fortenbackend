import { BadRequestException, Controller, Get, HttpException, HttpStatus, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FilesService } from './files.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { adminRoles, fileUpload, responseObj } from 'src/Utility';
import { AuthJwtRoles } from 'src/auth/decorators/jwt.decorator';
import mongoose from 'mongoose';

@Controller('/api/files')
export class FilesController {
  constructor(private fileService: FilesService) { }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './client/files', // Physical path to save the uploaded file
        filename: (req, file, cb) => {
          // Get the file extension
          const ext = path.extname(file.originalname);
          const name = path.basename(file.originalname, ext);

          // Generate a unique filename
          const generateUniqueName = (baseName: string, counter: number): string => {
            return `${baseName}-${counter}${ext}`;
          };

          // Check if file already exists
          const dir = './client/files';  // Directory where files are saved
          let newFileName = `${file.originalname}`; // Initial filename
          let counter = 1;

          // Check if the file exists and create unique filename
          while (fs.existsSync(path.join(dir, newFileName))) {
            console.log('exist')
            newFileName = generateUniqueName(name, counter);
            counter++;
          }

          cb(null, newFileName); // Return the unique filename
        },
      }),
      limits: {
        fileSize: fileUpload.limitFileSize, // Limit file size to 5 MB
      },
      fileFilter: (req, file, cb) => {
        const allowedExtensions: string[] = fileUpload.allowedExtensions
        const ext = path.extname(file.originalname).toLowerCase();
        if (!allowedExtensions.includes(ext)) {
          return cb(new BadRequestException(`Only ${allowedExtensions.join(",").replaceAll(".", "")} files are allowed!`), false);
        }
        cb(null, true); // Accept the file if the extension is valid
      }
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    try {
      console.log(file)
      const result = await this.fileService.create({ title: file.originalname.split(".")[0], extension: '.' + file.originalname.split(".")[1], path: '/files/' + file.filename, size: file.size })
      return responseObj(result)
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
    }

  }

  @Get()
  @AuthJwtRoles(adminRoles)
  async list() {
      try {
          const files = await this.fileService.list()
          return responseObj(files)
      } catch (error) {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
      }
  }

  @Post("delete/:id")
  @AuthJwtRoles(adminRoles)
  async delete(@Param("id") id: string): Promise<Object> {
      try {
          const isValidID = mongoose.Types.ObjectId.isValid(id)
          if (!isValidID) throw new HttpException("Not Found", 404)
          await this.fileService.delete(id)
          return responseObj("", "data has been saved")
      } catch (error) {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST)
      }
  }
}
