export function getFieldErrorId(id: string) {
  return `${id}-error`
}

export function getFieldDescriptionId(id: string) {
  return `${id}-description`
}

/** 오류가 있으면 오류 문구, 없으면 설명 문구의 id를 aria-describedby 값으로 돌려준다. */
export function getFieldDescribedBy(
  id: string,
  { error, description }: { error?: string; description?: string },
) {
  if (error) return getFieldErrorId(id)
  if (description) return getFieldDescriptionId(id)
  return undefined
}
