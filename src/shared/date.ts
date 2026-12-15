import dayjs from 'dayjs'

export function formatDate(
  date: Date | number | string | undefined = new Date(),
  pattern = 'YYYY-MM-DD HH:mm:ss',
): string {
  if (['number', 'string'].includes(typeof date)) date = new Date(date)
  return dayjs(date).format(pattern)
}
