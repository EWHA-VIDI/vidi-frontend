import { z } from 'zod'

import { EVIDENCE_VIEWS } from '@/features/evidence/constants/evidenceViewLog'

export const viewerFilterSchema = z.object({
  viewerName: z.string().trim(),
})

export const evidenceFilterSchema = z.object({
  candidateId: z
    .string()
    .trim()
    // 빈칸은 조건 해제다. '#'이나 0은 주소에서 조건이 사라져 전체가 조회되므로 막는다.
    .regex(/^(#?[1-9]\d{0,14})?$/, '군집 번호를 1 이상의 숫자로 입력해 주세요.')
    .transform((value) => value.replace('#', '')),
  view: z.enum(['', ...EVIDENCE_VIEWS]),
})

export const periodFilterSchema = z
  .object({ from: z.string(), to: z.string() })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ['to'],
    message: '종료일은 시작일과 같거나 늦어야 합니다.',
  })
