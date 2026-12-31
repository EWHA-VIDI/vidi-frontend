import { cn } from '@/lib/cn'

describe('cn', () => {
  it('글자 크기 토큰과 글자 색 토큰을 함께 남긴다', () => {
    expect(cn('text-body text-ink-700', 'text-on-primary')).toBe('text-body text-on-primary')
  })

  it('같은 종류의 클래스는 뒤에 온 값으로 덮어쓴다', () => {
    expect(cn('text-body', 'text-caption')).toBe('text-caption')
    expect(cn('bg-primary-500', 'bg-surface')).toBe('bg-surface')
  })
})
