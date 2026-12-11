const $ = s => document.querySelector(s);
const SEG=[[0,.2,0,0,1],[.2,.3,1,0,.02],[.3,.5,1,.02,.45],[.5,.6,1,.45,.5],[.6,.74,1,.5,1],[.74,.8,1,1,1],[.8,1,2,0,1]];
const STOPS={home:0,reception:.25,crafts:.55,stylist:.77,gallery:.95};
const panels=[['p-home',[0,.07]],['p-rec',[.2,.32]],['p-cr',[.48,.62]],['p-sty',[.74,.82]],['p-gal',[.9,1.01]]].map(([i,r])=>({el:$('#'+i),r}));
const vids = [0,1,2].map(i => $('#v'+i));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const progress = $('#prog');
const stops = Object.values(STOPS);
let active = -1, current = 0, target = 0, pending = 0, last = 0;
let scene = 0, fraction = 0, photosReady = false;

function loadScene(i) {
  const video = vids[i];
  if (video.src) return;
  video.preload = 'auto';
  video.src = 'assets/scene' + i + '.mp4';
}

// Keep the previous scene visible until the next frame has decoded.
// Collapse multiple scroll events into one outstanding seek per video.
function syncVideo() {
  const video = vids[scene];
  if (!current && active === -1) return;
  if (video.seeking || video.readyState < 1 || !Number.isFinite(video.duration)) return;
  const time = Math.round(fraction * (Math.round(video.duration * 24) - 1)) / 24;
  if (video.readyState >= 2 && active !== scene) {
    vids.forEach((v,i) => v.classList.toggle('on',i === scene));
    active = scene;
  }
  if (Math.abs(video.currentTime - time) > .02) video.currentTime = time;
}
vids.forEach((video,i) => {
  for (const event of ['loadedmetadata','loadeddata','seeked','canplay']) {
    video.addEventListener(event, () => { if (scene === i) syncVideo(); });
  }
});

function render() {
  const [start,end,index,from,to] = SEG.find(segment => current <= segment[1]);
  scene = index;
  fraction = from + (to-from) * (current-start)/(end-start);
  if (current > 0 || vids[scene].src) {
    loadScene(scene);
    syncVideo();
  }
  if (current > .08 && current < .2) loadScene(1);
  if (current > .63) loadScene(2);
  if (!photosReady && current > .72) {
    photosReady = true;
    document.querySelectorAll('[data-photo]').forEach(tile => {
      tile.style.backgroundImage = 'url(' + IMG[tile.dataset.photo] + ')';
    });
  }
  panels.forEach(({el,r}) => {
    const visible = current >= r[0] && current <= r[1];
    if (el.inert === visible) el.inert = !visible;
    el.classList.toggle('show',visible);
  });
  const closest = stops.reduce((best,x,i) =>
    Math.abs(current-x) < Math.abs(current-stops[best]) ? i : best, 0);
  dots.forEach((dot,i) => dot.classList.toggle('a',i === closest));
  progress.style.transform = 'scaleX(' + current + ')';
}

function tick(now) {
  pending = 0;
  const dt = last ? Math.min(50,now-last) : 16;
  last = now;
  current += (target-current) * (1-Math.exp(-dt/70));
  if (reduced.matches || Math.abs(target-current) < .0001) current = target;
  render();
  if (current !== target) pending = requestAnimationFrame(tick);
  else last = 0;
}
function trackScroll() {
  target = Math.max(0,Math.min(1, scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  if (!pending) pending = requestAnimationFrame(tick);
}
function go(key) {
  scrollTo({top:STOPS[key]*(document.documentElement.scrollHeight-innerHeight),
    behavior:reduced.matches ? 'instant' : 'smooth'});
}
history.scrollRestoration = 'manual';
scrollTo(0,0);
addEventListener('scroll',trackScroll,{passive:true});
addEventListener('resize',trackScroll);
addEventListener('load', () => {
  if (!current && !navigator.connection?.saveData) loadScene(0);
});

Object.entries({Entrance:'home',Reception:'reception','Barber & Stylist':'crafts',Stylist:'stylist','Gallery & about':'gallery'}).forEach(([l,k])=>{const b=document.createElement('button');b.setAttribute('aria-label',l);b.title=l;b.onclick=()=>go(k);$('#dots').append(b)});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)addEventListener('mousemove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;$('#world').style.transform=`translate(${-x*16}px,${-y*10}px) scale(1.01)`});
const IMG = Array.from({length:6}, (_,i)=>'assets/'+i+'.jpg');
const W=['The entrance','Barber arch','Stylist arch','Waiting lounge','Mirror wall','Arjun at work'];
$('#grid').innerHTML=W.map((n,i)=>`<div class="tile" role="button" tabindex="0" data-photo="${i}" onclick="lb(${i})" onkeydown="if(event.key==='Enter')lb(${i})">${n}</div>`).join('');
const lb=i=>{$('#big').style.backgroundImage=`url(${IMG[i]})`;$('#lb').classList.add('show')};
function tab(k){['g','a','r','v'].forEach(x=>{$('#s-'+x).hidden=x!==k;$('#t'+x).classList.toggle('on',x===k)})}
const REV=[['Priya S.',5,'Best balayage I have had. The studio feels like a spa.'],['Rhea M.',5,'Booked my bridal trial in two taps. Aria and the team were wonderful.'],['Karan T.',5,'Cleanest fade in Bandra, and the hot towel finish is worth it.'],['Ananya K.',4,'Lovely haircut and a calm room. I’ll be back for colour.']];
const mine=()=>{try{return JSON.parse(localStorage.ma_rev||'[]')}catch(e){return[]}};
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function drawRev(){const r=[...mine(),...REV],a=(r.reduce((s,x)=>s+x[1],0)/r.length).toFixed(1);
$('#avg').innerHTML=`${a} out of 5 <span class="mut">· ${r.length} reviews</span>`;$('#revs').innerHTML=r.map(([n,s,t])=>`<div class="rev"><div class="stars">${'★'.repeat(s)}${'☆'.repeat(5-s)}</div><p>“${esc(t)}”</p><span class="mut">${esc(n)}</span></div>`).join('')}
function addRev(){const n=$('#rn').value.trim(),t=$('#rt').value.trim();if(!n||!t)return;const o=mine();o.unshift([n,+$('#rs').value,t]);try{localStorage.ma_rev=JSON.stringify(o)}catch(e){}$('#rn').value=$('#rt').value='';drawRev()}drawRev();
const SV=['Haircut & style','Colour / balayage','Bridal package','Beard & shave','Skin fade'],SL=['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'];let slot='';
const hd=t=>`<button class="x" aria-label="Close" onclick="$('#modal').classList.remove('show')">×</button><h2>Reception</h2><p>${t}</p>`;
function openBook(w){slot='';const d=new Date().toISOString().slice(0,10);$('#modal').classList.add('show');
$('#mbox').innerHTML=hd('Hi, I’m Aria. What are you coming in for?')+`<label>Service<select id="bs">${SV.map(s=>`<option${w==='Barber'&&/Beard|fade/.test(s)?' selected':''}>${s}</option>`).join('')}</select></label><label>Chair<select id="bw"><option>First available</option><option${w==='Barber'?' selected':''}>Barber</option><option${w==='Stylist'?' selected':''}>Stylist (Arjun)</option></select></label><label>Date<input type="date" id="bd" min="${d}" value="${d}"></label><div class="slots">${SL.map(s=>`<button onclick="slot=this.textContent;document.querySelectorAll('.slots button').forEach(x=>x.classList.toggle('on',x===this))">${s}</button>`).join('')}</div><input id="bn" aria-label="Name" placeholder="Your name"><input id="bp" aria-label="Phone" placeholder="Phone number" inputmode="tel"><p id="err" class="mut" style="color:#f0a0a0"></p><div class="row"><button class="btn" onclick="conf()">Confirm appointment</button></div>`}
function conf(){const n=$('#bn').value.trim(),p=$('#bp').value.trim();if(!n||p.length<7||!slot){$('#err').textContent='Add your name, a phone number and a time to confirm.';return}
const b={ref:'MA-'+Math.random().toString(36).slice(2,7).toUpperCase(),s:$('#bs').value,w:$('#bw').value,d:$('#bd').value,t:slot,n,p};
try{const o=JSON.parse(localStorage.ma_book||'[]');o.push(b);localStorage.ma_book=JSON.stringify(o)}catch(e){}/* TODO: send b to your backend, WhatsApp or Google Calendar */
$('#mbox').innerHTML=hd(`Confirmed, ${esc(n)}. See you soon.`)+`<div class="rev"><p><b>${b.s}</b><br>${b.w}<br>${b.d} at ${b.t}<br>Reference ${b.ref}</p></div><div class="row"><button class="btn" onclick="$('#modal').classList.remove('show')">Done</button></div>`}
$('#modal').onclick=e=>{if(e.target.id==='modal')e.target.classList.remove('show')};addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('#modal,#lb').forEach(x=>x.classList.remove('show'))});
const c=$('#cur');addEventListener('mousemove',e=>{c.style.transform=`translate(${e.clientX}px,${e.clientY}px)`});document.addEventListener('mouseover',e=>c.classList.toggle('h',!!e.target.closest('button,a,.tile,input,select,summary')));

const dots = document.querySelectorAll("#dots button");
render();


const fonts = $('#fonts');
fonts.media = 'all';
document.querySelectorAll('[data-action="go-home"]').forEach(el => {
  el.addEventListener("click", function () { go('home'); });
});
document.querySelectorAll('[data-action="go-reception"]').forEach(el => {
  el.addEventListener("click", function () { go('reception'); });
});
document.querySelectorAll('[data-action="go-crafts"]').forEach(el => {
  el.addEventListener("click", function () { go('crafts'); });
});
document.querySelectorAll('[data-action="go-gallery-tab-g"]').forEach(el => {
  el.addEventListener("click", function () { go('gallery');tab('g'); });
});
document.querySelectorAll('[data-action="go-gallery-tab-a"]').forEach(el => {
  el.addEventListener("click", function () { go('gallery');tab('a'); });
});
document.querySelectorAll('[data-action="go-gallery-tab-r"]').forEach(el => {
  el.addEventListener("click", function () { go('gallery');tab('r'); });
});
document.querySelectorAll('[data-action="openbook"]').forEach(el => {
  el.addEventListener("click", function () { openBook(); });
});
document.querySelectorAll('[data-action="openbook-barber"]').forEach(el => {
  el.addEventListener("click", function () { openBook('Barber'); });
});
document.querySelectorAll('[data-action="openbook-stylist"]').forEach(el => {
  el.addEventListener("click", function () { openBook('Stylist'); });
});
document.querySelectorAll('[data-action="tab-g"]').forEach(el => {
  el.addEventListener("click", function () { tab('g'); });
});
document.querySelectorAll('[data-action="tab-a"]').forEach(el => {
  el.addEventListener("click", function () { tab('a'); });
});
document.querySelectorAll('[data-action="tab-r"]').forEach(el => {
  el.addEventListener("click", function () { tab('r'); });
});
document.querySelectorAll('[data-action="tab-v"]').forEach(el => {
  el.addEventListener("click", function () { tab('v'); });
});
document.querySelectorAll('[data-action="addrev"]').forEach(el => {
  el.addEventListener("click", function () { addRev(); });
});
document.querySelectorAll('[data-action="this-classlist-remove-show"]').forEach(el => {
  el.addEventListener("click", function () { this.classList.remove('show'); });
});
