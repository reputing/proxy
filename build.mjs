import { writeFile } from 'node:fs/promises';

const TARGET = 'https://cupcake.gg';
const OWNER  = 'reputing';
const REPO   = 'proxy';
const BRANCH = 'main';
const FILE   = 'payload.html';

const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
const iv  = crypto.getRandomValues(new Uint8Array(12));
const ct  = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(TARGET)));
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
const hex = b => [...b].map(x => x.toString(16).padStart(2,'0')).join('');
const K = hex(raw), I = hex(iv), C = hex(ct);

// payload.html — fetched from CDN, written into about:blank window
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
  `https://kkgithub.com/${OWNER}/${REPO}/raw/${BRANCH}/${FILE}`,
].map(u => JSON.stringify(u)).join(',\n      ');

// index.html — shows decoy school forum page
// trigger: click anywhere on the page (after first interaction) opens about:blank with the real content
const loader = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Schoology – Course Forums</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f5f7;color:#1a1a2e;min-height:100vh}
    header{background:#0073e6;color:#fff;padding:0 24px;height:52px;display:flex;align-items:center;gap:16px;position:sticky;top:0;z-index:10;box-shadow:0 2px 4px rgba(0,0,0,.2)}
    header .logo{font-size:18px;font-weight:700;letter-spacing:-.3px}
    header nav{display:flex;gap:4px;margin-left:12px}
    header nav a{color:rgba(255,255,255,.8);text-decoration:none;font-size:13px;padding:6px 10px;border-radius:4px;transition:background .15s}
    header nav a:hover,header nav a.active{background:rgba(255,255,255,.18);color:#fff}
    header .user{margin-left:auto;display:flex;align-items:center;gap:10px;font-size:13px}
    header .avatar{width:30px;height:30px;border-radius:50%;background:#ffd166;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#333}
    .layout{display:grid;grid-template-columns:220px 1fr 260px;gap:20px;max-width:1180px;margin:24px auto;padding:0 20px}
    .sidebar{display:flex;flex-direction:column;gap:12px}
    .card{background:#fff;border-radius:8px;border:1px solid #e1e4e8;overflow:hidden}
    .card-header{padding:12px 16px;font-weight:600;font-size:13px;color:#586069;border-bottom:1px solid #e1e4e8;text-transform:uppercase;letter-spacing:.5px}
    .nav-list a{display:flex;align-items:center;gap:10px;padding:10px 16px;font-size:14px;color:#24292e;text-decoration:none;border-bottom:1px solid #f0f0f0;transition:background .1s}
    .nav-list a:hover{background:#f6f8fa}
    .nav-list a.active{background:#e8f0fe;color:#0073e6;font-weight:600}
    .nav-list a .dot{width:8px;height:8px;border-radius:50%;background:#ccc;flex-shrink:0}
    .nav-list a.active .dot{background:#0073e6}
    .main{}
    .forum-header{background:#fff;border:1px solid #e1e4e8;border-radius:8px;padding:20px 24px;margin-bottom:16px}
    .forum-header h1{font-size:20px;font-weight:700;margin-bottom:4px}
    .forum-header p{font-size:13px;color:#586069}
    .forum-header .meta{display:flex;gap:16px;margin-top:12px;font-size:12px;color:#586069}
    .forum-header .meta span{display:flex;align-items:center;gap:4px}
    .new-post{background:#0073e6;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;float:right;margin-top:-36px}
    .thread{background:#fff;border:1px solid #e1e4e8;border-radius:8px;margin-bottom:10px;overflow:hidden;transition:box-shadow .15s}
    .thread:hover{box-shadow:0 2px 8px rgba(0,0,0,.08)}
    .thread-inner{display:flex;gap:0;align-items:stretch}
    .thread-vote{width:48px;background:#f6f8fa;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:12px 0;border-right:1px solid #e1e4e8;flex-shrink:0}
    .thread-vote .count{font-size:13px;font-weight:700;color:#24292e}
    .thread-vote .label{font-size:10px;color:#586069}
    .thread-body{padding:14px 18px;flex:1;min-width:0}
    .thread-title{font-size:15px;font-weight:600;color:#0073e6;text-decoration:none;display:block;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .thread-title:hover{text-decoration:underline}
    .thread-excerpt{font-size:13px;color:#586069;line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
    .thread-meta{display:flex;gap:12px;margin-top:8px;font-size:12px;color:#8a9099;align-items:center}
    .tag{background:#e8f0fe;color:#0073e6;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600}
    .tag.red{background:#fde8e8;color:#c0392b}
    .tag.green{background:#e8fde8;color:#27ae60}
    .thread-replies{width:70px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;border-left:1px solid #e1e4e8;flex-shrink:0;text-align:center}
    .thread-replies .rcount{font-size:16px;font-weight:700;color:#24292e}
    .thread-replies .rlabel{font-size:10px;color:#586069}
    .right-panel{display:flex;flex-direction:column;gap:12px}
    .member{display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #f0f0f0}
    .member .av{width:32px;height:32px;border-radius:50%;flex-shrink:0;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#fff}
    .member .info{min-width:0}
    .member .name{font-size:13px;font-weight:600;color:#24292e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .member .role{font-size:11px;color:#586069}
    .announce{padding:12px 16px;border-bottom:1px solid #f0f0f0;font-size:13px}
    .announce .atitle{font-weight:600;color:#24292e;margin-bottom:2px}
    .announce .adate{font-size:11px;color:#8a9099}
    .pagination{display:flex;gap:6px;justify-content:center;margin-top:16px}
    .pagination button{padding:6px 12px;border:1px solid #e1e4e8;border-radius:4px;background:#fff;font-size:13px;cursor:pointer;color:#24292e}
    .pagination button.active{background:#0073e6;color:#fff;border-color:#0073e6}
  </style>
</head>
<body>

<header>
  <div class="logo">Schoology</div>
  <nav>
    <a href="#">Home</a>
    <a href="#" class="active">Courses</a>
    <a href="#">Groups</a>
    <a href="#">Resources</a>
    <a href="#">Messages</a>
  </nav>
  <div class="user">
    <span>AP Computer Science A — Period 3</span>
    <div class="avatar">S</div>
  </div>
</header>

<div class="layout">
  <div class="sidebar">
    <div class="card">
      <div class="card-header">Course Navigation</div>
      <div class="nav-list">
        <a href="#"><span class="dot"></span>Updates</a>
        <a href="#"><span class="dot"></span>Materials</a>
        <a href="#" class="active"><span class="dot active"></span>Discussion Forums</a>
        <a href="#"><span class="dot"></span>Assignments</a>
        <a href="#"><span class="dot"></span>Grades</a>
        <a href="#"><span class="dot"></span>Members</a>
      </div>
    </div>
    <div class="card">
      <div class="card-header">Upcoming</div>
      <div class="nav-list">
        <a href="#"><span class="dot" style="background:#e74c3c"></span>Lab 4 — Due Fri</a>
        <a href="#"><span class="dot" style="background:#f39c12"></span>Quiz Ch.7 — Mon</a>
        <a href="#"><span class="dot" style="background:#2ecc71"></span>Project Proposal</a>
      </div>
    </div>
  </div>

  <div class="main">
    <div class="forum-header">
      <button class="new-post">+ New Thread</button>
      <h1>Discussion Forums</h1>
      <p>AP Computer Science A — Ms. Hendricks — Room 214</p>
      <div class="meta">
        <span>📋 <strong>24</strong> threads</span>
        <span>💬 <strong>187</strong> replies</span>
        <span>👤 <strong>31</strong> members active</span>
      </div>
    </div>

    <div class="thread">
      <div class="thread-inner">
        <div class="thread-vote"><div class="count">14</div><div class="label">votes</div></div>
        <div class="thread-body">
          <a class="thread-title" href="#">[HELP] Recursion problem set — base case keeps throwing StackOverflowError</a>
          <div class="thread-excerpt">Hey everyone, I've been stuck on problem 3 for the past hour. My base case looks correct to me but the recursion just keeps going. Here's my code — anyone see what's wrong? public int factorial(int n) { if (n == 0) return 1; return n * factorial(n); }</div>
          <div class="thread-meta"><span class="tag">Question</span><span>Posted by <strong>alex_k</strong></span><span>2 hours ago</span></div>
        </div>
        <div class="thread-replies"><div class="rcount">12</div><div class="rlabel">replies</div></div>
      </div>
    </div>

    <div class="thread">
      <div class="thread-inner">
        <div class="thread-vote"><div class="count">9</div><div class="label">votes</div></div>
        <div class="thread-body">
          <a class="thread-title" href="#">Unit 7 ArrayLists — study group this Thursday @ lunch in lib?</a>
          <div class="thread-excerpt">Anyone want to do a study session before Friday's quiz? I'll be in the library Thursday during lunch. We can go over the ArrayList methods and do some practice problems together. Ms. Hendricks said the quiz will cover add, remove, indexOf and iterating.</div>
          <div class="thread-meta"><span class="tag green">Study Group</span><span>Posted by <strong>priya_m</strong></span><span>5 hours ago</span></div>
        </div>
        <div class="thread-replies"><div class="rcount">7</div><div class="rlabel">replies</div></div>
      </div>
    </div>

    <div class="thread">
      <div class="thread-inner">
        <div class="thread-vote"><div class="count">21</div><div class="label">votes</div></div>
        <div class="thread-body">
          <a class="thread-title" href="#">Official: 2D Arrays cheat sheet (community compiled) 📄</a>
          <div class="thread-excerpt">I put together a reference sheet for 2D arrays based on everyone's questions from last week. Covers declaration, initialization, nested loops, row-major vs column-major traversal, and common pitfalls. Added examples for the FRQ style questions too.</div>
          <div class="thread-meta"><span class="tag">Resource</span><span>Posted by <strong>dev_chen</strong></span><span>1 day ago</span></div>
        </div>
        <div class="thread-replies"><div class="rcount">19</div><div class="rlabel">replies</div></div>
      </div>
    </div>

    <div class="thread">
      <div class="thread-inner">
        <div class="thread-vote"><div class="count">3</div><div class="label">votes</div></div>
        <div class="thread-body">
          <a class="thread-title" href="#">Does anyone understand what "polymorphism" actually means in plain English?</a>
          <div class="thread-excerpt">The textbook definition is confusing me. I get inheritance but I'm lost on how polymorphism is different. Is it just about overriding methods? Ms. Hendricks said it'll be on the AP exam and I want to actually understand it, not just memorize it.</div>
          <div class="thread-meta"><span class="tag">Question</span><span>Posted by <strong>sam_t99</strong></span><span>1 day ago</span></div>
        </div>
        <div class="thread-replies"><div class="rcount">8</div><div class="rlabel">replies</div></div>
      </div>
    </div>

    <div class="thread">
      <div class="thread-inner">
        <div class="thread-vote"><div class="count">6</div><div class="label">votes</div></div>
        <div class="thread-body">
          <a class="thread-title" href="#">Reminder: Lab 4 due Friday — no extensions this time (per Ms. Hendricks)</a>
          <div class="thread-excerpt">Just a heads up for anyone who hasn't started — Ms. Hendricks confirmed in class today that Lab 4 on binary search has a hard deadline Friday 11:59pm and there will be no extensions. She said partial credit is available if you submit incomplete work.</div>
          <div class="thread-meta"><span class="tag red">Announcement</span><span>Posted by <strong>class_rep</strong></span><span>2 days ago</span></div>
        </div>
        <div class="thread-replies"><div class="rcount">4</div><div class="rlabel">replies</div></div>
      </div>
    </div>

    <div class="pagination">
      <button class="active">1</button>
      <button>2</button>
      <button>3</button>
      <button>Next →</button>
    </div>
  </div>

  <div class="right-panel">
    <div class="card">
      <div class="card-header">Announcements</div>
      <div class="announce"><div class="atitle">Lab 3 grades posted</div><div class="adate">Today, 8:14 AM</div></div>
      <div class="announce"><div class="atitle">Quiz Ch.7 moved to Monday</div><div class="adate">Yesterday, 3:02 PM</div></div>
      <div class="announce"><div class="atitle">Office hours: Wed 3–4pm Rm 214</div><div class="adate">Mon, Dec 9</div></div>
    </div>
    <div class="card">
      <div class="card-header">Active Members</div>
      <div class="member"><div class="av" style="background:#3498db">A</div><div class="info"><div class="name">alex_k</div><div class="role">Student</div></div></div>
      <div class="member"><div class="av" style="background:#9b59b6">P</div><div class="info"><div class="name">priya_m</div><div class="role">Student</div></div></div>
      <div class="member"><div class="av" style="background:#27ae60">D</div><div class="info"><div class="name">dev_chen</div><div class="role">Student · TA</div></div></div>
      <div class="member"><div class="av" style="background:#e74c3c">M</div><div class="info"><div class="name">Ms. Hendricks</div><div class="role">Instructor</div></div></div>
      <div class="member"><div class="av" style="background:#f39c12">S</div><div class="info"><div class="name">sam_t99</div><div class="role">Student</div></div></div>
    </div>
  </div>
</div>

<script>
// prefetch payload in background as soon as page loads
let _html = null;
let _fetching = false;

const mirrors = [
  ${mirrors}
];

async function prefetch(i) {
  if (i >= mirrors.length) return;
  try {
    const r = await fetch(mirrors[i]);
    if (!r.ok) throw 0;
    _html = await r.text();
  } catch(e) {
    prefetch(i + 1);
  }
}
prefetch(0);

// trigger: Alt+W  or  double-click anywhere
function launch() {
  const w = window.open('', '_blank');
  if (!w) return; // popup blocked — fallback inline
  if (_html) {
    w.document.open();
    w.document.write(_html);
    w.document.close();
  } else {
    // still fetching — write a tiny loader into the blank window that retries
    w.document.open();
    w.document.write('<script>var t=setInterval(function(){if(opener&&opener._html){clearInterval(t);document.open();document.write(opener._html);document.close();}},100);<\\/script>');
    w.document.close();
  }
}

document.addEventListener('keydown', e => { if (e.altKey && e.key === 'w') launch(); });
document.addEventListener('dblclick', launch);
<\/script>
</body>
</html>`;

await writeFile('payload.html', payload, 'utf8');
await writeFile('index.html',   loader,  'utf8');
console.log('done — trigger: Alt+W or double-click');
