import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { File } from "./file.schema";
import { Product } from "./product.schema";

@Schema()
export class User {

    _id: any

    @Prop()
    username: string

    @Prop({ required: true })
    email: string

    @Prop({ required: true, min: 6 })
    password: string;

    @Prop()
    firstName: string

    @Prop()
    mobile: string

    @Prop()
    lastName: string

    @Prop({ default: false })
    deleted: boolean;

    @Prop({ default: false })
    emailConfirmed: boolean;

    @Prop({ default: 0 })
    confirmCode: number;

    @Prop({ default: new Date().getTime() })
    lastRequestForConfirmCode: Date;

    @Prop({ default: 0 })
    todayRequestsForConfirmCode: number;

    @Prop({ default: 0 })
    tryToUseCode: number;

    @Prop({ default: new Date().getTime() })
    lockoutEnd: Date;

    @Prop({ default: new Date().getTime() })
    createDateTime: Date;

    @Prop({ default: new Date().getTime() })
    modifyDateTime: Date;

    @Prop({ default: "member" })
    role: string;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "File" })
    image: File;

    @Prop()
    imagePath: string

    @Prop()
    address: string;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    balance: number;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: "User" })
    referral: User

    @Prop({ default: 0 })
    level1: number

    @Prop({ default: 0 })
    level2: number

    @Prop({ default: 0 })
    level3: number

    @Prop({ default: 0 })
    level4: number

    @Prop({ default: 0 })
    level5: number

    @Prop({ default: 0 })
    allLevel: number

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level1Amount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level1DepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level1WithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level2Amount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level2DepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level2WithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level3Amount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level3DepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level3WithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level4Amount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level4DepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level4WithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level5Amount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level5DepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    level5WithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    allAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    allDepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    allWithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    teamDepositAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    teamWithdrawAmount: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    myWithdraw: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    myDeposit: number;

    @Prop({ type: mongoose.Schema.Types.Decimal128, default: 0 })
    receivedAmount: number;

    @Prop({ default: 0 })
    score: number;

    @Prop()
    ercAddress: string

    @Prop()
    trcAddress: string

    @Prop()
    telegramID: string

    @Prop()
    tasks: string[]

    @Prop({ default: false })
    is2FAEnabled: boolean;

    @Prop()
    twoFASecret?: string;

    @Prop()
    twoFABackupCodes?: string[];

    @Prop({
        type: [{
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            name: { type: String, required: true },
            code: { type: String },
            purchaseDate: { type: Date, default: () => new Date().getTime() },
            expiryDate: Date,
            transactionID: { type: String }
        }], default: []
    })
    purchasedProducts: {
        productId: Product;
        name: string;
        code: string
        purchaseDate: Date;
        expiryDate: Date;
        transactionID: string
    }[];

    @Prop()
    bep20Address?: string

    @Prop()
    trc20Address?: string

    @Prop()
    country?: string;

    @Prop()
    city?: string
}


export const userSchema = SchemaFactory.createForClass(User)