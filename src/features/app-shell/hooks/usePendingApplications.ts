// TODO(가입 심사 API): 대기 중인 가입 신청이 있는지 조회하는 orval Query 훅으로 바꾼다. 그 전까지는 점을 표시하지 않는다.
export function usePendingApplications() {
  return { hasPending: false }
}
