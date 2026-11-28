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
          <div className="pt-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-text-tertiary">
              Explore
            </span>
          </div>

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

        <div className="mt-16 flex items-center justify-between border-t border-border pt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
          <span>&copy;2026 LEDGER</span>
          <span>OPEN SOURCE</span>
          <span>BUILT BY VENMARC</span>
        </div>
      </div>

      <div className="px-5 pb-8 pt-10 md:hidden">
        <nav
          aria-label="Mobile footer navigation"
          className="flex flex-col items-start gap-1"
        >
          <a
            href="#top"
            className="font-display text-2xl font-medium leading-snug tracking-tight text-text-tertiary"
          >
            Home
          </a>
          <Link
            href="/sign-in"
            className="ledger-footer-link font-display text-2xl font-medium leading-snug tracking-tight text-text-primary"
          >
            Sign In
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ledger-footer-link font-display text-2xl font-medium leading-snug tracking-tight text-text-primary"
          >
            GitHub
          </a>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ledger-footer-link font-display text-2xl font-medium leading-snug tracking-tight text-text-primary"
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

        <div className="mt-6 space-y-3 border-t border-border pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
          <div className="leading-relaxed">
            <p>&copy;2026 LEDGER</p>
            <p className="text-text-tertiary">OPEN SOURCE PERSONAL FINANCE</p>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span>NGN-FIRST</span>
            <span>BUILT BY VENMARC</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
