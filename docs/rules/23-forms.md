# 폼

담당: 김미리

## 규칙

- 폼 상태는 react-hook-form, 검증은 zod로 한다. 둘은 `zodResolver`로 연결한다.
- zod 스키마는 그 기능의 `features/<기능>/schemas`에 두고, 폼 값 타입은 `z.infer`로 만든다.
- 오류 문구는 스키마에 한국어 문장으로 적는다. 화면에서 따로 오류 문구를 만들지 않는다.
- 폼은 `Form`으로 감싸고 `form`(useForm 결과)과 `onSubmit`을 넘긴다. `onSubmit`에는 검증을 통과한 값만 들어온다.
- 입력은 `FormInput`, `FormSelect`, `FormTextarea`에 `name`과 `label`을 넘겨 만든다. 제네릭으로 폼 값 타입을 넘기면 `name`을 타입으로 검사한다.
- 필수 입력에는 `required`를 넘긴다. 라벨 옆 `*`과 `aria-required`가 함께 붙는다.
- 도움말은 `description`으로 넘긴다. 오류가 생기면 도움말 대신 오류 문구가 보이고, 입력 요소의 `aria-describedby`도 오류 문구로 바뀐다.
- 제출 버튼은 `<Button type="submit">`을 쓰고, 제출 중에는 `disabled={form.formState.isSubmitting}`로 막는다.
- 서버가 돌려준 필드 오류는 `form.setError(name, { message })`로 같은 자리에 보여 준다.
- 공통 Form 컴포넌트로 표현할 수 없는 입력(파일 첨부 등)만 `Field`와 `useFormField`로 직접 조립한다.

## 하지 않는 것

- `useState`로 입력값을 하나씩 관리하지 않는다.
- 스키마를 컴포넌트 파일 안에 두지 않는다.
- 브라우저 기본 검증(`required` 속성 메시지)에 기대지 않는다. `Form`은 `noValidate`로 끈다.
- 입력값을 바꿀 때마다 API를 호출하지 않는다.

## 예시

```ts
// features/review/schemas/reviewDecisionSchema.ts
export const reviewDecisionSchema = z.object({
  decision: z.enum(['FORWARD', 'EXCLUDE'], { message: '처리 방법을 선택해 주세요.' }),
  reason: z.string().trim().min(10, '검토 의견을 10자 이상 입력해 주세요.'),
})
export type ReviewDecisionFormValues = z.infer<typeof reviewDecisionSchema>
```

```tsx
const form = useForm<ReviewDecisionFormValues>({
  resolver: zodResolver(reviewDecisionSchema),
  defaultValues: { reason: '' },
})

return (
  <Form form={form} onSubmit={handleSubmit}>
    <FormSelect<ReviewDecisionFormValues>
      name="decision"
      label="처리"
      placeholder="선택"
      options={DECISION_OPTIONS}
      required
    />
    <FormTextarea<ReviewDecisionFormValues>
      name="reason"
      label="검토 의견"
      description="조사관에게 함께 전달됩니다."
      required
    />
    <Button type="submit" disabled={form.formState.isSubmitting}>
      저장
    </Button>
  </Form>
)
```

동작 확인: `src/components/form/Form.test.tsx`
