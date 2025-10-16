import { forwardRef, Inject, Injectable } from '@nestjs/common';

import { ethers, randomBytes } from 'ethers';
import { Wallet } from 'src/schemas/wallet.schema';
import mongoose, { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Watchlist } from 'src/schemas/watchlist.schema';
import { addNumberToDecimal, bsScan, delay, getCurrentUTCDate, ListParam, roundDownToDecimalPlaces, sendTelegramMessage, tronscan } from 'src/Utility';
import { TransactionsService } from 'src/transactions/transactions.service';
import { InvestsService } from 'src/invests/invests.service';
import { UsersService } from 'src/users/users.service';
import { User } from 'src/schemas/user.schema';
// import * as bip39 from 'bip39'
// import BIP32Factory from 'bip32';
// import * as ecc from 'tiny-secp256k1';
// import { BIP32Interface } from 'bip32';
import { TronWeb } from 'tronweb';
import { SettingService } from 'src/setting/setting.service';
import { CryptoPricesService } from 'src/crypto-prices/crypto-prices.service';

@Injectable()
export class WalletsService {
    constructor(
        @InjectModel(Wallet.name) private walletModel: Model<Wallet>,
        @InjectModel(Watchlist.name) private watchlistModel: Model<Watchlist>,
        @InjectModel(User.name) private userModel: Model<User>,
        private transactionService: TransactionsService,
        private settingService: SettingService,
        private cryptoPricesService: CryptoPricesService,
        private investsService: InvestsService,
    ) { }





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


    depositReferral = async (userID: string, amount: number, tx: string) => {
        //add balance transactions
        const user = await this.findOneUser(userID)
        if (user.referral) {
            const setting = await this.settingService.findOne()
            const refUser = await this.findOneUser(user.referral._id)
            let ref1Amount = 0;
            if (setting.level1 > 0) {
                ref1Amount = roundDownToDecimalPlaces((amount * (setting.level1 / 100)), 3)
                await this.transactionService.create(refUser._id, "referral", ref1Amount, tx)
            }
            await this.userModel.findOneAndUpdate({ _id: refUser._id }, { $inc: { level1Amount: ref1Amount, allAmount: ref1Amount, level1DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
            if (refUser.referral) {
                const refUser2 = await this.findOneUser(refUser.referral._id)
                let ref2Amount = 0
                if (setting.level2 > 0) {
                    ref2Amount = roundDownToDecimalPlaces((amount * (setting.level2 / 100)), 3)
                    await this.transactionService.create(refUser2._id, "referral", ref2Amount, tx)
                }
                await this.userModel.findOneAndUpdate({ _id: refUser2._id }, { $inc: { level2Amount: ref2Amount, allAmount: ref2Amount, level2DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                if (refUser2.referral) {
                    const refUser3 = await this.findOneUser(refUser2.referral._id)
                    let ref3Amount = 0;
                    if (setting.level3 > 0) {
                        ref3Amount = roundDownToDecimalPlaces((amount * (setting.level3 / 100)), 3)
                        await this.transactionService.create(refUser3._id, "referral", ref3Amount, tx)
                    }
                    await this.userModel.findOneAndUpdate({ _id: refUser3._id }, { $inc: { level3Amount: ref3Amount, allAmount: ref3Amount, level3DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                    if (refUser3.referral) {
                        const refUser4 = await this.findOneUser(refUser3.referral._id)
                        let ref4Amount = 0
                        if (setting.level4 > 0) {
                            ref4Amount = roundDownToDecimalPlaces((amount * (setting.level4 / 100)), 3)
                            await this.transactionService.create(refUser4._id, "referral", ref4Amount, tx)
                        }
                        await this.userModel.findOneAndUpdate({ _id: refUser4._id }, { $inc: { level4Amount: ref4Amount, allAmount: ref4Amount, level4DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                        if (refUser4.referral) {
                            const refUser5 = await this.findOneUser(refUser4.referral._id)
                            let ref5Amount = 0;
                            if (setting.level5 > 0) {
                                ref5Amount = roundDownToDecimalPlaces((amount * (setting.level5 / 100)), 3)
                                await this.transactionService.create(refUser5._id, "referral", ref5Amount, tx)
                            }
                            await this.userModel.findOneAndUpdate({ _id: refUser5._id }, { $inc: { level5Amount: ref5Amount, allAmount: ref5Amount, level5DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                            if (refUser5.referral) {
                                await this.recursiveReferral(refUser5.referral._id, amount)
                            }
                        }
                    }
                }
            }
        }
    }

    depositReferralProfitPlan = async (userID: string, amount: number) => {
        //add balance transactions
        const user = await this.findOneUser(userID)
        if (user.referral) {
            const refUser = await this.findOneUser(user.referral._id)
            await this.userModel.findOneAndUpdate({ _id: refUser._id }, { $inc: { level1DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
            if (refUser.referral) {
                const refUser2 = await this.findOneUser(refUser.referral._id)
                await this.userModel.findOneAndUpdate({ _id: refUser2._id }, { $inc: { level2DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                if (refUser2.referral) {
                    const refUser3 = await this.findOneUser(refUser2.referral._id)
                    await this.userModel.findOneAndUpdate({ _id: refUser3._id }, { $inc: { level3DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                    if (refUser3.referral) {
                        const refUser4 = await this.findOneUser(refUser3.referral._id)
                        await this.userModel.findOneAndUpdate({ _id: refUser4._id }, { $inc: { level4DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                        if (refUser4.referral) {
                            const refUser5 = await this.findOneUser(refUser4.referral._id)
                            await this.userModel.findOneAndUpdate({ _id: refUser5._id }, { $inc: { level5DepositAmount: amount, allDepositAmount: amount, teamDepositAmount: amount } })
                            if (refUser5.referral) {
                                await this.recursiveReferral(refUser5.referral._id, amount)
                            }
                        }
                    }
                }
            }
        }
    }


    addBalanceToWallet = async (address: string, amount: number) => {
        await this.walletModel.findOneAndUpdate({ address: address }, { modifyDateTime: getCurrentUTCDate(), $inc: { totalDepositCount: 1, totalDeposit: amount, currentBalance: amount } })
    }

    addUserDeposit = async (userID: string, amount) => {
        await this.userModel.findOneAndUpdate({ _id: userID }, { $inc: { myDeposit: amount } })
    }

    createDeposit = async (amount: number, amount2: number, address: string, hash: string, network: string, currency: string) => {
        if (amount >= 1) {
            const wallet = await this.findOneByAddress(address)
            console.log(`USDT Deposit detected: Tx Hash: ${hash}, Value: ${amount} USDT`);
            if (wallet) {
                if (amount >= 10) {
                    //add new transaction
                    await this.transactionService.create(wallet.user._id, "deposit", amount, hash, null, null, null, true, network, amount2, currency)

                    // //add invest
                    await this.investsService.createInvestment(wallet.user._id, amount)
                } else {
                    await this.transactionService.create(wallet.user._id, "sdeposit", amount, hash, null, null, null, true, network, amount2, currency)
                }
                // //add referral
                //chek profit plan off
                const setting = await this.settingService.findOne()
                if (!setting.open) {
                    await this.depositReferral(wallet.user._id, amount, hash)
                } else {
                    //just increase team deposit and level,without reff
                    await this.depositReferralProfitPlan(wallet.user._id, amount)
                }
                await this.addUserDeposit(wallet.user._id, amount)
                //add new balance to wallet
                this.addBalanceToWallet(address, amount)

                sendTelegramMessage("-1002672934332", "#deposit #" + ((wallet.type ?? "") == "trc" ? "TRX" : "USDC") + " $" + amount + (amount2 > 0 && (" " + amount2 + " trx")) + " by " + (wallet.user ? wallet.user.username : "") + " to the wallet: \n" + address, false)
            }
        }
    }

    getTrxTransactions = async (address: string) => {
        const url = `https://apilist.tronscanapi.com/api/transfer?limit=20&start=0&sort=-timestamp&start_timestamp=1744372955000&end_timestamp=&toAddress=${address}`;

        try {
            const response = await fetch(url, {
                method: 'GET', // or 'POST', depending on your needs
                headers: {
                    'TRON-PRO-API-KEY': tronscan.apikey1,
                    'Content-Type': 'application/json' // Optional depending on your API
                }
            });

            // Check if the response is OK
            if (!response.ok) {
                throw new Error(`Error fetching transactions: ${response.statusText}`);
            }
            const data = await response.json();
            console.log('data')
            console.log(data)

            const txList = data.data;
            //get wallet from address
            let amount = 0
            let trxPrice = 0
            if (txList.length > 0) {
                let trx = await this.cryptoPricesService.findOne('trx')
                trxPrice = trx.price
                console.log("trxPrice", trxPrice)
            }
            txList.forEach(async tx => {
                if (tx.transferToAddress.toLowerCase() === address.toLowerCase()) {
                    if ((tx.confirmed) && (tx.tokenName == "_")) {
                        //check in db if it dosent exist
                        const existTrans = await this.transactionService.checkExist(tx.transactionHash)
                        console.log('exist', existTrans)
                        if ((parseInt(tx.amount) > 1000000) && (!existTrans)) {
                            const amount2 = roundDownToDecimalPlaces((tx.amount / 1000000), 3)
                            console.log(`trc transacion ${address} ${amount2}trx tx:${tx.transactionHash}`)
                            amount = roundDownToDecimalPlaces((trxPrice * amount2), 3)
                            if (amount >= 9) {
                                await this.createDeposit(amount, amount2, address, tx.transactionHash, "trc", "trx")
                            }
                        }
                    }
                }
            });

        } catch (error) {
            sendTelegramMessage("@JeyAppLog", `#error #tronscan  ${address} ${error.message}`, false)
            console.error('Error fetching transactions:', error);
        }
    }

    getUsdtTransactions = async (address: string) => {
        const url = `https://apilist.tronscanapi.com/api/token_trc20/transfers?limit=10000&start=0&contract_address=${tronscan.usdt}&start_timestamp=&end_timestamp=&confirm=&filterTokenValue=1&toAddress=${address}`;

        try {
            const response = await fetch(url, {
                method: 'GET', // or 'POST', depending on your needs
                headers: {
                    'TRON-PRO-API-KEY': tronscan.apikey1,
                    'Content-Type': 'application/json' // Optional depending on your API
                }
            });

            // Check if the response is OK
            if (!response.ok) {
                throw new Error(`Error fetching transactions: ${response.statusText}`);
            }
            const data = await response.json();
            console.log('data')
            console.log(data)

            const txList = data.token_transfers;
            //get wallet from address

            txList.forEach(async tx => {
                if (tx.to_address.toLowerCase() === address.toLowerCase()) {
                    //check in db if it dosent exist
                    if (tx.confirmed) {
                        const existTrans = await this.transactionService.checkExist(tx.transaction_id)
                        console.log('exist', existTrans)
                        if ((parseInt(tx.quant) > 0) && (!existTrans)) {
                            const amount = roundDownToDecimalPlaces((tx.quant / 1000000), 3)
                            console.log(`trc transacion ${address} $${amount} tx:${tx.transaction_id}`)
                            await this.createDeposit(amount, 0, address, tx.transaction_id, "trc", "usdt")
                        }
                    }
                }
            });

        } catch (error) {
            sendTelegramMessage("@JeyAppLog", `#error #tronscan  ${address} ${error.message}`, false)
            console.error('Error fetching transactions:', error);
        }
    }

    getPolWalletTransactions = async (address: string) => {
        const url = `https://api.bscscan.com/api?module=account&action=tokentx&address=${address}&contractaddress=${bsScan.usdc}&startblock=0&endblock=99999999&sort=desc&apikey=${bsScan.apikey1}`;

        try {
            const response = await fetch(url);

            // Check if the response is OK
            if (!response.ok) {
                throw new Error(`Error fetching transactions: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('data')
            console.log(data)
            if (data.status === '1') {
                const txList = data.result;
                //get wallet from address

                txList.forEach(async tx => {
                    if (tx.to.toLowerCase() === address.toLowerCase()) {
                        //check in db if it dosent exist
                        const existTrans = await this.transactionService.checkExist(tx.hash)
                        console.log('exist', existTrans)
                        if ((parseInt(tx.value) > 0) && (!existTrans)) {
                            const amount = roundDownToDecimalPlaces((tx.value / 1000000000000000000), 3)
                            await this.createDeposit(amount, 0, address, tx.hash, "erc", "usdc")
                        }
                    }
                });
            } else {
                console.error(`Error fetching transactions: ${data.result}`);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    };


    @Cron("0 */5 * * * *")
    async checkWatchlist() {
        const now = new Date()
        const addresses = await this.watchlistModel.find({ expireDateTime: { $gt: now } })
        const trcCount = addresses.filter(x => x.type == "trc").length
        sendTelegramMessage("@JeyAppLog", `${addresses.length} addresses are watching,trc=${trcCount}`, false)
        for (const wallet of addresses) {
            const type = (wallet.type ?? "erc")
            if (type == "trc") {
                //get trc
                await this.getUsdtTransactions(wallet.address);
                await delay(500);
                await this.getTrxTransactions(wallet.address);
            } else {
                await this.getPolWalletTransactions(wallet.address);
            }
            // Delay for the next call to respect rate limit (every 250ms for 5 calls per second)
            await delay(500);
        }
        //delete expired addesses
        await this.watchlistModel.deleteMany({ expireDateTime: { $lt: now } })
    }

    addToWatchlist = async (address: string, type: string) => {
        await this.watchlistModel.findOneAndDelete({ address: address })
        const newItem = new this.watchlistModel({ address: address, type: type })
        await newItem.save()
    }


    assignWallet = async (userID: string, type: string) => {
        const wallet = await this.walletModel.findOne({ deleted: false, type: type, used: false })
        return await this.walletModel.findOneAndUpdate({ _id: wallet._id }, {
            $set: {
                used: true,
                user: userID,
                modifyDateTime: getCurrentUTCDate()
            }
        }, { new: true })

    }

    //if need to create HDWallet ETH uncomment it

    createHDWallet = async () => {
        const wallet = ethers.Wallet.createRandom();
        const mnemonic = wallet.mnemonic
        console.log(mnemonic.phrase)
        const masterWallet = ethers.HDNodeWallet.fromMnemonic(mnemonic, `m/44'/60'/0'/0/0`)
        console.log("public", masterWallet.address)
        console.log("private", masterWallet.privateKey)
        for (let i = 1; i <= 2000; i++) {
            await this.generateNewAddress(mnemonic, i)
            // console.log(`done index:${i}`)
        }
        return true
    }

    createHDWalletFromSeed = async (address) => {
        const wallet = await this.findOneByAddress(address)
        //note:remove phrase
        const mnemonic = ethers.Mnemonic.fromPhrase("")
        console.log(mnemonic.phrase)
        return await this.generateNewAddress(mnemonic, wallet.walletIndex)
    }


    private generateNewAddress = async (mnemonic: ethers.Mnemonic, walletIndex: number) => {
        const userNode = ethers.HDNodeWallet.fromMnemonic(mnemonic, `m/44'/60'/0'/0/${walletIndex}`)
        const newItem = new this.walletModel({ address: userNode.address, walletIndex,type:"erc" })
        await newItem.save()
        return { address: userNode.address, privateKey: userNode.privateKey };
    };

    findOneByAddress = async (address: string): Promise<Wallet> => {
        return await this.walletModel.findOne({ address: address }).populate("user", "email firstName lastName username")
    }

    subAmount = async (address: string, amount: number) => {
        const wallet = await this.walletModel.findOne({ address: address })
        if (wallet.currentBalance < amount) {
            wallet.currentBalance = 0
        } else {
            wallet.currentBalance = addNumberToDecimal(wallet.currentBalance, amount, false)
        }
        await wallet.save()
        return wallet
    }

    private getQuery = (listParam: ListParam) => {
        let query: any = { used: true };
        if (listParam.user) {
            query.user = listParam.user
        }

        if (listParam.search) {
            const searchRegex = new RegExp(listParam.search.toLowerCase(), 'i');
            query.$or = [
                { address: { $regex: searchRegex } }
                // { user: { email:{$regex: searchRegex} } }
            ];
        } else {
            query.currentBalance = { $gt: 0 }
        }

        return query
    }

    private total = async (listParam: ListParam): Promise<number> => {
        const query = this.getQuery(listParam)
        return await this.walletModel.find(query).countDocuments()
    }

    list = async (listParam: ListParam) => {
        console.log('trans')
        const query = this.getQuery(listParam)
        console.log(query)
        const list = await this.walletModel.find(query)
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



    generateTronWallets = async (mnemonic) => {

        const wallets = [];

        for (let i = 2000; i < 3000; i++) {
            const child = TronWeb.fromMnemonic(mnemonic, `m/44'/195'/${i}'/0/0`)
            const newItem = new this.walletModel({ address: child.address, walletIndex: i, type: "trc" })
            await newItem.save()
            wallets.push({
                address: child.address,
                walletIndex: i
            });
        }

        return wallets;
    }

    createTronHDWallet = async () => {
        // const t= TronWeb.createRandom()
        // const mnemonic=t.mnemonic.phrase
        const mnemonic = ""
        const wallets = await this.generateTronWallets(mnemonic);
        return wallets
    }


}
