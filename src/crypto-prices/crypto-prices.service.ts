import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CryptoPrice } from 'src/schemas/cryptoPrice.schema';

@Injectable()
export class CryptoPricesService {
    constructor(  @InjectModel(CryptoPrice.name) private cryptoPriceModel: Model<CryptoPrice>){}

    private getByTitle = async (title: string) => {
        const item = await this.cryptoPriceModel.findOne({ title:(title??"").toLowerCase() })
        if (!item)
            return null
        return item
    }

    private create = async (title: string, price: string) => {
        try {
            const newItem = new this.cryptoPriceModel({ title:title.toLowerCase(), price })
            await newItem.save()
            return newItem
        } catch (error) {
            throw Error(error)
        }
    }

    private deleteByTitle = async (title: string) => {
        await this.cryptoPriceModel.find({ title }).deleteMany()
    }

    private getApi = async (title:string) => {
        //get from api
        //stringfy
        //save in db
        const response = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${(title??"").toUpperCase()}USDC`)
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        const json = await response.json();
        console.log("json",json)
        const result = json.price
        const newItem:Partial<CryptoPrice>={title:title,price:JSON.stringify(result).replaceAll('"',"")}
        await this.create(newItem.title,newItem.price)
        console.log('read from api')
        return newItem
    }

    private getPrice = async (title: string) => {
        try {
            const lastPrice = await this.getByTitle(title)
            if (lastPrice) {
                const currentTime = new Date();
                const pastTime = new Date(currentTime.getTime() - (60 * 1000)); // Current time - 30 seconds
                if (lastPrice.createDateTime.getTime() > pastTime.getTime()) {
                    console.log('read from database')
                    return lastPrice
                } else {
                    //delete last
                    //new req
                    await this.deleteByTitle(title)
                    return await this.getApi(title)
                    
                }
            } else {
                //new req
                return await this.getApi(title)
            }
        } catch (error) {
            console.log(title, error)
            return await this.getByTitle(title)
        }
    }

    findOne = async (title: string) => {
        let result;
        result = await this.getPrice(title)
        //if need more prices in other method
        // switch (title) {
        //     case "bnb":
        //         result = await this.getPrice(title)
        //         break;
        // }
        return result
    }

}
