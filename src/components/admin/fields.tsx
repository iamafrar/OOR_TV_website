'use client'

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

import { useAdminForm } from './AdminForm'
import { btn, hintClass, inputClass, labelClass } from './styles'

function useFieldError(name: string) {
  const { state } = useAdminForm()
  return state.errors?.[name]
}

function ErrorText({ name, error }: { name: string; error?: string }) {
  if (!error) return null
  return (
    <p id={`${name}-error`} className="mt-1 text-sm font-medium text-breaking">
      {error}
    </p>
  )
}

const ariaFor = (name: string, error?: string, hint?: ReactNode) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': [error ? `${name}-error` : '', hint ? `${name}-hint` : ''].filter(Boolean).join(' ') || undefined,
})

type Common = { label: ReactNode; name: string; hint?: ReactNode; className?: string }

export function TextField({ label, name, hint, className = '', ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const error = useFieldError(name)
  return (
    <div className={className}>
      <label htmlFor={name} className={labelClass}>
        {label}
        {props.required && <span className="text-breaking"> *</span>}
      </label>
      <input id={name} name={name} className={inputClass} {...ariaFor(name, error, hint)} {...props} />
      {hint && (
        <p id={`${name}-hint`} className={hintClass}>
          {hint}
        </p>
      )}
      <ErrorText name={name} error={error} />
    </div>
  )
}

export function TextArea({ label, name, hint, className = '', ...props }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const error = useFieldError(name)
  return (
    <div className={className}>
      <label htmlFor={name} className={labelClass}>
        {label}
        {props.required && <span className="text-breaking"> *</span>}
      </label>
      <textarea id={name} name={name} className={inputClass} {...ariaFor(name, error, hint)} {...props} />
      {hint && (
        <p id={`${name}-hint`} className={hintClass}>
          {hint}
        </p>
      )}
      <ErrorText name={name} error={error} />
    </div>
  )
}

export function SelectField({
  label,
  name,
  hint,
  className = '',
  options,
  ...props
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string | number; label: string }[] }) {
  const error = useFieldError(name)
  return (
    <div className={className}>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <select id={name} name={name} className={inputClass} {...ariaFor(name, error, hint)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && (
        <p id={`${name}-hint`} className={hintClass}>
          {hint}
        </p>
      )}
      <ErrorText name={name} error={error} />
    </div>
  )
}

export function Checkbox({ label, name, hint, className = '', ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input
        id={name}
        name={name}
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 rounded border-slate-300 accent-navy-bright"
        aria-describedby={hint ? `${name}-hint` : undefined}
        {...props}
      />
      <div>
        <label htmlFor={name} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
        {hint && (
          <p id={`${name}-hint`} className="text-xs text-slate-500">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}

/** Error slot for custom fields (editor, image picker). */
export function FieldError({ name }: { name: string }) {
  return <ErrorText name={name} error={useFieldError(name)} />
}

export function SubmitButton({
  children,
  variant = 'primary',
  name,
  value,
  className = '',
}: {
  children: ReactNode
  variant?: keyof typeof btn
  name?: string
  value?: string
  className?: string
}) {
  const { pending } = useAdminForm()
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={`${btn[variant]} ${className}`}>
      {pending ? 'Saving…' : children}
    </button>
  )
}
