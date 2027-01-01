import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { Form } from '@/components/form/Form'
import { FormInput } from '@/components/form/FormInput'
import { FormSelect } from '@/components/form/FormSelect'
import { Button } from '@/components/ui/Button'
import { FilterMenu } from '@/components/ui/FilterMenu'
import {
  EVIDENCE_VIEW_LABEL,
  EVIDENCE_VIEWS,
  type ViewLogPeriod,
} from '@/features/evidence/constants/evidenceViewLog'
import {
  evidenceFilterSchema,
  periodFilterSchema,
  viewerFilterSchema,
} from '@/features/evidence/schemas/viewLogFilterSchema'
import type { EvidenceViewLogFilters } from '@/features/evidence/types/evidenceViewLog'

type FilterValues = Partial<Record<keyof EvidenceViewLogFilters, string>>

type FilterFormProps = {
  filters: EvidenceViewLogFilters
  onApply: (next: FilterValues) => void
}

const VIEW_OPTIONS = [
  { value: '', label: '전체' },
  ...EVIDENCE_VIEWS.map((view) => ({ value: view, label: EVIDENCE_VIEW_LABEL[view] })),
]

function FilterFormBody({ children, onReset }: { children: ReactNode; onReset: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      {children}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={onReset}>
          초기화
        </Button>
        <Button type="submit" size="sm">
          적용
        </Button>
      </div>
    </div>
  )
}

function ViewerFilterForm({ filters, onApply }: FilterFormProps) {
  const form = useForm({
    resolver: zodResolver(viewerFilterSchema),
    defaultValues: { viewerName: filters.viewerName ?? '' },
  })
  return (
    <Form form={form} onSubmit={onApply}>
      <FilterFormBody onReset={() => onApply({ viewerName: '' })}>
        <FormInput
          name="viewerName"
          label="열람자 이름"
          placeholder="이름의 일부도 가능"
          autoFocus
        />
      </FilterFormBody>
    </Form>
  )
}

function EvidenceFilterForm({ filters, onApply }: FilterFormProps) {
  const form = useForm<
    z.input<typeof evidenceFilterSchema>,
    unknown,
    z.output<typeof evidenceFilterSchema>
  >({
    resolver: zodResolver(evidenceFilterSchema),
    defaultValues: {
      candidateId: filters.candidateId === undefined ? '' : String(filters.candidateId),
      view: filters.view ?? '',
    },
  })
  return (
    <Form form={form} onSubmit={onApply}>
      <FilterFormBody onReset={() => onApply({ candidateId: '', view: '' })}>
        <FormInput
          name="candidateId"
          label="군집 번호"
          placeholder="예: 12"
          inputMode="numeric"
          autoFocus
        />
        <FormSelect name="view" label="열람 화면" options={VIEW_OPTIONS} />
      </FilterFormBody>
    </Form>
  )
}

function PeriodFilterForm({ filters, onApply }: FilterFormProps) {
  const form = useForm({
    resolver: zodResolver(periodFilterSchema),
    defaultValues: { from: filters.from ?? '', to: filters.to ?? '' },
  })
  return (
    <Form form={form} onSubmit={onApply}>
      <FilterFormBody onReset={() => onApply({ from: '', to: '' })}>
        <FormInput name="from" type="date" label="시작일" autoFocus />
        <FormInput name="to" type="date" label="종료일" />
      </FilterFormBody>
    </Form>
  )
}

function getEvidenceLabel({ candidateId, view }: EvidenceViewLogFilters) {
  const parts = [
    candidateId === undefined ? null : `군집 #${candidateId}`,
    view === undefined ? null : EVIDENCE_VIEW_LABEL[view],
  ].filter((part) => part !== null)
  return parts.length > 0 ? parts.join(' · ') : '증거 전체'
}

function getPeriodLabel({ from, to }: EvidenceViewLogFilters) {
  const fromLabel = from?.replaceAll('-', '.')
  const toLabel = to?.replaceAll('-', '.')
  if (fromLabel && toLabel) return fromLabel === toLabel ? fromLabel : `${fromLabel} ~ ${toLabel}`
  if (fromLabel) return `${fromLabel}부터`
  return toLabel ? `${toLabel}까지` : '날짜 선택'
}

type ViewLogFiltersProps = {
  filters: EvidenceViewLogFilters
  period: ViewLogPeriod
  onChange: (next: FilterValues) => void
}

/** 열람자, 증거, 날짜로 열람 기록을 거른다. */
export function ViewLogFilters({ filters, period, onChange }: ViewLogFiltersProps) {
  // 오늘·최근 7일은 왼쪽 탭이 이미 보여 주므로 직접 고른 기간만 버튼에 표시한다.
  const isCustomPeriod = period === 'CUSTOM'

  return (
    <div className="flex items-center gap-2">
      <FilterMenu
        name="열람자"
        label={filters.viewerName ?? '열람자 전체'}
        isActive={filters.viewerName !== undefined}
      >
        {(close) => (
          <ViewerFilterForm
            filters={filters}
            onApply={(next) => {
              onChange(next)
              close()
            }}
          />
        )}
      </FilterMenu>
      <FilterMenu
        name="증거"
        label={getEvidenceLabel(filters)}
        isActive={filters.candidateId !== undefined || filters.view !== undefined}
      >
        {(close) => (
          <EvidenceFilterForm
            filters={filters}
            onApply={(next) => {
              onChange(next)
              close()
            }}
          />
        )}
      </FilterMenu>
      <FilterMenu
        name="날짜"
        label={isCustomPeriod ? getPeriodLabel(filters) : '날짜 선택'}
        isActive={isCustomPeriod}
      >
        {(close) => (
          <PeriodFilterForm
            filters={filters}
            onApply={(next) => {
              onChange(next)
              close()
            }}
          />
        )}
      </FilterMenu>
    </div>
  )
}
