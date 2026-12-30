/** Local wall-clock conversions for the time picker. No date or time zone is involved. */
export class TimePickerClock {
  /** @param text - ASCII or Arabic digits. @returns Canonical ASCII digits for editing. */
  static digits(text: string) {
    return text.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
  }

  /** @param text - Typed local time. @param labels - Localized periods. @returns HH:mm or an empty string for invalid input. */
  static parse(text: string, labels: { am: string; pm: string }) {
    const match = /^(\d{1,2}):?(\d{2})\s*(.*)$/.exec(this.digits(text.trim()));
    if (!match) return "";
    const [, hour, minute, suffix] = match;
    if (!suffix) {
      const value = hour.padStart(2, "0") + ":" + minute;
      return this.valid(value) ? value : "";
    }
    const period = suffix.toLowerCase();
    const pm = [labels.pm.toLowerCase(), "pm", "م"].includes(period);
    if (!pm && ![labels.am.toLowerCase(), "am", "ص"].includes(period)) return "";
    return this.join({ hour, minute, pm });
  }

  /** @param value - Time in HH:mm format. @returns Whether it is a real minute of the day. */
  static valid(value: string) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  /** @param value - Valid local time. @returns Twelve-hour input parts. */
  static parts(value: string) {
    const [hour, minute] = value.split(":");
    return { hour: String(Number(hour) % 12 || 12).padStart(2, "0"), minute, pm: Number(hour) >= 12 };
  }

  /** @param parts - Editable clock parts. @returns HH:mm or an empty string for incomplete input. */
  static join({ hour, minute, pm }: ReturnType<typeof TimePickerClock.parts>) {
    if (!/^(0?[1-9]|1[0-2])$/.test(hour) || !/^[0-5]?\d$/.test(minute)) return "";
    return String(Number(hour) % 12 + (pm ? 12 : 0)).padStart(2, "0") + ":" + minute.padStart(2, "0");
  }

  /** @param value - Draft time. @param min - First allowed minute. @param max - Last allowed minute. @returns Inclusive validity, including overnight windows. */
  static allowed(value: string, min: string, max: string) {
    if (![value, min, max].every(TimePickerClock.valid)) return false;
    return min <= max ? value >= min && value <= max : value >= min || value <= max;
  }

  /** @param value - Time to display. @param locale - Digit locale. @param labels - Day periods. @returns Localized clock text. */
  static format(value: string, locale: string, labels: { am: string; pm: string }) {
    if (!this.valid(value)) return "––:––";
    const { hour, minute, pm } = this.parts(value);
    const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
    return digits.format(Number(hour)) + ":" + digits.format(Number(minute)) + " " + (pm ? labels.pm : labels.am);
  }

  /** @param min - First minute. @param max - Last minute. @param accepts - Optional minute-of-day filter. @returns Chronological hours with inclusive minute bounds, including overnight shifts. */
  static hours(min: string, max: string, accepts?: (minuteOfDay: number) => boolean) {
    const first = Number(min.slice(0, 2));
    const last = Number(max.slice(0, 2)) + (max < min ? 24 : 0);
    return Array.from({ length: last - first + 1 }, (_, index) => {
      const hour = first + index;
      const low = hour === first ? Number(min.slice(3)) : 0;
      const high = hour === last ? Number(max.slice(3)) : 59;
      const minutes = Array.from({ length: high - low + 1 }, (_, i) => low + i)
        .filter(minute => !accepts || accepts((hour % 24) * 60 + minute));
      return {
        hour: hour % 24,
        display: hour % 12 || 12,
        pm: hour % 24 >= 12,
        minutes,
      };
    }).filter(slot => slot.minutes.length > 0);
  }

  /** @param slot - Scheduled hour. @param minute - Preferred minute. @returns A valid HH:mm in that hour. */
  static select(slot: ReturnType<typeof TimePickerClock.hours>[number], minute: number) {
    const available = slot.minutes.reduce((best, next) => Math.abs(next - minute) < Math.abs(best - minute) ? next : best);
    return String(slot.hour).padStart(2, "0") + ":" + String(available).padStart(2, "0");
  }
}
