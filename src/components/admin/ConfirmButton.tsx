'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { btn } from './styles'

function Button({ children, message, className }: { children: ReactNode; message: string; className: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault()
      }}
      className={className}
    >
      {pending ? '…' : children}
    </button>
  )
}

/**
 * A small form that runs a (bound) server action after a confirmation dialog,
 * e.g. <ConfirmButton action={deleteArticle.bind(null, id)} message="Delete?">Delete</ConfirmButton>
 */
export function ConfirmButton({
  action,
  children,
  message = 'Are you sure? This cannot be undone.',
  className = btn.danger,
}: {
  action: () => Promise<void>
  children: ReactNode
  message?: string
  className?: string
}) {
  return (
    <form action={action} className="inline">
      <Button message={message} className={className}>
        {children}
      </Button>
    </form>
  )
}
