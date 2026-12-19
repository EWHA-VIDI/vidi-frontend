import { useId } from 'react'
import type { FieldValues, Path } from 'react-hook-form'
import { useFormContext } from 'react-hook-form'

import { getErrorMessage } from '@/components/form/getErrorMessage'
import { getFieldDescribedBy } from '@/components/ui/fieldIds'

type UseFormFieldOptions<T extends FieldValues> = {
  name: Path<T>
  description?: string
  required?: boolean
}

/** Form* 컴포넌트가 공통으로 쓰는 register 결과, 오류 문구, 접근성 속성을 만든다. */
export function useFormField<T extends FieldValues>({
  name,
  description,
  required,
}: UseFormFieldOptions<T>) {
  const id = useId()
  const {
    register,
    formState: { errors },
  } = useFormContext<T>()
  const error = getErrorMessage(errors, name)

  return {
    id,
    error,
    controlProps: {
      id,
      'aria-invalid': error ? true : undefined,
      'aria-required': required ? true : undefined,
      'aria-describedby': getFieldDescribedBy(id, { error, description }),
      ...register(name),
    },
  }
}
