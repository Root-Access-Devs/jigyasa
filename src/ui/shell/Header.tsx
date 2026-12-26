'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { House, FlaskConical, Compass, CircleUserRound, ChevronDown } from 'lucide-react'
import type { AuthSession } from '../../learning/contracts/auth'
import { Brand } from './Entry'

const destinations = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'lab', label: 'Visual Lab', Icon: FlaskConical },
  { id: 'courses', label: 'Explore', Icon: Compass },
]

export function Header({ session }: { session: AuthSession }) {
  const path = usePathname()
  const [hash, setHash] = useState('')
  useEffect(() => {
    const update = () => setHash(window.location.hash)
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [path])
  const current = path !== '/' ? 'courses' : hash === '#lab' || hash === '#courses' ? hash.slice(1) : 'home'
  const name = session.status === 'authenticated' ? session.displayName : 'Guest'
  return <header className="topbar">
    <div className="topbar-inner">
      <Brand />
      <nav aria-label="Main">
        {destinations.map(({ id, label, Icon }) => (
          <a key={id} href={'/#' + id} aria-current={current === id ? 'location' : undefined}>
            <Icon aria-hidden="true" />{label}
          </a>
        ))}
      </nav>
      <button className="account-trigger" popoverTarget="account-info" aria-label={'Account: ' + name}>
        <CircleUserRound /><span>{name}</span><ChevronDown />
      </button>
      <div id="account-info" popover="auto">
        <strong>{session.status === 'authenticated' ? name : 'Guest account'}</strong>
        <p>{session.status === 'authenticated' ? 'Signed in with Google.' :
          session.status === 'expired' ? 'Your session has expired.' : 'You can explore lessons without signing in.'}</p>
        <p>Your saved learning goal is stored in this browser on this device.</p>
      </div>
    </div>
  </header>
}
