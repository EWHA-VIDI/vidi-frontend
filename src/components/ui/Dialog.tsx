import { type ReactNode, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

type DialogProps = {
  open: boolean
  title: string
  description?: string
  /** 확정 요청이 실패한 이유. 버튼 바로 위에 보여 준다 */
  error?: string
  /** 아래쪽 버튼 영역. 열리면 data-initial-focus를 단 버튼, 없으면 첫 버튼에 포커스가 간다 */
  actions: ReactNode
  onClose: () => void
}

/** 되돌릴 수 없는 처리 전에 한 번 더 묻는 확인창. Esc와 배경 클릭으로 닫힌다. */
export function Dialog({ open, title, description, error, actions, onClose }: DialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // 부모가 매번 새 onClose를 넘겨도 포커스가 첫 버튼으로 다시 튀지 않도록 open만 의존한다.
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const panel = panelRef.current
    const initialFocus =
      panel?.querySelector<HTMLElement>('[data-initial-focus]') ??
      panel?.querySelector<HTMLElement>('button, a[href]')
    initialFocus?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      // 확인창이 열린 동안 Tab 포커스가 배경 입력으로 빠져나가지 않게 안에서 돌린다.
      const focusable = [
        ...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'),
      ]
      const first = focusable[0]
      const last = focusable.at(-1)
      if (!first || !last) {
        event.preventDefault()
        return
      }
      const isInside = panelRef.current.contains(document.activeElement)
      if (event.shiftKey && (document.activeElement === first || !isInside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !isInside)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-6">
      <div aria-hidden className="absolute inset-0" onClick={onClose} />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="relative flex w-110 flex-col gap-3 rounded-modal bg-surface px-7 pt-7 pb-6"
      >
        <h2 id={titleId} className="text-section leading-[27px] font-bold text-ink-900">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="text-caption leading-[21px] text-ink-500">
            {description}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-caption text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex items-start gap-2 pt-2 *:flex-1">{actions}</div>
      </div>
    </div>,
    document.body,
  )
}
