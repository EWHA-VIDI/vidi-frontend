import { z } from 'zod'

import { EVIDENCE_VIEWS } from '@/features/evidence/constants/evidenceViewLog'

export const viewerFilterSchema = z.object({
  viewerName: z.string().trim(),
})

export const evidenceFilterSchema = z.object({
  candidateId: z
    .string()
    .trim()
    .regex(/^#?\d{0,15}$/, '군집 번호를 숫자로 입력해 주세요.')
    .transform((value) => value.replace('#', '')),
  view: z.enum(['', ...EVIDENCE_VIEWS]),
})

export const periodFilterSchema = z
  .object({ from: z.string(), to: z.string() })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ['to'],
    message: '종료일은 시작일과 같거나 늦어야 합니다.',
  })
