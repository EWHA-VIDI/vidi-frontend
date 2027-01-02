import type { PropsWithChildren } from 'react'

export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <main className="flex min-h-dvh flex-col bg-white md:flex-row">
      <aside className="flex justify-between bg-brand px-6 py-5 text-white md:w-[38.89%] md:flex-col md:p-[5vw]">
        <span className="text-2xl font-bold tracking-wide">VIDI</span>
        <div className="hidden md:block">
          <p className="text-4xl font-bold leading-tight">
            후기인 척하는 Viral
            <br />
            VIDI는 봤어요
          </p>
          <p className="mt-[14px] text-base text-zinc-200">
            YouTube 댓글 기반 조직적 바이럴 탐지 및 조사 지원 도구
          </p>
        </div>
      </aside>
      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[420px]">{children}</div>
      </section>
    </main>
  )
}
