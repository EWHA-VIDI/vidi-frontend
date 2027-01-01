import { useMutation, useQueryClient } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import { getInvestigationCandidateQueryKey } from '@/features/investigation/hooks/useInvestigationCandidate'
import { getInvestigationCandidatesQueryKey } from '@/features/investigation/hooks/useInvestigationCandidates'
import type { InvestigationResultFormValues } from '@/features/investigation/schemas/investigationResultSchema'
import type {
  InvestigationCandidateDetail,
  MyInvestigation,
} from '@/features/investigation/types/investigation'
import { useAuthStore } from '@/stores/authStore'
import { useInvestigationDraftStore } from '@/stores/investigationDraftStore'
import type { ApiError } from '@/types/api'

type SavedInvestigation = MyInvestigation & { candidateId: number }

/** 조사 결과를 처음 저장하거나 덮어쓴다. 화면을 나간 뒤에 끝나도 캐시와 작성 내용을 맞춘다. */
// TODO(VIDI-116): 조사 결과 API가 develop에 들어오면 orval 생성 훅으로 바꾼다.
export function useSaveInvestigation(candidateId: number) {
  const queryClient = useQueryClient()

  return useMutation<SavedInvestigation, ErrorType<ApiError>, InvestigationResultFormValues>({
    mutationFn: (data) =>
      apiMutator({
        url: `/api/investigator/candidates/${candidateId}/investigation`,
        method: 'PUT',
        data,
      }),
    onSuccess: ({ result, reason, savedAt }) => {
      useInvestigationDraftStore.getState().removeDraft(candidateId)
      queryClient.setQueryData<InvestigationCandidateDetail>(
        getInvestigationCandidateQueryKey(candidateId),
        (candidate) => candidate && { ...candidate, investigation: { result, reason, savedAt } },
      )
      // 목록의 완료 여부와 탭이 바뀐다.
      void queryClient.invalidateQueries({ queryKey: getInvestigationCandidatesQueryKey() })
    },
    onError: (_error, values) => {
      // 세션이 끝나서 실패했으면 다음에 로그인한 사람에게 보이지 않게 남기지 않는다.
      if (!useAuthStore.getState().accessToken) return
      useInvestigationDraftStore.getState().setDraft(candidateId, values)
    },
  })
}
