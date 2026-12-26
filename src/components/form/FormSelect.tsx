import type { ComponentProps } from 'react'
import type { FieldValues, Path } from 'react-hook-form'

import { useFormField } from '@/components/form/useFormField'
import { Field } from '@/components/ui/Field'
import { Select } from '@/components/ui/Select'

type FormSelectProps<T extends FieldValues> = Omit<ComponentProps<typeof Select>, 'name' | 'id'> & {
  name: Path<T>
  label: string
  description?: string
  required?: boolean
}

export function FormSelect<T extends FieldValues>({
  name,
  label,
  description,
  required,
  disabled,
  onChange,
  onBlur,
  'aria-describedby': describedBy,
  ...props
}: FormSelectProps<T>) {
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
      <Select {...props} {...controlProps} />
    </Field>
  )
}
