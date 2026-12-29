/* ================= image fallback ================= */
function useFallback(img){
  if(img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  const words = (img.alt || '').trim().split(/\s+/).filter(Boolean);
  const label = words.slice(0,2).map(w => w[0]).join('').toUpperCase() || '•';
  img.style.display = 'none';
  const span = document.createElement('span');
  span.className = 'fallback-label';
  span.textContent = label;
  img.parentElement.appendChild(span);
}

/* ================= keyboard activation for role="button" cards ================= */
document.querySelectorAll('[role="button"]').forEach(el=>{
  el.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      el.click();
    }
  });
});

/* ================= overlay close helper ================= */
let lastFocus = null;
function animateClose(el){
  if(!el.classList.contains('open') || el.classList.contains('closing')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = ()=>{ el.classList.remove('open','closing'); if(lastFocus && lastFocus.focus) lastFocus.focus(); lastFocus = null; };
  if(reduce){ finish(); return; }
  el.classList.add('closing'); setTimeout(finish, 160);
}
/* ================= case study reader (drawer) ================= */
function openCase(key, keepFocus){
  const ov = document.getElementById('caseOv'), box = document.getElementById('caseBox');
  let found = false;
  ov.querySelectorAll('.case-art').forEach(a => { const on = a.dataset.case === key; a.hidden = !on; if(on) found = true; });
  if(!found) return;
  if(!keepFocus) lastFocus = document.activeElement;
  ov.classList.remove('closing'); ov.classList.add('open');
  box.scrollTop = 0;
  setTimeout(()=>box.querySelector('.modal-close').focus({preventScroll:true}), 40);
}
function closeCase(e){ if(e && e.stopPropagation) e.stopPropagation(); animateClose(document.getElementById('caseOv')); }
document.querySelectorAll('.case-row').forEach(r => r.addEventListener('click', () => openCase(r.dataset.case)));
document.querySelectorAll('[data-case-go]').forEach(b => b.addEventListener('click', () => openCase(b.dataset.caseGo, true)));

/* ================= window scroll progress + top nav highlighting ================= */
const sections = Array.from(document.querySelectorAll('main > section, footer'));
const navLinks = document.querySelectorAll('.menu a');
const fab = document.getElementById('fab');
const fabProg = document.getElementById('fabProg');

function updateProgressAndFab(){
  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
  const progEl = document.getElementById('progress');
  if(progEl) progEl.style.transform = 'scaleX(' + (scrolled/100) + ')';
  if(fab && fabProg){
    fab.classList.toggle('show', window.scrollY > 400);
    fabProg.style.strokeDashoffset = 145 - (145 * scrolled / 100);
  }
}
window.addEventListener('scroll', updateProgressAndFab);
window.addEventListener('load', updateProgressAndFab);

const sectionIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
},{ threshold: 0.3 });
sections.forEach(s => sectionIO.observe(s));

/* reveal on scroll */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
},{ threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ================= animated count-up metrics ================= */
const counters = document.querySelectorAll('.num[data-count]');
const counterIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(!e.isIntersecting) return;
    counterIO.unobserve(e.target);
    const el = e.target;
    const target = parseFloat(el.getAttribute('data-count'));
    const noPlus = el.hasAttribute('data-noplus');
    const dur = 1400;
    const start = performance.now();
    function tick(now){
      const p = Math.min(1, (now - start)/dur);
      const eased = 1 - Math.pow(1-p, 3);
      const val = Math.round(target * eased);
      el.textContent = val + (noPlus ? '+' : 'M+');
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
},{threshold:0.4});
counters.forEach(c=>counterIO.observe(c));

/* ================= 3D tilt ================= */
const fineHover = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if(fineHover) document.querySelectorAll('.tilt').forEach(el=>{
  el.addEventListener('mousemove', (e)=>{
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - 0.5;
    const y = (e.clientY - r.top)/r.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-4px)`;
  });
  el.addEventListener('mouseleave', ()=>{ el.style.transform = ''; });
});

/* card mouse-follow glow (also used by approach, tool & cert cards) */
document.querySelectorAll('.card, .approach-card, .tool-card, .cert-card').forEach(card=>{
  card.addEventListener('mousemove', (e)=>{
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ================= magnetic buttons ================= */
if(fineHover) document.querySelectorAll('.magnetic').forEach(btn=>{
  btn.addEventListener('mousemove', (e)=>{
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width/2) * 0.25;
    const y = (e.clientY - r.top - r.height/2) * 0.35;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  });
  btn.addEventListener('mouseleave', ()=>{ btn.style.transform = ''; });
});

/* ================= custom cursor ================= */
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mx=0,my=0,rx=0,ry=0;
let ringOn=false;
const finePointer=window.matchMedia('(pointer:fine)').matches;
window.addEventListener('mousemove', (e)=>{
  mx = e.clientX; my = e.clientY;
  cursorDot.style.setProperty('--cx', mx+'px'); cursorDot.style.setProperty('--cy', my+'px');
  if(finePointer && !ringOn){ ringOn=true; requestAnimationFrame(ringLoop); }
}, {passive:true});
function ringLoop(){
  rx += (mx-rx)*0.18; ry += (my-ry)*0.18;
  cursorRing.style.setProperty('--cx', rx+'px'); cursorRing.style.setProperty('--cy', ry+'px');
  if(Math.abs(mx-rx) + Math.abs(my-ry) > 0.3) requestAnimationFrame(ringLoop); else ringOn=false;   // sleep when settled
}
document.querySelectorAll('a, button, .card, .chip, .stub, .cert-card, .tool-card, .node').forEach(el=>{
  el.addEventListener('mouseenter', ()=>cursorRing.classList.add('hover'));
  el.addEventListener('mouseleave', ()=>cursorRing.classList.remove('hover'));
});

/* ================= particle background ================= */
(function(){
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d', { alpha: true });
  let w,h,particles=[];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){ w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  const lite = window.innerWidth < 900 || window.matchMedia('(pointer:coarse)').matches;
  if(lite){ canvas.style.display='none'; return; }
  const COUNT = Math.min(40, Math.floor(window.innerWidth/36));
  for(let i=0;i<COUNT;i++){
    particles.push({
      x: Math.random()*w, y: Math.random()*h,
      vx: (Math.random()-0.5)*0.18, vy: (Math.random()-0.5)*0.18,
      r: Math.random()*1.4 + 0.4
    });
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgba(' + themeRGB('--accent-rgb') + ',0.5)';
    particles.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      if(p.x<0) p.x=w; if(p.x>w) p.x=0;
      if(p.y<0) p.y=h; if(p.y>h) p.y=0;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    });
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const dx = particles[i].x-particles[j].x, dy = particles[i].y-particles[j].y;
        const d = Math.sqrt(dx*dx+dy*dy);
        if(d < 110){
          ctx.strokeStyle = 'rgba(' + themeRGB('--teal-rgb') + ','+(0.12*(1-d/110))+')';
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(particles[i].x,particles[i].y); ctx.lineTo(particles[j].x,particles[j].y); ctx.stroke();
        }
      }
    }
  }
  let running=false, lastT=0;
  function loop(t){
    if(document.hidden || reduceMotion){ running=false; return; }
    if(t - lastT >= 32 && !window.__deckBusy){ lastT=t; draw(); }   // ~30fps is plenty for slow drifting dots
    requestAnimationFrame(loop);
  }
  function start(){ if(!running && !reduceMotion && !document.hidden){ running=true; requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange',start);
  setTimeout(start, 3000);   // after the landing intro has finished
})();

/* ================= ADDED: animations & widgets ================= */
const reduceMo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $q = s => document.querySelector(s), $$q = s => Array.from(document.querySelectorAll(s));

/* toast + copy */
let toastT; function toast(m){ const t=$q('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2000); }
async function copyText(v){ try{ await navigator.clipboard.writeText(v); toast('Copied: '+v); }catch(e){ toast(v); } }
$$q('[data-copy]').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); copyText(b.dataset.copy); }));

/* hero headline typing rotator */
(function(){
  const acc = $q('#heroH1 .accent'); if(!acc || reduceMo) return;
  const words = ['from brief to done.','with the whole team.','for brands abroad.','and the socials too.'];
  let w=0, i=words[0].length, del=true;
  function step(){
    if(del){ i--; acc.textContent = words[w].slice(0,i); if(i<=0){ del=false; w=(w+1)%words.length; } setTimeout(step,30); }
    else { i++; acc.textContent = words[w].slice(0,i); if(i>=words[w].length){ del=true; setTimeout(step,2600); } else setTimeout(step,60); }
  }
  setTimeout(step,3200);
})();

/* section titles: split words so they rise in */
$$q('h2.section-title').forEach(h=>{
  const txt = h.textContent.trim();
  h.innerHTML = txt.split(/\s+/).map((w,i)=>`<span class="w"><span style="transition-delay:${i*0.07}s">${w}</span></span>`).join(' ');
});
$$q('h2.section-title').forEach(h=>{ const o=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ h.classList.add('in-t'); o.disconnect(); } },{threshold:.4}); o.observe(h); });

/* experience: stubs slide in one by one, stamps land, rail fills */
const stubIO = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('shown'); stubIO.unobserve(e.target); } }),{threshold:.2});
$$q('.stub').forEach((s,i)=>{ s.style.transitionDelay = (i*0.08)+'s'; stubIO.observe(s); });
function railFill(){
  const list=$q('#stubList'), fill=$q('#stubRail'); if(!list||!fill) return;
  const r=list.getBoundingClientRect(); const p=Math.min(1,Math.max(0,(innerHeight*0.65 - r.top)/r.height));
  fill.style.height=(p*100)+'%';
}
addEventListener('scroll',railFill,{passive:true});

/* Play the PM — tabs */
(function(){
  const tabs = document.querySelector('.pm-tabs'); if(!tabs) return;
  const btns = tabs.querySelectorAll('button'), ink = tabs.querySelector('.pm-ink');
  function place(){ const b = tabs.querySelector('button.on'); if(!b || !b.offsetWidth) return;
    ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translateX(${b.offsetLeft}px)`; }
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    document.querySelectorAll('.pm-pane').forEach(p => { const on = p.dataset.pane === b.dataset.tab; p.classList.toggle('on', on); p.classList.toggle('swap', on); p.hidden = !on; });
    place();
    window.dispatchEvent(new Event('pm-tab'));
  }));
  addEventListener('resize', place);
  new ResizeObserver(place).observe(tabs);
  place();
})();

/* Impact vs Effort — drag ideas around a 2×2 */
(function(){
  const mx = document.getElementById('mx'), out = document.getElementById('mxPlan'); if(!mx || !out) return;
  const ideas = [
    { n:'Reply to comments', x:.12, y:.80 },
    { n:'Client update',     x:.30, y:.60 },
    { n:'Website copy',      x:.84, y:.76 },
    { n:'Resize old posts',  x:.14, y:.26 },
    { n:'Fourth logo option',x:.86, y:.20 }
  ];
  const groups = [
    { k:'g1', t:'Do now',  test:d => d.x < .5 && d.y >= .5 },
    { k:'g2', t:'Plan it', test:d => d.x >= .5 && d.y >= .5 },
    { k:'g3', t:'If time', test:d => d.x < .5 && d.y < .5 },
    { k:'g4', t:'Drop',    test:d => d.x >= .5 && d.y < .5 }
  ];
  const field = document.createElement('div'); field.className = 'mx-field'; mx.appendChild(field);
  const dots = ideas.map(d => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mx-dot'; b.setAttribute('aria-label', d.n + ', drag or use arrow keys');
    b.innerHTML = `<b>${d.n}</b>`;
    field.appendChild(b); d.el = b; return b;
  });
  let last = '';
  function draw(){
    ideas.forEach(d => { d.el.style.left = (d.x*100) + '%'; d.el.style.top = ((1-d.y)*100) + '%'; d.el.classList.toggle('flip', d.x > .6); });
    const sig = ideas.map(d => groups.findIndex(g => g.test(d))).join('');
    if(sig === last) return; last = sig;
    out.innerHTML = groups.map(g => {
      const items = ideas.filter(g.test).map(d => `<span>${d.n}</span>`).join('');
      return `<div class="mx-g ${g.k}"><b>${g.t}</b><div class="chips">${items || '<em>Nothing yet</em>'}</div></div>`;
    }).join('');
  }
  const clamp = v => Math.max(.04, Math.min(.96, v));
  ideas.forEach(d => {
    const el = d.el;
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('drag');
      const move = ev => { const r = field.getBoundingClientRect();
        d.x = clamp((ev.clientX - r.left)/r.width); d.y = clamp(1 - (ev.clientY - r.top)/r.height); draw(); };
      const up = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    el.addEventListener('keydown', e => {
      const step = .06, m = { ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,step], ArrowDown:[0,-step] }[e.key];
      if(!m) return; e.preventDefault(); d.x = clamp(d.x + m[0]); d.y = clamp(d.y + m[1]); draw();
    });
  });
  draw();
})();


/* ================= THEME (light / dark) ================= */
const __tc = {};
function themeRGB(name){ if(!(name in __tc)) __tc[name] = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '255,122,69'; return __tc[name]; }
addEventListener('themechange', ()=>{ for(const k in __tc) delete __tc[k]; });
function setTheme(t){
  const root = document.documentElement;
  root.setAttribute('data-theme', t);
  try{ localStorage.setItem('theme', t); }catch(e){}
  const meta = document.querySelector('meta[name="theme-color"]'); if(meta) meta.content = t === 'light' ? '#F6F2F4' : '#140F12';
  const b = document.getElementById('themeBtn'); if(b) b.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  dispatchEvent(new Event('themechange'));
}
function toggleTheme(fromEl){
  const root = document.documentElement, next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const swap = () => { root.classList.add('theme-switching'); setTheme(next); requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('theme-switching'))); };
  if(!document.startViewTransition || reduce){ swap(); return; }
  const r = (fromEl || document.getElementById('themeBtn')).getBoundingClientRect();
  const x = r.left + r.width/2, y = r.top + r.height/2, rad = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
  document.startViewTransition(swap).ready.then(()=>{
    document.documentElement.animate({ clipPath:[`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration:520, easing:'cubic-bezier(0.77,0,0.175,1)', pseudoElement:'::view-transition-new(root)' });
  }).catch(()=>{});
}
(function(){
  setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  const b = document.getElementById('themeBtn'); if(b) b.addEventListener('click', ()=>toggleTheme(b));
  /* follow the OS setting until the visitor picks a theme themselves */
  const mq = matchMedia('(prefers-color-scheme: light)');
  const follow = e => { let saved=null; try{ saved = localStorage.getItem('theme-picked'); }catch(_){} if(!saved) setTheme(e.matches ? 'light' : 'dark'); };
  if(mq.addEventListener) mq.addEventListener('change', follow);
  if(b) b.addEventListener('click', ()=>{ try{ localStorage.setItem('theme-picked','1'); }catch(e){} });
})();

/* Islamabad clock in nav */
(function(){
  const el=$q('#navClock'); if(!el) return;
  function t(){ const d=new Date(Date.now()+(new Date().getTimezoneOffset()+300)*60000); el.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
  t(); setInterval(t,15000);
})();

/* confetti + avatar easter egg */
function confetti(){
  if(reduceMo){ toast('Launched!'); return; }
  const cv=$q('#confetti'), x=cv.getContext('2d'); cv.width=innerWidth; cv.height=innerHeight;
  const col=['#96294A','#F0899F','#2F5961','#8FB3BA','#E3B04B'];
  const ps=Array.from({length:150},()=>({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*16,vy:Math.random()*-14-4,s:Math.random()*7+4,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:col[Math.random()*5|0]}));
  let f=0;(function tick(){ x.clearRect(0,0,cv.width,cv.height); ps.forEach(p=>{ p.vy+=.35; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); x.restore(); }); if(++f<180) requestAnimationFrame(tick); else x.clearRect(0,0,cv.width,cv.height); })();
}
(function(){ const av=$q('.hero-avatar'); if(!av) return; let n=0,tm; 
  av.addEventListener('click',()=>{ n++; clearTimeout(tm); tm=setTimeout(()=>n=0,1200); if(n>=5){ n=0; confetti(); toast('You found the launch button'); } }); })();

/* command palette (Ctrl/⌘ + K) */
(function(){
  const go=s=>window.deckGo?window.deckGo(s):document.querySelector(s).scrollIntoView({behavior:'smooth'});
  const cmds=[
    ['Go to Home',()=>go('#home')],['Go to Results',()=>go('#impact')],['See the projects',()=>go('#cases')],['Go to How I work',()=>go('#approach')],['Plan a content week',()=>go('#play')],
    ['Go to Experience',()=>go('#experience')],['Go to Skills',()=>go('#skills')],['Go to Tools and channels',()=>go('#tools')],['Contact',()=>go('#contact')],
    ['Copy email address',()=>copyText('shehreennasir010@gmail.com')],['Open resume (PDF)',()=>window.open('Shehreen_Nasir_Resume.pdf','_blank')],
    ['Switch light / dark theme',()=>toggleTheme()],['Celebrate a launch',()=>confetti()]
  ];
  const ov=$q('#pal'), inp=$q('#palIn'), list=$q('#palList'); let sel=0, f=cmds;
  function render(){ const q=inp.value.toLowerCase(); f=cmds.filter(c=>c[0].toLowerCase().includes(q)); sel=Math.min(sel,Math.max(0,f.length-1));
    list.innerHTML=f.map((c,i)=>`<button class="pitem ${i===sel?'sel':''}" data-i="${i}"><span class="k">${String(i+1).padStart(2,'0')}</span>${c[0]}${i===sel?'<kbd>↵</kbd>':''}</button>`).join('') || '<div class="pitem" style="color:var(--muted)">No matches</div>';
    list.querySelectorAll('[data-i]').forEach(b=>{ b.onclick=()=>run(+b.dataset.i); b.onmouseenter=()=>{ sel=+b.dataset.i; render(); }; }); }
  function open(){ ov.classList.add('open'); inp.value=''; sel=0; render(); setTimeout(()=>inp.focus(),40); }
  function close(){ ov.classList.remove('open'); }
  function run(i){ const c=f[i]; close(); if(c) setTimeout(c[1],120); }
  $q('#cmdBtn').addEventListener('click',open);
  ov.addEventListener('click',e=>{ if(e.target===ov) close(); });
  inp.addEventListener('input',()=>{ sel=0; render(); });
  addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); ov.classList.contains('open')?close():open(); return; }
    if(!ov.classList.contains('open')) return;
    if(e.key==='Escape') close();
    if(e.key==='ArrowDown'){ e.preventDefault(); sel=(sel+1)%f.length; render(); }
    if(e.key==='ArrowUp'){ e.preventDefault(); sel=(sel-1+f.length)%f.length; render(); }
    if(e.key==='Enter'){ e.preventDefault(); run(sel); }
  });
})();


/* ================= Content week planner ================= */
(function(){
  const out = document.getElementById('week'); if(!out) return;
  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const SPREAD = { 3:[0,2,4], 4:[0,2,4,5], 5:[0,1,2,3,4], 6:[0,1,2,3,4,5], 7:[0,1,2,3,4,5,6] };
  const PLAN = {
    skincare:{
      awareness:[['Reel','Texture shot of the hero product'],['Carousel','Three signs your skin is dehydrated'],['Post','Meet the range in one picture'],['Reel','Morning routine in 20 seconds'],['Carousel','One ingredient, explained simply'],['Story','Behind the scenes of a shoot'],['Post','Sunday reset routine']],
      engagement:[['Story','Poll: oily, dry or somewhere between?'],['Carousel','Skincare myths, true or false'],['Reel','Answering your top comment'],['Post','Tell us your non-negotiable step'],['Story','Q&A box, answers all day'],['Reel','Get ready with a customer'],['Post','Caption this one']],
      sales:[['Reel','Product in use, start to finish'],['Carousel','Which serum is right for you?'],['Post','Bundle of the week'],['Story','Customer review with a shop link'],['Carousel','What is in the box'],['Reel','Three ways to use one product'],['Story','Last day for the bundle']]
    },
    apparel:{
      awareness:[['Reel','A full shift in one outfit'],['Carousel','How our fabric handles a long day'],['Post','New colour, first look'],['Reel','Pocket tour'],['Carousel','Scrubs, lab coat or both?'],['Story','Packing orders with the team'],['Post','To everyone on the night shift']],
      engagement:[['Story','Poll: navy or burgundy?'],['Post','Tag your shift partner'],['Reel','Things only doctors will get'],['Carousel','You asked, we answered: sizing'],['Story','Vote for the next colour'],['Reel','Customer photos of the week'],['Post','What is in your pocket right now?']],
      sales:[['Reel','Fit check on three body types'],['Carousel','Find your size in four steps'],['Post','Group orders for your hospital'],['Story','Back in stock, with a link'],['Carousel','Build a set: top, pants, cap'],['Reel','Made to measure, how it works'],['Story','Free shipping reminder']]
    },
    home:{
      awareness:[['Reel','A bedroom makeover in 15 seconds'],['Carousel','Choosing a mattress without the jargon'],['Post','The new bed frame, styled'],['Reel','From flat box to finished bed'],['Carousel','Small room, big bed: it can work'],['Story','Mood board of the week'],['Post','Slow Sunday mornings']],
      engagement:[['Story','Poll: soft or firm?'],['Post','Show us your bedside table'],['Carousel','This or that: headboards'],['Reel','Bed making race'],['Story','Ask us anything about delivery'],['Post','Which side of the bed?'],['Reel','Pets who took over the bed']],
      sales:[['Reel','Close-up on fabric and finish'],['Carousel','Which size fits your room?'],['Post','Bed and mattress set offer'],['Story','Customer photo with a link'],['Carousel','Three storage beds compared'],['Reel','What delivery day looks like'],['Story','Offer ends tonight']]
    }
  };
  const TIP = { awareness:'Lead with reels and carousels people save and share.', engagement:'Ask something easy to answer, then reply to every comment.', sales:'Show the product working before you mention the price.' };
  let brand = 'skincare', goal = 'awareness';
  const n = document.getElementById('wkN'), nOut = document.getElementById('wkOut'), call = document.getElementById('wkCall');
  function draw(){
    const c = +n.value, on = SPREAD[c], list = PLAN[brand][goal]; let k = 0;
    n.style.setProperty('--p', ((c-3)/4*100) + '%'); nOut.textContent = c + ' posts';
    out.innerHTML = DAYS.map((d,i) => {
      if(!on.includes(i)) return `<div class="wk-row off" style="--i:${i}"><b>${d}</b><i>Community</i><span>Reply to comments and messages</span></div>`;
      const p = list[k++]; return `<div class="wk-row" style="--i:${i}"><b>${d}</b><i>${p[0]}</i><span>${p[1]}</span></div>`;
    }).join('');
    call.innerHTML = `<b>My rule for this goal:</b> ${TIP[goal]}`;
  }
  document.querySelectorAll('[data-wk]').forEach(b => b.addEventListener('click', () => {
    const group = b.dataset.wk;
    document.querySelectorAll(`[data-wk="${group}"]`).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    if(group === 'brand') brand = b.dataset.v; else goal = b.dataset.v;
    draw();
  }));
  n.addEventListener('input', draw);
  draw();
})();

/* ================= DECK: page-by-page navigation with animated transitions ================= */
(function(){
  const deck = document.getElementById('deck');
  if(!deck || !('animate' in Element.prototype)) return;   // very old browsers keep normal scrolling
  const root = document.documentElement;
  const navEl = document.querySelector('nav');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer:coarse)').matches;
  const NAMES = { home:'Home', impact:'Results', cases:'Projects', approach:'How I work', play:'Plan a week', experience:'Experience', skills:'Skills', tools:'Tools', contact:'Contact' };

  /* switch off the old scroll-driven helpers — the deck drives these now */
  try{ io.disconnect(); }catch(e){}
  try{ counterIO.disconnect(); }catch(e){}
  try{ sectionIO.disconnect(); }catch(e){}
  try{ removeEventListener('scroll', updateProgressAndFab); removeEventListener('load', updateProgressAndFab); }catch(e){}
  deck.querySelectorAll('.reveal').forEach(el => el.classList.remove('reveal'));

  /* wrap every section in a full-screen page */
  const secs = Array.from(deck.children).filter(el => el.matches('section, footer'));
  const slides = secs.map(sec => {
    const s = document.createElement('div');
    s.className = 'slide'; s.dataset.id = sec.id;
    sec.classList.remove('slide');
    sec.before(s); s.appendChild(sec);
    return s;
  });
  const N = slides.length;
  const pad = n => String(n).padStart(2,'0');
  const nameOf = i => NAMES[slides[i].dataset.id] || slides[i].dataset.id;
  root.classList.add('deck-on');

  function setNavH(){ root.style.setProperty('--nav-h', (navEl ? navEl.offsetHeight : 72) + 'px'); }
  setNavH(); addEventListener('resize', setNavH);

  /* ---------- UI chrome: dots, counter, hint, wipe line ---------- */
  const pager = document.createElement('div');
  pager.className = 'pager'; pager.setAttribute('aria-label','Page navigation');
  pager.innerHTML = slides.map((s,i)=>`<button type="button" aria-label="Go to ${nameOf(i)}"><span class="pg-label">${pad(i+1)} · ${nameOf(i)}</span></button>`).join('');
  document.body.appendChild(pager);
  const dots = Array.from(pager.children);
  dots.forEach((d,i)=> d.addEventListener('click', ()=>goTo(i)));

  const count = document.createElement('div');
  count.className = 'pg-count'; count.setAttribute('aria-hidden','true');
  count.innerHTML = `<span class="pg-cur"><span>01</span></span><span class="pg-bar"><i></i></span><span>${pad(N)}</span><span class="pg-name"></span>`;
  document.body.appendChild(count);
  const curEl = count.querySelector('.pg-cur'), barEl = count.querySelector('.pg-bar'), nameEl = count.querySelector('.pg-name');

  const hint = document.createElement('div');
  hint.className = 'pg-hint'; hint.setAttribute('aria-hidden','true');
  hint.innerHTML = `<span class="mouse"></span>${touch ? 'SWIPE' : 'SCROLL'}`;
  document.body.appendChild(hint);

  const wipe = document.createElement('div');
  wipe.className = 'wipe'; wipe.setAttribute('aria-hidden','true');
  wipe.innerHTML = '<div class="wipe-glow"></div><div class="wipe-line"></div><span class="wipe-tag l"></span><span class="wipe-tag r"></span>';
  document.body.appendChild(wipe);

  const progEl = document.getElementById('progress');
  const fabEl = document.getElementById('fab'), fabRing = document.getElementById('fabProg');
  const menuLinks = document.querySelectorAll('.menu a');

  let cur = 0, busy = false, pending = null;

  function frac(s){ const m = s.scrollHeight - s.clientHeight; return m > 0 ? s.scrollTop / m : 0; }
  function updateProgress(){
    const p = N > 1 ? Math.min(1, (cur + frac(slides[cur])) / (N - 1)) : 1;
    if(progEl) progEl.style.transform = 'scaleX(' + p + ')';
    if(fabEl){ fabEl.classList.toggle('show', cur > 0); if(fabRing) fabRing.style.strokeDashoffset = 145 - 145*p; }
    hint.classList.toggle('hide', cur !== 0 || slides[0].scrollTop > 40);
  }
  function updateUI(prev){
    dots.forEach((d,i)=>{ d.classList.toggle('on', i===cur); d.setAttribute('aria-current', i===cur ? 'true' : 'false'); });
    const id = slides[cur].dataset.id;
    menuLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#'+id));
    const span = document.createElement('span');
    span.textContent = pad(cur+1);
    if(prev !== undefined && !reduce) span.className = cur > prev ? 'from-below' : 'from-above';
    curEl.replaceChildren(span);
    barEl.style.setProperty('--p', N > 1 ? cur/(N-1) : 1);
    nameEl.textContent = nameOf(cur);
    updateProgress();
  }
  let progQ = 0, railQ = 0;
  addEventListener('scroll', e => {
    if(!progQ) progQ = requestAnimationFrame(() => { progQ = 0; updateProgress(); });
    /* the experience rail listened to window scroll; pages scroll internally now */
    if(typeof railFill === 'function' && e.target.dataset && e.target.dataset.id === 'experience' && !railQ)
      railQ = requestAnimationFrame(() => { railQ = 0; railFill(); });
  }, { passive:true, capture:true });

  /* ---------- per-page entrance: replays every visit ---------- */
  function runCounters(el){
    el.querySelectorAll('.num[data-count]').forEach(n=>{
      const target = parseFloat(n.dataset.count), noPlus = n.hasAttribute('data-noplus');
      const t0 = performance.now(), dur = reduce ? 1 : 1400;
      (function tick(now){
        const p = Math.min(1, (now - t0)/dur);
        n.textContent = Math.round(target*(1 - Math.pow(1-p,3))) + (noPlus ? '+' : 'M+');
        if(p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }
  function enter(s, animate){
    const sec = s.firstElementChild;
    sec.classList.add('in');
    sec.querySelectorAll('.section-title').forEach(h=>h.classList.add('in-t'));
    if(animate && !reduce){
      s.classList.remove('enter'); void s.offsetWidth; s.classList.add('enter');
      clearTimeout(s._t); s._t = setTimeout(()=>s.classList.remove('enter'), 2200);
    }
    runCounters(sec);
    if(s.dataset.id === 'experience' && typeof railFill === 'function') requestAnimationFrame(railFill);
  }
  function leave(s){
    const sec = s.firstElementChild;
    sec.classList.remove('in');
    sec.querySelectorAll('.section-title').forEach(h=>h.classList.remove('in-t'));
    s.classList.remove('enter');
  }

  /* ---------- the transitions: every page arrives its own way ---------- */
  const E = 'cubic-bezier(.77,0,.18,1)', OUT = 'cubic-bezier(.16,1,.3,1)', IN = 'cubic-bezier(.6,0,.8,.3)', SNAP = 'cubic-bezier(.65,0,.35,1)';
  const layer = document.createElement('div');
  layer.className = 'tx-layer'; layer.setAttribute('aria-hidden','true');
  document.body.appendChild(layer);
  let live = [];   // every transition animation, so each one is cancelled cleanly afterwards
  const A = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill:'both', easing:E }, o)); live.push(a); return a.finished; };
  const all = arr => Promise.all(arr);
  const mk = (cls, css) => { const d = document.createElement('div'); d.className = cls; if(css) d.style.cssText = css; layer.appendChild(d); return d; };
  const swap = (from, to) => { to.style.visibility = ''; from.style.visibility = 'hidden'; };
  const titleCard = i => { const t = mk('tx-title'); t.innerHTML = `<b>${pad(i+1)}</b><span>${nameOf(i)}</span>`; return t; };
  const TC_IN = [{ opacity:0, transform:'translate(-50%,-50%) scale(.85)' }, { opacity:1, transform:'translate(-50%,-50%) scale(1)' }];
  let pointer = null;
  addEventListener('pointerdown', e => { pointer = { x:e.clientX, y:e.clientY, t:performance.now() }; }, true);

  const FX = {
    /* HOME — an iris opens from wherever you clicked, with a gold ring riding its edge */
    async iris(from, to, dir, i, reveal){
      const W = innerWidth, H = innerHeight, D = 1150;
      const p = pointer && performance.now() - pointer.t < 900 ? pointer : { x:W/2, y:H/2 };
      const R = Math.hypot(Math.max(p.x, W - p.x), Math.max(p.y, H - p.y));
      const ring = mk('tx-ring', `left:${p.x}px;top:${p.y}px;width:${R*2}px;height:${R*2}px`);
      reveal();
      A(from, [{ transform:'scale(1)', filter:'brightness(1)' }, { transform:'scale(.9)', filter:'brightness(.3)' }], { duration:D });
      A(ring, [{ transform:'translate(-50%,-50%) scale(0)', opacity:1 }, { transform:'translate(-50%,-50%) scale(1)', opacity:.2 }], { duration:D });
      await A(to, [{ clipPath:`circle(0px at ${p.x}px ${p.y}px)` }, { clipPath:`circle(${R}px at ${p.x}px ${p.y}px)` }], { duration:D });
    },

    /* IMPACT — the screen fills with a barcode, a scanner beam verifies it, the bars drop away */
    async barcode(from, to, dir, i, reveal){
      const W = innerWidth, k = Math.max(.6, W/1280), bars = [];
      const frag = document.createDocumentFragment();
      let x = 0, n = 0;
      while(x < W){
        const w = Math.round([4,6,9,13,18,26,34][Math.floor(Math.random()*7)] * k);
        const d = document.createElement('i');
        const tone = n % 2 ? (Math.random() < .55 ? 'p' : 'g') : 'd';
        d.className = 'tx-bar ' + tone;
        d.style.cssText = `left:${x}px;width:${w+1}px;transform-origin:${(n % 4 < 2) === (dir > 0) ? 'bottom' : 'top'}`;
        d._d = Math.random()*230;
        frag.appendChild(d); bars.push(d);
        x += w; n++;
      }
      layer.appendChild(frag);
      const laser = mk('tx-laser');
      const t = mk('tx-title tx-stamp');
      t.innerHTML = `<b>${pad(i+1)}</b><span>${nameOf(i)}</span><em>Delivered</em>`;
      to.style.visibility = 'hidden';
      A(from, [{ transform:'scale(1)', filter:'brightness(1)' }, { transform:'scale(.94)', filter:'brightness(.4)' }], { duration:600 });
      await all(bars.map(d => A(d, [{ transform:'scaleY(0)' }, { transform:'scaleY(1)' }], { duration:380, delay:d._d, easing:OUT })));
      swap(from, to);
      A(t, TC_IN, { duration:260, easing:OUT });
      await A(laser, [{ transform:`translateY(${dir > 0 ? -4 : 104}vh)`, opacity:1 }, { transform:`translateY(${dir > 0 ? 104 : -4}vh)`, opacity:1 }], { duration:520, easing:'cubic-bezier(.45,0,.55,1)' });
      reveal();
      A(t, [{ opacity:1 }, { opacity:0, transform:'translate(-50%,-50%) scale(1.06)' }], { duration:220 });
      await all(bars.map(d => A(d, [{ transform:'scaleY(1)' }, { transform:'scaleY(0)' }], { duration:360, delay:d._d, easing:IN })));
    },

    /* stairs — five columns climb like steps (labelled with the process steps on the Method page) */
    async stairs(from, to, dir, i, reveal){
      const steps = ['Brief','Plan','Create','Deliver','Improve'];
      const labelled = to.dataset.id === 'approach';
      const cols = steps.map((s,k) => { const c = mk('tx-col', `left:${k*20}%`); if(labelled) c.innerHTML = `<em>${pad(k+1)}</em><span>${s}</span>`; return c; });
      const t = labelled ? null : titleCard(i);
      const order = k => dir > 0 ? k : 4 - k;
      to.style.visibility = 'hidden';
      A(from, [{ transform:'none' }, { transform:`translateY(${-dir*5}vh) scale(.95)` }], { duration:800 });
      await all(cols.map((c,k) => A(c, [{ transform:`translateY(${dir*100}%)` }, { transform:'translateY(0)' }], { duration:520, delay:order(k)*75, easing:SNAP })));
      swap(from, to);
      if(t){ await A(t, TC_IN, { duration:240, easing:OUT }); A(t, [{ opacity:1 }, { opacity:0 }], { duration:200, delay:120 }); }
      reveal();
      await all(cols.map((c,k) => A(c, [{ transform:'translateY(0)' }, { transform:`translateY(${-dir*100}%)` }], { duration:520, delay:order(k)*75, easing:SNAP })));
    },

    /* PLAY — the screen breaks into game pixels, then rebuilds as the next page */
    async pixels(from, to, dir, i, reveal){
      const size = innerWidth < 700 ? 54 : 80;
      const cols = Math.ceil(innerWidth/size), rows = Math.ceil(innerHeight/size);
      const frag = document.createDocumentFragment(), cells = [];
      for(let r = 0; r < rows; r++) for(let c = 0; c < cols; c++){
        const d = document.createElement('i'); d.className = 'tx-px';
        const roll = Math.random();
        if(roll < .06) d.classList.add('g'); else if(roll < .11) d.classList.add('t');
        d.style.cssText = `left:${c*size}px;top:${r*size}px;width:${size+1}px;height:${size+1}px`;
        d._d = (dir > 0 ? rows-1-r : r)/rows*260 + Math.random()*240;
        frag.appendChild(d); cells.push(d);
      }
      layer.appendChild(frag);
      const t = titleCard(i);
      to.style.visibility = 'hidden';
      await all(cells.map(d => A(d, [{ transform:'scale(0) rotate(45deg)' }, { transform:'scale(1) rotate(0deg)' }], { duration:260, delay:d._d, easing:OUT })));
      swap(from, to);
      await A(t, TC_IN, { duration:260, easing:OUT });
      reveal();
      A(t, [{ opacity:1 }, { opacity:0 }], { duration:220, delay:120 });
      await all(cells.map(d => A(d, [{ transform:'scale(1) rotate(0deg)' }, { transform:'scale(0) rotate(-45deg)' }], { duration:260, delay:d._d, easing:IN })));
    },

    /* PLAY — game-start shutters: two diagonal panels slam together, PRESS START, then slide apart.
       Only plain layers move (transform/opacity), so it stays smooth on slower machines. */
    async shutter(from, to, dir, i, reveal){
      const W = innerWidth, H = innerHeight;
      const a = mk('tx-sh a'), b = mk('tx-sh b');
      const seam = mk('tx-sh-seam', `width:${Math.hypot(W, H) + 40}px;transform:translate(-50%,-50%) rotate(${-Math.atan2(H, W)}rad) scaleX(0)`);
      const rot = `rotate(${-Math.atan2(H, W)}rad)`;
      const t = mk('tx-title tx-start'); t.innerHTML = `<b>${pad(i+1)}</b><span>${nameOf(i)}</span><em>Your turn</em>`;
      const s = dir > 0 ? 1 : -1;
      const inA = [{ transform:`translate(${-s*100}%,${-s*100}%)` }, { transform:'translate(0,0)' }];
      const inB = [{ transform:`translate(${s*100}%,${s*100}%)` }, { transform:'translate(0,0)' }];
      to.style.visibility = 'hidden';
      A(from, [{ transform:'scale(1)' }, { transform:'scale(.95)' }], { duration:560 });
      await all([ A(a, inA, { duration:560, easing:SNAP }), A(b, inB, { duration:560, delay:40, easing:SNAP }) ]);
      swap(from, to);
      A(seam, [{ transform:`translate(-50%,-50%) ${rot} scaleX(0)`, opacity:1 }, { transform:`translate(-50%,-50%) ${rot} scaleX(1)`, opacity:1 }], { duration:300, easing:OUT });
      await A(t, TC_IN, { duration:280, easing:OUT });
      await new Promise(r => setTimeout(r, 260));
      reveal();
      A(t, [{ opacity:1 }, { opacity:0 }], { duration:200 });
      A(seam, [{ opacity:1 }, { opacity:0 }], { duration:200 });
      await all([ A(a, inA.slice().reverse(), { duration:560, easing:SNAP }), A(b, inB.slice().reverse(), { duration:560, delay:40, easing:SNAP }) ]);
    },

    /* PRODUCTS — the site turns like a 3D cube onto its next face */
    async cube(from, to, dir, i, reveal){
      const D = 1150;
      deck.style.perspective = '1500px';
      from.style.transformOrigin = to.style.transformOrigin = `50% 50% ${-innerHeight/2}px`;
      reveal();
      A(from, [{ transform:'rotateX(0deg)', filter:'brightness(1)' }, { transform:`rotateX(${dir*90}deg)`, filter:'brightness(.2)' }], { duration:D });
      await A(to, [{ transform:`rotateX(${-dir*90}deg)`, filter:'brightness(.2)' }, { transform:'rotateX(0deg)', filter:'brightness(1)' }], { duration:D });
    },

    /* EXPERIENCE — slides sideways along a timeline, a glowing edge marking the year line */
    async push(from, to, dir, i, reveal){
      const D = 1050;
      const edge = mk('tx-edge' + (dir < 0 ? ' rev' : ''));
      edge.innerHTML = `<span>${pad(i+1)} · ${nameOf(i)}</span>`;
      reveal();
      A(from, [{ transform:'translateX(0)', filter:'brightness(1)' }, { transform:`translateX(${-dir*30}%)`, filter:'brightness(.3)' }], { duration:D });
      A(edge, [{ transform:`translateX(${dir>0?100:0}vw)` }, { transform:`translateX(${dir>0?0:100}vw)` }], { duration:D });
      A(edge, [{ opacity:1 }, { opacity:0 }], { duration:220, delay:D-120, easing:'linear' });
      await A(to, [{ transform:`translateX(${dir*100}%)` }, { transform:'translateX(0)' }], { duration:D });
    },

    /* SKILLS — venetian blinds flip shut, then flip open on the next page */
    async blinds(from, to, dir, i, reveal){
      const N = innerWidth < 700 ? 6 : 9, h = 100/N;
      layer.style.perspective = '1200px';
      const slats = Array.from({ length:N }, (_,k) => mk('tx-slat' + (k % 2 ? ' alt' : ''), `top:${k*h}%;height:${h+0.3}%`));
      const order = k => dir > 0 ? N-1-k : k;
      const t = titleCard(i);
      to.style.visibility = 'hidden';
      await all(slats.map((s,k) => A(s, [{ transform:`rotateX(${dir*90}deg)` }, { transform:'rotateX(0deg)' }], { duration:480, delay:order(k)*45, easing:OUT })));
      swap(from, to);
      await A(t, TC_IN, { duration:240, easing:OUT });
      reveal();
      A(t, [{ opacity:1 }, { opacity:0 }], { duration:200, delay:100 });
      await all(slats.map((s,k) => A(s, [{ transform:'rotateX(0deg)' }, { transform:`rotateX(${-dir*90}deg)` }], { duration:480, delay:120 + order(k)*45, easing:IN })));
    },

    /* TOOLS — the current page splits down a glowing seam and swings open like doors */
    async doors(from, to, dir, i, reveal){
      layer.style.perspective = '1800px';
      const side = dir > 0;   // forward: left/right doors · back: top/bottom doors
      const st = from.scrollTop;
      const halves = [0,1].map(k => {
        const c = from.cloneNode(true);
        c.classList.remove('enter','is-leaving'); c.classList.add('is-active','tx-clone');
        c.style.clipPath = side ? (k ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)') : (k ? 'inset(50% 0 0 0)' : 'inset(0 0 50% 0)');
        c.style.transformOrigin = side ? (k ? 'right center' : 'left center') : (k ? 'center bottom' : 'center top');
        layer.appendChild(c); c.scrollTop = st;
        return c;
      });
      const seam = mk('tx-seam' + (side ? '' : ' h'));
      from.style.visibility = 'hidden';
      reveal();
      const D = 1100, dl = 220;
      A(seam, [{ opacity:0, transform: side ? 'scaleY(0)' : 'scaleX(0)' }, { opacity:1, transform:'scale(1)' }], { duration:dl, easing:OUT });
      A(seam, [{ opacity:1 }, { opacity:0 }], { duration:300, delay:dl+150, fill:'forwards' });
      A(to, [{ transform:'scale(.84)', filter:'brightness(.3)' }, { transform:'scale(1)', filter:'brightness(1)' }], { duration:D, delay:dl });
      const sgn = k => k ? 1 : -1;
      await all(halves.map((c,k) => A(c, [
        { transform:'none', opacity:1 },
        { transform: side ? `translateX(${sgn(k)*62}%) rotateY(${-sgn(k)*30}deg)` : `translateY(${sgn(k)*62}%) rotateX(${sgn(k)*30}deg)`, opacity:0 }
      ], { duration:D, delay:dl })));
    },

    /* CERTIFICATIONS — the page flips over like a certificate card */
    async flip(from, to, dir, i, reveal){
      deck.style.perspective = '1800px';
      to.style.visibility = 'hidden';
      await A(from, [{ transform:'rotateY(0deg) scale(1)', filter:'brightness(1)' }, { transform:`rotateY(${-dir*90}deg) scale(.8)`, filter:'brightness(.45)' }], { duration:520, easing:IN });
      swap(from, to); reveal();
      const glint = mk('tx-glint');
      A(glint, [{ transform:'translateX(-120%) skewX(-18deg)', opacity:0 }, { opacity:1, offset:.4 }, { transform:'translateX(120%) skewX(-18deg)', opacity:0 }], { duration:900, delay:250, easing:'ease-in-out' });
      await A(to, [{ transform:`rotateY(${dir*90}deg) scale(.8)`, filter:'brightness(.45)' }, { transform:'rotateY(0deg) scale(1)', filter:'brightness(1)' }], { duration:760, easing:OUT });
    },

    /* CONTACT — warp tunnel: rings rush past as you zoom through to the last page */
    async warp(from, to, dir, i, reveal){
      const fwd = dir > 0;
      [0,1,2,3,4].forEach(k => {
        const r = mk('tx-warp');
        A(r, [
          { transform:`translate(-50%,-50%) scale(${fwd ? 0 : 2.6})`, opacity:0 },
          { opacity:.9, offset:.35 },
          { transform:`translate(-50%,-50%) scale(${fwd ? 2.6 : 0})`, opacity:0 }
        ], { duration:850, delay:k*90, easing:'cubic-bezier(.5,0,.75,0)' });
      });
      A(from, [{ transform:'scale(1)', opacity:1 }, { transform:`scale(${fwd ? 1.7 : .55})`, opacity:0 }], { duration:700, easing:IN });
      setTimeout(reveal, 300);
      await A(to, [{ transform:`scale(${fwd ? .5 : 1.6})`, opacity:0 }, { transform:'scale(1)', opacity:1 }], { duration:900, delay:300, easing:OUT });
    }
  };
  const FX_BY_ID = { home:'iris', impact:'barcode', cases:'cube', approach:'stairs', play:'shutter', products:'cube',
    experience:'push', skills:'blinds', tools:'doors', contact:'warp' };
  const FX_ORDER = Object.keys(FX);
  const fxFor = k => FX[FX_BY_ID[slides[k].dataset.id]] || FX[FX_ORDER[k % FX_ORDER.length]];

  function goTo(i){
    i = Math.max(0, Math.min(N-1, i));
    if(busy){ if(i !== cur) pending = i; return; }
    if(i === cur){ slides[cur].scrollTo({ top:0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    const from = slides[cur], to = slides[i], dir = i > cur ? 1 : -1, prev = cur;
    busy = window.__deckBusy = true;
    to.classList.add('is-active');
    to.scrollTop = dir > 0 ? 0 : to.scrollHeight;     // arriving from below lands at the bottom
    from.classList.add('is-leaving'); from.classList.remove('is-active');
    cur = i;
    updateUI(prev);
    try{ history.replaceState(null, '', '#' + to.dataset.id); }catch(e){}

    let revealed = false, finished = false;
    const reveal = () => { if(!revealed){ revealed = true; enter(to, true); } };
    const done = () => {
      if(finished) return; finished = true;
      live.forEach(a => a.cancel()); live = [];
      [from, to].forEach(s => { s.getAnimations().forEach(a => a.cancel()); s.style.visibility = s.style.zIndex = s.style.transformOrigin = ''; });
      wipe.getAnimations().forEach(a => a.cancel());
      deck.style.perspective = layer.style.perspective = '';
      layer.replaceChildren();
      void from.offsetWidth;   // let the browser drop the cancelled effects before the page is hidden
      from.classList.remove('is-leaving');
      leave(from);
      reveal();
      busy = window.__deckBusy = false;
      window.dispatchEvent(new Event('deck-arrived'));
      if(pending !== null){ const p = pending; pending = null; goTo(p); }
    };
    if(reduce){ done(); return; }
    from.style.zIndex = 1; to.style.zIndex = 2;
    Promise.resolve().then(() => fxFor(i)(from, to, dir, i, reveal, prev)).catch(() => {}).then(done);
    setTimeout(done, 3200);   // safety net if a browser never settles an animation
  }
  window.deckGo = sel => { const k = slides.findIndex(s => '#'+s.dataset.id === sel); if(k >= 0) goTo(k); };

  /* ---------- input: wheel, touch, keys, links ---------- */
  const blocked = () => document.querySelector('.modal-overlay.open, .cert-lightbox.open, .ov.open');
  function atEdge(s, dir){ return dir > 0 ? s.scrollTop + s.clientHeight >= s.scrollHeight - 2 : s.scrollTop <= 1; }

  /* A page only turns on a fresh gesture that *starts* at the page edge, so trackpad momentum
     never skips pages and long pages always scroll through their content first. */
  /* Page-turn rule (laptop + phone):
     a page only turns when its section has been resting at its end for a moment, and you then
     start a NEW scroll / swipe. Pushing on at the end never restarts the wait, so you can't get stuck,
     and momentum from the scroll that reached the end can't flip the page by itself. */
  const DWELL_LONG = 500, DWELL_SHORT = 350, GAP = 200;
  let arrivedAt = 0;                         // a page turn needs a gesture that began after the page arrived
  const edgeAt = { '1':0, '-1':0 };          // when the active section arrived at its bottom / top (0 = not there)
  const scrollable = s => s.scrollHeight > s.clientHeight + 4;
  function markEdges(){
    const s = slides[cur], now = performance.now();
    [1,-1].forEach(d => { if(atEdge(s, d)){ if(!edgeAt[d]) edgeAt[d] = now; } else edgeAt[d] = 0; });
  }
  function resetEdges(){ edgeAt['1'] = edgeAt['-1'] = 0; arrivedAt = performance.now(); markEdges(); }
  addEventListener('scroll', e => { if(e.target === slides[cur]) markEdges(); }, { passive:true, capture:true });
  const ready = (s, dir) => {
    markEdges();
    return atEdge(s, dir) && edgeAt[dir] && performance.now() - edgeAt[dir] > (scrollable(s) ? DWELL_LONG : DWELL_SHORT);
  };
  window.addEventListener('deck-arrived', resetEdges);
  resetEdges();

  const edgeHint = document.createElement('div');
  edgeHint.className = 'edge-hint'; edgeHint.setAttribute('aria-hidden','true');
  document.body.appendChild(edgeHint);
  let hintT = 0;
  function showHint(dir){
    const k = cur + dir; if(k < 0 || k >= N) return;
    edgeHint.textContent = `${touch ? 'Swipe' : 'Scroll'} again for ${nameOf(k)} ${dir > 0 ? '↓' : '↑'}`;
    edgeHint.classList.toggle('top', dir < 0);
    edgeHint.classList.add('show');
    clearTimeout(hintT); hintT = setTimeout(() => edgeHint.classList.remove('show'), 1400);
  }
  const introUp = () => !!document.getElementById('intro');

  let lastWheel = 0, gDir = 0, gOK = false, swallow = false;
  addEventListener('wheel', e=>{
    if(blocked()) return;
    if(introUp()){ e.preventDefault(); return; }          // no hidden page changes behind the intro
    if(Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const dir = Math.sign(e.deltaY); if(!dir) return;
    const now = e.timeStamp || performance.now(), fresh = now - lastWheel > GAP || dir !== gDir;
    lastWheel = now;
    const s = slides[cur];
    if(fresh){ gDir = dir; gOK = ready(s, dir) && now > arrivedAt + 60; swallow = false; }
    if(busy || swallow){ e.preventDefault(); return; }
    if(atEdge(s, dir)){
      e.preventDefault();
      if(cur + dir < 0 || cur + dir >= N) return;
      if(gOK){ gOK = false; swallow = true; edgeHint.classList.remove('show'); goTo(cur + dir); }
      else if(scrollable(s)) showHint(dir);
    }
  }, { passive:false });

  let ty = 0, tx = 0, tUp = false, tDown = false;
  addEventListener('touchstart', e=>{
    if(blocked()) return;
    const s = slides[cur];
    ty = e.touches[0].clientY; tx = e.touches[0].clientX;
    const late = (e.timeStamp || performance.now()) > arrivedAt + 60;
    tDown = late && ready(s, 1); tUp = late && ready(s, -1);
  }, { passive:true });
  addEventListener('touchmove', e=>{ if(introUp() && e.cancelable) e.preventDefault(); }, { passive:false });
  addEventListener('touchend', e=>{
    if(blocked() || busy || introUp()) return;
    if(e.target.closest && e.target.closest('input[type=range], [data-keys]')) return;
    const dy = ty - e.changedTouches[0].clientY, dx = tx - e.changedTouches[0].clientX;
    if(Math.abs(dy) < 50 || Math.abs(dx) > Math.abs(dy)) return;
    const dir = dy > 0 ? 1 : -1, s = slides[cur];
    if(dir > 0 ? tDown : tUp){ edgeHint.classList.remove('show'); goTo(cur + dir); }
    else if(atEdge(s, dir) && scrollable(s)) showHint(dir);
  }, { passive:true });

  addEventListener('keydown', e=>{
    if(blocked() || e.metaKey || e.ctrlKey || e.altKey) return;
    if(document.getElementById('intro') && /^(Arrow|Page|Home|End| )/.test(e.key)){ e.preventDefault(); return; }
    const t = e.target;
    if(t.matches && t.matches('input, textarea, select, [contenteditable]')) return;
    if(t.closest && t.closest('[data-keys]')) return;
    if(e.key === ' ' && t.matches && t.matches('button, a, [role=button]')) return;
    let dir = 0;
    if(e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1;
    else if(e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1;
    else if(e.key === 'Home'){ e.preventDefault(); goTo(0); return; }
    else if(e.key === 'End'){ e.preventDefault(); goTo(N-1); return; }
    if(!dir) return;
    e.preventDefault();
    if(busy) return;
    const s = slides[cur];
    if(atEdge(s, dir)) goTo(cur + dir);
    else s.scrollBy({ top: dir * s.clientHeight * 0.75, behavior: reduce ? 'auto' : 'smooth' });
  });

  document.addEventListener('click', e=>{
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if(!a) return;
    const k = slides.findIndex(s => '#'+s.dataset.id === a.getAttribute('href'));
    if(k < 0) return;
    e.preventDefault(); goTo(k);
  });
  if(fabEl){ fabEl.onclick = ()=>goTo(0); }

  /* ---------- start (respects a #hash in the URL) ---------- */
  let start = slides.findIndex(s => '#'+s.dataset.id === location.hash);
  if(start < 0) start = 0;
  cur = start;
  slides[cur].classList.add('is-active');
  updateUI();
  /* ---------- landing: intro mark dissolves, the site fades up out of a blur ---------- */
  const intro = document.getElementById('intro');
  let seenIntro = false;
  try{ seenIntro = sessionStorage.getItem('introSeen') === '1'; sessionStorage.setItem('introSeen','1'); }catch(e){}
  const chrome = [pager, count, hint, fabEl].filter(Boolean);
  function land(){
    const s = slides[cur];
    s.classList.add('landing');
    enter(s, true);
    setTimeout(() => s.classList.remove('landing'), 2600);
  }
  if(!intro || reduce){
    if(intro) intro.remove();
    if(cur !== 0) enter(slides[cur], true);
  } else {
    const hold = Math.max(200, (seenIntro ? 900 : 2000) - performance.now());
    setTimeout(() => {
      intro.style.animation = 'none';
      intro.animate([{ opacity:1 }, { opacity:0 }], { duration:800, easing:'cubic-bezier(.4,0,.2,1)', fill:'forwards' })
        .finished.then(() => intro.remove()).catch(() => intro.remove());
      intro.firstElementChild.animate([{ transform:'scale(1)', filter:'blur(0px)' }, { transform:'scale(1.3)', filter:'blur(10px)' }], { duration:800, easing:'cubic-bezier(.4,0,.2,1)', fill:'forwards' });
      deck.animate([{ opacity:0, transform:'scale(1.07)' }, { opacity:1, transform:'scale(1)' }], { duration:1300, easing:OUT });
      if(navEl) navEl.animate([{ opacity:0, transform:'translateY(-100%)' }, { opacity:1, transform:'translateY(0)' }], { duration:900, delay:450, easing:OUT, fill:'backwards' });
      chrome.forEach((el, k) => el.animate([{ opacity:0 }, { opacity:1 }], { duration:700, delay:800 + k*90, easing:'ease', fill:'backwards' }));
      land();
    }, hold);
  }

  /* the browser's own #hash jump would scroll inside the page — undo it */
  let touched = false;
  ['wheel','touchstart','keydown','pointerdown'].forEach(t => addEventListener(t, () => { touched = true; }, { passive:true, capture:true, once:true }));
  const top0 = ()=>{ if(!busy && !touched) slides[cur].scrollTop = 0; };
  requestAnimationFrame(top0); addEventListener('load', ()=>setTimeout(top0, 0), { once:true });
})();

/* ================= NAV DROPDOWNS ================= */
(function(){
  const nav = document.querySelector('nav'); if(!nav) return;
  const groups = Array.from(nav.querySelectorAll('.nav-group'));
  const panelOf = g => document.getElementById(g.getAttribute('aria-controls'));
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let openG = null, byHover = false, closeT = 0;

  function place(g){
    const p = panelOf(g), nr = nav.getBoundingClientRect(), br = g.getBoundingClientRect();
    if(innerWidth > 768){
      const w = p.offsetWidth || 260;
      const left = Math.max(12, Math.min(br.left - nr.left - 14, nr.width - w - 12));
      p.style.left = left + 'px'; p.style.right = 'auto';
      p.style.setProperty('--ox', (br.left - nr.left + br.width/2 - left) + 'px');
    } else {
      p.style.left = ''; p.style.right = '';
      p.style.setProperty('--ox', (br.left - nr.left + br.width/2 - 12) + 'px');
    }
  }
  function open(g, hover){
    if(openG && openG !== g) close();
    clearTimeout(closeT); place(g);
    panelOf(g).classList.add('open'); g.classList.add('open'); g.setAttribute('aria-expanded','true');
    openG = g; byHover = !!hover;
  }
  function close(){
    if(!openG) return;
    panelOf(openG).classList.remove('open'); openG.classList.remove('open'); openG.setAttribute('aria-expanded','false');
    openG = null; byHover = false;
  }
  const links = g => Array.from(panelOf(g).querySelectorAll('a'));

  groups.forEach(g => {
    const p = panelOf(g);
    g.addEventListener('click', () => {
      if(openG === g){ if(byHover){ byHover = false; } else close(); }
      else open(g, false);
    });
    g.addEventListener('keydown', e => {
      if(e.key === 'ArrowDown'){ e.preventDefault(); e.stopPropagation(); open(g, false); links(g)[0].focus(); }
    });
    g.addEventListener('mouseenter', () => { if(fine.matches) open(g, true); });
    [g, p].forEach(el => {
      el.addEventListener('mouseleave', () => { if(fine.matches && byHover){ clearTimeout(closeT); closeT = setTimeout(close, 160); } });
      el.addEventListener('mouseenter', () => clearTimeout(closeT));
    });
    p.addEventListener('keydown', e => {
      const L = links(g), i = L.indexOf(document.activeElement);
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); g.focus(); return; }
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
        e.preventDefault(); e.stopPropagation();
        const n = e.key === 'ArrowDown' ? (i+1) % L.length : e.key === 'ArrowUp' ? (i-1+L.length) % L.length : e.key === 'Home' ? 0 : L.length-1;
        L[n].focus();
      }
    });
    p.addEventListener('click', e => { if(e.target.closest('a')) close(); });
    p.addEventListener('focusout', e => { if(openG === g && !p.contains(e.relatedTarget) && e.relatedTarget !== g) close(); });
  });
  document.addEventListener('click', e => {
    if(openG && !panelOf(openG).contains(e.target) && !openG.contains(e.target)) close();
  }, true);
  addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
  addEventListener('resize', close);

  /* highlight the group that holds the page you are on */
  function sync(){
    const act = document.querySelector('.slide.is-active');
    const id = act ? act.dataset.id : (location.hash.slice(1) || 'home');
    groups.forEach(g => {
      let has = false;
      links(g).forEach(a => { const on = a.getAttribute('href') === '#' + id; a.setAttribute('aria-current', on ? 'true' : 'false'); if(on) has = true; });
      g.classList.toggle('active', has);
    });
  }
  const deckEl = document.getElementById('deck');
  if(deckEl) new MutationObserver(m => { if(m.some(r => r.target.classList && r.target.classList.contains('slide'))) sync(); })
    .observe(deckEl, { subtree:true, attributes:true, attributeFilter:['class'] });
  addEventListener('deck-arrived', () => { close(); sync(); });
  addEventListener('hashchange', sync);
  setTimeout(sync, 0);
})();
