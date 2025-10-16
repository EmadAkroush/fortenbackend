import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { PlansService } from 'src/plans/plans.service';
import { Invest } from 'src/schemas/invest.schema';
import { User } from 'src/schemas/user.schema';
import { SettingService } from 'src/setting/setting.service';
import { TransactionsService } from 'src/transactions/transactions.service';
import { addNumberToDecimal, getCurrentUTCDate, ListParam, roundDownToDecimalPlaces, withdrawBotID } from 'src/Utility';

@Injectable()
export class InvestsService {
    constructor(
        @InjectModel(Invest.name) private investModel: Model<Invest>,
        @InjectModel(User.name) private userModel: Model<User>,
        private transactionsService: TransactionsService,
        private settingService: SettingService,
        private plansService: PlansService,
    ) { }

    internalTopUP = async (userId: string, amount: number) => {
        //check to have balance
        const user = await this.userModel.findOne({ _id: userId })
        console.log("amount", amount)
        if (amount > parseFloat(user.balance.toString()))
            throw new Error(`You don't have enough fund`);
        if (amount < 1)
            throw new Error(`the minimum amount is $1`);
        let hasDeposit = await this.transactionsService.hasUserDeposit(userId);
        console.log("deposit", hasDeposit)
        // if (!hasDeposit) throw new Error(`You have no deposit yet,you can use your balance after deposit`);
        await this.transactionsService.create(userId, "top up", amount)
        return await this.createInvestment(userId, amount)
    }


    createInvestment = async (userId: string, amount: number) => {

        // Fetch existing active investment
        let investment = await this.investModel.findOne({ user: userId, status: 'active' });

        if (investment) {
            // Top up the existing investment
            //first claim profit until this moment
            // await this.claimProfit(userId, true)

            investment.amount = addNumberToDecimal(investment.amount, amount, true);

            // Determine new package based on the updated amount
            const { planId: updatedPlanId, planTitle: updatedPlanTitle, profitRate: updatedProfitRate, maxProfit: updatedMaxProfit, withdrawFee: updatedWithdrawFee, maxDailyWithdrawAmount: updatedMaxDailyWithdrawAmount, maxDailyWithdrawCount: updatedMaxDailyWithdrawCount, minWithdrawAmount: updatedMinWithdrawAmount } = await this.plansService.determinePlan(investment.amount);

            // Check if the package needs to be upgraded
            if (investment.plan.toString() !== updatedPlanId.toString()) {
                console.log("old plan", investment.plan.toString())
                console.log("new plan", updatedPlanId)
                investment.planTitle = updatedPlanTitle;
                investment.profitRate = updatedProfitRate;
                investment.maxProfit = updatedMaxProfit;
                investment.withdrawFee = updatedWithdrawFee;
                investment.maxDailyWithdrawAmount = updatedMaxDailyWithdrawAmount;
                investment.maxDailyWithdrawCount = updatedMaxDailyWithdrawCount;
                investment.minWithdrawAmount = updatedMinWithdrawAmount;
                investment.claimedAt = getCurrentUTCDate()
            }

            await investment.save();

            //kossher gir
            if (investment.plan.toString() !== updatedPlanId.toString()) {
                await this.investModel.findOneAndUpdate({ _id: investment._id }, { $set: { plan: updatedPlanId } })
            }

            return {
                message: 'Investment topped up successfully to ' + updatedPlanTitle,
                investment,
            };
        } else {
            const { planId, planTitle, profitRate, maxProfit, withdrawFee, maxDailyWithdrawAmount, maxDailyWithdrawCount, minWithdrawAmount } = await this.plansService.determinePlan(amount);
            // If no active investment exists, create a new one
            investment = await this.investModel.create({
                user: userId,
                plan: planId,
                planTitle,
                amount,
                profitRate: profitRate,
                maxProfit: maxProfit,
                currentProfit: 0,
                claimedAt: getCurrentUTCDate(),
                status: 'active',
                withdrawFee,
                maxDailyWithdrawAmount,
                maxDailyWithdrawCount,
                minWithdrawAmount
            });

            return {
                message: 'New investment created successfully',
                investment,
            };
        }
    }

    activeInvest = async (userId: string) => {
        return await this.investModel.findOne({ user: userId, status: 'active' }).populate("plan");
    }

    cancel = async (userId: string) => {
        let investment = await this.investModel.findOne({ user: userId, status: 'active' });
        if (!investment) throw new Error('No active investment found');
        await this.claimProfit(userId, true)
        //cancel investment
        let amount = investment.amount;
        investment.amount = 0
        investment.status = 'canceled';
        investment.claimedAt = getCurrentUTCDate()
        await investment.save();
        //new trans
        await this.transactionsService.create(userId, "canceled", amount, investment._id.toString())
        return {
            message: 'Investment was canceled successfully',
            investment,
        };
    }

    cancelDecrease = async (userId: string, amount: number) => {
        // Fetch existing active investment
        let investment = await this.investModel.findOne({ user: userId, status: 'active' });
        if (!investment) throw new Error('No active investment found');

        const newAmount = roundDownToDecimalPlaces((investment.amount - amount), 3)
        console.log("newAmount", newAmount)
        if (newAmount > 1 && newAmount < 50) {
            throw new Error('You must maintain an investment balance of more than $50 or withdraw all your funds');
        }
        if (newAmount >= 50) {
            await this.claimProfit(userId, true)
            //update plan
            investment.amount = newAmount;
            const { planId: updatedPlanId, planTitle: updatedPlanTitle, profitRate: updatedProfitRate, maxProfit: updatedMaxProfit, withdrawFee: updatedWithdrawFee, maxDailyWithdrawAmount: updatedMaxDailyWithdrawAmount, maxDailyWithdrawCount: updatedMaxDailyWithdrawCount, minWithdrawAmount: updatedMinWithdrawAmount } = await this.plansService.determinePlan(investment.amount);

            // Check if the package needs to be upgraded
            if (investment.plan.toString() !== updatedPlanId.toString()) {
                investment.planTitle = updatedPlanTitle;
                investment.profitRate = updatedProfitRate;
                investment.maxProfit = updatedMaxProfit;
                investment.withdrawFee = updatedWithdrawFee;
                investment.maxDailyWithdrawAmount = updatedMaxDailyWithdrawAmount;
                investment.maxDailyWithdrawCount = updatedMaxDailyWithdrawCount;
                investment.minWithdrawAmount = updatedMinWithdrawAmount;
                investment.claimedAt = getCurrentUTCDate() // Reset claim timer
            }
            await investment.save();

            //kossher gir
            if (investment.plan.toString() !== updatedPlanId.toString()) {
                await this.investModel.findOneAndUpdate({ _id: investment._id }, { $set: { plan: updatedPlanId } })
            }

            //new trans
            await this.transactionsService.create(userId, "reduction", amount, investment._id.toString())
            return {
                message: 'The withdrawal was successful',
                investment,
            };
        } else {
            await this.claimProfit(userId, true)
            //cancel investment
            amount = investment.amount;
            investment.amount = 0
            investment.status = 'canceled';
            investment.claimedAt = getCurrentUTCDate()
            await investment.save();
            //new trans
            await this.transactionsService.create(userId, "canceled", amount, investment._id.toString())
            return {
                message: 'Investment was canceled successfully',
                investment,
            };
        }
    }

    hasBot = async (userId: string) => {
        const user = await this.userModel.findOne({ _id: userId })

        if (!user) {
            throw new Error('User not found');
        }
        const productPurchase = user.purchasedProducts.find(p => p.productId.toString() === withdrawBotID);

        if (productPurchase) {
            return new Date() <= productPurchase.expiryDate; // Check if the current date is before the expiry date
        }

        return false; // User does not have access
    }

    findOneUser = async (id: string) => {
        if (!mongoose.isValidObjectId(id))
            return null
        return await this.userModel.findOne({ _id: id })
    }

    recursiveReferral = async (userID, amount) => {
        try {
            const user = await this.findOneUser(userID)
            await this.userModel.findOneAndUpdate({ _id: user._id }, { $inc: { teamDepositAmount: amount } })
            if (user.referral) {
                await this.recursiveReferral(user.referral, amount)
            }
        } catch (error) {

        }
    }

    profitReferral = async (userID: string, amount: number) => {
        //add balance transactions
        const user = await this.findOneUser(userID)
        if (user.referral) {
            const setting = await this.settingService.findOne()
            const refUser = await this.findOneUser(user.referral._id)
            const ref1Amount = roundDownToDecimalPlaces((amount * (setting.level1 / 100)), 3)
            await this.transactionsService.create(refUser._id, "referral", ref1Amount)
            await this.userModel.findOneAndUpdate({ _id: refUser._id }, { $inc: { level1Amount: ref1Amount, allAmount: ref1Amount, level1DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
            if (refUser.referral) {
                const refUser2 = await this.findOneUser(refUser.referral._id)
                const ref2Amount = roundDownToDecimalPlaces((amount * (setting.level2 / 100)), 3)
                await this.transactionsService.create(refUser2._id, "referral", ref2Amount)
                await this.userModel.findOneAndUpdate({ _id: refUser2._id }, { $inc: { level2Amount: ref2Amount, allAmount: ref2Amount, level2DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                if (refUser2.referral) {
                    const refUser3 = await this.findOneUser(refUser2.referral._id)
                    const ref3Amount = roundDownToDecimalPlaces((amount * (setting.level3 / 100)), 3)
                    await this.transactionsService.create(refUser3._id, "referral", ref3Amount)
                    await this.userModel.findOneAndUpdate({ _id: refUser3._id }, { $inc: { level3Amount: ref3Amount, allAmount: ref3Amount, level3DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                   console.log('level 3')
                    if ((refUser3.referral) && (!setting.open)) {
                         this.recursiveReferral(refUser3.referral._id, amount)
                    }
                     console.log('end')
                }
            }
        }
    }

    claimProfit = async (userId: string, system: boolean = false) => {
        const investment = await this.investModel.findOne({ user: userId, status: 'active' });
        const plan = await this.plansService.findOne(investment.plan._id)
        if (!investment) throw new Error('No active investment found');

        // Calculate endDay by adding plan.days to createDateTime
        const createDate = new Date(investment.createDateTime);
        const endDay = new Date(createDate);
        endDay.setDate(createDate.getDate() + plan.days);

        const now = new Date();
        const lastClaimed = investment.claimedAt;

        let profit;
        if (now >= endDay) {
            let leftTime = (endDay.getTime() - new Date(lastClaimed).getTime()) / (1000 * 60 * 60 * 24); // In days
            profit = (investment.amount * investment.profitRate) * leftTime;
            console.log("leftTime", leftTime)
        } else {
            let elapsedTime = (now.getTime() - new Date(lastClaimed).getTime()) / (1000 * 60 * 60 * 24); // In days
            if (elapsedTime < 0.02 && system == false) {
                throw new Error('Your last claim must be more than 30 minutes ago');
            }
            console.log("elapsedTime", elapsedTime)
            //if elapsedTime more than 1 and user dont have bot elapsedTime must be 1
            //check user have bot
            // const hasBot = await this.hasBot(userId)
            // console.log("hasBot", hasBot)
            // if (elapsedTime > 1 && (!hasBot)) {
            //     elapsedTime = 1
            // }
            console.log("elapsedTime", elapsedTime)
            profit = (investment.amount * investment.profitRate) * elapsedTime;
            console.log("profit", profit)
        }
        profit = roundDownToDecimalPlaces(profit, 3);
        // Cap profit to maximum profit
        // const remainingProfit = (investment.amount * investment.maxProfit) - investment.currentProfit;
        // const remainingProfit = (investment.amount * (investment.profitRate * plan.days)) - investment.currentProfit;
        // console.log("remainingProfit", remainingProfit)
        // profit = roundDownToDecimalPlaces(Math.min(profit, remainingProfit), 3);
        // console.log("profit", profit)

        //update invest
        investment.currentProfit = addNumberToDecimal(investment.currentProfit, profit, true);
        investment.claimedAt = getCurrentUTCDate();

        //profitReferral
        const setting = await this.settingService.findOne()
        if (profit >= 0.5 && (setting.open))
            await this.profitReferral(userId, profit);

        // Complete investment if max profit is reached
        // if (investment.currentProfit >= (investment.amount * investment.maxProfit)) {
        // if (investment.currentProfit >= (investment.amount * (investment.profitRate * plan.days))) {
        if (now >= endDay) {
            investment.status = 'completed';
            profit += investment.amount
        }

        await investment.save();


        // add transaction
        await this.transactionsService.create(userId, "claim", profit)

        return { profit, investment: investment };
    }

    private getQuery = (listParam: ListParam) => {
        let query: any = {};
        if (listParam.user) {
            query.user = listParam.user
        }
        if (listParam.data1) {
            query.status = listParam.data1
        }
        if (listParam.data2) {
            query.planTitle = listParam.data2
        }
        if (listParam.search) {
            const searchRegex = new RegExp(listParam.search.toLowerCase(), 'i');
            query.$or = [
                { planTitle: { $regex: searchRegex } },
                { status: { $regex: searchRegex } },
                // { user: { email:{$regex: searchRegex} } }
            ];
        }

        return query
    }

    private total = async (listParam: ListParam): Promise<number> => {
        const query = this.getQuery(listParam)
        return await this.investModel.find(query).countDocuments()
    }

    list = async (listParam: ListParam) => {
        console.log('trans')
        const query = this.getQuery(listParam)
        console.log(query)
        const list = await this.investModel.find(query)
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
}
