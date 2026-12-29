import type { ReactNode, SyntheticEvent } from 'react'
import { useId } from 'react'

type ProtectedEvidenceProps = {
  /** 워터마크 문구. 예: "한도윤 조사관" */
  viewerLabel: string
  children: ReactNode
}

function blockEvent(event: SyntheticEvent) {
  event.preventDefault()
}

/** 증거를 화면에서만 보게 한다. 열람자 이름을 워터마크로 깔고, 드래그·복사를 막고, 인쇄하면 빈칸으로 둔다. */
export function ProtectedEvidence({ viewerLabel, children }: ProtectedEvidenceProps) {
  const patternId = useId()

  return (
    <div
      className="relative select-none print:invisible"
      onCopy={blockEvent}
      onCut={blockEvent}
      onDragStart={blockEvent}
    >
      {children}
      <svg
        aria-hidden
        data-testid="evidence-watermark"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <pattern
            id={patternId}
            x="-60"
            y="-60"
            width="320"
            height="240"
            patternUnits="userSpaceOnUse"
          >
            <g className="fill-ink-500/15 text-[15px] font-medium">
              <text transform="translate(5 103) rotate(-20)">{viewerLabel}</text>
              <text transform="translate(165 223) rotate(-20)">{viewerLabel}</text>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}
