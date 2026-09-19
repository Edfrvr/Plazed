/**
 * iPhone ignores the manifest when the home screen app opens, and shows white
 * unless it gets a startup image drawn at its exact screen size. One entry per
 * iPhone screen in portrait, as CSS width, height and pixel ratio. Sizes were
 * checked on yesviz.com and webmobilefirst.com, 2026-09-19. Adding a phone
 * means adding a row here and running `node scripts/make-splash.mjs`.
 */
export const splashScreens = [
  { width: 440, height: 956, ratio: 3 }, // 16 Pro Max, 17 Pro Max
  { width: 430, height: 932, ratio: 3 }, // 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
  { width: 428, height: 926, ratio: 3 }, // 12 Pro Max, 13 Pro Max, 14 Plus
  { width: 420, height: 912, ratio: 3 }, // Air
  { width: 414, height: 896, ratio: 3 }, // XS Max, 11 Pro Max
  { width: 414, height: 896, ratio: 2 }, // XR, 11
  { width: 414, height: 736, ratio: 3 }, // 6 Plus to 8 Plus
  { width: 402, height: 874, ratio: 3 }, // 16 Pro, 17, 17 Pro
  { width: 393, height: 852, ratio: 3 }, // 14 Pro, 15, 15 Pro, 16
  { width: 390, height: 844, ratio: 3 }, // 12, 13, 14, 16e
  { width: 375, height: 812, ratio: 3 }, // X, XS, 11 Pro, 12 mini, 13 mini
  { width: 375, height: 667, ratio: 2 }, // 6 to 8, SE 2 and 3
  { width: 320, height: 568, ratio: 2 }, // SE 1
] as const;

export function splashFile({ width, height, ratio }: (typeof splashScreens)[number]): string {
  return `/brand/splash/iphone-${width * ratio}x${height * ratio}.png`;
}
