import type { TimeBucket } from '@/features/evidence/types/evidence'

const BAR_END_HOURS = [1, 3, 6, 12, 24, 72, 168]

export type TimeBar = {
  label: string
  fromHour: number
  commentCount: number
}

/** 1시간 단위 구간을 차트 막대로 묶는다. 168시간이 지난 댓글이 있을 때만 '이후' 막대를 더한다. */
export function groupTimeBuckets(buckets: readonly TimeBucket[]): TimeBar[] {
  const countBetween = (from: number, to: number) =>
    buckets
      .filter(({ fromHour }) => fromHour >= from && fromHour < to)
      .reduce((sum, { commentCount }) => sum + commentCount, 0)

  const bars = BAR_END_HOURS.map((endHour, index) => {
    const fromHour = BAR_END_HOURS[index - 1] ?? 0
    return { label: `${endHour}시간`, fromHour, commentCount: countBetween(fromHour, endHour) }
  })
  const lastHour = BAR_END_HOURS.at(-1) ?? 0
  const laterCount = countBetween(lastHour, Infinity)
  if (laterCount === 0) return bars
  return [...bars, { label: '이후', fromHour: lastHour, commentCount: laterCount }]
}
