import { useId } from 'react'
import type { FieldValues, Path, RegisterOptions } from 'react-hook-form'
import { useFormContext } from 'react-hook-form'

import { getErrorMessage } from '@/components/form/getErrorMessage'
import { getFieldDescribedBy } from '@/components/ui/fieldIds'

type UseFormFieldOptions<T extends FieldValues> = {
  name: Path<T>
  description?: string
  required?: boolean
  /** true면 입력을 막고 제출 값에서도 뺀다. 보여 주면서 값을 보내야 하면 readOnly를 쓴다 */
  disabled?: boolean
  onChange?: RegisterOptions<T, Path<T>>['onChange']
  onBlur?: RegisterOptions<T, Path<T>>['onBlur']
  'aria-describedby'?: string
}

/** Form* 컴포넌트가 공통으로 쓰는 register 결과, 오류 문구, 접근성 속성을 만든다. */
export function useFormField<T extends FieldValues>({
  name,
  description,
  required,
  disabled,
  onChange,
  onBlur,
  'aria-describedby': describedBy,
}: UseFormFieldOptions<T>) {
  const id = useId()
  const {
    register,
    formState: { errors },
  } = useFormContext<T>()
  const error = getErrorMessage(errors, name)
  const fieldDescribedBy = getFieldDescribedBy(id, { error, description })

  return {
    id,
    error,
    controlProps: {
      id,
      'aria-invalid': error ? true : undefined,
      'aria-required': required ? true : undefined,
      // 호출자가 넘긴 설명 id와 Field의 설명·오류 id를 함께 연결한다
      'aria-describedby': [describedBy, fieldDescribedBy].filter(Boolean).join(' ') || undefined,
      // 호출자의 onChange·onBlur는 register가 자기 처리 뒤에 호출한다
      ...register(name, { disabled, onChange, onBlur }),
    },
  }
}
