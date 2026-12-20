'use client'

import { Zap } from 'lucide-react'
import Link from 'next/link'

export function FooterSection() {
  return (
    <footer className="border-t border-border/50 py-10">
      <div className="mx-auto max-w-[1200px] px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-display font-bold text-sm">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-primary">RACETRACK</span><span>CYBORG</span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/drive" className="hover:text-foreground transition-colors">Drive</Link>
          <Link href="/leaderboard" className="hover:text-foreground transition-colors">Leaderboard</Link>
          <Link href="/build" className="hover:text-foreground transition-colors">Build</Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
        </nav>
        <div className="text-xs text-muted-foreground text-center md:text-right">
          <p>racetrackcyborg.com · servo console from onlinespinart.com</p>
          <p>© 2026 Andrew Lee Elmore Jr. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
