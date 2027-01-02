import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { changeStatus, type StatusChange, userListKey, useUsers } from '@/features/users/api/users'
import { StatusConfirmation } from '@/features/users/components/StatusConfirmation'
import { getApiError } from '@/lib/apiError'
import { formatKoreanDateTime } from '@/lib/date'

const tabs = [
  { value: '', label: '전체' },
  { value: 'ACTIVE', label: '활성' },
  { value: 'SUSPENDED', label: '정지' },
] as const
export function UserManagementPage() {
  const [params, setParams] = useSearchParams()
  const r = params.get('role'),
    t = params.get('status'),
    n = Number(params.get('page'))
  const role = r === 'ADMIN' || r === 'INVESTIGATOR' ? r : ''
  const status = t === 'ACTIVE' || t === 'SUSPENDED' ? t : ''
  const page = Number.isSafeInteger(n) && n >= 0 ? n : 0
  const setPage = (page: number) => setParams({ role, status, page: String(page) })
  const [selected, setSelected] = useState<StatusChange | null>(null)
  const cache = useQueryClient()
  const users = useUsers(role, status, page)
  const lastPage = Math.max((users.data?.totalPages ?? 0) - 1, 0)
  useEffect(() => {
    if (users.isSuccess && page > lastPage)
      setParams({ role, status, page: String(lastPage) }, { replace: true })
  }, [users.isSuccess, page, lastPage, role, status, setParams])
  const selectedUser = users.data?.content.find((user) => user.memberId === selected?.memberId)
  if (selected && users.isSuccess && !selectedUser) setSelected(null)
  const mutation = useMutation({
    networkMode: 'always',
    mutationFn: changeStatus,
    onSuccess: () => setSelected(null),
    onSettled: () => {
      void cache.invalidateQueries({ queryKey: userListKey })
    },
  })
  const waiting = users.isFetching || users.fetchStatus === 'paused'
  return (
    <>
      <PageHeader title="사용자 관리" />
      <FilterTabs
        label="사용자 상태"
        options={tabs}
        value={status}
        onChange={(value) => setParams({ role, status: value, page: '0' })}
        trailing={
          <Select
            aria-label="역할"
            value={role}
            options={[
              { value: '', label: '역할 전체' },
              { value: 'ADMIN', label: '관리자' },
              { value: 'INVESTIGATOR', label: '조사관' },
            ]}
            onChange={(e) => {
              setParams({ role: e.target.value, status, page: '0' })
            }}
          />
        }
      />
      {!selected && mutation.error && (
        <p role="alert">
          {getApiError(mutation.error)?.message ??
            '계정 상태를 변경하지 못했습니다. 목록을 확인한 뒤 다시 시도해 주세요.'}
          {getApiError(mutation.error)?.traceId && (
            <small className="block">문의 번호 {getApiError(mutation.error)?.traceId}</small>
          )}
        </p>
      )}
      {users.fetchStatus === 'paused' && (
        <p role="status">
          연결을 기다리고 있습니다. 최신 목록을 확인한 뒤 계정 상태를 변경해 주세요.
        </p>
      )}
      {users.isPending ? (
        <p>사용자를 불러오는 중입니다.</p>
      ) : users.isError ? (
        <p role="alert">
          {getApiError(users.error)?.message ?? '사용자 목록을 불러오지 못했습니다.'}{' '}
          <button onClick={() => void users.refetch()}>다시 시도</button>
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="h-[52px] border-b border-line bg-surface text-ink-500">
                <tr>
                  {['이름 / 소속 기관', '이메일', '최근 접속', '계정 상태', ''].map((s) => (
                    <th key={s} className="p-4 font-normal">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.data.content.map((u) => (
                  <tr key={u.memberId} className="h-[77px] border-b border-line">
                    <td className="p-4">
                      <strong>{u.name}</strong>
                      <p className="text-caption">{u.organization}</p>
                    </td>
                    <td className="px-4">{u.email}</td>
                    <td className="px-4">
                      {u.lastLoginAt ? formatKoreanDateTime(u.lastLoginAt).split(' ')[0] : '—'}
                    </td>
                    <td className="px-4">
                      <span className={u.status === 'ACTIVE' ? 'text-brand' : 'text-ink-500'}>
                        {u.status === 'ACTIVE' ? '활성' : '정지'}
                      </span>
                    </td>
                    <td className="px-4">
                      {u.role === 'INVESTIGATOR' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className={u.status === 'ACTIVE' ? 'text-danger' : 'text-brand'}
                          disabled={waiting || mutation.isPending}
                          onClick={() => {
                            mutation.reset()
                            setSelected({
                              memberId: u.memberId,
                              status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                            })
                          }}
                        >
                          {u.status === 'ACTIVE' ? '정지' : '활성화'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!users.data.content.length && <p className="py-6">해당하는 사용자가 없습니다.</p>}
          <Pagination
            page={page + 1}
            totalPages={users.data.totalPages}
            onChange={(value) => setPage(value - 1)}
          />
        </>
      )}
      {selected && selectedUser && !users.isError && (
        <StatusConfirmation
          user={selectedUser}
          targetStatus={selected.status}
          disabled={waiting}
          pending={mutation.isPending}
          error={mutation.error}
          onCancel={() => {
            setSelected(null)
            mutation.reset()
          }}
          onConfirm={() => mutation.mutate(selected)}
        />
      )}
    </>
  )
}
