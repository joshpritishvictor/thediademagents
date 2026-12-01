import type { ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  className?: string
  /** Kept so existing callers still type-check; content now shows at once */
  delay?: number
  staggerChildren?: number
}

/**
 * A plain wrapper. Content used to fade up as it scrolled into view; it now
 * shows at once, so only the page titles animate in.
 */
export default function Reveal({ children, className }: RevealProps) {
  return <div className={className}>{children}</div>
}

export function RevealItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}
