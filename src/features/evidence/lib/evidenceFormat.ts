const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR
const DAYS_PER_YEAR = 365

export function formatAfterUpload(minutes: number) {
  if (minutes < MINUTES_PER_HOUR) return `영상 업로드 ${minutes}분 후`
  if (minutes < MINUTES_PER_DAY) {
    return `영상 업로드 ${Math.floor(minutes / MINUTES_PER_HOUR)}시간 후`
  }
  return `영상 업로드 ${Math.floor(minutes / MINUTES_PER_DAY)}일 후`
}

export function formatAccountAge(days: number | null) {
  if (days === null) return '가입일 정보 없음'
  if (days < DAYS_PER_YEAR) return `가입 ${days}일`
  return `가입 ${Math.floor(days / DAYS_PER_YEAR)}년`
}

export function formatPercent(ratio: number) {
  return `${Math.round(ratio * 100)}%`
}
