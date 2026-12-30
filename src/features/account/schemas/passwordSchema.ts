import { z } from 'zod'

const rule = '영문, 숫자, 특수문자를 포함해 10자 이상 입력해 주세요.'
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, '현재 비밀번호를 입력해 주세요.'),
    newPassword: z
      .string()
      .min(10, rule)
      .regex(/[A-Za-z]/, rule)
      .regex(/\d/, rule)
      .regex(/[\p{P}\p{S}]/u, rule)
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        '비밀번호는 72바이트 이하로 입력해 주세요.',
      ),
    confirm: z.string(),
  })
  .refine((value) => value.newPassword === value.confirm, {
    path: ['confirm'],
    message: '새 비밀번호와 일치하지 않습니다.',
  })
