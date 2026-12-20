'use client'

import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Cpu, Wifi, Timer, Shield, Gauge, Smartphone } from 'lucide-react'

const features = [
  { icon: Cpu, title: 'ESP32-S3 Powered', desc: 'Each car runs an ESP32-S3 module controlling servo and ESC via PWM with configurable failsafe.' },
  { icon: Wifi, title: 'Wi-Fi Control', desc: 'Cars connect over local Wi-Fi, polling commands every 50ms for sub-100ms latency.' },
  { icon: Timer, title: 'Lap Timing', desc: 'Accurate lap time tracking with leaderboard rankings and session history.' },
  { icon: Shield, title: 'Failsafe System', desc: 'Cars stop automatically if no command is received within the timeout window.' },
  { icon: Gauge, title: 'Live Telemetry', desc: 'Real-time battery, signal strength, speed, and steering angle displayed in-browser.' },
  { icon: Smartphone, title: 'Cross-Platform', desc: 'Drive from any browser — phone, tablet, or desktop. Touch and keyboard supported.' },
]

export function FeaturesSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <section ref={ref} className="py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Built for <span className="text-accent">Performance</span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">Every component designed for real-time racing.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="bg-card rounded-xl p-6 hover:shadow-lg transition-shadow"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              >
                <Icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-display font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
