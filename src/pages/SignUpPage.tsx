import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import type { z } from 'zod'

import { login, refreshAccessToken } from '@/api/authSession'
import { ROUTES } from '@/constants/routes'
import { requestEmailCode, sendApplication, verifyEmail } from '@/features/auth/api/signup'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { signupSchema } from '@/features/auth/schemas/signupSchema'
import { getApiError } from '@/lib/apiError'
import { useAuthStore } from '@/stores/authStore'

const inputClass = 'mt-2 h-11 block w-full rounded-lg border border-line px-3 py-2.5'
const verifyClass =
  'h-11 rounded-lg border border-zinc-200 bg-white px-4 text-zinc-900 disabled:opacity-50'
const actionClass = 'rounded-lg bg-brand px-4 py-2.5 font-medium text-white disabled:opacity-50'
type Values = z.infer<typeof signupSchema>
function message(error: unknown) {
  return error instanceof Error ? error.message : '요청을 처리하지 못했습니다.'
}

export function SignUpPage() {
  const reapply = useAuthStore((s) => s.status) === 'REJECTED'
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(signupSchema) })
  const [file, setFile] = useState<File | null>(null)
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [ticket, setTicket] = useState<{
    email: string
    verificationToken: string
    expiresAt: string
  } | null>(null)
  const [codeError, setCodeError] = useState('')
  const [fileError, setFileError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [remaining, setRemaining] = useState(0)
  const [accepted, setAccepted] = useState(false)
  useEffect(() => {
    if (!deadline) return
    const tick = () => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [deadline])
  async function verify(send: boolean) {
    const email = getValues('email')?.trim()
    if (!signupSchema.shape.email.safeParse(email).success) {
      setError('email', { message: '올바른 이메일을 입력해 주세요.' })
      return
    }
    setBusy(true)
    clearErrors('email')
    setCodeError('')
    setNotice('')
    try {
      if (send) {
        await requestEmailCode(email)
        setSentTo(email)
        setCode('')
        setTicket(null)
        setDeadline(Date.now() + 300000)
        setNotice('인증 코드를 보냈습니다.')
      } else {
        const result = await verifyEmail(email, code)
        setTicket({ ...result, email })
        setDeadline(0)
        setNotice('이메일 인증이 완료되었습니다.')
      }
    } catch (e) {
      if (send) setError('email', { message: message(e) })
      else
        setCodeError(
          getApiError(e)?.code === 'INVALID_VERIFICATION'
            ? '인증 코드가 맞지 않습니다. 메일을 다시 확인하십시오.'
            : message(e),
        )
    } finally {
      setBusy(false)
    }
  }
  async function apply() {
    setNotice('')
    if (!file) {
      setFileError('소속 확인 PDF를 첨부해 주세요.')
      return
    }
    const values = getValues()
    if (
      !reapply &&
      (!ticket || ticket.email !== values.email || Date.parse(ticket.expiresAt) <= Date.now())
    ) {
      setError('email', { message: '이메일 인증이 필요합니다.' })
      return
    }
    const data = new FormData()
    data.set('organization', values.organization.trim())
    data.set('document', file)
    if (!reapply && ticket) {
      data.set('name', values.name.trim())
      data.set('email', values.email)
      data.set('password', values.password)
      data.set('verificationToken', ticket.verificationToken)
    }
    try {
      await sendApplication(data, reapply)
      setAccepted(true)
    } catch (e) {
      const fields = getApiError(e)?.errors ?? []
      let mapped = false
      for (const { field, reason } of fields) {
        if (
          field === 'name' ||
          field === 'email' ||
          field === 'organization' ||
          field === 'password'
        ) {
          setError(field, { message: reason })
          mapped = true
        } else if (field === 'document') {
          setFileError(reason)
          mapped = true
        }
      }
      if (!mapped) setNotice(message(e))
      return
    }
    try {
      if (reapply) {
        if (!(await refreshAccessToken())) throw new Error()
      } else await login({ email: values.email, password: values.password })
      await navigate(ROUTES.accountStatus, { replace: true })
    } catch {
      setNotice('신청이 접수되었습니다. 로그인 후 심사 상태를 확인해 주세요.')
    }
  }
  return (
    <AuthLayout>
      <div className="mx-auto max-w-[400px]">
        <h1 className="text-center text-[28px] font-semibold">
          {reapply ? '가입 재신청' : '회원가입'}
        </h1>
        <p className="mb-5 mt-2 text-center text-base text-ink-500">관리자 승인 후 이용 가능</p>
        <form
          className="space-y-3"
          onSubmit={
            reapply
              ? async (e) => {
                  e.preventDefault()
                  setBusy(true)
                  try {
                    await apply()
                  } finally {
                    setBusy(false)
                  }
                }
              : (event) => void handleSubmit(apply)(event)
          }
        >
          <fieldset disabled={busy || isSubmitting || accepted} className="space-y-4">
            {!reapply && (
              <label className="block">
                이름
                <input
                  className={inputClass}
                  {...register('name')}
                  maxLength={20}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  required
                />
                {errors.name && (
                  <small id="name-error" role="alert" className="block text-danger">
                    {errors.name.message}
                  </small>
                )}
              </label>
            )}
            <label className="block">
              소속 기관
              <input
                className={inputClass}
                {...register('organization')}
                maxLength={50}
                aria-invalid={!!errors.organization}
                aria-describedby={errors.organization ? 'organization-error' : undefined}
                required
              />
              {errors.organization && (
                <small id="organization-error" role="alert" className="block text-danger">
                  {errors.organization.message}
                </small>
              )}
            </label>
            {!reapply && (
              <>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                  <label className="block">
                    이메일
                    <input
                      placeholder="이메일"
                      type="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={inputClass}
                      {...register('email', {
                        onChange: () => {
                          clearErrors('email')
                          setCodeError('')
                          setTicket(null)
                          setSentTo('')
                          setDeadline(0)
                          setCode('')
                        },
                      })}
                      required
                    />
                  </label>
                  <button className={verifyClass} type="button" onClick={() => void verify(true)}>
                    인증 요청
                  </button>
                </div>
                {errors.email && (
                  <p id="email-error" role="alert" className="text-danger">
                    {errors.email.message}
                  </p>
                )}
                <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                  <label className="block">
                    인증 코드
                    <input
                      inputMode="numeric"
                      style={{ paddingRight: '3.5rem' }}
                      className={inputClass}
                      maxLength={6}
                      placeholder="메일로 받은 6자리 코드"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value)
                        setCodeError('')
                      }}
                      aria-invalid={!!codeError}
                      aria-describedby={codeError ? 'code-error' : undefined}
                    />
                  </label>
                  {deadline > 0 && (
                    <span className="pointer-events-none absolute bottom-3 right-[78px] text-sm text-ink-500">
                      {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}{' '}
                    </span>
                  )}
                  <button
                    className={verifyClass}
                    type="button"
                    disabled={!sentTo || remaining === 0 || !!ticket || !/^\d{6}$/.test(code)}
                    onClick={() => void verify(false)}
                  >
                    확인
                  </button>
                </div>
                {codeError && (
                  <p id="code-error" role="alert" className="text-danger">
                    {codeError}
                  </p>
                )}
                {(['password', 'confirm'] as const).map((key) => (
                  <label key={key} className="block">
                    {key === 'password' ? '비밀번호' : '비밀번호 확인'}
                    <input
                      className={inputClass}
                      type="password"
                      autoComplete="new-password"
                      {...register(key)}
                      placeholder={
                        key === 'password' ? '영문, 숫자, 특수문자 포함 10자 이상' : undefined
                      }
                    />
                    {errors[key] && (
                      <small className="block text-danger">{errors[key]?.message}</small>
                    )}
                  </label>
                ))}
              </>
            )}
            <label className="block">
              소속 확인 서류
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="peer sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f && (!/\.pdf$/i.test(f.name) || (f.type && f.type !== 'application/pdf'))) {
                    e.target.value = ''
                    setFile(null)
                    setFileError('PDF 파일만 첨부할 수 있습니다. 다른 입력값은 그대로 유지됩니다.')
                  } else {
                    if (f && f.size > 10 * 1024 * 1024) {
                      e.target.value = ''
                      setFile(null)
                      setFileError('10MB 이하만 첨부할 수 있어요.')
                      return
                    }
                    setFileError('')
                    setFile(f ?? null)
                    setNotice('')
                  }
                }}
              />
              <span className="mt-2 flex h-[60px] cursor-pointer items-center justify-center rounded-lg border border-dashed border-line bg-zinc-100 peer-focus-visible:outline">
                <span aria-hidden>▤&nbsp;</span>
                {file?.name || 'PDF 첨부'}
              </span>
            </label>
            {fileError && (
              <p role="alert" className="text-danger">
                {fileError}
              </p>
            )}
            <button className={actionClass + ' w-full'}>가입 신청</button>
          </fieldset>
          {notice && <p role="status">{notice}</p>}
        </form>
        <Link className="mt-3 block text-center text-brand" to={ROUTES.login}>
          로그인
        </Link>
      </div>
    </AuthLayout>
  )
}
