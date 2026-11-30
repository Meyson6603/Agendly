import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export type BusyInterval = {
  startsAt: Date;
  endsAt: Date;
};

export type AvailableSlot = {
  startsAt: string;
  label: string;
};

type BuildAvailableSlotsInput = {
  date: string;
  openMinute: number;
  closeMinute: number;
  durationMinutes: number;
  timeZone: string;
  busyIntervals: BusyInterval[];
  now?: Date;
};

export function buildAvailableSlots({
  date,
  openMinute,
  closeMinute,
  durationMinutes,
  timeZone,
  busyIntervals,
  now = new Date(),
}: BuildAvailableSlotsInput): AvailableSlot[] {
  const slots: AvailableSlot[] = [];

  for (let minute = openMinute; minute + durationMinutes <= closeMinute; minute += 15) {
    const hour = String(Math.floor(minute / 60)).padStart(2, "0");
    const minutePart = String(minute % 60).padStart(2, "0");
    const startsAt = fromZonedTime(`${date}T${hour}:${minutePart}:00`, timeZone);
    const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);

    if (
      startsAt <= now ||
      busyIntervals.some(
        (interval) => startsAt < interval.endsAt && endsAt > interval.startsAt,
      )
    ) {
      continue;
    }

    slots.push({
      startsAt: startsAt.toISOString(),
      label: formatInTimeZone(startsAt, timeZone, "HH:mm"),
    });
  }

  return slots;
}

export function getUtcWeekday(date: string): number {
  return new Date(`${date}T12:00:00.000Z`).getUTCDay();
}

export function getNextLocalDate(date: string): string {
  const nextDate = new Date(`${date}T12:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
}

export function getLocalDayRange(date: string, timeZone: string) {
  const nextDate = getNextLocalDate(date);
  return {
    start: fromZonedTime(`${date}T00:00:00`, timeZone),
    end: fromZonedTime(`${nextDate}T00:00:00`, timeZone),
  };
}
