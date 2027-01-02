import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { Pagination } from '@/components/ui/Pagination'
import { ROUTES } from '@/constants/routes'
import { statusLabels, useApplications } from '@/features/applications/api/applications'
import { getApiError } from '@/lib/apiError'
import { formatKoreanDateTime } from '@/lib/date'

export function ApplicationsPage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('status')
  const status = tab === 'APPROVED' || tab === 'REJECTED' ? tab : 'PENDING'
  const numeric = Number(params.get('page'))
  const page = Number.isSafeInteger(numeric) && numeric >= 0 ? numeric : 0
  const setPage = (value: number) => setParams({ status, page: String(value) })
  const query = useApplications(status, page)
  const lastPage = Math.max((query.data?.totalPages ?? 0) - 1, 0)
  useEffect(() => {
    if (query.isSuccess && page > lastPage)
      setParams({ status, page: String(lastPage) }, { replace: true })
  }, [query.isSuccess, page, lastPage, status, setParams])
  return (
    <>
      <PageHeader title="가입 심사" />
      <FilterTabs
        label="가입 심사 상태"
        options={[
          { value: 'PENDING', label: '대기' },
          { value: 'APPROVED', label: '승인' },
          { value: 'REJECTED', label: '반려' },
        ]}
        value={status}
        onChange={(value) => setParams({ status: value, page: '0' })}
      />
      {query.isPending ? (
        <p>목록을 불러오는 중입니다.</p>
      ) : query.isError ? (
        <p role="alert">
          {getApiError(query.error)?.message ?? '신청 목록을 불러오지 못했습니다.'}{' '}
          <button onClick={() => void query.refetch()}>다시 시도</button>
        </p>
      ) : (
        <>
          <table className="w-full text-left">
            <thead className="h-[52px] border-b border-line bg-white text-ink-500">
              <tr>
                {['이름 / 소속 기관', '신청일', '상태', '상세'].map((t) => (
                  <th key={t} className="p-4 font-normal">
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
                      to={`${ROUTES.adminApplications}/${row.applicationId}?${params.toString()}`}
                    >
                      {row.name}
                    </Link>
                    <p className="text-caption">{row.organization}</p>
                  </td>
                  <td className="px-4">{formatKoreanDateTime(row.appliedAt).split(' ')[0]}</td>
                  <td className="px-4">
                    <span className="text-brand">{statusLabels[row.status]}</span>
                  </td>
                  <td>
                    <Link
                      aria-label={`${row.name} 신청 상세`}
                      to={`${ROUTES.adminApplications}/${row.applicationId}?${params.toString()}`}
                    >
                      ›
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!query.data.content.length && <p className="py-6">해당 상태의 가입 신청이 없습니다.</p>}
          <Pagination
            page={page + 1}
            totalPages={query.data.totalPages}
            onChange={(value) => setPage(value - 1)}
          />
        </>
      )}
    </>
  )
}
