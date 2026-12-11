# cupcake.xo.je loader — deploy guide

## What this is
index.html is a camo page that opens cupcake.gg inside an about:blank iframe.
"cupcake.gg" never appears in the HTML as plaintext — the target URL is
AES-256-GCM encrypted (WebCrypto). The about:blank iframe navigates itself
client-side after decryption, so network filters only see the camo domain.

## Step 1 — remove X-Frame-Options from cupcake.gg (required)
In felll/next.config.ts, delete this line from the /:path* headers block:
    { key: "x-frame-options", value: "SAMEORIGIN" },
Then: npm run deploy

OR via Cloudflare dashboard (no redeploy):
  cupcake.gg zone → Rules → Transform Rules → Response Header Modification
  Action: Remove header → X-Frame-Options

## Step 2 — upload index.html to cupcake.xo.je
  InfinityFree File Manager → htdocs/ → create index.html → paste → save
  OR FTP: host ftpupload.net, user if0_43669204, upload to /htdocs/index.html

## Step 3 — test
  Visit cupcake.xo.je — passes AES bot challenge → loads about:blank iframe
  → navigates to cupcake.gg fullscreen.

## Regenerate (new key+IV each time)
  node build.mjs   →  writes fresh index.html
