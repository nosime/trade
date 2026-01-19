/**
 * Date utilities
 */

/**
 * Parse date string to Date object
 * @param dateString Date string in ISO format or timestamp
 * @returns Date object
 */
export function parseDate(dateString: string | number): Date {
  if (typeof dateString === 'number') {
    return new Date(dateString);
  }
  return new Date(dateString);
}

/**
 * Format date to ISO string
 * @param date Date object
 * @returns ISO string
 */
export function formatDateISO(date: Date): string {
  return date.toISOString();
}

/**
 * Get timestamp in milliseconds
 * @param date Date object
 * @returns Timestamp in milliseconds
 */
export function getTimestamp(date: Date): number {
  return date.getTime();
}

/**
 * Add days to date
 * @param date Date object
 * @param days Number of days to add
 * @returns New date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Subtract days from date
 * @param date Date object
 * @param days Number of days to subtract
 * @returns New date
 */
export function subtractDays(date: Date, days: number): Date {
  return addDays(date, -days);
}

/**
 * Get date range
 * @param startDate Start date
 * @param endDate End date
 * @returns Object with start and end timestamps
 */
export function getDateRange(startDate: string, endDate: string) {
  return {
    start: getTimestamp(parseDate(startDate)),
    end: getTimestamp(parseDate(endDate)),
  };
}
