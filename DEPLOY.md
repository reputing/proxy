# Deploy notes

## 1. index.html → hosting
Drop `index.html` into any static host (InfinityFree htdocs, Cloudflare Pages, etc.).
No server required. The AES-GCM key/IV/ciphertext are baked in; `cupcake.gg` never
appears in plaintext — WebCrypto decrypts it at runtime.

## 2. Remove X-Frame-Options from cupcake.gg (required for the iframe to load)

**Option A — CF Transform Rule (no redeploy):**
In the Cloudflare dash for cupcake.gg → Rules → Transform Rules → Response Header Modification:
- Match: All requests (expression: `true`)
- Remove header: `X-Frame-Options`

**Option B — felll/next.config.ts (permanent fix):**
Delete this line from the `/:path*` headers block:
```
{ key: "x-frame-options", value: "SAMEORIGIN" },
```
Then `npm run deploy` from the felll project.

## 3. Rebuild loader (optional, regenerates key+IV+ciphertext)
```
node build.mjs   # writes a fresh index.html
```
