import { useState } from 'react'

import { logout } from '@/api/authSession'
import { getAuthError } from '@/features/auth/api/authError'

export function LogoutButton({ variant = 'default' }: { variant?: 'default' | 'block' | 'text' }) {
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<ReturnType<typeof getAuthError>>()
  async function handleLogout() {
    setPending(true)
    setFailure(undefined)
    try {
      await logout()
    } catch (error) {
      setFailure(getAuthError(error, '로그아웃하지 못했습니다. 다시 시도해 주세요.'))
    } finally {
      setPending(false)
    }
  }
  return (
    <div className={variant === 'default' ? 'mt-8' : 'mt-[18px] text-center'}>
      <button
        type="button"
        disabled={pending}
        onClick={handleLogout}
        className={
          variant === 'text'
            ? 'text-sm text-zinc-600 underline'
            : `rounded-xl border border-line bg-white px-5 py-3 font-semibold text-brand hover:bg-primary-100 ${variant === 'block' ? 'w-full' : ''}`
        }
      >
        {pending ? '로그아웃 중…' : '로그아웃'}
      </button>
      {failure && (
        <p className="mt-3 text-danger" role="alert">
          {failure.message}
          {failure.traceId && <small className="block">문의 번호 {failure.traceId}</small>}
        </p>
      )}
    </div>
  )
}
