'use client'

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
} from 'react'

import type { FormState } from '@/lib/form'

type Action = (prev: FormState, formData: FormData) => Promise<FormState>

const FormCtx = createContext<{ state: FormState; pending: boolean }>({ state: {}, pending: false })

export const useAdminForm = () => useContext(FormCtx)

/**
 * Form wrapper for admin server actions.
 * - Submits with the clicked button's name/value (e.g. intent=publish)
 * - Keeps what the user typed when the server returns validation errors
 * - Shares errors + pending state with the fields and buttons inside
 */
export function AdminForm({
  action,
  children,
  className = '',
  resetOnSuccess = false,
}: {
  action: Action
  children: ReactNode
  className?: string
  resetOnSuccess?: boolean
}) {
  const [state, formAction, pending] = useActionState(action, {})
  const ref = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset()
  }, [state, resetOnSuccess])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null
    const formData = new FormData(e.currentTarget, submitter)
    startTransition(() => formAction(formData))
  }

  return (
    <FormCtx.Provider value={{ state, pending }}>
      <form ref={ref} onSubmit={onSubmit} noValidate className={className}>
        <FormAlert />
        {children}
      </form>
    </FormCtx.Provider>
  )
}

/** Success / error banner at the top of the form. */
export function FormAlert() {
  const { state } = useAdminForm()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.error || state.message) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [state])

  if (!state.error && !state.message) return null
  return (
    <div
      ref={ref}
      role={state.error ? 'alert' : 'status'}
      className={`mb-5 rounded-md border-l-4 px-4 py-3 text-sm font-semibold ${
        state.error ? 'border-breaking bg-red-50 text-red-800' : 'border-green-600 bg-green-50 text-green-800'
      }`}
    >
      {state.error ?? state.message}
    </div>
  )
}
