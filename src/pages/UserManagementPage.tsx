import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import {
  changeStatus,
  type ManagedUser,
  type Role,
  userListKey,
  type UserStatus,
  useUsers,
} from '@/features/users/api/users'
import { StatusConfirmation } from '@/features/users/components/StatusConfirmation'
import { formatKoreanDateTime } from '@/lib/date'

const tabs = [
  { value: '', label: '전체' },
  { value: 'ACTIVE', label: '활성' },
  { value: 'SUSPENDED', label: '정지' },
] as const
export function UserManagementPage() {
  const [role, setRole] = useState<Role | ''>('')
  const [status, setStatus] = useState<UserStatus | ''>('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<ManagedUser | null>(null)
  const cache = useQueryClient()
  const users = useUsers(role, status, page)
  const mutation = useMutation({
    mutationFn: changeStatus,
    onSuccess: async () => {
      if (status && users.data?.content.length === 1 && page > 0) setPage(page - 1)
      await cache.invalidateQueries({ queryKey: userListKey })
      setSelected(null)
    },
  })
  return (
    <>
      <PageHeader title="사용자 관리" />
      <div className="mb-5 flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <Button
              key={t.label}
              aria-pressed={t.value === status}
              variant={t.value === status ? 'ink' : 'secondary'}
              onClick={() => {
                setStatus(t.value)
                setPage(0)
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>
        <Select
          aria-label="역할"
          value={role}
          options={[
            { value: '', label: '역할 전체' },
            { value: 'ADMIN', label: '관리자' },
            { value: 'INVESTIGATOR', label: '조사관' },
          ]}
          onChange={(e) => {
            setRole(e.target.value as Role | '')
            setPage(0)
          }}
        />
      </div>
      {users.isPending ? (
        <p>사용자를 불러오는 중입니다.</p>
      ) : users.isError ? (
        <p role="alert">
          사용자 목록을 불러오지 못했습니다.{' '}
          <button onClick={() => void users.refetch()}>다시 시도</button>
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="h-[52px] bg-canvas">
                <tr>
                  {['이름 / 소속 기관', '이메일', '최근 접속', '계정 상태', ''].map((s) => (
                    <th key={s} className="p-4">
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
                    <td>{u.email}</td>
                    <td>
                      {u.lastLoginAt ? formatKoreanDateTime(u.lastLoginAt).split(' ')[0] : '—'}
                    </td>
                    <td>
                      <Badge>{u.status === 'ACTIVE' ? '활성' : '정지'}</Badge>
                    </td>
                    <td>
                      {u.role === 'INVESTIGATOR' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            mutation.reset()
                            setSelected(u)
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
          <nav aria-label="페이지 이동" className="mt-5 flex justify-center gap-4">
            <button disabled={page === 0} onClick={() => setPage(page - 1)}>
              이전
            </button>
            {page + 1}
            <button disabled={!users.data.hasNext} onClick={() => setPage(page + 1)}>
              다음
            </button>
          </nav>
        </>
      )}
      {selected && (
        <StatusConfirmation
          user={selected}
          pending={mutation.isPending}
          error={mutation.error}
          onCancel={() => setSelected(null)}
          onConfirm={() => mutation.mutate(selected)}
        />
      )}
    </>
  )
}
