"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import api, { getErrorMessage } from '@/api/axios-config'
import { signUpSchema, SignUpFormData } from '@/lib/validations'
import { setSession } from '@/lib/auth'
import { useSafeNext } from '@/lib/useSafeNext'
import { fieldErrors } from '@/lib/zodErrors'

type Field = keyof SignUpFormData

const FIELDS: { name: Field; label: string; type: string; autoComplete: string; placeholder?: string }[] = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name', placeholder: 'First and last name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', placeholder: 'At least 6 characters' },
  { name: 'passwordConfirm', label: 'Re-enter password', type: 'password', autoComplete: 'new-password' },
]

export default function SignUpForm() {
  const router = useRouter()
  const next = useSafeNext()
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<SignUpFormData>({ name: "", email: "", password: "", passwordConfirm: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = signUpSchema.safeParse(form)
    if (!parsed.success) {
      setErrors(fieldErrors<SignUpFormData>(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const response = await api.post("/auth/signup", parsed.data)
      const { data, token } = response.data
      setSession(token, data)
      toast.success("Account created successfully!")
      router.push(next)
    } catch (error) {
      toast.error(getErrorMessage(error, "Registration failed. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-[350px] w-full border border-[#DDD] rounded-md p-6 shadow-sm">
      <h1 className="text-3xl font-normal text-[#0f1111] mb-4">Create account</h1>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {FIELDS.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="block text-sm font-bold text-[#0f1111] mb-1">{field.label}</label>
            <input
              id={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              value={form[field.name]}
              className={`w-full border rounded-sm px-3 py-1.5 outline-none focus:ring-1 focus:ring-[#007185] focus:border-[#007185] shadow-sm text-sm ${errors[field.name] ? 'border-red-600' : 'border-gray-400'}`}
              onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
            />
            {errors[field.name] && <p className="text-red-600 text-xs mt-1">{errors[field.name]}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#FFD814] hover:bg-[#F7CA00] disabled:opacity-60 border border-[#A88734] rounded-sm py-1.5 text-sm shadow-sm active:shadow-inner"
        >
          {submitting ? 'Creating account…' : 'Create your account'}
        </button>

        <div className="pt-4 border-t border-[#EEE]">
          <p className="text-xs text-[#0f1111]">
            Already have an account?{' '}
            <Link href={`/login${next !== '/home' ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-[#007185] hover:text-[#C45500] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </div>
  )
}
