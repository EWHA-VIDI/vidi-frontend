import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

export function formatKoreanDateTime(value: string | Date) {
  return dayjs(value).tz('Asia/Seoul').format('YYYY.MM.DD HH:mm')
}

export function formatKoreanDate(value: string | Date) {
  return dayjs(value).tz('Asia/Seoul').format('YYYY.MM.DD')
}

/** 오늘(한국 시간)부터 며칠 전 날짜. API와 날짜 입력에 쓰는 yyyy-MM-dd 형식이다. */
export function getKoreanDateBefore(days: number) {
  return dayjs().tz('Asia/Seoul').subtract(days, 'day').format('YYYY-MM-DD')
}

/** 실제로 있는 yyyy-MM-dd 날짜인지 확인한다. */
export function isDateString(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs.utc(value).format('YYYY-MM-DD') === value
}
