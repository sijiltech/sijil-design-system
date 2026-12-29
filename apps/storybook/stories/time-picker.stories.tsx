import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { TimePicker } from "@sijil/ui";

const meta: Meta = { title: "Components/TimePicker" };
export default meta;

export const Localized: StoryObj = {
  render: function LocalizedTimePicker() {
    const [time, setTime] = React.useState("08:27");
    return (
      <div className="grid max-w-sm gap-4 p-4">
        <TimePicker label="Start time" value={time} onChange={setTime} min="08:00" max="18:00" locale="en" dir="ltr"
          labels={{ hour: "Hour", minute: "Minute", am: "AM", pm: "PM", period: "Period", apply: "Apply", cancel: "Cancel", invalid: "Choose a time inside the displayed range." }} />
        <TimePicker label="وقت البداية" value={time} onChange={setTime} min="08:00" max="18:00" locale="ar-EG" dir="rtl"
          labels={{ hour: "الساعة", minute: "الدقيقة", am: "ص", pm: "م", period: "الفترة", apply: "تأكيد", cancel: "إلغاء", invalid: "اختر وقتًا ضمن النطاق الموضح." }} />
      </div>
    );
  },
};
