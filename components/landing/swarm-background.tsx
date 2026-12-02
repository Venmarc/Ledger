'use client'

import dynamic from 'next/dynamic'

const DynamicSwarmBg = dynamic(
  () =>
    import('@/components/landing/swarm-bg').then((mod) => mod.SwarmBg),
  { ssr: false }
)

export function SwarmBackground() {
  return <DynamicSwarmBg />
}
