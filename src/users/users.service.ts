import { Injectable, Scope } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { User } from 'src/schemas/user.schema';
import { RegisterUserDto } from './dto/register-user.dto';
import { SettingService } from 'src/setting/setting.service';
import { Setting } from 'src/schemas/setting.schema';
import * as bcrypt from 'bcrypt'
import { ListParam } from 'src/Utility';
import { AdminRegisterUserDto } from './dto/admin-register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { WalletsService } from 'src/wallets/wallets.service';
import { Product } from 'src/schemas/product.schema';
import { use } from 'passport';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
        private settingService: SettingService,
        private walletsService: WalletsService
    ) { }

    registerReferral = async (refUser: User, user: User, setting: Setting) => {
        const levels = ['level1', 'level2', 'level3', 'level4', 'level5'];
        let currentUser = refUser;
        for (let i = 0; i < levels.length; i++) {
            await this.userModel.findByIdAndUpdate(currentUser._id, { $inc: { [levels[i]]: 1, allLevel: 1 } });
            if (!currentUser.referral) break;
            currentUser = await this.findOne(currentUser.referral._id);
        }
    }



    create = async (registerUserDto: RegisterUserDto | AdminRegisterUserDto) => {
        const setting = await this.settingService.findOne()
        if (registerUserDto.password) {
            const salt = await bcrypt.genSalt(10)
            registerUserDto.password = await bcrypt.hash(registerUserDto.password, salt)
        }
        registerUserDto.emailConfirmed = true
        if (setting) {
            if (setting.emailConfirm) {
                registerUserDto.emailConfirmed = false
            }
        }
        if (registerUserDto.admin) {
            registerUserDto.emailConfirmed = true
        }
        const refUser = await this.findOne(registerUserDto.referral ?? "")
        if (!refUser)
            registerUserDto.referral = null
        let newItem = new this.userModel(registerUserDto)
        const newUser = await newItem.save()
        if (refUser)
            this.registerReferral(refUser, newUser, setting)
        return newUser
    }

    update = async (registerUserDto: RegisterUserDto | AdminRegisterUserDto): Promise<User> => {
        if (registerUserDto.password) {
            if (registerUserDto.password.length > 2) {
                const salt = await bcrypt.genSalt(10)
                registerUserDto.password = await bcrypt.hash(registerUserDto.password, salt)
            }
        }
        const updatedItem = await this.userModel.findOneAndUpdate({ _id: registerUserDto._id, deleted: false }, {
            $set: {
                ...registerUserDto
            }
        }, { new: true })
        return updatedItem
    }

    updateProfile = async (updateUserDto: UpdateUserDto): Promise<User> => {
        let updatedUser: any = {};
        if (updateUserDto.password) {
            if (updateUserDto.password != updateUserDto.confirmPassword)
                throw Error("Please repeat the password correctly.")
            if (updateUserDto.password.length < 6)
                throw Error("Password must be 6 characters at least")
            const salt = await bcrypt.genSalt(10)
            updatedUser.password = await bcrypt.hash(updateUserDto.password, salt)
        }
        updatedUser.firstName = updateUserDto.firstName
        updatedUser.lastName = updateUserDto.lastName
        updatedUser.telegramID = updateUserDto.telegramID
        updatedUser.country = updateUserDto.country
        updatedUser.city = updateUserDto.city
        updatedUser.mobile = updateUserDto.mobile
        const user = await this.findOne(updateUserDto.id)
        if (!user.trc20Address) {
            updatedUser.trc20Address = updateUserDto.trc20Address
        }
        if (!user.bep20Address) {
            updatedUser.bep20Address = updateUserDto.bep20Address
        }
        const updatedItem = await this.userModel.findOneAndUpdate({ _id: updateUserDto.id, deleted: false }, {
            $set: {
                ...updatedUser
            }
        }, { new: true })
        return updatedItem
    }

    findOne = async (id: string) => {
        if (!mongoose.isValidObjectId(id))
            return null
        return await this.userModel.findOne({ _id: id })
    }

    findOneByUsername = async (username: string) => {
        return await this.userModel.findOne({ username: { $regex: new RegExp(username, 'i') }, emailConfirmed: true })
    }

    findOneByEmail = async (email: string) => {
        return await this.userModel.findOne({ email: { $regex: new RegExp(email, 'i') }, emailConfirmed: true })
    }

    findOneByEmailOrUsername = async (email: string) => {
        return await this.userModel.findOne({ emailConfirmed: true, $or: [{ email: { $regex: new RegExp(email, 'i') } }, { username: { $regex: new RegExp(email, 'i') } }] })
    }

    toggleLock = async (id: string): Promise<User> => {
        const now = new Date().getTime(); // Current time in milliseconds
        let user = await this.findOne(id); // Fetch user by ID
        if (user.role == "admin")
            throw Error("You cannot lock admin")

        let newLockoutEnd: Date;

        // Check the lockoutEnd time against the current time
        if (user.lockoutEnd.getTime() <= now) {
            // If the lockout time has expired, set it to 100 years later
            newLockoutEnd = new Date(Date.UTC(3000, 0, 1)); // January 1, 3000, in UTC
        } else {
            // If the lockout time is still valid, set it to now
            newLockoutEnd = new Date(); // This is already in UTC if the server is set to UTC
        }

        // Update the user's lockoutEnd in the database (assuming there's an update method)
        await this.userModel.findByIdAndUpdate(id, { $set: { lockoutEnd: newLockoutEnd } }, { new: true }); // Save the updated user

        return user; // Return the updated user
    }


    private getQuery = (listParam: ListParam) => {
        let query: any = { deleted: false };
        if (listParam.user) {
            query._id = listParam.user
        }
        if (listParam.data1) {
            query.role = listParam.data1
        }
        if (listParam.search) {
            const searchRegex = new RegExp(listParam.search.toLowerCase(), 'i');
            query.$or = [
                { firstName: { $regex: searchRegex } },
                { lastName: { $regex: searchRegex } },
                { email: { $regex: searchRegex } },
                { username: { $regex: searchRegex } }
            ];
        }
        return query
    }

    private total = async (listParam: ListParam): Promise<number> => {
        const query = this.getQuery(listParam)
        return await this.userModel.find(query).countDocuments()
    }

    list = async (listParam: ListParam) => {
        const query = this.getQuery(listParam)
        const list = await this.userModel.find(query)
            .skip((listParam.page - 1) * listParam.perpage)
            .limit(listParam.perpage)
            .sort({ [listParam.order]: (listParam.orderdir == 1 ? 'asc' : 'desc') })
        const total = await this.total(listParam)
        return ({
            list,
            total
        })
    }



    private requestUserWallet = async (userID: string, type: string): Promise<string> => {
        const newWallet = await this.walletsService.assignWallet(userID, type)
        const userWallet: Record<string, string> = {}
        if (type == "erc") {
            userWallet.ercAddress = newWallet.address
        } else {
            userWallet.trcAddress = newWallet.address
        }
        await this.userModel.findOneAndUpdate({ _id: userID }, {
            $set: {
                ...userWallet
            }
        }, { new: true })
        return newWallet.address
    }

    getWallet = async (userID: string, type: string): Promise<string> => {
        let address: string = "";
        const user = await this.findOne(userID)
        if (user) {
            switch (type) {
                case "erc":
                    if (user.ercAddress) {
                        address = user.ercAddress
                    }
                    else {
                        address = await this.requestUserWallet(userID, type)
                    }
                    break;
                case "trc":
                    if (user.trcAddress) {
                        address = user.trcAddress
                    } else {
                        address = await this.requestUserWallet(userID, type)
                    }
                    break;
            }
        }
        //add address to watchlist
        this.walletsService.addToWatchlist(address, type)
        return address
    }

    loginAddToWatchlist = async (userID: string) => {
        const user = await this.findOne(userID)
        if (user.ercAddress) {
            this.walletsService.addToWatchlist(user.ercAddress, "erc")
        }
        if (user.trcAddress) {
            this.walletsService.addToWatchlist(user.trcAddress, "trc")
        }
    }




    addProductToUser = async (userId: string, product: Product, expiryDate: Date, transactionID: string): Promise<User> => {
        return await this.userModel.findByIdAndUpdate(
            userId,
            {
                $addToSet: {
                    purchasedProducts: {
                        productId: product._id,
                        name: product.title,
                        code: product.code,
                        transactionID,
                        expiryDate
                    }
                }
            },
            { new: true, useFindAndModify: false })

    }

    setTasks = async (userID, task) => {
        const user = await this.findOne(userID)
        if (user) {
            if (user.tasks) {
                // Check if "task1" already exists in the tasks array
                if (!user.tasks.includes(task)) {
                    user.tasks.push(task);
                }
            } else {
                // Initialize tasks with "task1" if tasks array does not exist
                user.tasks = [task];
            }
            await user.save();
            return user
        }
    }

    reportUsers = async () => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(startOfToday);
        startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const todayUsers = await this.userModel.countDocuments({
            createDateTime: { $gte: startOfToday },
        });

        const weekUsers = await this.userModel.countDocuments({
            createDateTime: { $gte: startOfWeek },
        });

        const monthUsers = await this.userModel.countDocuments({
            createDateTime: { $gte: startOfMonth },
        });

        const allUsers = await this.userModel.countDocuments();

        return {
            todayUsers,
            weekUsers,
            monthUsers,
            allUsers,
        };
    }


    lockUserAndItsRef = async (userID: string) => {
        let user = await this.findOne(userID); // Fetch user by ID
        if (user.role != "admin") {
            let newLockoutEnd = new Date(Date.UTC(3000, 0, 1));;
            await this.userModel.findByIdAndUpdate(userID, { $set: { lockoutEnd: newLockoutEnd } }, { new: true }); // Save the updated user
        }
        const userReffs = await this.userModel.find({ referral: userID })
        for (const ref of userReffs) {
            await this.lockUserAndItsRef(ref._id)
        }
    }


    async getUserWithChildren(userId: string): Promise<any> {
        const user = await this.findOne(userId)
        if (!user) {
            throw Error("User not found")
        }
        if (user.referral) {
            const parent = await this.findOne(user.referral._id)
            return (
                [
                    {
                        id: parent._id,
                        username: parent.username,
                        email: parent.email,
                        telegramID: parent.telegramID,
                        children: [
                            {
                                id: user._id,
                                username: user.username,
                                telegramID: user.telegramID,
                                email: user.email,
                                children: await this.findChildren(user._id)
                            }
                        ]
                    }
                ]
            )
        } else {
            return (
                [
                    {
                        id: user._id,
                        username: user.username,
                        telegramID: user.telegramID,
                        email: user.email,
                        children: await this.findChildren(user._id)
                    }
                ]
            )
        }



    }

    // Function to find all children of a user
    private async findChildren(referralId: string): Promise<any[]> {
        // Find all users who have the given referralId
        const children = await this.userModel.find({ referral: referralId });

        // Recursively build the structure for each child
        const childUsers = await Promise.all(
            children.map(async (child) => ({
                id: child._id,
                username: child.username,
                email: child.email,
                telegramID: child.telegramID,
                children: await this.findChildren(child._id), // Recursion here
            }))
        );

        return childUsers; // Return the populated children structure
    }

    async setOtp(userId: string, secret: string): Promise<User> {
        const user = await this.findOne(userId);
        if (!user) {
            throw Error("User not found");
        }
        user.twoFASecret = secret;
        user.is2FAEnabled = true; // Enable 2FA
        return await user.save();
    }

}
