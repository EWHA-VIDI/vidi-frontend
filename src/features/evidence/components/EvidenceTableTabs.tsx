import {
  EVIDENCE_TABLE_TABS,
  type EvidenceTableTab,
} from '@/features/evidence/constants/evidenceTable'
import { cn } from '@/lib/cn'

type EvidenceTableTabsProps = {
  value: EvidenceTableTab
  onChange: (tab: EvidenceTableTab) => void
}

export function EvidenceTableTabs({ value, onChange }: EvidenceTableTabsProps) {
  return (
    <div role="group" aria-label="증거 종류" className="flex gap-4">
      {EVIDENCE_TABLE_TABS.map((tab) => {
        const isSelected = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isSelected}
            className={cn(
              'h-11 border-b-3 border-transparent px-3.5 pb-2 text-body font-medium text-ink-500 hover:text-ink-900',
              'focus-visible:outline-2 focus-visible:outline-primary-600',
              isSelected && 'border-ink-900 font-bold text-ink-900',
            )}
            onClick={() => onChange(tab.value)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
