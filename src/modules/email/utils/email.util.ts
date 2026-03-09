export class EmailUtils {

    public extractNameFromEmail(email: string): string {
        return email.split("@")[0];
    }

    public static humanize(str: string): string {
        if(str) {
            let frags = str.split("_");
            for (let i = 0; i < frags.length; i++) {
            frags[i] = frags[i].charAt(0).toUpperCase() + frags[i].slice(1);
            }
            return frags.join(" ");
        }
        return str;
    };

    public static formatPhoneNumber(value: any): string {
        // if input value is falsy eg if the user deletes the input, then just return
        if (!value) return value;
        if (typeof value !== "string") value = value.toString();

        // clean the input for any non-digit values.
        const phoneNumber = value.replace(/[^\d]/g, "");

        // phoneNumberLength is used to know when to apply our formatting for the phone number
        const phoneNumberLength = phoneNumber.length;
        // we need to return the value with no formatting if its less then four digits
        // this is to avoid weird behavior that occurs if you  format the area code to early
        if (phoneNumberLength < 4) return phoneNumber;

        // if phoneNumberLength is greater than 4 and less the 7 we start to return
        // the formatted number
        if (phoneNumberLength < 7) {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
        }

        if (phoneNumberLength > 6 && phoneNumberLength < 10) {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6)}`;
        }

        // Handle 10-digit format: (xxx) xxx-xxxx
        if (phoneNumber.length === 10) {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
        }

        // Handle 11-digit format: x-xxx-xxx-xxxx
        if (phoneNumber.length === 11) {
            return `${phoneNumber[0]}-${phoneNumber.slice(1, 4)}-${phoneNumber.slice(4, 7)}-${phoneNumber.slice(7, 11)}`;
        }

        return "Invalid number";
    };
}