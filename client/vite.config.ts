import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Ensure a crypto.getRandomValues implementation exists in the Node environment
// (some dependencies expect the Web Crypto API and will throw in older Node versions).
(function ensureCrypto(): void {
  try {
    if (typeof (globalThis as any).crypto === "undefined") {
      // Use Node's webcrypto if available (Node 16+ may not expose it consistently)
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodeCrypto = require("crypto");
      if (
        nodeCrypto &&
        nodeCrypto.webcrypto &&
        typeof nodeCrypto.webcrypto.getRandomValues === "function"
      ) {
        (globalThis as any).crypto = nodeCrypto.webcrypto;
      } else {
        // Fallback: provide a minimal getRandomValues using randomFillSync
        (globalThis as any).crypto = {
          getRandomValues: (arr: any) => {
            const { randomFillSync } = require("crypto");
            // If it's a TypedArray, fill its underlying buffer
            if (ArrayBuffer.isView(arr)) {
              const buf = Buffer.from(
                arr.buffer,
                arr.byteOffset,
                arr.byteLength
              );
              randomFillSync(buf);
              // copy back into the view
              const filled = new Uint8Array(
                buf.buffer,
                buf.byteOffset,
                buf.byteLength
              );
              arr.set(filled);
              return arr;
            }
            // Otherwise try to fill directly
            const buf = Buffer.from(arr);
            randomFillSync(buf);
            return buf;
          },
        };
      }
    }
  } catch (e) {
    // best-effort — if polyfill fails, let the original error show during runtime
  }
})();

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
