import { z } from 'zod'

const passwordRule = '영문, 숫자, 특수문자를 포함해 10자 이상 입력해 주세요.'
export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, '이름을 입력해 주세요.')
      .max(20, '이름은 20자 이하로 입력해 주세요.'),
    organization: z
      .string()
      .trim()
      .min(1, '소속 기관을 입력해 주세요.')
      .max(50, '소속은 50자 이하로 입력해 주세요.'),
    email: z.email('이메일 형식을 확인해 주세요.').max(100),
    password: z
      .string()
      .min(10, passwordRule)
      .regex(/[A-Za-z]/, passwordRule)
      .regex(/\d/, passwordRule)
      .regex(/[\p{P}\p{S}]/u, passwordRule)
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        '비밀번호는 72바이트 이하로 입력해 주세요.',
      ),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: '비밀번호가 일치하지 않습니다.',
  })
