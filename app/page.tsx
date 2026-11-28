import { LandingShell } from '@/components/landing/landing-shell'
import { AuthShow } from '@/components/landing/auth-show'
import { PillCta } from '@/components/landing/pill-cta'
import { HeroSwarmBackground } from '@/components/landing/hero-swarm-background'
import { HeroDashboardPreview } from '@/components/landing/hero-dashboard-preview'
import { ShowcaseStage } from '@/components/landing/showcase-stage'
import { ScrollTiltShowcase } from '@/components/landing/scroll-tilt-showcase'
import { LenvalFooter } from '@/components/landing/lenval-footer'

export const dynamic = 'force-static'

const GITHUB_URL = 'https://github.com/Venmarc/Ledger'

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
    </svg>
  )
}

export default function Home() {
  return (
    <LandingShell>
      <div
        id="top"
        className="flex min-h-[100dvh] flex-col bg-bg-base font-sans antialiased text-text-primary selection:bg-orange/30 selection:text-orange"
      >
        <section className="relative flex min-h-[100dvh] items-center overflow-x-clip pt-20 pb-12 md:pt-24 md:pb-16">
          <HeroSwarmBackground />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-28 bg-gradient-to-b from-transparent to-bg-base"
          />

          <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[1160px] px-5 md:px-10">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-6 text-left lg:col-span-6">
                <h1 className="max-w-xl font-display text-4xl font-bold leading-[1.04] tracking-tight text-text-primary sm:text-5xl md:text-6xl">
                  Track every{' '}
                  <span className="currency-naira" aria-label="naira">
                    ₦
                  </span>
                  .
                  <br />
                  Kill bad spending.
                  <br />
                  <span className="text-azure">Build clarity.</span>
                </h1>

                <p className="max-w-md text-base leading-relaxed text-text-secondary sm:text-lg">
                  NGN-first expense logging, category budgets, and spending
                  clarity built for daily use.
                </p>

                <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-1">
                  <AuthShow when="signed-out">
                    <PillCta
                      href="/sign-up"
                      restLabel="Log First Transaction"
                      hoverLabel="Start Tracking Free"
                    />
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-border-strong bg-bg-surface px-6 text-base font-semibold text-text-primary shadow-card transition-colors duration-150 hover:bg-bg-subtle"
                    >
                      <GitHubIcon className="h-5 w-5" />
                      <span>GitHub</span>
                    </a>
                  </AuthShow>

                  <AuthShow when="signed-in">
                    <PillCta
                      href="/dashboard"
                      restLabel="Open Dashboard"
                      hoverLabel="View Your Naira"
                    />
                  </AuthShow>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroDashboardPreview />
              </div>
            </div>
          </div>
        </section>

        <main className="relative z-10">
          <ShowcaseStage />
          <ScrollTiltShowcase />
        </main>

        <LenvalFooter />
      </div>
    </LandingShell>
  )
}
