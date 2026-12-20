import { redirect } from 'next/navigation'

// Public sign-up lives on raceonlinerccars.com. This site is operator-only.
export default function SignupPage() {
  redirect('/login')
}
