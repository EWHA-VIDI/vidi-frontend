type SignalScoreCardProps = {
  signals: { account: number; sentence: number; time: number }
}

const SIGNAL_ROWS = [
  { key: 'account', label: '계정 신호' },
  { key: 'sentence', label: '문장 신호' },
  { key: 'time', label: '시간 신호' },
] as const

export function SignalScoreCard({ signals }: SignalScoreCardProps) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface px-5.5 pt-5 pb-5.5">
      <h2 className="text-body leading-[19px] font-semibold text-ink-900">신호별 점수</h2>
      <dl className="flex flex-col gap-3">
        {SIGNAL_ROWS.map(({ key, label }) => (
          <div
            key={key}
            className="flex flex-wrap justify-between gap-y-2 text-body leading-[19px]"
          >
            <dt className="font-medium text-ink-700">{label}</dt>
            <dd className="font-semibold text-ink-900">{signals[key]}</dd>
            <div aria-hidden className="h-1.5 basis-full overflow-hidden rounded-sm bg-line">
              <div className="h-full rounded-sm bg-brand" style={{ width: `${signals[key]}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
