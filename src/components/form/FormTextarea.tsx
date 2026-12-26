import type { ComponentProps } from 'react'
import type { FieldValues, Path } from 'react-hook-form'

import { useFormField } from '@/components/form/useFormField'
import { Field } from '@/components/ui/Field'
import { Textarea } from '@/components/ui/Textarea'

type FormTextareaProps<T extends FieldValues> = Omit<
  ComponentProps<typeof Textarea>,
  'name' | 'id'
> & {
  name: Path<T>
  label: string
  description?: string
  required?: boolean
}

export function FormTextarea<T extends FieldValues>({
  name,
  label,
  description,
  required,
  disabled,
  onChange,
  onBlur,
  'aria-describedby': describedBy,
  ...props
}: FormTextareaProps<T>) {
  const { id, error, controlProps } = useFormField<T>({
    name,
    description,
    required,
    disabled,
    onChange,
    onBlur,
    'aria-describedby': describedBy,
  })

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <Textarea {...props} {...controlProps} />
    </Field>
  )
}
