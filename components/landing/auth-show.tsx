'use client'

import { useAuth } from '@clerk/nextjs'
import type { ReactNode } from 'react'

export function AuthShow({
  when,
  children,
  fallback,
}: {
  when: 'signed-in' | 'signed-out'
  children: ReactNode
  fallback?: ReactNode
}) {
  const { isLoaded, isSignedIn } = useAuth()

  const shouldShow = !isLoaded
    ? when === 'signed-out'
    : when === 'signed-in'
      ? !!isSignedIn
      : !isSignedIn

  return <>{shouldShow ? children : fallback ?? null}</>
}