/**
 * Create or update OPERATOR (site admin) accounts.
 *
 * Usage:
 *   npx tsx --require dotenv/config scripts/create-admins.ts \
 *     "Full Name <email@example.com>" "Another Name <two@example.com>"
 *
 * - If a password is not supplied, a strong one is generated and printed ONCE.
 * - To set a specific password, append it after a pipe:
 *     "Full Name <email@example.com>|MyChosenPassword123!"
 * - Existing accounts are updated (password reset + promoted to OPERATOR),
 *   never duplicated, because email is unique.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

const prisma = new PrismaClient()

function generatePassword(): string {
  // 18 chars, URL-safe, no ambiguous characters
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
  const bytes = crypto.randomBytes(18)
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

function parseArg(arg: string): { name: string; email: string; password: string } {
  const [spec, explicitPassword] = arg.split('|')
  const match = spec.match(/^\s*(.*?)\s*<\s*([^>]+)\s*>\s*$/)
  const name = match ? match[1] : ''
  const email = (match ? match[2] : spec).trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error(`Not a valid email address: "${email}"`)
  }
  return {
    name: name || email.split('@')[0],
    email,
    password: explicitPassword?.trim() || generatePassword(),
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length === 0) {
    console.error('No accounts given. See the usage comment at the top of this file.')
    process.exit(1)
  }

  const accounts = args.map(parseArg)
  const results: { email: string; password: string; action: string }[] = []

  for (const acct of accounts) {
    const existing = await prisma.user.findUnique({ where: { email: acct.email } })
    const passwordHash = await bcrypt.hash(acct.password, 12)

    await prisma.user.upsert({
      where: { email: acct.email },
      update: { passwordHash, role: 'OPERATOR', name: acct.name },
      create: {
        email: acct.email,
        name: acct.name,
        passwordHash,
        role: 'OPERATOR',
      },
    })

    results.push({
      email: acct.email,
      password: acct.password,
      action: existing ? 'UPDATED (password reset, role set to OPERATOR)' : 'CREATED',
    })
  }

  console.log('\n=== Admin (OPERATOR) accounts ===\n')
  for (const r of results) {
    console.log(`  ${r.action}`)
    console.log(`  email    : ${r.email}`)
    console.log(`  password : ${r.password}`)
    console.log('')
  }
  console.log('Save these now — the passwords are hashed in the database and')
  console.log('cannot be recovered afterwards, only reset.\n')

  const total = await prisma.user.count({ where: { role: 'OPERATOR' } })
  console.log(`Total OPERATOR accounts in database: ${total}`)
}

main()
  .catch((e) => {
    console.error('Failed:', e.message)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
