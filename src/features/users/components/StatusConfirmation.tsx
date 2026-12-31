import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import type { ManagedUser } from '@/features/users/api/users'

type Props = {
  user: ManagedUser
  pending: boolean
  error: Error | null
  onCancel: () => void
  onConfirm: () => void
}
export function StatusConfirmation({ user, pending, error, onCancel, onConfirm }: Props) {
  const suspend = user.status === 'ACTIVE'
  const action = suspend ? '정지' : '활성화'
  return (
    <Dialog
      open
      title={`${user.name}님의 계정을 ${action}하시겠습니까?`}
      description={
        error?.message ??
        (suspend
          ? '정지하면 기존 세션의 접근이 즉시 차단됩니다.'
          : '활성화하면 다시 로그인해 조사 기능을 사용할 수 있습니다.')
      }
      onClose={() => {
        if (!pending) onCancel()
      }}
      actions={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            취소
          </Button>
          <Button
            className={suspend ? 'bg-red-700 text-white' : 'bg-brand text-white'}
            onClick={onConfirm}
            disabled={pending}
          >
            {action}
          </Button>
        </>
      }
    />
  )
}
