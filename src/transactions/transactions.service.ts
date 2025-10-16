import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { forEach, forIn } from 'lodash';
import mongoose, { Model } from 'mongoose';
import { CryptoPricesService } from 'src/crypto-prices/crypto-prices.service';
import { Invest } from 'src/schemas/invest.schema';
import { Transaction } from 'src/schemas/transaction.schema';
import { authenticator } from 'otplib';
import { User } from 'src/schemas/user.schema';
import { SettingService } from 'src/setting/setting.service';
import { UsersService } from 'src/users/users.service';
import { addNumberToDecimal, ListParam, roundDownToDecimalPlaces, sendTelegramMessage, unlimitedWithdrawID } from 'src/Utility';

@Injectable()
export class TransactionsService {
    constructor(
        @InjectModel(Transaction.name) private transactionModel: Model<Transaction>,
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(Invest.name) private investModel: Model<Invest>,
        private settingService: SettingService,
        private cryptoPricesService: CryptoPricesService,
    ) { }

    getSortedReferralTransactions = async (currentUserId: string) => {
        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Set to start of this week

        // All Time Referral Transactions
        const allTimeResults = await this.transactionModel.aggregate([
            { $match: { type: 'referral' } },
            {
                $group: {
                    _id: '$user',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: 'users', // Ensure this matches your User model's collection name
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user_info',
                },
            },
            {
                $unwind: '$user_info',
            },
            {
                $project: {
                    _id: 0,
                    email: '$user_info.email',
                    username: '$user_info.username',
                    firstName: '$user_info.firstName',
                    lastName: '$user_info.lastName',
                    totalAmount: 1,
                    count: 1,
                },
            },
            { $sort: { totalAmount: -1 } }, // Sort by totalAmount descending
            { $limit: 5 } // Limit to the first 5 users
        ]);

        // This Week Referral Transactions
        const thisWeekResults = await this.transactionModel.aggregate([
            {
                $match: {
                    type: 'referral',
                    createDateTime: {
                        $gte: startOfWeek,
                    },
                },
            },
            {
                $group: {
                    _id: '$user',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: 'users', // Ensure this matches your User model's collection name
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user_info',
                },
            },
            {
                $unwind: '$user_info',
            },
            {
                $project: {
                    _id: 0,
                    email: '$user_info.email',
                    username: '$user_info.username',
                    firstName: '$user_info.firstName',
                    lastName: '$user_info.lastName',
                    totalAmount: 1,
                    count: 1,
                },
            },
            { $sort: { totalAmount: -1 } }, // Sort by totalAmount descending
            { $limit: 5 } // Limit to the first 5 users
        ]);

        const currentUserTransaction = await this.transactionModel.aggregate([
            {
                $match: {
                    type: 'referral',
                    user: currentUserId,
                },
            },
            {
                $group: {
                    _id: '$user',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
        ]);

        const user = await this.userModel.findOne({ _id: currentUserId })

        const currentUserData = currentUserTransaction.length
            ? {
                email: user.email,
                username: user.username,
                totalAmount: currentUserTransaction[0].totalAmount,
                count: currentUserTransaction[0].count,
            }
            : {
                email: user.email,
                username: user.username,
                totalAmount: { $numberDecimal: "0" },
                count: 0,
            };

        // Check if current user is in the all time results
        const isCurrentUserInAllTime = allTimeResults.some(user => user.email === currentUserData.email);
        if (!isCurrentUserInAllTime) {
            allTimeResults.push(currentUserData);
        }

        // Add current user to this week's results if they're not already there
        const isCurrentUserInThisWeek = thisWeekResults.some(user => user.email === currentUserData.email);
        if (!isCurrentUserInThisWeek) {
            thisWeekResults.push(currentUserData);
        }

        return {
            allTime: allTimeResults,
            thisWeek: thisWeekResults,
        };
    }


    getLeaderboard = async (id: string) => {
        const referrals = await this.getSortedReferralTransactions(id)

        const invited = await this.userModel.find()
            .select('username email firstName lastName allLevel')
            .sort({ allLevel: 'desc' })
            .limit(5)

        if (invited.findIndex(x => x._id == id) == -1) {
            let currentUser = await this.userModel.findOne({ _id: id }).select('username email firstName lastName allLevel')
            invited.push(currentUser)
        }
        return { invited, referrals }
    }

    //
    recursiveWithdrawReferral = async (userID, amount) => {
        try {
            const user = await this.findOneUser(userID)
            await this.userModel.findOneAndUpdate({ _id: user._id }, { $inc: { teamWithdrawAmount: amount } })
            if (user.referral) {
                await this.recursiveWithdrawReferral(user.referral, amount)
            }
        } catch (error) {

        }
    }
    withdrawReferral = async (userID: string, amount: number) => {
        //add balance transactions
        const user = await this.userModel.findOneAndUpdate({ _id: userID }, { $inc: { myWithdraw: amount } }, { new: true })
        if (user.referral) {
            const refUser = await this.findOneUser(user.referral._id)
            await this.userModel.findOneAndUpdate({ _id: refUser._id }, { $inc: { level1WithdrawAmount: amount, allWithdrawAmount: amount, teamWithdrawAmount: amount } })
            if (refUser.referral) {
                const refUser2 = await this.findOneUser(refUser.referral._id)
                await this.userModel.findOneAndUpdate({ _id: refUser2._id }, { $inc: { level2WithdrawAmount: amount, allWithdrawAmount: amount, teamWithdrawAmount: amount } })
                if (refUser2.referral) {
                    const refUser3 = await this.findOneUser(refUser2.referral._id)
                    await this.userModel.findOneAndUpdate({ _id: refUser3._id }, { $inc: { level3WithdrawAmount: amount, allWithdrawAmount: amount, teamWithdrawAmount: amount } })
                    if (refUser3.referral) {
                        await this.recursiveWithdrawReferral(refUser3.referral._id, amount)
                    }
                }
            }
        }
    }

    beforeWithdraws = async () => {
        const withdraws = await this.transactionModel.find({
            type: "withdraw"
        })
        for (const element of withdraws) {
            const userID = element.user._id
            const amount = element.amount
            await this.withdrawReferral(userID, amount)
        }
        return "ok"
    }


    findOne = async (id: string) => {
        if (!mongoose.isValidObjectId(id))
            return null
        return await this.transactionModel.findOne({ _id: id })
    }

    findOneUser = async (id: string) => {
        if (!mongoose.isValidObjectId(id))
            return null
        return await this.userModel.findOne({ _id: id })
    }

    addSubBalance = async (userId: string, addBalance: boolean, amount: number) => {
        let user = await this.findOneUser(userId)
        if (!user)
            throw Error("user not found")
        user.balance = addNumberToDecimal(user.balance, amount, addBalance)

        return await this.userModel.findByIdAndUpdate(
            userId,
            {
                $set: {
                    balance: user.balance
                }
            },
            { new: true, useFindAndModify: false })
    }

    checkExist = async (tx1: string, tx2?: string) => {
        try {
            // Using a case-insensitive regex to find the transaction
            const regex = new RegExp(`^${tx1}$`, 'i'); // 'i' for case insensitive
            const regex2 = new RegExp(`^${tx2}$`, 'i'); // 'i' for case insensitive
            const transaction = await this.transactionModel.findOne({ $or: [{ tx1: regex }, { tx2: regex2 }] })


            return transaction !== null;
        } catch (error) {
            console.error('Error checking transaction existence:', error);
            throw error;
        }
    }



    create = async (userID: string, type: string, amount: number, tx1?: string, tx2?: string, wallet?: string, description?: string, addBalance: boolean = false, network?: string, amount2: number = 0, currency: string = "usdt"): Promise<Transaction> => {
        let external = false
        let status = "confirmed"
        switch (type) {
            case "deposit":
                external = true
                addBalance = true
                break;
            case "sdeposit":
                external = true
                addBalance = true
                break;
            case "withdraw":
                external = true
                status = "waiting"
                break;
            case "claim":
                external = false
                addBalance = true
                break;
            case "purchase":
                external = false
                break;
            case "referral":
                external = false
                addBalance = true
                break;
            case "reduction":
                external = false
                addBalance = true
                break;
            case "canceled":
                external = false
                addBalance = true
                break;
            case "top up":
                external = false
                break;
            case "system":
                external = false
                break;
            default:
                break;
        }

        amount = roundDownToDecimalPlaces(amount, 2)
        if (type != "deposit") {
            await this.addSubBalance(userID, addBalance, amount)
        }

        //sub fee
        let fee = 0
        if (type == "withdraw") {
            let setting = await this.settingService.findOne()
            fee = (amount * ((setting.fee ?? 0) * 0.01)) //
            amount = amount - fee
            amount = roundDownToDecimalPlaces(amount, 2)
            fee = roundDownToDecimalPlaces(fee, 2)
        }

        const newItem = new this.transactionModel({ user: userID, type, external, addBalance, status, amount, amount2, fee, tx1, tx2, wallet, description, code: this.getNewTransactionCode(), network, currency })
        await newItem.save()
        return newItem
    }


    todayWithdrawAmount = async (userId: string) => {
        try {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0); // Start of the day
            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999); // End of the day

            const transactions = await this.transactionModel.find({
                user: new mongoose.Types.ObjectId(userId),
                type: 'withdraw',
                createDateTime: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            })

            // Calculate the total amount
            const totalAmount = transactions.reduce((acc, transaction) => acc + transaction.amount, 0);

            return { totalAmount, count: transactions.length }; // Return the total calculated amount
        } catch (error) {
            console.error('Error calculating today\'s withdrawals:', error);
            throw error; // Handle error as appropriate
        }
    }

    hasUserDeposit = async (userId: string) => {
        let result = false
        const deposits = await this.transactionModel.find({ user: userId, type: { $in: ['deposit', 'system'] }, amount: { $gte: 1 } })
        if (deposits.length > 0)
            result = true
        return result
    }

    hasUnlimitedBot = async (userId: string) => {
        const user = await this.userModel.findOne({ _id: userId })

        if (!user) {
            throw new Error('User not found');
        }
        const productPurchase = user.purchasedProducts.find(p => p.productId.toString() === unlimitedWithdrawID);

        if (productPurchase) {
            return new Date() <= productPurchase.expiryDate; // Check if the current date is before the expiry date
        }

        return false; // User does not have access
    }

    withdraw = async (userId: string, amount: number, wallet: string, network: string, currency: string, code: string) => {
        //check to have balance
        const user = await this.findOneUser(userId)
        if (!user) {
            throw new Error('User not found');
        }
        if (!user.twoFASecret) {
            throw new Error('2FA is not enabled for this user');
        } else {
            const isValid = authenticator.check(code, user.twoFASecret);
            if (!isValid) {
                throw new Error('Invalid 2FA code');
            }
        }

        console.log("balance", user.balance)
        if (amount > parseFloat(user.balance.toString()))
            throw new Error(`You don't have enough fund`);
        if (!wallet)
            throw new Error(`wallet is required`);
        if (wallet.length < 5) {
            throw new Error(`wallet is required`);
        }
        console.log(wallet)
        console.log(typeof wallet)
        //check have deposit 
        const latestInvestment = await this.investModel.find({
            user: userId,
            status: { $in: ['active', 'completed', 'canceled'] }
        })
            .sort({ createDateTime: -1 }) // Sort by createDateTime descending
            .limit(1)
        if (latestInvestment.length == 0) throw new Error(`You must have an investment plan to withdraw funds`);
        console.log("minWithdrawAmount", latestInvestment[0].minWithdrawAmount)
        console.log("maxDailyWithdrawAmount", latestInvestment[0].maxDailyWithdrawAmount)

        if (latestInvestment[0].minWithdrawAmount > amount)
            throw new Error(`Your package minimum withdrawal amount is $` + latestInvestment[0].minWithdrawAmount);

        //get today Withdrawal amount
        //check if dosnt have nft
        const hasUnlimitedBot = await this.hasUnlimitedBot(userId)
        console.log("hasUnlimitedBot", hasUnlimitedBot)
        if (!hasUnlimitedBot) {
            if (latestInvestment[0].maxDailyWithdrawAmount < amount)
                throw new Error(`Your package maximum withdrawal amount is $` + latestInvestment[0].minWithdrawAmount);

            const todayWithdraw = await this.todayWithdrawAmount(userId);
            const todayAmountWithdraw = addNumberToDecimal(todayWithdraw.totalAmount, amount, true)
            if (todayAmountWithdraw > latestInvestment[0].maxDailyWithdrawAmount)
                throw new Error(`Your package daily maximum withdrawal amount is $` + latestInvestment[0].minWithdrawAmount);

            if (latestInvestment[0].maxDailyWithdrawCount < (todayWithdraw.count + 1))
                throw new Error(`Your package daily withdrawal is ` + latestInvestment[0].maxDailyWithdrawCount);

        }
        let amount2 = 0
        try {
            if (currency == "trx") {
                let trx = await this.cryptoPricesService.findOne('trx')
                let trxPrice = trx.price
                amount2 = roundDownToDecimalPlaces((amount / trxPrice), 3)
            }
        } catch (error) {

        }

        await this.create(userId, "withdraw", amount, null, null, wallet, null, false, network, amount2, currency)
        await this.withdrawReferral(userId, amount)
        let setting = await this.settingService.findOne()
        let fee = (amount * ((setting.fee ?? 0) * 0.01)) //
        sendTelegramMessage("-1002672934332", "#withdraw $" + (roundDownToDecimalPlaces((amount - fee), 2)) + (amount2 > 0 && (" " + (roundDownToDecimalPlaces((amount2 * 0.95), 2)) + " trx")) + " by " + (user ? user.username : "") + " to the wallet: \n" + wallet, false)
    }

    private getNewTransactionCode = (): string => {
        return Math.floor(Math.random() * (999999 - 1) + 1).toString()
    }

    private getQuery = (listParam: ListParam) => {
        let query: any = {};
        query.deleted = false
        if (listParam.user) {
            query.user = listParam.user
        }
        if (listParam.type) {
            query.type = listParam.type
        }
        if (listParam.data1) {
            query.status = listParam.data1
        }
        if (listParam.search) {
            const searchRegex = new RegExp(listParam.search.toLowerCase(), 'i');
            query.$or = [
                { wallet: { $regex: searchRegex } },
                { tx1: { $regex: searchRegex } },
                { code: { $regex: searchRegex } },
                { adminDescription: { $regex: searchRegex } },
                { description: { $regex: searchRegex } }
            ];
        }

        // Filter by date range if both start and end are defined
        if (listParam.start && listParam.end) {
            const startDate = new Date(listParam.start);
            const endDate = new Date(listParam.end);

            // Set time to 00:00:00 for the start date
            startDate.setHours(0, 0, 0, 0);

            // Set time to 23:59:59 for the end date
            endDate.setHours(23, 59, 59, 999);

            query.createDateTime = {
                $gte: startDate,
                $lte: endDate
            };
        }
        return query
    }

    private total = async (listParam: ListParam): Promise<number> => {
        const query = this.getQuery(listParam)
        return await this.transactionModel.find(query).countDocuments()
    }

    list = async (listParam: ListParam) => {
        console.log('trans')
        const query = this.getQuery(listParam)
        console.log(query)
        const list = await this.transactionModel.find(query)
            .skip((listParam.page - 1) * listParam.perpage)
            .limit(listParam.perpage)
            .populate("user", "email firstName lastName username")
            .sort({ [listParam.order]: (listParam.orderdir == 1 ? 'asc' : 'desc') })
        const total = await this.total(listParam)

        return ({
            list,
            total
        })
    }

    update = async (data: Partial<Transaction>): Promise<Transaction> => {
        const obj = await this.transactionModel.findOneAndUpdate({ _id: data._id }, {
            $set: {
                ...data,
            }
        }, { new: true })
        return obj
    }

    //delete 


    // ridemon = async () => {
    //     console.log("redmon")
    //     const items = await this.transactionModel.find({ deleted: true }).select('user');
    //     const uniqueUserIds = [...new Set(items.map(item => item.user.toString()))];
    //     for (const element of uniqueUserIds) {

    //     }
    //     console.log(uniqueUserIds.length);
    //     return uniqueUserIds;
    // }


    // recursiveReferral = async (userID, amount) => {
    //     try {
    //         const user = await this.findOneUser(userID)
    //         await this.userModel.findOneAndUpdate({ _id: user._id }, { $inc: { teamDepositAmount: amount } })
    //         if (user.referral) {
    //             await this.recursiveReferral(user.referral, amount)
    //         }
    //     } catch (error) {

    //     }
    // }

    // depositReferralProfitPlan = async (userID: string, amount: number) => {
    //     console.log(userID,amount)
    //     //add balance transactions
    //     const user = await this.userModel.findOneAndUpdate({ _id: userID }, { $inc: { myDeposit: amount } }, { new: true })
    //     const setting = await this.settingService.findOne()
    //     if (user.referral) {
    //         const refUser = await this.findOneUser(user.referral._id)
    //         let ref1Amount = 0;
    //         if (setting.level1 > 0) {
    //             ref1Amount = roundDownToDecimalPlaces((amount * (setting.level1 / 100)), 3)
    //         }
    //         await this.userModel.findOneAndUpdate({ _id: refUser._id }, { $inc: { level1Amount: ref1Amount, allAmount: ref1Amount,level1DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
    //         if (refUser.referral) {
    //             const refUser2 = await this.findOneUser(refUser.referral._id)
    //             let ref2Amount = 0
    //             if (setting.level2 > 0) {
    //                 ref2Amount = roundDownToDecimalPlaces((amount * (setting.level2 / 100)), 3)
    //             }
    //             await this.userModel.findOneAndUpdate({ _id: refUser2._id }, { $inc: {  level2Amount: ref2Amount, allAmount: ref2Amount,level2DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
    //             if (refUser2.referral) {
    //                 const refUser3 = await this.findOneUser(refUser2.referral._id)
    //                 let ref3Amount = 0;
    //                 if (setting.level3 > 0) {
    //                     ref3Amount = roundDownToDecimalPlaces((amount * (setting.level3 / 100)), 3)
    //                 }
    //                 await this.userModel.findOneAndUpdate({ _id: refUser3._id }, { $inc: { level3Amount: ref3Amount, allAmount: ref3Amount,level3DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
    //                 if (refUser3.referral) {
    //                     const refUser4 = await this.findOneUser(refUser3.referral._id)
    //                     let ref4Amount = 0
    //                     if (setting.level4 > 0) {
    //                         ref4Amount = roundDownToDecimalPlaces((amount * (setting.level4 / 100)), 3)
    //                     }
    //                     await this.userModel.findOneAndUpdate({ _id: refUser4._id }, { $inc: { level4Amount: ref4Amount, allAmount: ref4Amount,level4DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
    //                     if (refUser4.referral) {
    //                         const refUser5 = await this.findOneUser(refUser4.referral._id)
    //                         let ref5Amount = 0;
    //                         if (setting.level5 > 0) {
    //                             ref5Amount = roundDownToDecimalPlaces((amount * (setting.level5 / 100)), 3)
    //                         }
    //                         await this.userModel.findOneAndUpdate({ _id: refUser5._id }, { $inc: { level5Amount: ref5Amount, allAmount: ref5Amount,level5DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
    //                         if (refUser5.referral) {
    //                             await this.recursiveReferral(refUser5.referral._id, amount)
    //                         }
    //                     }
    //                 }
    //             }
    //         }
    //     }
    // }

    // ridemon2=async()=>{
    //     const items=await this.transactionModel.find({deleted:false,type:"sdeposit"})
    //     console.log(items.length)
    //     for (const trans of items) {
    //         console.log(trans.user._id,trans.amount)
    //         if(trans.type=="withdraw"){
    //             await this.withdrawReferral(trans.user._id, trans.amount)
    //         }else{
    //             await this.depositReferralProfitPlan(trans.user._id, trans.amount)
    //         }
    //     }
    //     return items.length
    // }
}
