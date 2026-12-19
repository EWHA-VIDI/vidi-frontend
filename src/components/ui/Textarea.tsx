import type { ComponentProps } from 'react'

import { CONTROL_CLASS } from '@/components/ui/controlClass'
import { cn } from '@/lib/cn'

type TextareaProps = ComponentProps<'textarea'>

export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={cn(CONTROL_CLASS, 'resize-y px-3 py-2.5', className)}
      {...props}
    />
  )
}
