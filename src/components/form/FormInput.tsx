import type { ComponentProps } from 'react'
import type { FieldValues, Path } from 'react-hook-form'

import { useFormField } from '@/components/form/useFormField'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'

type FormInputProps<T extends FieldValues> = Omit<ComponentProps<typeof Input>, 'name' | 'id'> & {
  name: Path<T>
  label: string
  description?: string
  required?: boolean
}

export function FormInput<T extends FieldValues>({
  name,
  label,
  description,
  required,
  disabled,
  onChange,
  onBlur,
  'aria-describedby': describedBy,
  ...props
}: FormInputProps<T>) {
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
      <Input {...props} {...controlProps} />
    </Field>
  )
}
