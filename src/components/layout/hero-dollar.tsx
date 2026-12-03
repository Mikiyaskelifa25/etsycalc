/* Decorative hero background: a giant modern monoline dollar sign with a
   brand gradient stroke, an offset echo layer and soft glows, bleeding off
   the right edge. Purely presentational — aria-hidden, pointer-events-none,
   clipped by the hero's overflow-hidden. */
export function HeroDollar() {
  return (
    <div
      aria-hidden
      className="no-print pointer-events-none absolute inset-y-0 right-0 hidden select-none sm:block"
    >
      <div className="absolute -right-24 top-1/2 -translate-y-1/2">
        <div className="absolute -left-32 -top-24 h-80 w-80 rounded-full bg-brand/15 blur-3xl dark:bg-brand/20" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-brand/10 blur-3xl dark:bg-brand/15" />
        <svg
          className="hero-dollar relative h-[40rem] w-auto opacity-[0.08] dark:opacity-[0.13]"
          viewBox="0 0 100 140"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <linearGradient id="hero-dollar-grad" x1="0" y1="0" x2="100" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="var(--brand)" />
              <stop offset="1" stopColor="var(--brand-strong)" />
            </linearGradient>
          </defs>
          {/* offset echo for depth */}
          <g stroke="url(#hero-dollar-grad)" strokeWidth={6.5} opacity={0.35} transform="translate(4.5 3.5)">
            <path d="M50 6 V 104" />
            <path d="M72 34 C72 22 62 15 50 15 C38 15 28 22 28 33 C28 45 39 49 50 53 C61 57 72 61 72 73 C72 84 62 91 50 91 C38 91 28 84 28 72" />
          </g>
          {/* main mark */}
          <g stroke="url(#hero-dollar-grad)" strokeWidth={7}>
            <path d="M50 6 V 104" />
            <path d="M72 34 C72 22 62 15 50 15 C38 15 28 22 28 33 C28 45 39 49 50 53 C61 57 72 61 72 73 C72 84 62 91 50 91 C38 91 28 84 28 72" />
          </g>
        </svg>
      </div>
    </div>
  );
}
