# 폴더 구조

담당: 김미리

`src` 아래 폴더의 역할과 import 방향을 정한다. import 방향은 `eslint.config.js`의 `no-restricted-imports`가 검사한다.

## 폴더 역할

| 폴더                     | 두는 것                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| `app`                    | 진입점, Provider, 라우터                                                          |
| `pages`                  | 라우트 하나에 대응하는 화면. feature와 공통 폴더를 조립만 한다                    |
| `features/<기능>`        | 한 기능에서만 쓰는 `api`, `components`, `hooks`, `schemas`                        |
| `components/ui`          | 디자인 토큰만 아는 기본 요소 (`Button`, `Input`, `Select`, `Badge`, `Field`)      |
| `components/form`        | react-hook-form과 연결된 입력 (`Form`, `FormInput`, `FormSelect`, `FormTextarea`) |
| `components/layout`      | 화면 뼈대 (`AppLayout`, `Sidebar`, `PageHeader`)                                  |
| `components/feedback`    | 에러, 로딩, 빈 상태 표시                                                          |
| `api`                    | `apiClient`, `queryClient`, orval 생성 코드(`api/generated`)                      |
| `hooks`, `stores`, `lib` | 여러 기능이 함께 쓰는 훅, Zustand 스토어, 순수 함수                               |
| `constants`, `types`     | 라우트 같은 상수, 여러 기능이 함께 쓰는 타입                                      |
| `styles`                 | `globals.css`(Tailwind 테마 토큰)                                                 |

## 규칙

- import 방향은 `pages → features → 공통 폴더` 한 방향으로만 둔다.
- 프로젝트 안의 파일은 `@/` alias로 import한다.
- 한 기능에서만 쓰는 코드는 그 기능의 `features/<기능>` 안에 둔다.
- 두 개 이상의 기능이 같은 코드를 쓰게 되면 공통 폴더로 옮긴다.
- 새 기능 폴더는 `features/<영문 kebab-case>`로 만들고 필요한 하위 폴더만 만든다.
- 개발용 확인 화면(`DevUiPage`, `DevLayoutPage`)은 `import.meta.env.DEV`일 때만 라우터에 등록한다.

## 하지 않는 것

- 상대 경로(`./`, `../`)로 import하지 않는다.
- feature끼리 서로 import하지 않는다.
- 공통 폴더에서 `pages`, `features`, `app`을 import하지 않는다.
- `components/ui`에서 react-hook-form, API, 스토어를 import하지 않는다.
- `utils`, `common`, `helpers` 같은 이름의 폴더를 만들지 않는다.

## 예시

```text
src/features/review/
├── components/ReviewDecisionForm.tsx   # FormSelect, FormTextarea 조립
├── hooks/useForwardCandidate.ts        # 생성 훅 + 캐시 갱신
└── schemas/reviewDecisionSchema.ts     # zod 스키마
```

```ts
// pages/AdminCandidatePage.tsx
import { PageHeader } from '@/components/layout/PageHeader'
import { ReviewDecisionForm } from '@/features/review/components/ReviewDecisionForm'
```
