import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Product } from 'src/schemas/product.schema';
import { getCurrentUTCDate, ListParam } from 'src/Utility';
import { EditProductDto } from './dto/edit-product.dto';
import { User } from 'src/schemas/user.schema';
import { UsersService } from 'src/users/users.service';
import { TransactionsService } from 'src/transactions/transactions.service';

@Injectable()
export class ProductsService {
    constructor(
        @InjectModel(Product.name) private productModel: Model<Product>,
        private userService: UsersService,
        private transactionService:TransactionsService
    ) { }

    purchaseProduct = async (userId: string, productId: string): Promise<User> => {
        // Fetch the product details to get the name
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new Error('Product not found');
        }

        const user = await this.userService.findOne(userId)
        console.log("balance", user.balance)
        if (product.price > parseFloat(user.balance.toString()))
            throw new Error(`You don't have enough fund`);

        // Calculate the expiry date based on the duration

        let expiryDate = new Date();
        //if add duration to product change this line:
        expiryDate.setFullYear(expiryDate.getFullYear() + 50);

        //add transaction
        const transaction=await this.transactionService.create(userId,"purchase",product.price)
        //add product to user document
        return await this.userService.addProductToUser(userId, product, expiryDate, transaction._id)
    }

    hasProduct = async (userId: string, productId: string): Promise<boolean> => {
        const user = await this.userService.findOne(userId);

        if (!user) {
            throw new Error('User not found');
        }

        const productPurchase = user.purchasedProducts.find(p => p.productId.toString() === productId);

        if (productPurchase) {
            return new Date() <= productPurchase.expiryDate; // Check if the current date is before the expiry date
        }

        return false; // User does not have access
    }

    findOne = async (id: string): Promise<Product> => {
        if (!mongoose.isValidObjectId(id))
            return null
        return await this.productModel.findOne({ _id: new mongoose.Types.ObjectId(id), deleted: false })
    }

    private create = async (data: any): Promise<Product> => {
        try {
            const newItem = new this.productModel(data)
            await newItem.save()
            return newItem
        } catch (error) {
            throw Error(error)
        }
    }


    private update = async (data: any): Promise<Product> => {
        try {
            const obj = await this.productModel.findOneAndUpdate({ _id: data._id, deleted: false }, {
                $set: {
                    ...data,
                    image: data.image ?? null,
                    imagePath: data.imagePath ?? null,
                    modifyDateTime: getCurrentUTCDate()
                }
            }, { new: true })
            return obj
        } catch (error) {
            throw Error(error)
        }
    }

    edit = async (editProductDto: EditProductDto) => {
        let obj: Product
        if (editProductDto._id) {
            console.log('update')
            obj = await this.update(editProductDto)
        } else {
            console.log('new')
            obj = await this.create(editProductDto)
        }
        return obj
    }


    private getQuery = (listParam: ListParam) => {
        let query: any = { deleted: false };
        if (listParam.search) {
            const searchRegex = new RegExp(listParam.search.toLowerCase(), 'i');
            query.$or = [
                { title: { $regex: searchRegex } },
                { code: { $regex: searchRegex } },
                { description: { $regex: searchRegex } }
            ];
        }
        return query
    }

    private total = async (listParam: ListParam): Promise<number> => {
        const query = this.getQuery(listParam)
        return await this.productModel.find(query).countDocuments()
    }

    list = async (listParam: ListParam) => {
        const query = this.getQuery(listParam)
        const list = await this.productModel.find(query)
            .skip((listParam.page - 1) * listParam.perpage)
            .limit(listParam.perpage)
            .sort({ [listParam.order]: (listParam.orderdir == 1 ? 'asc' : 'desc') })
        const total = await this.total(listParam)
        return ({
            list,
            total
        })
    }

    delete = async (id: string) => {
        if (!mongoose.isValidObjectId(id))
            return null
        await this.productModel.findByIdAndUpdate(id, { $set: { deleted: true } })
    }
}
