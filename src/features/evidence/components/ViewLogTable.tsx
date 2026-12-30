import { EVIDENCE_VIEW_LABEL } from '@/features/evidence/constants/evidenceViewLog'
import type { EvidenceViewLog } from '@/features/evidence/types/evidenceViewLog'
import { formatKoreanDateTime } from '@/lib/date'

type ViewLogTableProps = {
  logs: readonly EvidenceViewLog[]
}

export function ViewLogTable({ logs }: ViewLogTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-body leading-[1.2]">
      <thead>
        <tr className="border-b border-line text-ink-500">
          <th scope="col" className="px-4 py-3 font-normal">
            열람자
          </th>
          <th scope="col" className="w-[31%] py-3 font-normal">
            열람 증거
          </th>
          <th scope="col" className="w-50 py-3 font-normal">
            열람 시각
          </th>
          <th scope="col" className="w-31.5 py-3 font-normal">
            열람 화면
          </th>
        </tr>
      </thead>
      <tbody>
        {logs.map((log) => (
          <tr key={log.viewLogId} className="border-b border-line text-ink-900 last:border-b-0">
            <td className="px-4 py-5 font-medium">{log.viewerName}</td>
            <td className="py-5 pr-4">
              {log.productName} 군집 #{log.candidateId}
            </td>
            <td className="py-5">{formatKoreanDateTime(log.viewedAt)}</td>
            <td className="py-5">{EVIDENCE_VIEW_LABEL[log.view]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
