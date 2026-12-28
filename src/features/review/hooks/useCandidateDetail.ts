import { getMockCandidateDetail } from '@/features/review/mocks/candidateDetails'

// TODO(VIDI-111): 상세 API의 orval Query 훅으로 바꾼다.
export function useCandidateDetail(candidateId: number) {
  return { candidate: getMockCandidateDetail(candidateId) }
}
