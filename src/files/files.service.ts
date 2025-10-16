import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { File } from 'src/schemas/file.schema';
import * as fs from 'fs';
import * as path from 'path';
import { fileUpload } from 'src/Utility';
@Injectable()
export class FilesService {
    constructor(@InjectModel(File.name) private fileModel: Model<File>) { }


    list = async () => {
        return await this.fileModel.find({deleted:false}).sort({createDateTime:'desc'})
    }

    async delete(id: string) {
        await this.fileModel.findOneAndUpdate({ _id: id }, {
             $set: {
                  deleted: true
             }
        })
   }

    create = async (file: Partial<File>) => {
        // Save the file details to database
        let newFile = new this.fileModel(file)
        await newFile.save()
        return newFile
    }

  jsonToFile = (obj:object, filename:string):Promise<boolean> =>{
        return new Promise((resolve, reject)=>{
            const dir = './client/json'; 
            const filePath:string =path.join(dir,filename);
             fs.writeFile(filePath, JSON.stringify(obj),()=>{
                console.log(`${filename} saved`)
                resolve(true)
             });
        })
     }

     readJsonFile = (filename: string): Promise<Object> => {
        return new Promise((resolve, reject) => {
            const dir = './client/json'; 
            const filePath: string = path.join(dir, filename);
            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) {
                    console.log(err);
                    resolve(null)
                } else {
                    const obj = JSON.parse(data); //now it an object
                    console.log(`${filename} read`)
                    resolve(obj)
                }
            });
        });
    }

    findAndReplaceBase64Files = (title: string, htmlContent: string) => {
        const base64Regex = /src="data:image\/([a-zA-Z]*);base64,([^"]*)"/g;

        const replacedHtmlContent = htmlContent.replace(base64Regex, (match, type, data) => {
            const binaryData: Buffer = Buffer.from(data, 'base64');
            const size: any = binaryData.length;
            const extension = `.${type}`;
            const generateUniqueName = (baseName: string, counter: number): string => {
                return `${baseName}-${counter}${extension}`;
              };
            if (size <=fileUpload.limitFileSize) {
                let fileName =title+extension; // Generate a unique file name
                const filePath = path.join(process.cwd(), 'client', 'files', fileName); // Specify the path to save the file
                let counter = 1;
                while (fs.existsSync(filePath)) {
                    console.log('exist')
                    fileName = generateUniqueName(fileName, counter);
                    counter++;
                  }

                fs.writeFileSync(filePath, binaryData.toString('binary'), 'binary'); // Save the file to the server
                let newFile = new this.fileModel({ title, extension, path: `/files/${fileName}`, size })
                newFile.save()
                return `src="/files/${fileName}"`; // Replace the base64 string with the file path
            }else{
                return 'src=""'
            }
        });

        return replacedHtmlContent;
    }
}
