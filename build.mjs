import { writeFile } from 'node:fs/promises';

const TARGET = 'https://cupcake.gg';
const OWNER  = 'reputing';
const REPO   = 'proxy';
const BRANCH = 'main';
const FILE   = 'payload.html';

// AES-GCM encrypt the target URL — no plaintext in either file
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
const iv  = crypto.getRandomValues(new Uint8Array(12));
const ct  = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(TARGET)));
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
const hex = b => [...b].map(x => x.toString(16).padStart(2,'0')).join('');
const K = hex(raw), I = hex(iv), C = hex(ct);

// --- payload.html ---
// self-contained, fetched from GitHub CDN, written into about:blank
// decrypts the target URL and navigates to it
const payload = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{margin:0;padding:0}html,body{height:100%;overflow:hidden;background:#000}iframe{position:fixed;inset:0;width:100%;height:100%;border:none}</style>
</head>
<body>
<script>
(async()=>{
  const x=s=>{const b=new Uint8Array(s.length>>1);for(let i=0;i<s.length;i+=2)b[i>>1]=parseInt(s.slice(i,i+2),16);return b};
  const k=await crypto.subtle.importKey('raw',x('${K}'),{name:'AES-GCM'},false,['decrypt']);
  const u=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x('${I}')},k,x('${C}')));
  const f=document.createElement('iframe');
  f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:none';
  document.body.appendChild(f);
  const d=f.contentDocument;
  d.open();
  d.write(\`<!doctype html><html><head><script>window.location.replace("\${u}")<\\/script></head></html>\`);
  d.close();
})().catch(()=>{});
<\/script>
</body>
</html>`;

// --- index.html ---
// CDN mirror cascade: fetches payload.html, writes it into about:blank srcdoc
const mirrors = [
  `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://gcore.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://fastly.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://testingcf.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://cdn.jsdmirror.com/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://cdn.staticdelivr.com/gh/${OWNER}/${REPO}@${BRANCH}/${FILE}`,
  `https://cdn.statically.io/gh/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://raw.githack.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://rawcdn.githack.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://ghproxy.net/https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://mirror.ghproxy.com/https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://ghproxy.com/https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`,
  `https://kkgithub.com/${OWNER}/${REPO}/raw/${BRANCH}/${FILE}`,
  `https://raw.gitclone.com/${OWNER}/${REPO}/raw/${BRANCH}/${FILE}`,
].map(u => JSON.stringify(u)).join(',\n      ');

const loader = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>New Tab</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{height:100%;background:#000;overflow:hidden}
    iframe{position:fixed;inset:0;width:100%;height:100%;border:none}
  </style>
</head>
<body>
<script>
(async function load(i){
  const mirrors=[
      ${mirrors}
  ];
  if(i>=mirrors.length){return;}
  try{
    const r=await fetch(mirrors[i]);
    if(!r.ok)throw 0;
    const html=await r.text();
    const f=document.createElement('iframe');
    f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:none';
    document.body.appendChild(f);
    const d=f.contentDocument;
    d.open();
    d.write(html);
    d.close();
  }catch(e){load(i+1);}
})(0);
<\/script>
</body>
</html>`;

await writeFile('payload.html', payload, 'utf8');
await writeFile('index.html',   loader,  'utf8');
console.log('payload.html + index.html written');
console.log('target encrypted — K:', K.slice(0,8)+'… I:', I);
