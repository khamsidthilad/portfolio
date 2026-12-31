// Types for the React Bits JS component (only the props used here are listed).
import type { HTMLAttributes, JSX } from 'react'

interface AnimatedContentProps extends HTMLAttributes<HTMLDivElement> {
  distance?: number
  direction?: 'vertical' | 'horizontal'
  duration?: number
  ease?: string
  blur?: number
  stagger?: number
  threshold?: number
}

export default function AnimatedContent(props: AnimatedContentProps): JSX.Element
