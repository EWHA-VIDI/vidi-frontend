import { ChevronDown } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/lib/cn'

type FilterMenuProps = {
  /** 필터 이름. 스크린 리더와 열린 창의 제목에 쓴다 */
  name: string
  /** 버튼에 보이는 현재 조건 */
  label: string
  isActive: boolean
  /** 조건을 적용한 뒤 close로 닫는다 */
  children: (close: () => void) => ReactNode
}

/** 누르면 조건을 고르는 창이 열리는 필터 버튼. 바깥을 누르거나 Esc를 누르면 닫힌다. */
export function FilterMenu({ name, label, isActive, children }: FilterMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!isOpen) return
    const button = buttonRef.current
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      // 초점이 있던 창이 사라졌으면 버튼으로 돌려준다.
      if (document.activeElement === document.body) button?.focus()
    }
  }, [isOpen])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${name}: ${label}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-caption text-ink-700 hover:bg-subtle',
          'focus-visible:outline-2 focus-visible:outline-primary-600',
          isActive && 'border-brand font-medium text-brand',
        )}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="max-w-60 truncate">{label}</span>
        <ChevronDown aria-hidden className="size-3.5 shrink-0" />
      </button>
      {isOpen ? (
        <div
          id={panelId}
          role="dialog"
          aria-label={name}
          className="absolute top-full right-0 z-10 mt-2 w-72 rounded-xl border border-line bg-surface p-4 shadow-lg"
        >
          {children(() => setIsOpen(false))}
        </div>
      ) : null}
    </div>
  )
}
