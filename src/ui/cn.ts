import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Shared class-name merger for Tailwind v4 + shadcn/ui primitives across #3–#13. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
