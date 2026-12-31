/** Input, Select, Textarea가 함께 쓰는 테두리·포커스·오류 스타일 */
export const CONTROL_CLASS = [
  'w-full rounded-control border border-line-strong bg-surface text-body text-ink-900',
  'placeholder:text-ink-500',
  'focus:border-primary-500 focus:outline-3 focus:outline-primary-100',
  'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-500',
  'aria-invalid:border-danger aria-invalid:focus:outline-danger-soft',
].join(' ')
