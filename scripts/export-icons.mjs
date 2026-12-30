// Renders docs/assets/logo.svg into the extension's PNG icons. Run it after
// changing the logo, then `npm run build`. It needs Playwright's Chromium, so
// it is not part of the build.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const browser = await chromium.launch();
for (const size of [16, 32, 48, 128]) {
  const svg = await readFile(path.join(root, "docs/assets", size === 16 ? "logo-16.svg" : "logo.svg"), "utf8");
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await writeFile(path.join(root, `src/extension/icons/icon-${size}.png`),
    await page.screenshot({ omitBackground: true }));
  await page.close();
}
await browser.close();
