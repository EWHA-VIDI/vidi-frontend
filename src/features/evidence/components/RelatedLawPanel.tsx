import { Button } from '@/components/ui/Button'
import { LawLink } from '@/features/evidence/components/LawLink'
import { LawMatchCard } from '@/features/evidence/components/LawMatchCard'
import type { RelatedLaws } from '@/features/evidence/types/relatedLaw'

type RelatedLawPanelProps = {
  laws?: RelatedLaws
  isError: boolean
  isFetching: boolean
  /** 선택한 표현 유형 */
  selectedType?: string
  onRetry: () => void
}

const SUBTITLE_CLASS = 'text-[0.8125rem] leading-normal font-medium text-ink-500'

/** 댓글의 관련 표현과 참고 조항. 조회에 실패해도 증거 탭은 그대로 두고 이 영역만 다시 부른다. */
export function RelatedLawPanel({
  laws,
  isError,
  isFetching,
  selectedType,
  onRetry,
}: RelatedLawPanelProps) {
  return (
    <section
      aria-labelledby="related-law-title"
      className="flex flex-col gap-3 rounded-2xl bg-canvas px-5 pt-5 pb-4.5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="related-law-title" className="text-[0.9375rem] leading-normal font-semibold">
          관련 법령
        </h2>
        {laws ? (
          <p className="text-xs text-ink-500">
            참고 정보이며 위법 여부를 판단하는 근거가 아닙니다.
          </p>
        ) : null}
      </div>
      {laws ? (
        <>
          <h3 className={SUBTITLE_CLASS}>이 군집에서 찾은 표현</h3>
          {laws.matches.length === 0 ? (
            <p className="text-xs text-ink-500">
              이 군집에서 법령과 일치하는 표현을 찾지 못했습니다. 위법 여부를 판정한 결과가 아니므로
              아래 공통 법령을 참고하세요.
            </p>
          ) : (
            <ul aria-label="이 군집에서 찾은 표현" className="flex flex-col gap-3">
              {laws.matches.map((match) => (
                <LawMatchCard
                  key={match.type}
                  match={match}
                  isSelected={match.type === selectedType}
                />
              ))}
            </ul>
          )}
          <h3 className={SUBTITLE_CLASS}>공통 법령</h3>
          <ul
            aria-label="공통 법령"
            className="flex flex-col divide-y divide-line rounded-xl bg-surface"
          >
            {laws.commonLaws.map((law) => (
              <li key={law.url} className="flex items-center gap-2 px-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-caption leading-normal font-semibold text-ink-900">
                    {law.name} {law.article}
                  </p>
                  <p className="text-xs leading-normal text-ink-500">{law.summary}</p>
                </div>
                <LawLink law={law} label="원문" />
              </li>
            ))}
          </ul>
        </>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-xs text-danger">
            관련 법령을 불러오지 못했습니다. 댓글, 시간, 계정 정보는 그대로 볼 수 있습니다.
          </p>
          <Button
            variant="secondary"
            className="w-35 bg-transparent"
            disabled={isFetching}
            onClick={onRetry}
          >
            다시 불러오기
          </Button>
        </div>
      ) : (
        <p role="status" className="text-caption text-ink-500">
          관련 법령을 불러오는 중입니다.
        </p>
      )}
    </section>
  )
}
