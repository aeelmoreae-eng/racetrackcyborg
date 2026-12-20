'use client'

import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Cpu, Cable, Wrench, Download, Zap, Wifi, Shield, Settings, Box, CircuitBoard } from 'lucide-react'

const partsList = [
  { name: 'ESP32-S3 DevKit', desc: 'Main controller module with Wi-Fi/BLE', qty: 1 },
  { name: 'Servo Motor (SG90/MG996R)', desc: 'Steering servo, PWM controlled', qty: 1 },
  { name: 'ESC (Electronic Speed Controller)', desc: '30A brushed/brushless ESC for motor', qty: 1 },
  { name: 'DC Motor / Brushless Motor', desc: 'Drive motor matched to ESC', qty: 1 },
  { name: 'LiPo Battery 2S/3S', desc: '7.4V-11.1V power source', qty: 1 },
  { name: 'BEC / 5V Regulator', desc: 'Powers ESP32 from battery (many ESCs include this)', qty: 1 },
  { name: 'RC Car Chassis', desc: '1/10 or 1/16 scale chassis with suspension', qty: 1 },
  { name: 'Jumper Wires', desc: 'Signal connections between ESP32 and peripherals', qty: 10 },
]

const wiringSteps = [
  { title: 'Power Supply', desc: 'Connect LiPo battery to ESC. ESC\'s BEC output (5V) powers the ESP32 via VIN or 5V pin and GND.', icon: Zap },
  { title: 'Steering Servo', desc: 'Connect servo signal wire to ESP32 GPIO 13 (configurable). Servo power from BEC 5V. GND shared with ESP32.', icon: Settings },
  { title: 'ESC Signal', desc: 'Connect ESC signal wire to ESP32 GPIO 14 (configurable). The ESC interprets PWM as throttle just like a servo.', icon: CircuitBoard },
  { title: 'Wi-Fi Setup', desc: 'Upload firmware via USB. ESP32 connects to your track\'s Wi-Fi network and authenticates with its device token.', icon: Wifi },
]

export function BuildContent() {
  const { ref: partsRef, inView: partsInView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const { ref: wiringRef, inView: wiringInView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      {/* Header */}
      <div className="mb-12">
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
          <Wrench className="inline h-8 w-8 text-primary mr-2 -mt-1" />
          Build Your <span className="text-primary">Race Car</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Everything you need to build an ESP32-S3 powered RC car that connects to the RaceTrackCyborg controller.
          Steering servo and ESC are driven via PWM, with built-in failsafe and telemetry reporting.
        </p>
      </div>

      {/* Architecture Overview */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-xl p-8 mb-10"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-primary" />
          System Architecture
        </h2>
        <div className="font-mono text-sm text-muted-foreground leading-relaxed bg-muted/50 rounded-lg p-6 overflow-x-auto">
          <pre>{`
  ┌───────────────────┐     Wi-Fi (HTTP)      ┌───────────────────┐
  │  BROWSER/PHONE     │ ──────────────────▶ │  SERVER (Next.js)  │
  │  Driver Console    │  commands + telemetry │  API Routes         │
  └───────────────────┘                      └────────┬──────────┘
                                                    │
                                              HTTP polling
                                              every 50ms
                                                    │
                                            ┌───────┴──────────┐
                                            │  ESP32-S3 Module  │
                                            │                   │
                                            │  GPIO 13 ─▶ Servo │
                                            │  GPIO 14 ─▶ ESC   │
                                            │  ADC ─▶ Battery    │
                                            └───────────────────┘`}</pre>
        </div>
      </motion.div>

      {/* Parts List */}
      <div ref={partsRef} className="mb-10">
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={partsInView ? { opacity: 1, y: 0 } : {}}
          className="font-display text-xl font-bold mb-4 flex items-center gap-2"
        >
          <Box className="h-5 w-5 text-accent" />
          Parts List
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {partsList.map((part, i) => (
            <motion.div
              key={part.name}
              initial={{ opacity: 0, y: 15 }}
              animate={partsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl p-4 flex items-start gap-3"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">x{part.qty}</span>
              <div>
                <p className="font-semibold text-sm">{part.name}</p>
                <p className="text-xs text-muted-foreground">{part.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Wiring Guide */}
      <div ref={wiringRef} className="mb-10">
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={wiringInView ? { opacity: 1, y: 0 } : {}}
          className="font-display text-xl font-bold mb-4 flex items-center gap-2"
        >
          <Cable className="h-5 w-5 text-primary" />
          Wiring Guide
        </motion.h2>
        <div className="space-y-4">
          {wiringSteps.map((step, i) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -15 }}
                animate={wiringInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-5 flex items-start gap-4"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary flex-shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Step {i + 1}: {step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Firmware Download */}
      <div className="bg-card rounded-xl p-8" style={{ boxShadow: 'var(--shadow-md)' }}>
        <h2 className="font-display text-xl font-bold mb-3 flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          ESP32 Firmware
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Download the Arduino sketch for the ESP32-S3. Configure your Wi-Fi credentials, server URL, and device token before uploading.
          Pin assignments are configurable at the top of the sketch.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="/firmware/racetrackcyborg_esp32.ino"
            download
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
          >
            <Download className="h-4 w-4" />
            Download .ino Sketch
          </a>
          <a
            href="/firmware/racetrackcyborg_esp32.ino"
            target="_blank"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-border bg-muted text-foreground font-semibold hover:bg-muted/80 transition-colors"
          >
            <Shield className="h-4 w-4" />
            View Source
          </a>
        </div>
      </div>

      {/* Failsafe Info */}
      <div className="mt-8 bg-card rounded-xl p-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <h3 className="font-display font-semibold mb-2 flex items-center gap-2">
          <Shield className="h-4 w-4 text-destructive" />
          Failsafe System
        </h3>
        <p className="text-sm text-muted-foreground">
          The ESP32 firmware includes a configurable failsafe timeout (default 500ms). If no command is received
          within this window, the car automatically sets throttle to zero and steering to center. The server also
          tracks the last-seen timestamp for each car and marks it offline if unresponsive.
        </p>
      </div>
    </div>
  )
}
