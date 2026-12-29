// TODO(VIDI-134): 군집에서 찾은 표현과 참고 조항, 공통 법령을 이 영역에 넣는다.
export function RelatedLawPanel() {
  return (
    <section
      aria-labelledby="related-law-title"
      className="flex flex-col gap-3 rounded-2xl bg-canvas px-5 pt-5 pb-4.5"
    >
      <h2 id="related-law-title" className="text-[0.9375rem] leading-normal font-semibold">
        관련 법령
      </h2>
      <p className="text-caption text-ink-500">관련 법령을 준비하고 있습니다.</p>
    </section>
  )
}
