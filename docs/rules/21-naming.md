# 이름 규칙

담당: 김미리

## 규칙

- 컴포넌트와 컴포넌트 파일은 PascalCase로 같게 짓는다. 예: `Sidebar.tsx` → `export function Sidebar`
- 화면 컴포넌트는 `XxxPage`로 짓고 `pages`에 둔다.
- 훅은 `useXxx`로 짓고 파일 이름도 같게 한다. 예: `useFormField.ts`
- 함수·상수 파일은 camelCase로 짓는다. 예: `cn.ts`, `fieldIds.ts`, `controlClass.ts`
- zod 스키마는 `xxxSchema`, 추론한 타입은 `XxxFormValues`로 짓는다.
- Props 타입은 `컴포넌트이름Props`로 짓고 같은 파일에 둔다.
- 모양 선택용 상수 객체는 `VARIANT_CLASS`, `SIZE_CLASS`, `TONE_CLASS`처럼 대문자 snake_case로 짓는다.
- 이벤트 Props는 `onXxx`, 이벤트를 처리하는 함수는 `handleXxx`로 짓는다.
- boolean 값은 `is`, `has`, `can`으로 시작한다. HTML 속성과 같은 이름(`disabled`, `required`)은 그대로 쓴다.
- 테스트 파일은 대상 파일 옆에 `대상.test.ts(x)`로 둔다.
- 폴더 이름은 kebab-case로 짓는다.

## 하지 않는 것

- default export를 쓰지 않는다 (named export만).
- `index.ts`로 다시 내보내는 파일(barrel)을 만들지 않는다.
- `Common`, `Base`, `Custom` 같은 뜻 없는 접두어를 붙이지 않는다.
- 같은 이름의 컴포넌트를 다른 폴더에 만들지 않는다.

## 예시

```ts
// features/auth/schemas/loginSchema.ts
export const loginSchema = z.object({ ... })
export type LoginFormValues = z.infer<typeof loginSchema>
```
