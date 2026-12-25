import type { ReactNode } from 'react'
import './globals.css'

export const metadata = { title: 'Jigyasa · Load balancing', description: 'Learn how a load balancer handles a failed server.' }

export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}
