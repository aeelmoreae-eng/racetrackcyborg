import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Operator account for Andrew
  const operatorHash = await bcrypt.hash('RaceOp2024!', 12)
  await prisma.user.upsert({
    where: { email: 'operator@racetrackcyborg.com' },
    update: {},
    create: {
      email: 'operator@racetrackcyborg.com',
      name: 'Andrew Elmore',
      passwordHash: operatorHash,
      role: 'OPERATOR',
    },
  })

  // Sample cars (simulated mode)
  const carsData = [
    { carNumber: 1, name: 'Lightning', color: '#00FF88' },
    { carNumber: 2, name: 'Thunder', color: '#00D4FF' },
    { carNumber: 3, name: 'Blaze', color: '#FF6B35' },
    { carNumber: 4, name: 'Shadow', color: '#A855F7' },
  ]

  for (const carData of carsData) {
    await prisma.car.upsert({
      where: { carNumber: carData.carNumber },
      update: {},
      create: {
        name: carData.name,
        carNumber: carData.carNumber,
        color: carData.color,
        isOnline: false,
        isEnabled: true,
        speedLimit: 100,
        steeringCenter: 90,
        steeringMin: 45,
        steeringMax: 135,
        steeringTrim: 0,
        failsafeTimeoutMs: 500,
      },
    })
  }

  console.log('Seeding complete!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
