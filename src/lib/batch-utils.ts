import { format, addDays, nextMonday, nextThursday, isMonday, isThursday } from "date-fns";

export type BatchType = "MON_BATCH" | "THU_BATCH";

export interface BatchInfo {
  batchType: BatchType;
  batchStart: Date;
  days: Date[];
  label: string;
  dayNames: string[];
}

export function getUpcomingBatch(fromDate: Date = new Date()): BatchInfo {
  const today = new Date(fromDate);
  today.setHours(0, 0, 0, 0);
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

  let batchStart: Date;
  let batchType: BatchType;

  // Mon(1), Tue(2), Wed(3) → suggest Thursday batch
  // Thu(4), Fri(5), Sat(6), Sun(0) → suggest Monday batch
  if (dayOfWeek === 4 || dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0) {
    // Next Monday batch
    batchType = "MON_BATCH";
    if (dayOfWeek === 0) {
      batchStart = addDays(today, 1); // tomorrow is Monday
    } else {
      batchStart = nextMonday(today);
    }
  } else if (dayOfWeek === 1) {
    // Today IS Monday — offer current batch or next Thursday
    batchType = "MON_BATCH";
    batchStart = today;
  } else if (dayOfWeek === 2 || dayOfWeek === 3) {
    // Tue or Wed — upcoming Thursday batch
    batchType = "THU_BATCH";
    batchStart = nextThursday(today);
  } else {
    // Thursday
    batchType = "THU_BATCH";
    batchStart = today;
  }

  const days = [batchStart, addDays(batchStart, 1), addDays(batchStart, 2)];
  const dayNames = days.map((d) => format(d, "EEEE").toLowerCase());
  const label = `${format(days[0], "EEE d MMM")} – ${format(days[2], "EEE d MMM")}`;

  return { batchType, batchStart, days, label, dayNames };
}

export function getDayLabel(date: Date): string {
  return format(date, "EEE d MMM");
}

export function getDayOfWeek(date: Date): string {
  return format(date, "EEEE").toLowerCase();
}

export function formatBatchLabel(batchStart: Date, batchType: BatchType): string {
  const days = [batchStart, addDays(batchStart, 1), addDays(batchStart, 2)];
  return `${format(days[0], "EEE d MMM")} – ${format(days[2], "EEE d MMM")}`;
}
