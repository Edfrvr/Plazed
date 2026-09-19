// The Plazed logo, traced exactly from Edward's artwork (2026-09-18): the
// letters in near black, the Z drawn as a shopping cart with a handle above it
// and two green wheels below, and a green square after the D. The same drawing
// is kept as a file at public/brand/wordmark.svg. Edward's app icon sits
// before the name.

import Image from "next/image";

/**
 * The Plazed logo: the app icon, then the wordmark. Every appearance of the
 * logo comes through here, so replacing it later is one edit. `className`
 * sets the font size and the logo scales with it.
 */
export function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-[0.35em] ${className}`}>
      <Image src="/brand/icon.svg" alt="" width={48} height={48} className="size-[1.25em]" />
      <PlazedName className="h-[1.3em] w-auto" />
    </span>
  );
}

/**
 * The name alone, without the icon. Near black on light surfaces; white on
 * Plazed red, where the green wheels and square stay green.
 */
export function PlazedName({
  className,
  tone = "ink",
}: {
  className?: string;
  tone?: "ink" | "white";
}) {
  const letters = tone === "white" ? "#ffffff" : "#101214";
  return (
    <svg viewBox="66 67 480 106" role="img" aria-label="Plazed" className={className}>
      <g fill={letters}>
        <path d="M68 86.18C75.9 85.63 82.85 85.36 88.84 85.36 105.72 85.36 114.16 91.32 114.16 103.23 114.16 108.75 112.73 113.58 109.87 117.73 108.38 119.98 106.06 121.77 102.93 123.09 99.8 124.42 96.02 125.09 91.59 125.09H76.48V156.85H68ZM88.94 86.38C84.99 86.38 80.84 86.62 76.48 87.1V124.07H91.59C101.19 123.66 105.99 116.78 105.99 103.44 105.99 97.99 104.56 93.79 101.7 90.82 98.85 87.86 94.59 86.38 88.94 86.38Z" />
        <path d="M187.69 156.85H148.89V85.36H157.36V155.82H187.69Z" />
        <path d="M217.51 156.85H216.29L246.82 85.36 247.94 84.85 273.68 156.85H265L257.03 134.38H227.21ZM243.65 96.39 227.62 133.36H256.73Z" />
        <path d="M305.44 86.38V85.36H347.1V86.38L311.06 155.82H341.79C343.77 155.82 345.57 155.48 347.21 154.8 348.84 154.12 349.93 153.14 350.47 151.84L351.29 152.25C351.15 152.59 350.93 153.02 350.63 153.53 350.32 154.04 349.38 154.72 347.82 155.57 346.25 156.42 344.35 156.85 342.1 156.85H302.78V155.82L338.63 86.38Z" />
        <path d="M425.13 85.36V86.38H392.96V117.02H422.78V118.04H392.96V155.82H427.37V156.85H384.48V85.36Z" />
        <path d="M468.73 85.46C471.73 85.33 474.67 85.26 477.56 85.26 480.46 85.26 483.52 85.57 486.76 86.18 489.99 86.79 493.19 87.93 496.36 89.6 499.52 91.27 502.21 93.41 504.42 96.03 506.64 98.65 508.42 102.11 509.78 106.4 511.15 110.69 511.83 115.9 511.83 122.02 511.83 128.15 510.82 133.65 508.81 138.52 506.81 143.38 504.07 147.11 500.59 149.7 493.85 154.74 485.72 157.25 476.19 157.25 472.85 157.25 469.34 157.12 465.67 156.85H460.56V85.46ZM469.04 156.03C470.47 156.17 472.27 156.23 474.45 156.23 476.63 156.23 478.26 156.2 479.35 156.13 480.44 156.06 481.94 155.77 483.85 155.26 485.75 154.75 487.52 154.05 489.16 153.17 490.79 152.28 492.51 150.97 494.31 149.24 496.12 147.5 497.67 145.44 498.96 143.06 501.89 137.48 503.35 130.19 503.35 121.21 503.35 114.81 502.57 109.27 501 104.61 499.44 99.95 497.65 96.49 495.64 94.25 493.63 92 491.2 90.21 488.34 88.88 485.48 87.56 483.2 86.79 481.5 86.59 479.79 86.38 477.82 86.28 475.57 86.28 473.33 86.28 471.15 86.38 469.04 86.59Z" />
      </g>
      <path
        d="M302.78 85.36 282.36 69.53"
        fill="none"
        stroke={letters}
        strokeWidth="1.94"
        strokeLinecap="round"
      />
      <g className="fill-accent">
        <path d="M318.46 167.57C318.46 169.26 317.09 170.63 315.4 170.63 313.7 170.63 312.33 169.26 312.33 167.57 312.33 165.88 313.7 164.51 315.4 164.51 317.09 164.51 318.46 165.88 318.46 167.57Z" />
        <path d="M341.74 167.57C341.74 169.26 340.37 170.63 338.68 170.63 336.99 170.63 335.62 169.26 335.62 167.57 335.62 165.88 336.99 164.51 338.68 164.51 340.37 164.51 341.74 165.88 341.74 167.57Z" />
        <path d="M532.25 156.85H544V145.1H532.25Z" />
      </g>
    </svg>
  );
}
