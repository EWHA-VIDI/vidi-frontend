import type { FieldErrors, FieldValues } from 'react-hook-form'
import { get } from 'react-hook-form'

/** 중첩된 필드 이름(`a.b`)도 찾아 오류 문구를 돌려준다. */
export function getErrorMessage<T extends FieldValues>(errors: FieldErrors<T>, name: string) {
  const error: unknown = get(errors, name)
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return typeof error.message === 'string' ? error.message : undefined
  }
  return undefined
}
