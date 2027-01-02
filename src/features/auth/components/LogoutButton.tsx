import { useState } from 'react'

import { logout } from '@/api/authSession'
import { Button } from '@/components/ui/Button'
import { getAuthError } from '@/lib/authError'

export function LogoutButton() {
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<ReturnType<typeof getAuthError>>()
  async function handleLogout() {
    setPending(true)
    setFailure(undefined)
    try {
      await logout()
    } catch (error) {
      const failure = getAuthError(error, '로그아웃하지 못했습니다. 다시 시도해 주세요.')
      if (!failure.system) setFailure(failure)
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="mt-8">
      <Button
        variant="secondary"
        type="button"
        disabled={pending}
        onClick={handleLogout}
        className="rounded-lg border border-line bg-surface px-5 py-3 font-semibold text-primary-700 hover:bg-primary-100"
      >
        {pending ? '로그아웃 중…' : '로그아웃'}
      </Button>
      {failure && (
        <p className="mt-3 text-danger" role="alert">
          {failure.message}
          {failure.traceId && <small className="block">문의 번호 {failure.traceId}</small>}
        </p>
      )}
    </div>
  )
}
