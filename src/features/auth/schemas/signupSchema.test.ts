import { signupSchema } from '@/features/auth/schemas/signupSchema'
it.each([
  ['Short1#a', false],
  ['abcdefgh12', false],
  ['Accepted123!', true],
])('가입 비밀번호 규칙 %#', (password, valid) => {
  expect(
    signupSchema.safeParse({
      name: '이름',
      organization: '기관',
      email: 'demo@example.org',
      password,
      confirm: password,
    }).success,
  ).toBe(valid)
})
