import { writeFile } from 'node:fs/promises';

const TARGET = 'https://cupcake.gg';

const key = await crypto.subtle.generateKey(
  { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']
);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = new Uint8Array(await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv }, key, new TextEncoder().encode(TARGET)
));
const rawKey = new Uint8Array(await crypto.subtle.exportKey('raw', key));

const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const K = hex(rawKey), I = hex(iv), C = hex(ct);

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Tab</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{height:100%;overflow:hidden;background:#000}
    iframe{position:fixed;inset:0;width:100%;height:100%;border:none}
  </style>
</head>
<body>
<script>
(async()=>{
  const x=s=>{const b=new Uint8Array(s.length>>1);for(let i=0;i<s.length;i+=2)b[i>>1]=parseInt(s.slice(i,i+2),16);return b};
  const k=await crypto.subtle.importKey('raw',x('${K}'),{name:'AES-GCM'},false,['decrypt']);
  const u=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x('${I}')},k,x('${C}')));
  const f=document.createElement('iframe');
  f.allow='fullscreen *; autoplay *; clipboard-read *; clipboard-write *';
  f.src=u;
  document.body.appendChild(f);
})().catch(()=>{});
<\/script>
</body>
</html>`;

await writeFile('index.html', html, 'utf8');
console.log('done —', K.slice(0,8) + '…', I, C.slice(0,8) + '…');
