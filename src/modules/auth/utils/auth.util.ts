import { genSalt, hash } from 'bcrypt';
import moment from 'moment';

export class AuthUtils {

    public generateRandomNumber(length?: number): string {
        length = length ? length : 4;
        let random: string = "";
        for (let round = 0; round < length; round++) {
            random += Math.floor(Math.random() * 9)
        }
        return random;
    }

    public getFutureDate(hours: string): Date {
        const numberOfHours = Number(hours.replace(/[^\d.-]/g, ''));
        return moment().add(numberOfHours, 'h').toDate();
    }

    public isExpiredDate(date: Date): boolean {
        return moment().isBefore(date);
    }

    public getFileNameFromURL(url: string){

        let filename = '';
        try {
        return filename = new URL(url).pathname.split('/').pop();
        } catch (e) {
        console.error(e);
        }

    }

    
}