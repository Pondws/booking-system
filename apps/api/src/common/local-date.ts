export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export const toDbDate = (date: string): Date =>
  new Date(`${date}T00:00:00.000Z`);

export const fromDbDate = (date: Date): string =>
  date.toISOString().slice(0, 10);
