import type { ReactNode } from 'react'
import { Header } from '../ui/shell/Header'
import { guestSessionFixture } from '../fixtures/auth'
import './globals.css'

export const metadata = {
  title: 'Jigyasa · Interactive learning',
  description: 'Explore interactive lessons and set a learning goal in English or Hindi.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>
    <Header session={guestSessionFixture} />
    {children}
  </body></html>
}
