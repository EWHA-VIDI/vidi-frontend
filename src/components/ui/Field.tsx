import type { ReactNode } from 'react'

import { getFieldDescriptionId, getFieldErrorId } from '@/components/ui/fieldIds'

type FieldProps = {
  id: string
  label: string
  description?: string
  error?: string
  required?: boolean
  children: ReactNode
}

/** 라벨, 설명, 오류 문구를 입력 요소와 같은 간격으로 묶는다. */
export function Field({ id, label, description, error, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-body font-medium text-ink-900">
        {label}
        {required ? (
          <span aria-hidden className="ml-0.5 text-danger">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={getFieldErrorId(id)} className="text-caption text-danger">
          {error}
        </p>
      ) : description ? (
        <p id={getFieldDescriptionId(id)} className="text-caption text-ink-500">
          {description}
        </p>
      ) : null}
    </div>
  )
}
