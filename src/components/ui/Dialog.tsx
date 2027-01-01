import { type ReactNode, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

type DialogProps = {
  open: boolean
  title: string
  description?: string
  error?: ReactNode
  /** 아래쪽 버튼 영역. 버튼은 같은 너비로 나란히 놓인다 */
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
    function keepFocus() {
      if (!panel) return
      const active = document.activeElement
      if (
        !panel.contains(active) ||
        (active instanceof HTMLElement && active.matches(':disabled'))
      ) {
        const first = panel.querySelector<HTMLElement>('button:not([disabled]), a[href]')
        ;(first ?? panel).focus()
      }
    }
    keepFocus()
    const observer = new MutationObserver(keepFocus)
    if (panel)
      observer.observe(panel, { attributes: true, attributeFilter: ['disabled'], subtree: true })
    document.addEventListener('focusin', keepFocus)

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
        panelRef.current.focus()
        return
      }
      const isInside = focusable.includes(document.activeElement as HTMLElement)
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
      observer.disconnect()
      document.removeEventListener('focusin', keepFocus)
      if (previous instanceof HTMLElement && previous.isConnected) {
        if (!previous.matches(':disabled')) previous.focus()
        else
          previous
            .closest('main')
            ?.querySelector<HTMLElement>('a[href], button:not([disabled])')
            ?.focus()
      }
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-6">
      <div aria-hidden className="absolute inset-0" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="relative flex max-h-[calc(100dvh-3rem)] w-110 max-w-full flex-col gap-3 rounded-modal bg-surface px-7 pt-7 pb-6"
      >
        <h2 id={titleId} className="shrink-0 text-section font-bold text-ink-900">
          {title}
        </h2>
        {description ? (
          <p
            id={descriptionId}
            className="min-h-0 overflow-y-auto break-words whitespace-pre-wrap text-caption leading-relaxed text-ink-500"
          >
            {description}
          </p>
        ) : null}
        {error && (
          <div role="alert" className="text-caption text-danger">
            {error}
          </div>
        )}
        <div className="flex shrink-0 gap-2 pt-2 *:flex-1">{actions}</div>
      </div>
    </div>,
    document.body,
  )
}
