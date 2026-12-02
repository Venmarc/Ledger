import Link from 'next/link'

const GITHUB_URL = 'https://github.com/Venmarc/Ledger'
const PORTFOLIO_URL = 'https://venmarcstudio.xyz'
const WORDMARK_LETTERS = ['L', 'E', 'D', 'G', 'E', 'R'] as const

export function LenvalFooter() {
  return (
    <footer
      id="footer"
      className="relative z-10 border-t border-border bg-bg-surface text-text-primary"
    >
      <div className="mx-auto hidden w-full max-w-[1160px] px-10 pb-10 pt-14 md:block">
        <div
          aria-hidden="true"
          className="ledger-reveal ledger-wordmark-fade flex w-full select-none items-center justify-between font-display text-[clamp(5.25rem,13.5vw,11.5rem)] font-bold leading-[0.82] tracking-tight text-text-primary/[0.08]"
        >
          {WORDMARK_LETTERS.map((letter, index) => (
            <span key={`${letter}-${index}`}>{letter}</span>
          ))}
        </div>

        <div className="ledger-reveal mt-10 flex items-start gap-14">
          <nav
            aria-label="Footer navigation"
            className="flex flex-col items-start gap-1"
          >
            <a
              href="#top"
              className="font-display text-3xl font-medium leading-tight tracking-tight text-text-tertiary transition-colors duration-150 hover:text-text-primary"
            >
              Home
            </a>
            <Link
              href="/sign-in"
              className="ledger-footer-link font-display text-3xl font-medium leading-tight tracking-tight text-text-primary"
            >
              Sign In
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ledger-footer-link font-display text-3xl font-medium leading-tight tracking-tight text-text-primary"
            >
              GitHub
            </a>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ledger-footer-link font-display text-3xl font-medium leading-tight tracking-tight text-text-primary"
            >
              Portfolio
            </a>
          </nav>
        </div>

        <div className="mt-14 flex items-center justify-between text-xs font-medium text-text-tertiary">
          <span>&copy; 2026 Ledger</span>
          <span>Open source personal finance</span>
          <span>Built by Venmarc</span>
        </div>
      </div>

      <div className="px-5 pb-10 pt-12 md:hidden">
        <nav
          aria-label="Mobile footer navigation"
          className="flex flex-col items-start gap-0.5"
        >
          <a
            href="#top"
            className="inline-flex min-h-[40px] items-center font-display text-[26px] font-medium leading-tight tracking-tight text-text-tertiary transition-colors duration-150 hover:text-text-primary"
          >
            Home
          </a>
          <Link
            href="/sign-in"
            className="ledger-footer-link inline-flex min-h-[40px] items-center font-display text-[26px] font-medium leading-tight tracking-tight text-text-primary"
          >
            Sign In
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ledger-footer-link inline-flex min-h-[40px] items-center font-display text-[26px] font-medium leading-tight tracking-tight text-text-primary"
          >
            GitHub
          </a>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ledger-footer-link inline-flex min-h-[40px] items-center font-display text-[26px] font-medium leading-tight tracking-tight text-text-primary"
          >
            Portfolio
          </a>
        </nav>

        <div
          aria-hidden="true"
          className="ledger-wordmark-fade mt-12 flex w-full select-none items-center justify-between font-display text-[clamp(3.3rem,18vw,5.2rem)] font-bold leading-[0.82] tracking-tight text-text-primary/[0.11]"
        >
          {WORDMARK_LETTERS.map((letter, index) => (
            <span key={`m-${letter}-${index}`}>{letter}</span>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between text-xs font-medium text-text-tertiary">
          <span>&copy; 2026 Ledger</span>
          <span>Built by Venmarc</span>
        </div>
      </div>
    </footer>
  )
}
