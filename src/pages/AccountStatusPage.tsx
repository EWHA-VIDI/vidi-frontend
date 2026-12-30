import { Link, Navigate } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { useAccountStatus } from '@/features/auth/hooks/useAccountStatus'
import { getRoleDestination } from '@/features/auth/hooks/useLoginRedirectPath'
import { getApiError } from '@/lib/apiError'
import { formatKoreanDateTime } from '@/lib/date'
import { useAuthStore } from '@/stores/authStore'

const titles = {
  PENDING: '관리자 승인 대기 중',
  REJECTED: '가입 신청 반려',
  SUSPENDED: '계정 이용 정지',
} as const
type Inactive = keyof typeof titles
function date(value?: string | null) {
  return value ? formatKoreanDateTime(value).split(' ')[0] : '—'
}

function StatusDetails({ initial }: { initial: Inactive }) {
  const version = useAuthStore((s) => s.sessionVersion)
  const { data, isPending, isError, error, refetch } = useAccountStatus(version)
  const status = data && data.status !== 'ACTIVE' ? data.status : initial
  const facts =
    status === 'PENDING'
      ? [
          ['신청일', date(data?.appliedAt)],
          ['소속', data?.organization],
          ['제출 서류', data?.documentName],
        ]
      : status === 'REJECTED'
        ? [
            ['신청일', date(data?.appliedAt)],
            ['반려일', date(data?.rejectedAt)],
          ]
        : [
            ['승인일', date(data?.approvedAt)],
            ['정지일', date(data?.suspendedAt)],
          ]
  return (
    <AuthLayout>
      <h1 className="mb-5 text-[26px] font-semibold tracking-[-0.02em] text-[#1c1c1f]">
        {data?.status === 'ACTIVE' ? '가입 승인 완료' : titles[status]}
      </h1>
      {data?.status === 'ACTIVE' ? (
        <p>다시 로그인해 주세요.</p>
      ) : (
        <>
          {isPending && <p role="status">계정 정보를 불러오는 중입니다.</p>}
          {isError && (
            <p role="alert">
              {getApiError(error)?.message || '계정 정보를 불러오지 못했습니다.'}{' '}
              <button onClick={() => void refetch()} className="underline">
                다시 시도
              </button>
            </p>
          )}
          {data && (
            <>
              {status !== 'PENDING' && (
                <div className="mb-5 rounded-xl bg-zinc-100 p-[18px]">
                  <h2 className="mb-1 text-base font-semibold text-brand">
                    {status === 'REJECTED' ? '반려 사유' : '문의 방법'}
                  </h2>
                  <p className="whitespace-pre-wrap break-words text-zinc-700">
                    {status === 'REJECTED'
                      ? data.rejectReason || '등록된 반려 사유가 없습니다.'
                      : data.contact || '관리자에게 문의해 주세요.'}
                  </p>
                </div>
              )}
              <dl className="space-y-[10px] rounded-xl border border-line p-[18px] text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="shrink-0 text-ink-500">{label}</dt>
                    <dd className="break-all text-right font-medium">{value || '—'}</dd>
                  </div>
                ))}
              </dl>
              {status === 'REJECTED' && (
                <Link
                  to={ROUTES.signup}
                  state={{ reapply: true }}
                  className="mt-5 block rounded-xl bg-brand p-3 text-center font-semibold text-white"
                >
                  다시 신청하기
                </Link>
              )}
            </>
          )}
        </>
      )}
      <LogoutButton variant={status === 'REJECTED' ? 'text' : 'block'} />
    </AuthLayout>
  )
}

export function AccountStatusPage() {
  const ready = useAuthStore((s) => s.isInitialized)
  const role = useAuthStore((s) => s.role)
  const status = useAuthStore((s) => s.status)
  const token = useAuthStore((s) => s.accessToken)
  if (!ready) return null
  if (!token || !role || !status) return <Navigate replace to={ROUTES.login} />
  if (status === 'ACTIVE') return <Navigate replace to={getRoleDestination(role, ROUTES.home)} />
  return <StatusDetails initial={status} />
}
