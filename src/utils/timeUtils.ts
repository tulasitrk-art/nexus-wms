/**
 * Nexus WMS Timezone & Time Formatting Engine (IST / UTC+5:30)
 * Indian Standard Time Formatting Utilities for Mumbai & New Delhi Logistics Hubs
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // +5:30 in milliseconds

export function getISTDate(dateInput?: string | number | Date): Date {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return new Date();
  return d;
}

/**
 * Safe IST timestamp formatter function for Audit Stream components
 */
export const formatISTTimestamp = (dateInput?: string | number | Date): string => {
  try {
    if (typeof dateInput === 'string') {
      if (dateInput.includes('IST')) return dateInput;
    }
    const date = dateInput ? new Date(dateInput) : new Date();
    if (isNaN(date.getTime())) {
      return new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }) + ' IST';
    }
    return date.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' IST';
  } catch {
    return new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' IST';
  }
};

/**
 * Formats a timestamp into full Indian Standard Time (IST):
 * e.g., "18 Aug 2026, 11:15:36 AM [IST]"
 */
export function formatIST(dateInput?: string | number | Date): string {
  const date = getISTDate(dateInput);

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };

  const formatted = new Intl.DateTimeFormat('en-IN', options).format(date);
  return `${formatted} [IST]`;
}

/**
 * Formats timestamp into concise IST format:
 * e.g., "18 Aug 2026, 11:15 AM"
 */
export function formatISTShort(dateInput?: string | number | Date): string {
  const date = getISTDate(dateInput);

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };

  return new Intl.DateTimeFormat('en-IN', options).format(date);
}

/**
 * Formats date only in IST:
 * e.g., "18 Aug 2026"
 */
export function formatISTDate(dateInput?: string | number | Date): string {
  const date = getISTDate(dateInput);

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  };

  return new Intl.DateTimeFormat('en-IN', options).format(date);
}

/**
 * Formats time only in IST:
 * e.g., "11:15:36 AM IST"
 */
export function formatISTTime(dateInput?: string | number | Date): string {
  const date = getISTDate(dateInput);

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };

  return `${new Intl.DateTimeFormat('en-IN', options).format(date)} IST`;
}

/**
 * Generates ISO string for a future deadline relative to IST
 */
export function getISTDeadlineISO(minutesFromNow: number): string {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}
