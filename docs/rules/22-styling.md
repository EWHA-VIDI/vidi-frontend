# 스타일

담당: 김미리

## 규칙

- 스타일은 Tailwind 클래스로 쓴다.
- 색, 글자 크기는 `src/styles/globals.css`의 토큰 클래스만 쓴다. 토큰은 피그마 VIDI 파일의 `삼초컷/Color`, `VIDI/Type` 변수와 같은 값이다.

| 용도      | 클래스                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| 배경      | `bg-canvas`, `bg-surface`, `bg-subtle`                                                                      |
| 브랜드    | `bg-brand`, `text-brand` (로고, 사이드바 선택 메뉴, 로그인 패널)                                            |
| 주색      | `primary-50` ~ `primary-700`, 그 위 글자는 `text-on-primary`                                                |
| 글자      | `text-ink-900`(본문), `text-ink-700`, `text-ink-500`(보조), `text-ink-400`                                  |
| 선        | `border-line`, `border-line-strong`(입력 테두리)                                                            |
| 의심 수준 | `risk-high`, `risk-mid`, `risk-low`와 각각의 `-bg`, `-strong`                                               |
| 오류      | `text-danger`, `border-danger-line`, `bg-danger-soft`                                                       |
| 글자 크기 | `text-caption`, `text-body`, `text-section`, `text-heading`, `text-title`, `text-number-s`, `text-number-l` |

- 조건에 따라 클래스를 붙일 때는 `cn()`(`@/lib/cn`)을 쓴다. `cn`은 겹치는 클래스 중 뒤의 값을 남긴다.
- 공통 컴포넌트는 `className`을 받아 `cn()`의 마지막 인자로 넘긴다. 화면에서 바깥 여백·폭 정도만 덧붙인다.
- 모서리는 입력·버튼 `rounded-sm`(4px), 메뉴 `rounded-[10px]`, 카드 `rounded-xl`(12px)을 쓴다.
- 간격은 Tailwind 기본 간격(4px 단위)을 쓴다.
- 데스크톱(1024px 이상)을 기준으로 만든다. 그보다 좁은 화면은 깨지지 않을 정도만 맞춘다.
- 다크 모드는 지원하지 않는다 (`color-scheme: light`).
- 포커스 표시는 `focus-visible:outline-2 focus-visible:outline-primary-600`으로 통일한다.
- 토큰을 추가하거나 바꿀 때는 피그마 변수와 `globals.css`를 함께 바꾸고, 글자 크기를 추가하면 `lib/cn.ts`의 목록에도 넣는다.

## 하지 않는 것

- `#6544e8`, `text-[15px]`처럼 토큰에 없는 값을 직접 쓰지 않는다.
- Tailwind 기본 색(`text-gray-500`, `bg-red-50`)을 쓰지 않는다.
- `style` 속성으로 색과 크기를 정하지 않는다. 차트처럼 값이 계산되는 경우에만 `var(--color-...)`를 쓴다.
- 문자열 더하기나 템플릿 문자열로 클래스를 조합하지 않는다.
- `!important`(`!` 접두어)로 공통 컴포넌트 스타일을 덮지 않는다.
- 별도 CSS 파일을 만들지 않는다.

## 예시

```tsx
<NavLink
  className={({ isActive }) =>
    cn(
      'flex h-10 items-center gap-2.5 rounded-[10px] px-3 text-body font-medium text-ink-700',
      isActive && 'bg-brand font-semibold text-on-primary',
    )
  }
/>
```

토큰 확인 화면: 개발 서버에서 `/dev/ui`, 레이아웃 확인 화면: `/dev/layout`
