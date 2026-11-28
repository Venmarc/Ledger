'use client'

import dynamic from 'next/dynamic'

const DynamicAntigravitySwarmBg = dynamic(
  () =>
    import('@/components/landing/antigravity-swarm-bg').then(
      (mod) => mod.AntigravitySwarmBg
    ),
  { ssr: false }
)

export function HeroSwarmBackground() {
  return <DynamicAntigravitySwarmBg />
}
