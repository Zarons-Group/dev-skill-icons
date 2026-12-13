import type { ComponentProps } from 'react'

const fieldClass = 'min-h-11 w-full rounded-lg border border-control bg-white text-base'

export function Input({ className = `${fieldClass} px-3 placeholder:text-muted`, ...props }: ComponentProps<'input'>) {
  return <input {...props} className={className} />
}

export function Label({ className = 'font-medium', ...props }: ComponentProps<'label'>) {
  return <label {...props} className={`mb-2 block text-sm ${className}`} />
}

export function Button({ type = 'button', ...props }: ComponentProps<'button'>) {
  return <button {...props} type={type} />
}

export function Select({ className = '', ...props }: Omit<ComponentProps<'select'>, 'multiple' | 'size'>) {
  return (
    <div className="relative">
      <select {...props} className={`${fieldClass} appearance-none pr-10 pl-3 forced-colors:appearance-auto ${className}`} />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted forced-colors:hidden"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m4 6 4 4 4-4" />
      </svg>
    </div>
  )
}
