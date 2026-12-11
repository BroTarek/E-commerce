"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import api, { getErrorMessage } from '@/api/axios-config'
import { loginSchema, LoginFormData } from '@/lib/validations'
import { setSession } from '@/lib/auth'
import { useSafeNext } from '@/lib/useSafeNext'
import { fieldErrors } from '@/lib/zodErrors'

const inputClass = (hasError: boolean) =>
  `w-full border rounded-sm px-3 py-1.5 outline-none focus:ring-1 focus:ring-[#e77600] focus:border-[#e77600] shadow-sm text-sm ${hasError ? 'border-red-600' : 'border-gray-400'}`

export default function LoginForm() {
  const router = useRouter()
  const next = useSafeNext()
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<LoginFormData>({ email: "", password: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      setErrors(fieldErrors<LoginFormData>(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const response = await api.post("/auth/login", parsed.data)
      const { data, token } = response.data
      setSession(token, data)
      toast.success(`Welcome back, ${data.name.split(' ')[0]}!`)
      router.push(next)
    } catch (error) {
      toast.error(getErrorMessage(error, "Login failed. Please check your credentials."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="max-w-[350px] w-full border border-[#DDD] rounded-md p-6 shadow-sm">
        <h1 className="text-3xl font-normal text-[#0f1111] mb-4">Sign in</h1>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-[#0f1111] mb-1">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              className={inputClass(!!errors.email)}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-bold text-[#0f1111] mb-1">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              className={inputClass(!!errors.password)}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#FFD814] hover:bg-[#F7CA00] disabled:opacity-60 border border-[#A88734] rounded-sm py-1.5 text-sm shadow-sm active:shadow-inner"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>

      <div className="max-w-[350px] w-full mt-6">
        <div className="relative flex items-center justify-center mb-4">
          <div className="absolute inset-0 top-1/2 border-t border-[#DDD]"></div>
          <span className="relative bg-white px-2 text-xs text-gray-500">New here?</span>
        </div>
        <Link
          href={`/sign-up${next !== '/home' ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="block w-full text-center bg-[#f0f2f2] hover:bg-[#e3e6e6] border border-[#D5D9D9] rounded-sm py-1.5 text-sm shadow-sm active:shadow-inner"
        >
          Create your account
        </Link>
      </div>
    </>
  )
}
