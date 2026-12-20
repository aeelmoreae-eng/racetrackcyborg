'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Gamepad2, Zap, Radio } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden hero-gradient hud-grid">
      <div className="mx-auto max-w-[1200px] px-4 py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-6">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            ESP32-S3 Powered · Real-Time Control
          </div>

          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            <span className="text-foreground">Race From</span>
            <br />
            <span className="text-primary neon-text">Anywhere</span>
          </h1>

          <p className="mx-auto max-w-xl text-lg text-muted-foreground mb-8">
            Drive real RC cars on a physical track from your browser.
            ESP32-powered cars, sub-100ms control latency, live telemetry.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/drive"
              className="flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all neon-glow"
            >
              <Gamepad2 className="h-5 w-5" />
              Start Driving
            </Link>
            <Link
              href="/build"
              className="flex items-center gap-2 px-8 py-3 rounded-lg border border-border bg-card text-foreground font-semibold text-lg hover:bg-muted transition-all"
            >
              <Zap className="h-5 w-5" />
              How It Works
            </Link>
          </div>
        </motion.div>

        {/* HUD decorative elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="absolute top-10 left-10 hidden lg:block"
        >
          <div className="w-20 h-20 border border-primary/20 rounded-lg rotate-45" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-10 right-10 hidden lg:block"
        >
          <div className="w-16 h-16 border border-accent/20 rounded-full" />
        </motion.div>
      </div>
    </section>
  )
}
