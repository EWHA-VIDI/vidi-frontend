import { useState } from 'react'

import { logout } from '@/api/authSession'
import { Button } from '@/components/ui/Button'
import { getAuthError } from '@/lib/authError'

export function LogoutButton({ variant = 'default' }: { variant?: 'default' | 'block' | 'text' }) {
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
    <div className={variant === 'default' ? 'mt-8' : 'mt-[18px] text-center'}>
      <Button
        variant="secondary"
        type="button"
        disabled={pending}
        onClick={handleLogout}
        className={
          variant === 'block'
            ? 'w-full'
            : variant === 'text'
              ? 'border-0 bg-transparent underline'
              : undefined
        }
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
