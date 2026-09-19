// Draws the iPhone opening screens: the app icon artwork centred on Plazed red.
// Run from apps/web with `node scripts/make-splash.mjs` after changing the icon
// or the list in src/lib/splash-screens.ts.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { splashFile, splashScreens } from "../src/lib/splash-screens.ts";

const red = "#D13A1F";
const icon = "public/brand/icon-square.svg";

await mkdir("public/brand/splash", { recursive: true });

for (const screen of splashScreens) {
  const width = screen.width * screen.ratio;
  const height = screen.height * screen.ratio;
  // The icon's own background is the same red, so only the artwork shows.
  const side = Math.round(width * 0.4);
  const logo = await sharp(icon, { density: 600 }).resize(side, side).png().toBuffer();

  await sharp({ create: { width, height, channels: 3, background: red } })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toFile(`public${splashFile(screen)}`);
}
