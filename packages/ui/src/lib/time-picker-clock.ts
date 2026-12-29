/** Local wall-clock conversions for the time picker. No date or time zone is involved. */
export class TimePickerClock {
  /** @param text - ASCII or Arabic digits. @returns Canonical ASCII digits for editing. */
  static digits(text: string) {
    return text.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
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
}
