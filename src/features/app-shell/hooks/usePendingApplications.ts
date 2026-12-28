// TODO(가입 심사 API): 대기 중인 가입 신청이 있는지 조회하는 orval Query 훅으로 바꾼다. 지금은 피그마처럼 대기가 있다고 둔다.
export function usePendingApplications() {
  return { hasPending: true }
}
