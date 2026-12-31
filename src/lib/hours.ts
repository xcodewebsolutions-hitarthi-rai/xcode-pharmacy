import type { Dictionary } from '@/i18n/types';
import type { DailyHoursDto, Language } from '@/types/pharmacy';

interface IstNow {
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  minutes: number;
  dateStr: string;
}

const WEEKDAY_MAP: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getIstNow(reference: Date = new Date()): IstNow {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(reference);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';

  const weekday = get('weekday');
  const rawHour = Number(get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get('minute'));
  const year = get('year');
  const month = get('month');
  const dayNum = get('day');

  return {
    day: WEEKDAY_MAP[weekday] ?? 0,
    minutes: hour * 60 + minute,
    dateStr: `${year}-${month}-${dayNum}`,
  };
}

function toMinutes(hhmm?: string): number | null {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatTime12h(hhmm: string, language: Language): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const minuteStr = m === 0 ? ':00' : `:${String(m).padStart(2, '0')}`;
  if (language === 'hi') {
    const hiPeriod = h < 12 ? 'सुबह' : h < 17 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात';
    return `${hiPeriod} ${hour12}${minuteStr}`;
  }
  return `${hour12}${minuteStr} ${suffix}`;
}

export function formatHoursRange(entry: DailyHoursDto, dict: Dictionary): string {
  if (entry.closed) return dict.closedDay;
  if (entry.open24h) return dict.open24Hours;
  if (!entry.openTime || !entry.closeTime) return dict.closedDay;
  return `${formatTime12h(entry.openTime, dict.language)} – ${formatTime12h(
    entry.closeTime,
    dict.language,
  )}`;
}

export interface OpenStatusResult {
  isOpen: boolean;
  label: string;
  todayDay: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function computeOpenStatus(
  hours: DailyHoursDto[],
  dict: Dictionary,
  forceClosed = false,
  referenceDate: Date = new Date(),
): OpenStatusResult {
  const ist = getIstNow(referenceDate);
  const byDay = new Map<number, DailyHoursDto>();
  for (const h of hours) byDay.set(h.day, h);

  if (forceClosed) {
    const tomorrowDay = ((ist.day + 1) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const tomorrow = byDay.get(tomorrowDay);
    const nextOpenTime =
      tomorrow && !tomorrow.closed && tomorrow.openTime ? tomorrow.openTime : '09:00';
    return {
      isOpen: false,
      label: dict.opensTomorrowAt(formatTime12h(nextOpenTime, dict.language)),
      todayDay: ist.day,
    };
  }

  const todayEntry = byDay.get(ist.day);
  if (todayEntry?.open24h) {
    return {
      isOpen: true,
      label: dict.open24Hours,
      todayDay: ist.day,
    };
  }

  if (todayEntry && !todayEntry.closed) {
    const openMin = toMinutes(todayEntry.openTime);
    const closeMin = toMinutes(todayEntry.closeTime);
    if (openMin !== null && closeMin !== null && todayEntry.openTime && todayEntry.closeTime) {
      if (ist.minutes >= openMin && ist.minutes < closeMin) {
        return {
          isOpen: true,
          label: dict.openTill(formatTime12h(todayEntry.closeTime, dict.language)),
          todayDay: ist.day,
        };
      }
      if (ist.minutes < openMin) {
        return {
          isOpen: false,
          label: dict.opensTodayAt(formatTime12h(todayEntry.openTime, dict.language)),
          todayDay: ist.day,
        };
      }
    }
  }

  // Find next open day (tomorrow through +6 days)
  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = ((ist.day + offset) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const nextEntry = byDay.get(nextDay);
    if (!nextEntry || nextEntry.closed) continue;
    if (nextEntry.open24h) {
      return {
        isOpen: false,
        label:
          offset === 1
            ? dict.opensTomorrowAt(formatTime12h('00:00', dict.language))
            : dict.opensOnDayAt(dict.dayNames[nextDay], formatTime12h('00:00', dict.language)),
        todayDay: ist.day,
      };
    }
    if (nextEntry.openTime) {
      return {
        isOpen: false,
        label:
          offset === 1
            ? dict.opensTomorrowAt(formatTime12h(nextEntry.openTime, dict.language))
            : dict.opensOnDayAt(
                dict.dayNames[nextDay],
                formatTime12h(nextEntry.openTime, dict.language),
              ),
        todayDay: ist.day,
      };
    }
  }

  return {
    isOpen: false,
    label: dict.closedNow,
    todayDay: ist.day,
  };
}

export function formatShortDate(isoDate: string, language: Language): string {
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00+05:30` : isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

export function formatDateTimeLabel(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function daysSinceIsoDate(isoDate: string, referenceDate: Date = new Date()): number {
  const target = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00+05:30` : isoDate);
  if (Number.isNaN(target.getTime())) return 0;
  const diffMs = referenceDate.getTime() - target.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function shiftDateDays(isoDate: string, deltaDays: number): string {
  const base = new Date(`${isoDate}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}
