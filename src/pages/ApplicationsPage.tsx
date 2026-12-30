import { useState } from 'react'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import { statusLabels, useApplications } from '@/features/applications/api/applications'
import { formatKoreanDateTime } from '@/lib/date'

export function ApplicationsPage() {
  const [status, setStatus] = useState<keyof typeof statusLabels>('PENDING')
  const [page, setPage] = useState(0)
  const query = useApplications(status, page)
  return (
    <>
      <PageHeader title="가입 심사" />
      <div className="mb-5 flex gap-2">
        {(Object.keys(statusLabels) as (keyof typeof statusLabels)[]).map((s) => (
          <Button
            key={s}
            variant={s === status ? 'ink' : 'secondary'}
            aria-pressed={s === status}
            onClick={() => {
              setPage(0)
              setStatus(s)
            }}
          >
            {s === 'PENDING' ? '대기' : statusLabels[s]}
          </Button>
        ))}
      </div>
      {query.isPending ? (
        <p>목록을 불러오는 중입니다.</p>
      ) : query.isError ? (
        <p role="alert">
          신청 목록을 불러오지 못했습니다.{' '}
          <button onClick={() => void query.refetch()}>다시 시도</button>
        </p>
      ) : (
        <>
          <table className="w-full text-left">
            <thead className="h-[52px] bg-canvas">
              <tr>
                {['이름 / 소속 기관', '신청일', '상태'].map((t) => (
                  <th key={t} className="p-4">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {query.data.content.map((row) => (
                <tr key={row.applicationId} className="h-[77px] border-b border-line">
                  <td className="p-4">
                    <Link
                      className="font-semibold hover:underline"
                      to={`${ROUTES.adminApplications}/${row.applicationId}`}
                    >
                      {row.name}
                    </Link>
                    <p className="text-caption">{row.organization}</p>
                  </td>
                  <td>{formatKoreanDateTime(row.appliedAt).split(' ')[0]}</td>
                  <td>
                    <Badge>{statusLabels[row.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!query.data.content.length && <p className="py-6">해당 상태의 가입 신청이 없습니다.</p>}
          <nav aria-label="페이지 이동" className="mt-5 flex justify-center gap-4">
            <button disabled={!page} onClick={() => setPage(page - 1)}>
              이전
            </button>
            {page + 1}
            <button disabled={!query.data.hasNext} onClick={() => setPage(page + 1)}>
              다음
            </button>
          </nav>
        </>
      )}
    </>
  )
}
