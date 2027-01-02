import type { ComponentProps } from 'react'

import { buttonClass, type ButtonSize, type ButtonVariant } from '@/components/ui/buttonClass'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />
}
