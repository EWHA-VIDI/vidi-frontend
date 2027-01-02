import { loginSchema } from '@/features/auth/schemas/loginSchema'

it('이메일과 비밀번호 길이 제한을 한국어로 안내한다', () => {
  const result = loginSchema.safeParse({ email: 'a'.repeat(101), password: 'a'.repeat(73) })
  expect(result.error?.issues.map((issue) => issue.message)).toEqual([
    '이메일은 100자 이하로 입력해 주세요.',
    '비밀번호는 72자 이하로 입력해 주세요.',
  ])
})
