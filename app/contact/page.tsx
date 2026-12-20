import { redirect } from 'next/navigation'

// Public contact belongs on raceonlinerccars.com. This site is operator-only.
export default function ContactPage() {
  redirect('/login')
}
