'use client'

import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { UserPlus, Car, Gauge, Trophy } from 'lucide-react'

const steps = [
  { icon: UserPlus, title: 'Join a Session', desc: 'Sign up and get assigned to an available RC car on the track.' },
  { icon: Car, title: 'Take the Wheel', desc: 'Use touch, keyboard, or gamepad to control throttle and steering in real time.' },
  { icon: Gauge, title: 'Live Telemetry', desc: 'See speed, battery, signal strength, and lap times on a real-time HUD.' },
  { icon: Trophy, title: 'Race & Compete', desc: 'Set lap records, climb the leaderboard, and challenge other drivers.' },
]

export function HowItWorks() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <section ref={ref} className="py-20 bg-muted/30">
      <div className="mx-auto max-w-[1200px] px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
            How It <span className="text-primary">Works</span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">Four steps from screen to track.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative bg-card rounded-xl p-6 hover:shadow-lg transition-shadow group"
                style={{ boxShadow: 'var(--shadow-md)' }}
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="absolute top-4 right-4 font-mono text-xs text-muted-foreground">0{i + 1}</span>
                <h3 className="font-display font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
