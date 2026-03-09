export class AccessTimeUtil {
    static concat(time1: string, time2: string) : string {
        if(time1 && time2) {
            if(time1 == time2) {
                return time1;
            } else {
                return time1 + "," + time2;
            }
        } else if(!time1) {
            return time2;
        } else if(!time2) {
            return time1
        } else if (!time1) {
            return time2
        } else {
            return "";
        }
    }
    static parse(time: string) : [string, string] {
        if(time) {
            let parts = time.split(',');
            if(parts.length == 2) {
                return [parts[0], parts[1]];
            } else if(parts.length == 1) {
                return [parts[0], parts[0]];
            } else {
                return ["", ""];
            }
        } else {
            return ["",""];
        }
    }

    static async mmddyyyyFormate(date) {
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
    }
    static async convertTo12HourFormat(time: string) {
        let [hourString, minuteString, secondString] = time.split(':');

        let hours = parseInt(hourString, 10);
        let minutes = parseInt(minuteString, 10);

        let period = hours >= 12 ? 'pm' : 'am';

        hours = hours % 12;
        hours = hours ? hours : 12;

        return `${hours}:${minutes < 10 ? '0' + minutes : minutes}${period}`;
    }

    static async isTodayOrTomorrow(dateStr: string) {
        const [year, month, day] = dateStr.split('-').map(Number);
        const inputDate = new Date(year, month - 1, day);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        return {
            isToday: inputDate.getTime() === today.getTime(),
            isTomorrow: inputDate.getTime() === tomorrow.getTime()
        };
    }
    static async parseTime(timeStr: string): Promise<string|null> {
    if (!timeStr) return null;

    if (timeStr === 'anytime') {
      const now = new Date();
      const hours = ('0' + now.getHours()).slice(-2);
      const minutes = ('0' + now.getMinutes()).slice(-2);
      const seconds = ('0' + now.getSeconds()).slice(-2);
      return `${hours}:${minutes}:${seconds}`;
    } else {
      const [startTime, endTime] = timeStr.split('-');

      const formatTime = (time: string) => {
        const [timePart, modifier] = time.match(/(\d+)(am|pm)/i);
        let [hours, minutes] = [parseInt(timePart, 10), '00'];
        if (modifier.toLowerCase() === 'pm' && hours < 12) {
          hours += 12;
        }
        if (modifier.toLowerCase() === 'am' && hours === 12) {
          hours = 0;
        }
        return `${('0' + hours).slice(-2)}:${minutes}:00`;
      };

      const formattedStartTime = formatTime(startTime);

      return formattedStartTime;
    }
  }
}