'use client'

import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { AuthShow } from '@/components/landing/auth-show'

const GITHUB_URL = 'https://github.com/Venmarc/Ledger'

function GitHubGlyph({ className }: { className?: string }) {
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

export function ProgressiveHeader() {
  return (
    <header className="ledger-frosted-header fixed inset-x-0 top-0 z-[100] isolate">
      <div className="ledger-frosted-backdrop" aria-hidden="true">
        <span className="ledger-frosted-layer ledger-frosted-layer--1" />
        <span className="ledger-frosted-layer ledger-frosted-layer--2" />
        <span className="ledger-frosted-layer ledger-frosted-layer--3" />
        <span className="ledger-frosted-layer ledger-frosted-layer--4" />
      </div>

      <div className="relative z-10 mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between px-5 md:px-10">
        <Logo showText size={32} />

        <nav
          aria-label="Landing sections"
          className="hidden items-center gap-7 md:flex"
        >
          <a
            href="#showcase"
            className="text-sm font-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
          >
            Walkthrough
          </a>
          <a
            href="#features"
            className="text-sm font-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
          >
            Analytics &amp; Import
          </a>
          <a
            href="#footer"
            className="text-sm font-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
          >
            Info
          </a>
        </nav>

        <div className="flex items-center gap-2.5 md:gap-3">
          <ThemeToggle />

          <AuthShow when="signed-out">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ledger on GitHub"
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-border-strong bg-bg-surface/75 px-3.5 text-sm font-semibold text-text-primary transition-colors duration-150 hover:bg-bg-subtle md:h-10 md:px-4"
            >
              <GitHubGlyph className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
            <Link
              href="/sign-in"
              className="pressable inline-flex h-11 cursor-pointer items-center justify-center rounded-[10px] bg-orange px-4 text-sm font-semibold text-orange-btn-text shadow-[0_4px_12px_rgba(249,115,22,0.22)] transition-colors duration-150 hover:bg-orange-hover md:h-10 md:px-5"
            >
              Sign In
            </Link>
          </AuthShow>

          <AuthShow when="signed-in">
            <Link
              href="/dashboard"
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[10px] border border-border-strong bg-bg-surface/75 px-4 text-sm font-semibold text-text-primary transition-colors duration-150 hover:bg-bg-subtle md:h-10"
            >
              Dashboard
            </Link>
            <UserButton />
          </AuthShow>
        </div>
      </div>
    </header>
  )
}
