'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { Zap, Menu, X, Gamepad2, Trophy, Wrench, Shield, LogOut, Flag } from 'lucide-react'
import { cn } from '@/lib/utils'

const operatorLinks = [
  { href: '/operator', label: 'Control Room', icon: Shield },
  { href: '/drive', label: 'Drive Cars', icon: Gamepad2 },
  { href: '/flag-girl', label: 'Flag Girl', icon: Flag },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/build', label: 'Build', icon: Wrench },
]

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession() || {}
  const [mobileOpen, setMobileOpen] = useState(false)
  const isOperator = (session?.user as any)?.role === 'OPERATOR'
  const links = isOperator ? operatorLinks : []

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4">
        <Link href="/operator" className="flex items-center gap-2 font-display font-bold text-lg tracking-tight">
          <Zap className="h-5 w-5 text-primary" />
          <span className="text-primary">RACETRACK</span>
          <span className="text-foreground">CYBORG</span>
          <span className="hidden sm:inline ml-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-accent/15 text-accent">OPERATOR</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  pathname?.startsWith(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {session?.user && (
            <button
              onClick={() => signOut({ redirectTo: '/login' })}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          )}
        </div>

        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-muted-foreground" aria-label="Toggle menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl">
          <nav className="flex flex-col p-4 gap-1">
            {links.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    pathname?.startsWith(link.href) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              )
            })}
            {session?.user && (
              <div className="border-t border-border/50 mt-2 pt-2">
                <button onClick={() => { signOut({ redirectTo: '/login' }); setMobileOpen(false) }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground w-full">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
