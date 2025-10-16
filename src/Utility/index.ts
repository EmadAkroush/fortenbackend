import { writeFile, readFile } from 'fs';
import * as path from 'path';

export interface ListParam {
    page: number,
    perpage: number,
    order: string,
    orderdir: number,
    type?: string
    search?: string,
    user?: string,
    start?: Date,
    end?: Date,
    data1?: string,
    data2?: string,
    data3?: string
}

export interface Response {
    success: boolean,
    data: any,
    error?: string,
    message?: string
}


export const responseObj = (data: any, message?: string): Response => {
    return { success: true, data: data, error: "", message: message ?? "" }
}

export const getListParamFromQuery = (query: any): ListParam => {
    return {
        page: query.page ?? 1,
        perpage: query.perpage ?? 10,
        order: query.order,
        orderdir: query.orderdir ?? 1,
        type: query.type,
        search: query.search,
        start: query.start,
        end: query.end,
        user: query.user,
        data1: query.data1,
        data2: query.data2,
        data3: query.data3
    };
}

export const userData:string[]=["username", "email", "role", "firstName", "lastName", "_id", "balance", "purchasedProducts", "tasks","mobile","country","city","bep20Address","trc20Address","telegramID","is2FAEnabled","emailConfirmed"]
export const getCurrentUTCDate=(): Date=> {
    return new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate(),
        new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds()));
}

export const randomNumber = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const roundDownToDecimalPlaces = (num: any, decimalPlaces: number) => {
    const factor = Math.pow(10, decimalPlaces);
    return Math.floor(num * factor) / factor;
}

export const stringToBoolean=(str: string): boolean=> {
    return str.toLowerCase() === 'true';
}

export const addNumberToDecimal=(decimal:any,number:number,add:boolean)=>{
    const decimalNumber = parseFloat(decimal.toString()); 
    let newNumber = 0;
    if(add==true){
        newNumber=decimalNumber+number;
    }else{
        newNumber=decimalNumber-number;
    }
    return roundDownToDecimalPlaces(newNumber,3)
}

export const roundUpToDecimalPlaces = (num: any, decimalPlaces: number) => {
    const factor = Math.pow(10, decimalPlaces);
    return Math.ceil(num * factor) / factor;
}

export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function modifyTextForTelegram(input) {
    // Replace unsupported HTML tags with nothing or convert to plain text
    let modifiedText = input
        .replace(/<p[^>]*>/g, '<b>') // Remove <p> tags and any attributes
        .replace(/<\/p>/g, '</b>')    // Remove closing </p> tags
        .replace(/<div[^>]*>/g, '') // Remove <div> tags and any attributes
        .replace(/<\/div>/g, '')    // Remove closing </div> tags
        .replace(/<span[^>]*>/g, '') // Remove <span> tags and any attributes
        .replace(/<\/span>/g, '')    // Remove closing </span> tags
        .replace(/<br\s*\/?>/g, '\n') // Convert <br /> to new line
        .replace(/<br>/g, '\n') // Convert <br /> to new line
        .replace(/<strong>/g, '<b>')   // Replace <strong> with <b>
        .replace(/<\/strong>/g, '</b>') // Replace closing </strong> with </b>
        .replace(/<em>/g, '<i>')        // Replace <em> with <i>
        .replace(/<\/em>/g, '</i>')      // Replace closing </em> with </i>
        .replace(/<u>/g, '<u>')          // Keep <u> for underline
        .replace(/<\/u>/g, '</u>')        // Keep </u>
        .replace(/<s>|<strike>/g, '<s>')  // Replace <s> and <strike> with <s>
        .replace(/<\/s>|<\/strike>/g, '</s>') // Replace closing </s> and </strike>
        .replace(/<code>/g, '<code>')    // Keep <code>
        .replace(/<\/code>/g, '</code>') // Keep </code>
        .replace(/&nbsp;/g, ' ')         // Convert non-breaking spaces to regular spaces
        .replace(/&lt;/g, '<')           // Decode HTML entities
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"');

    // Return the modified text with any line breaks converted to newlines
    return modifiedText.trim();
}
function convertNumber(input) {
    // Convert the input to string and split it into an array of characters
    return String(input)
        .split('')
        .map(char => {
            // Replace each digit with its emoji representation
            switch (char) {
                case '0': return '0️⃣';
                case '1': return '1️⃣';
                case '2': return '2️⃣';
                case '3': return '3️⃣';
                case '4': return '4️⃣';
                case '5': return '5️⃣';
                case '6': return '6️⃣';
                case '7': return '7️⃣';
                case '8': return '8️⃣';
                case '9': return '9️⃣';
                default: return char; // Return the character unchanged if it's not a digit
            }
        })
        .join(''); // Join the array back into a string
}

export const botToken="7671508383:AAGrBxzmCHOle9p5vVH1qt6WhzgbHxkKLkE"

export const sendTelegramMessage = async (chat: string, text: string, html: boolean) => {
try {
    let numberText = '';
    text = modifyTextForTelegram(text);
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chat}&parse_mode=HTML&text=${encodeURIComponent(text)}`);
} catch (error) {
   console.log("telegram send message error",error)
}
}

export const adminRoles = ["admin", "manager", "accountant"]

export const withdrawBotID="673d7aaeb761832aa21aadd5";
export const unlimitedWithdrawID="673d7a4fb761832aa21aadcb";
export const dbconnection="mongodb://vestavex:X6cXO1cplL@92.112.193.132:27017/vestavex" //mongodb://localhost:27017/vestavex mongodb://vestavex:X6cXO1cplL@92.112.193.132:27017/vestavex
export const  jwt={
    "key":"lWv2Nkw980Ps1vestavex",
    "expire":864000
}
export const tronscan={
    "usdt":"TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
    "apikey1":"6e076d29-9a40-43fb-8cb6-5f548cb7a8e0"
}
export const bsScan={
    "usdc":"0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d",
    "apikey1":"XSE5KW43CHNS1PK45AXT4E5DKM5M438RSP"
}
export const recaptcha={
    "public":"6LepUD8rAAAAAJm4zYTHbRmOHpS94_HpEVRxm53Y",
    "secret":"6LepUD8rAAAAAJpN0Rqvovi-FEk7coxiXrAQyhGr"
}
export const fileUpload={
    "allowedExtensions":[".jpg", ".png", ".pdf",".mp4",".mp3",".jpeg",".svg",".doc",".txt",".zip",".ogg",".aac","wav",".gif"],
    "limitFileSize":100485760 
}