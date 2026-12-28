import type { ComponentProps } from 'react'

import { CONTROL_CLASS } from '@/components/ui/controlClass'
import { cn } from '@/lib/cn'

type InputProps = ComponentProps<'input'>

export function Input({ className, type = 'text', ...props }: InputProps) {
  return <input type={type} className={cn(CONTROL_CLASS, 'h-11 px-3', className)} {...props} />
}
