import { defineWebExtConfig } from "wxt";

// `bun run dev` opens this page in WXT's throwaway profile. Branded Chrome
// 137+ ignores --load-extension, so point CHROME_PATH at Chrome for Testing
// or Chromium to have it load Wappy automatically.
export default defineWebExtConfig({
  startUrls: ["https://github.com"],
  binaries: process.env.CHROME_PATH
    ? { chrome: process.env.CHROME_PATH }
    : undefined,
});
