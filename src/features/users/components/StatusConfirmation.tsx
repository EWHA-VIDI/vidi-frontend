import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import type { ManagedUser, UserStatus } from '@/features/users/api/users'

type Props = {
  user: ManagedUser
  targetStatus: UserStatus
  disabled: boolean
  pending: boolean
  error: Error | null
  onCancel: () => void
  onConfirm: () => void
}
export function StatusConfirmation({
  user,
  targetStatus,
  disabled,
  pending,
  error,
  onCancel,
  onConfirm,
}: Props) {
  const suspend = targetStatus === 'SUSPENDED'
  const action = suspend ? '정지' : '활성화'
  return (
    <Dialog
      open
      title={`${user.name}님의 계정을 ${action}하시겠습니까?`}
      description={
        suspend
          ? '정지하면 기존 세션의 접근이 즉시 차단됩니다.'
          : '활성화하면 다시 로그인해 조사 기능을 사용할 수 있습니다.'
      }
      error={error?.message}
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
            disabled={pending || disabled}
          >
            {action}
          </Button>
        </>
      }
    />
  )
}
