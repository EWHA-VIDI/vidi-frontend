const COLOR_GROUPS = [
  { title: '배경', tokens: ['canvas', 'surface', 'subtle'] },
  {
    title: '브랜드·주색',
    tokens: [
      'brand',
      'primary-50',
      'primary-100',
      'primary-200',
      'primary-400',
      'primary-500',
      'primary-600',
      'primary-700',
    ],
  },
  { title: '글자·선', tokens: ['ink-900', 'ink-700', 'ink-500', 'ink-400', 'line', 'line-strong'] },
  {
    title: '의심 수준',
    tokens: [
      'risk-high',
      'risk-high-bg',
      'risk-high-strong',
      'risk-mid',
      'risk-mid-bg',
      'risk-mid-strong',
      'risk-low',
      'risk-low-bg',
      'risk-low-strong',
    ],
  },
  {
    title: '신호·오류',
    tokens: ['signal-sentence', 'signal-time', 'danger', 'danger-line', 'danger-soft'],
  },
] as const

const TEXT_SAMPLES = [
  { token: 'number-l', className: 'text-number-l font-semibold' },
  { token: 'number-s', className: 'text-number-s font-semibold' },
  { token: 'title', className: 'text-title font-bold' },
  { token: 'heading', className: 'text-heading font-bold' },
  { token: 'section', className: 'text-section font-semibold' },
  { token: 'body', className: 'text-body' },
  { token: 'caption', className: 'text-caption text-ink-500' },
] as const

export function DevUiPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-10 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-caption font-semibold text-primary-600">개발용 화면</p>
        <h1 className="text-title font-bold">VIDI 디자인 토큰</h1>
        <p className="text-ink-700">
          피그마 변수와 같은 값인지 확인하는 화면입니다. 배포 빌드에는 포함되지 않습니다.
        </p>
      </header>

      {COLOR_GROUPS.map((group) => (
        <section key={group.title} className="flex flex-col gap-4">
          <h2 className="text-heading font-bold">{group.title}</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {group.tokens.map((token) => (
              <li key={token} className="overflow-hidden rounded-xl border border-line bg-surface">
                <div
                  className="h-16 border-b border-line"
                  style={{ background: `var(--color-${token})` }}
                />
                <p className="px-3 py-2 text-caption text-ink-700">{token}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="flex flex-col gap-4">
        <h2 className="text-heading font-bold">글자</h2>
        <ul className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-6">
          {TEXT_SAMPLES.map((sample) => (
            <li key={sample.token} className="flex items-baseline gap-6">
              <span className="w-24 shrink-0 text-caption text-ink-500">{sample.token}</span>
              <span className={sample.className}>후기인 척하는 바이럴, VIDI는 봤어요 128</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
