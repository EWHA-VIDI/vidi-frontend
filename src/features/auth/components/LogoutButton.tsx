import { useState } from 'react'

import { logout } from '@/api/authSession'

export function LogoutButton() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  async function handleLogout() {
    setPending(true)
    setFailed(false)
    try {
      await logout()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="mt-8">
      <button
        type="button"
        disabled={pending}
        onClick={handleLogout}
        className="rounded-lg border border-line bg-white px-5 py-3 font-semibold text-primary-700 hover:bg-primary-100"
      >
        {pending ? '로그아웃 중…' : '로그아웃'}
      </button>
      {failed && (
        <p className="mt-3 text-danger" role="alert">
          로그아웃하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
    </div>
  )
}
