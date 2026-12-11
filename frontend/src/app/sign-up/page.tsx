import { Suspense } from 'react'
import AuthShell from '@/components/AuthShell'
import SignUpForm from '@/components/auth/SignUpForm'

export default function SignUpPage() {
  return (
    <AuthShell>
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  )
}
