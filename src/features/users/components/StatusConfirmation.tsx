import { useEffect, useRef } from 'react'

import { Button } from '@/components/ui/Button'
import type { ManagedUser } from '@/features/users/api/users'

type Props = {
  user: ManagedUser
  pending: boolean
  error: Error | null
  onCancel: () => void
  onConfirm: () => void
}
export function StatusConfirmation({ user, pending, error, onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  const action = user.status === 'ACTIVE' ? '정지' : '활성화'
  return (
    <dialog
      ref={ref}
      aria-labelledby="action-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!pending) onCancel()
      }}
      className="m-auto w-full max-w-sm rounded-lg p-6 backdrop:bg-black/40"
    >
      <h2 id="action-title" className="text-xl font-semibold">
        계정 {action}
      </h2>
      <p className="my-4">
        {user.name}님의 계정을 {action}하시겠습니까?
      </p>
      {error && <p role="alert">{error.message}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          취소
        </Button>
        <Button onClick={onConfirm} disabled={pending}>
          {action}
        </Button>
      </div>
    </dialog>
  )
}
