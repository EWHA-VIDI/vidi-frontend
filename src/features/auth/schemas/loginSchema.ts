import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, '이메일을 입력해 주세요.')
    .max(100, '이메일은 100자 이하로 입력해 주세요.')
    .pipe(z.email('올바른 이메일 형식이 아닙니다.')),
  password: z
    .string()
    .min(1, '비밀번호를 입력해 주세요.')
    .max(72, '비밀번호는 72자 이하로 입력해 주세요.')
    .refine((value) => value.trim().length > 0, '비밀번호를 입력해 주세요.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
