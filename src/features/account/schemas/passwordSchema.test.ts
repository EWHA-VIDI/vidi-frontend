import { passwordSchema } from '@/features/account/schemas/passwordSchema'

it.each([
  ['Abcde12!x', false],
  ['Abcdef12345', false],
  ['Example123!', true],
])('비밀번호 규칙 검사 %#', (password, expected) => {
  expect(
    passwordSchema.safeParse({
      currentPassword: 'current',
      newPassword: password,
      confirm: password,
    }).success,
  ).toBe(expected)
})
