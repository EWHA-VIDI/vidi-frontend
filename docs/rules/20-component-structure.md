# 컴포넌트 구조

담당: 김미리

## 규칙

- 화면은 `components/layout`의 `AppLayout`, `Sidebar`, `PageHeader`로 뼈대를 만든다.
- 버튼, 입력, 선택, 배지는 `components/ui`의 공통 컴포넌트를 쓴다.
- 폼 입력은 `components/form`의 `Form*` 컴포넌트를 쓴다. 자세한 방법은 [폼](23-forms.md)을 따른다.
- 공통 컴포넌트의 Props는 HTML 요소의 Props(`ComponentProps<'button'>` 등)를 확장해 `className`, `disabled`, `aria-*`를 그대로 받는다.
- 모양 차이는 `variant`, `size`, `tone` 같은 Props로 표현하고, 값 목록은 컴포넌트 파일 안의 상수 객체로 둔다.
- 컴포넌트 하나는 파일 하나에 두고, 컴포넌트가 아닌 함수와 상수는 별도 `.ts` 파일로 뺀다 (react-refresh 규칙).
- 서버 데이터는 화면 컴포넌트에서 훅으로 받고, 공통 컴포넌트에는 Props로만 넘긴다.

## 하지 않는 것

- 공통 컴포넌트와 같은 역할의 요소를 화면에서 `<button className="...">`처럼 다시 만들지 않는다.
- 공통 컴포넌트 안에서 API를 호출하거나 스토어를 읽지 않는다.
- 한 화면에서만 쓰는 컴포넌트를 `components`에 두지 않는다.

## 예시

```tsx
<PageHeader
  title="탐지 후보"
  description="점수가 높은 순서로 정렬했습니다."
  actions={<Button variant="secondary">필터</Button>}
/>
```
