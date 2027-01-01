import { useCallback } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router-dom'

import { useAuthStore } from '@/stores/authStore'

/** 작성 중이면 다른 화면으로 옮기기 전에 멈춘다. 새로고침과 탭 닫기는 브라우저 기본 확인창으로 막는다. */
export function useLeaveGuard(isDirty: boolean) {
  useBeforeUnload(
    useCallback(
      (event) => {
        if (isDirty) event.preventDefault()
      },
      [isDirty],
    ),
  )

  return useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      currentLocation.pathname !== nextLocation.pathname &&
      // 로그아웃했거나 세션이 끝났으면 로그인 화면으로 가는 것을 막지 않는다.
      useAuthStore.getState().accessToken !== null,
  )
}
