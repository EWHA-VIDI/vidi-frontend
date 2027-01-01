const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR
const DAYS_PER_YEAR = 365

// 열 제목이 무엇인지 알려 주므로 값만 짧게 쓴다.

/** 영상 업로드 후 댓글을 달기까지 걸린 시간 */
export function formatElapsed(minutes: number) {
  if (minutes < MINUTES_PER_HOUR) return `${minutes}분 후`
  if (minutes < MINUTES_PER_DAY) return `${Math.floor(minutes / MINUTES_PER_HOUR)}시간 후`
  return `${Math.floor(minutes / MINUTES_PER_DAY)}일 후`
}

/** 채널을 만든 뒤 첫 댓글까지 지난 기간 */
export function formatAge(days: number | null) {
  if (days === null) return '정보 없음'
  return days < DAYS_PER_YEAR ? `${days}일` : `${Math.floor(days / DAYS_PER_YEAR)}년`
}

export function formatSimilarity(similarity: number | null) {
  return similarity === null ? '없음' : `${Math.round(similarity * 100)}%`
}
