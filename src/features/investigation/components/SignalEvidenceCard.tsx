import type { CandidateSignals } from '@/features/investigation/types/investigation'
import { cn } from '@/lib/cn'

type SignalEvidenceCardProps = {
  signals: CandidateSignals
  hasBorder: boolean
}

const SIGNAL_ROWS = [
  { key: 'account', label: '계정 신호' },
  { key: 'sentence', label: '문장 신호' },
  { key: 'time', label: '시간 신호' },
] as const

/** 신호별 점수와 수치 근거. 점수가 없는 신호는 0점으로 읽히지 않게 막대 없이 '점수 없음'으로 보여 준다. */
export function SignalEvidenceCard({ signals, hasBorder }: SignalEvidenceCardProps) {
  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-surface px-5.5 pt-5 pb-5.5',
        hasBorder ? 'border-line' : 'border-transparent',
      )}
    >
      <h2 className="text-body font-semibold text-ink-900">신호별 점수</h2>
      <ul className="flex flex-col gap-3">
        {SIGNAL_ROWS.map(({ key, label }) => {
          const { score, evidences } = signals[key]
          return (
            <li key={key} aria-label={label} className="flex flex-col gap-2 text-body">
              <div className="flex justify-between">
                <span className="font-medium text-ink-700">{label}</span>
                {score === null ? (
                  <span className="text-ink-500">점수 없음</span>
                ) : (
                  <span className="font-semibold text-ink-900">{score}</span>
                )}
              </div>
              {score === null ? null : (
                <div aria-hidden className="h-1.5 overflow-hidden rounded-sm bg-line">
                  <div className="h-full rounded-sm bg-brand" style={{ width: `${score}%` }} />
                </div>
              )}
              {evidences.map((evidence) => (
                <p key={evidence} className="text-caption text-ink-500">
                  {evidence}
                </p>
              ))}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
