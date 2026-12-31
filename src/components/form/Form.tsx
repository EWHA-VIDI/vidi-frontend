import type { ComponentProps } from 'react'
import type { FieldValues, SubmitHandler, UseFormReturn } from 'react-hook-form'
import { FormProvider } from 'react-hook-form'

type FormProps<T extends FieldValues> = Omit<ComponentProps<'form'>, 'onSubmit'> & {
  form: UseFormReturn<T>
  onSubmit: SubmitHandler<T>
}

/** useForm 결과를 하위 Form* 컴포넌트에 넘기고, 제출 시 zod 검증을 통과한 값만 onSubmit에 전달한다. */
export function Form<T extends FieldValues>({ form, onSubmit, children, ...props }: FormProps<T>) {
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} {...props}>
        {children}
      </form>
    </FormProvider>
  )
}
