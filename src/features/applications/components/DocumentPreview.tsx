import { useEffect, useState } from 'react'

import { apiClient } from '@/api/client'
import { getApiError } from '@/lib/apiError'

export function DocumentPreview({
  id,
  onReady,
}: {
  id: number
  onReady: (ready: boolean) => void
}) {
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    onReady(false)
    const controller = new AbortController()
    let objectUrl = ''
    apiClient
      .get<Blob>(`/api/admin/applications/${id}/document`, {
        responseType: 'blob',
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        if (data.type !== 'application/pdf') throw new Error('PDF 형식 오류')
        objectUrl = URL.createObjectURL(data)
        setUrl(objectUrl)
        onReady(true)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setFailed(getApiError(error)?.message ?? '서류를 불러오지 못했습니다.')
      })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [id, attempt, onReady])
  return (
    <section className="min-w-0">
      <header className="mb-4 flex justify-between">
        <h2 className="font-semibold">소속 확인 서류</h2>
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer">
            새 창에서 열기
          </a>
        )}
      </header>
      {url ? (
        <object
          type="application/pdf"
          data={url}
          aria-label="소속 확인 서류"
          className="aspect-square w-full rounded-lg border border-line"
        >
          <a href={url} target="_blank" rel="noreferrer">
            PDF 열기
          </a>
        </object>
      ) : failed ? (
        <p role="alert">
          {failed}{' '}
          <button
            onClick={() => {
              setFailed('')
              setAttempt((a) => a + 1)
            }}
          >
            다시 시도
          </button>
        </p>
      ) : (
        <p role="status">서류를 불러오는 중입니다.</p>
      )}
    </section>
  )
}
