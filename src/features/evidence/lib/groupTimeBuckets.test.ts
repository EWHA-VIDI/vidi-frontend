import { groupTimeBuckets } from '@/features/evidence/lib/groupTimeBuckets'

it('1시간 단위 구간을 막대로 묶고 구간의 끝 시각은 다음 막대에 넣는다', () => {
  const bars = groupTimeBuckets([
    { fromHour: 0, commentCount: 6 },
    { fromHour: 1, commentCount: 2 },
    { fromHour: 2, commentCount: 3 },
    { fromHour: 5, commentCount: 3 },
    { fromHour: 6, commentCount: 1 },
    { fromHour: 100, commentCount: 1 },
  ])

  expect(bars.map(({ label, commentCount }) => [label, commentCount])).toEqual([
    ['1시간', 6],
    ['3시간', 5],
    ['6시간', 3],
    ['12시간', 1],
    ['24시간', 0],
    ['72시간', 0],
    ['168시간', 1],
  ])
})

it('168시간이 지난 댓글은 빠뜨리지 않고 마지막 막대로 보여 준다', () => {
  const bars = groupTimeBuckets([
    { fromHour: 168, commentCount: 1 },
    { fromHour: 2400, commentCount: 2 },
  ])

  expect(bars.at(-1)).toEqual({ label: '이후', fromHour: 168, commentCount: 3 })
})
