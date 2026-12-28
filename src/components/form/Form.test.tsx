import { zodResolver } from '@hookform/resolvers/zod'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Form } from '@/components/form/Form'
import { FormInput } from '@/components/form/FormInput'
import { FormSelect } from '@/components/form/FormSelect'
import { FormTextarea } from '@/components/form/FormTextarea'
import { Button } from '@/components/ui/Button'

const reviewSchema = z.object({
  name: z.string().trim().min(1, '이름을 입력해 주세요.'),
  decision: z.enum(['FORWARD', 'EXCLUDE'], { message: '처리 방법을 선택해 주세요.' }),
  reason: z.string().trim().min(10, '검토 의견을 10자 이상 입력해 주세요.'),
})

type ReviewFormValues = z.infer<typeof reviewSchema>

function ReviewForm({ onSubmit }: { onSubmit: (values: ReviewFormValues) => void }) {
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { name: '', reason: '' },
  })

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput<ReviewFormValues> name="name" label="이름" required />
      <FormSelect<ReviewFormValues>
        name="decision"
        label="처리"
        placeholder="선택"
        options={[
          { value: 'FORWARD', label: '전달' },
          { value: 'EXCLUDE', label: '제외' },
        ]}
        required
      />
      <FormTextarea<ReviewFormValues>
        name="reason"
        label="검토 의견"
        description="조사관에게 함께 전달됩니다."
        required
      />
      <Button type="submit">저장</Button>
    </Form>
  )
}

describe('Form 공통 컴포넌트', () => {
  it('빈 값으로 제출하면 zod 오류 문구를 각 필드 아래에 보여 주고 제출하지 않는다', async () => {
    const onSubmit = vi.fn()
    render(<ReviewForm onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('이름을 입력해 주세요.')).toBeInTheDocument()
    expect(screen.getByText('처리 방법을 선택해 주세요.')).toBeInTheDocument()
    expect(screen.getByText('검토 의견을 10자 이상 입력해 주세요.')).toBeInTheDocument()
    expect(screen.getByLabelText(/이름/)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/이름/)).toHaveAccessibleDescription('이름을 입력해 주세요.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('설명 문구는 오류가 없을 때 입력 요소의 설명으로 연결된다', () => {
    render(<ReviewForm onSubmit={vi.fn()} />)

    expect(screen.getByLabelText(/검토 의견/)).toHaveAccessibleDescription(
      '조사관에게 함께 전달됩니다.',
    )
  })

  it('올바른 값을 넣으면 검증을 통과한 값으로 제출한다', async () => {
    const onSubmit = vi.fn()
    render(<ReviewForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/이름/), '서지안')
    await userEvent.selectOptions(screen.getByLabelText(/처리/), 'FORWARD')
    await userEvent.type(screen.getByLabelText(/검토 의견/), '두 영상에 같은 문장이 반복됨')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(onSubmit).toHaveBeenCalledWith(
      { name: '서지안', decision: 'FORWARD', reason: '두 영상에 같은 문장이 반복됨' },
      expect.anything(),
    )
  })

  it('호출자가 넘긴 onChange·onBlur·aria-describedby를 함께 적용한다', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    type Values = { loginId: string }
    function LoginIdForm() {
      const form = useForm<Values>({ defaultValues: { loginId: '' } })
      return (
        <Form form={form} onSubmit={vi.fn()}>
          <p id="dup-hint">중복 확인이 필요합니다.</p>
          <FormInput<Values>
            name="loginId"
            label="아이디"
            description="영문 소문자"
            onChange={onChange}
            onBlur={onBlur}
            aria-describedby="dup-hint"
          />
        </Form>
      )
    }
    render(<LoginIdForm />)
    const input = screen.getByLabelText('아이디')

    await userEvent.type(input, 'a')
    await userEvent.tab()

    expect(onChange).toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalled()
    expect(input).toHaveAccessibleDescription('중복 확인이 필요합니다. 영문 소문자')
  })

  it('disabled인 칸은 입력을 막고 제출 값에서 뺀다', async () => {
    const onSubmit = vi.fn()
    type Values = { name: string; memo?: string }
    function DisabledForm() {
      const form = useForm<Values>({ defaultValues: { name: '서지안', memo: '잠긴 값' } })
      return (
        <Form form={form} onSubmit={onSubmit}>
          <FormInput<Values> name="name" label="이름" />
          <FormTextarea<Values> name="memo" label="메모" disabled />
          <Button type="submit">저장</Button>
        </Form>
      )
    }
    render(<DisabledForm />)

    expect(screen.getByLabelText('메모')).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(onSubmit).toHaveBeenCalledWith({ name: '서지안', memo: undefined }, expect.anything())
  })
})
