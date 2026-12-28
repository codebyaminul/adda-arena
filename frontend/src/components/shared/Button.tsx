// One button for the whole site.
// main = the most important action, plain = everything else, danger = cancel or delete
import type { ButtonHTMLAttributes } from 'react'

type Look = 'main' | 'plain' | 'danger'

const looks: Record<Look, string> = {
  main: 'bg-ink text-brand enabled:hover:bg-ink-soft',
  plain: 'bg-haze text-ink enabled:hover:bg-haze-dark',
  danger: 'bg-white text-danger border-2 border-danger enabled:hover:bg-danger enabled:hover:text-white',
}

// Use this for a link that should look like a button
export const buttonStyle = (look: Look = 'main') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-bold disabled:cursor-not-allowed disabled:opacity-50 ${looks[look]}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }

export function Button({ look = 'main', className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`${buttonStyle(look)} ${className}`} {...rest} />
}
