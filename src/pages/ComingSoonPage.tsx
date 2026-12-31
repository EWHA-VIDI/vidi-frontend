import { PageHeader } from '@/components/layout/PageHeader'

type ComingSoonPageProps = {
  title: string
}

/** 레이아웃 메뉴를 먼저 연결하고, 화면이 구현되면 실제 페이지로 바꾼다. */
export function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <>
      <PageHeader title={title} />
      <p className="text-body text-ink-500">화면을 준비하고 있습니다.</p>
    </>
  )
}
