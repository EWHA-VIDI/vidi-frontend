import { useRef, useState } from 'react'

import { logout } from '@/api/authSession'
import { getAuthError } from '@/lib/authError'

export function useSidebarLogout() {
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function signOut() {
    if (busy.current) return
    busy.current = true
    setPending(true)
    setError('')
    try {
      await logout()
    } catch (e) {
      const failure = getAuthError(e, '로그아웃하지 못했습니다. 다시 시도해 주세요.')
      if (!failure.system) setError(failure.message)
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  return { signOut, error, pending }
}
