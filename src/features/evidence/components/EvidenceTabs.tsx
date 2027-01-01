import { type KeyboardEvent, type ReactNode, useId } from 'react'

import { EVIDENCE_TABS, type EvidenceTab } from '@/features/evidence/constants/evidence'
import { cn } from '@/lib/cn'

type EvidenceTabsProps = {
  value: EvidenceTab
  onChange: (value: EvidenceTab) => void
  /** 선택한 탭의 내용 */
  children: ReactNode
}

const KEY_STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

/** 증거 종류를 바꾸는 탭. 좌우 화살표 키로도 옮길 수 있다. */
export function EvidenceTabs({ value, onChange, children }: EvidenceTabsProps) {
  const id = useId()

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEP[event.key]
    if (step === undefined) return
    event.preventDefault()
    const index = EVIDENCE_TABS.findIndex((tab) => tab.value === value)
    const next = EVIDENCE_TABS.at((index + step) % EVIDENCE_TABS.length)
    if (!next) return
    event.currentTarget.querySelector<HTMLElement>(`[data-tab="${next.value}"]`)?.focus()
    onChange(next.value)
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label="증거 종류"
        className="flex gap-6 border-b border-line"
        onKeyDown={handleKeyDown}
      >
        {EVIDENCE_TABS.map((tab) => {
          const isSelected = tab.value === value
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              id={`${id}-${tab.value}`}
              data-tab={tab.value}
              aria-selected={isSelected}
              aria-controls={`${id}-panel`}
              tabIndex={isSelected ? 0 : -1}
              className={cn(
                '-mb-px border-b-2 border-transparent py-2.5 text-body text-ink-500 hover:text-ink-900',
                'focus-visible:outline-2 focus-visible:outline-primary-600',
                isSelected && 'border-brand font-semibold text-brand hover:text-brand',
              )}
              onClick={() => onChange(tab.value)}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`}>
        {children}
      </div>
    </div>
  )
}
