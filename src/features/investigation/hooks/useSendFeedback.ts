import { useMutation } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { FeedbackFormValues } from '@/features/investigation/schemas/feedbackSchema'
import type { ApiError } from '@/types/api'

// TODO(VIDI-113): 피드백 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. 주소는 Jira의 예시이고 본문 필드 이름은 미확정이다.
export function useSendFeedback(candidateId: number) {
  return useMutation<unknown, ErrorType<ApiError>, FeedbackFormValues>({
    mutationFn: (data) =>
      apiMutator({
        url: `/api/investigator/candidates/${candidateId}/feedbacks`,
        method: 'POST',
        data,
      }),
  })
}
