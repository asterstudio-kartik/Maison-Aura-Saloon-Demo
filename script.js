
const $ = selector => document.querySelector(selector);
const IMG = [];

// Read only the embedded media from the archived source, never execute its code.
async function loadMedia() {
  const response = await fetch('./assets/studio-media.txt');
  if (!response.ok) throw new Error('Media unavailable');
  const source = await response.text();
  function values(name) {
    const start = new RegExp('\\b' + name + '\\s*=\\s*\\[').exec(source);
    if (!start) return [];
    const contents = source.slice(start.index, source.indexOf(']', start.index));
    return Array.from(contents.matchAll(/["'`]([^"'`]+)["'`]/g), m => m[1]);
  }
  IMG.push(...values('IMG'));
  document.querySelectorAll('#grid .tile').forEach((tile, i) => {
    if (IMG[i]) tile.style.backgroundImage = 'url(' + IMG[i] + ')';
  });
  const videos = values('V');
  if (videos.length !== 3) throw new Error('Missing studio videos');
  videos.forEach((data, i) => {
    vids[i].src = blob(data.slice(data.indexOf(',') + 1));
  });
}
const blob=b=>{const a=atob(b),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:'video/mp4'}))};
const vids=[0,1,2].map(i=>{const e=$('#v'+i);e.addEventListener('loadeddata',()=>{window.ld=(window.ld||0)+1;$('#barf')&&($('#barf').style.width=ld/3*100+'%')});return e});
const DUR=[6.04,12.27,3.92];
const SEG=[[0,.2,0,0,1],[.2,.3,1,0,.02],[.3,.5,1,.02,.45],[.5,.6,1,.45,.5],[.6,.74,1,.5,1],[.74,.8,1,1,1],[.8,1,2,0,1]];
const STOPS={home:0,reception:.25,crafts:.55,stylist:.77,gallery:.95};
const frame=p=>{for(const[a,b,v,f,g]of SEG)if(p<=b){const k=Math.min(1,Math.max(0,(p-a)/(b-a)));return{v,t:(f+(g-f)*k)*DUR[v]}}return{v:2,t:DUR[2]}};
const panels=[['p-home',[0,.07]],['p-rec',[.2,.32]],['p-cr',[.48,.62]],['p-sty',[.74,.82]],['p-gal',[.9,1.01]]].map(([i,r])=>({el:$('#'+i),r}));
let cur=0,act=-1;
const sp=()=>Math.min(1,scrollY/(document.body.scrollHeight-innerHeight));
(function loop(){cur+=(sp()-cur)*.1;const{v,t}=frame(cur);if(v!==act){vids.forEach((e,i)=>e.classList.toggle('on',i===v));act=v}
const tt=Math.max(0,Math.min(DUR[v]-.05,t));if(Math.abs(vids[v].currentTime-tt)>.02)vids[v].currentTime=tt;
panels.forEach(p=>p.el.classList.toggle('show',cur>=p.r[0]&&cur<=p.r[1]));
const ks=Object.values(STOPS);let b=0;ks.forEach((s,i)=>{if(Math.abs(cur-s)<Math.abs(cur-ks[b]))b=i});document.querySelectorAll('#dots button').forEach((d,i)=>d.classList.toggle('a',i===b));
$('#prog').style.transform=`scaleX(${cur})`;requestAnimationFrame(loop)})();
let an;function go(k){const H=document.body.scrollHeight-innerHeight,y=STOPS[k]*H,y0=scrollY,t0=performance.now(),D=Math.max(1400,Math.abs(y-y0)/H*10000);cancelAnimationFrame(an);(function s(n){const q=Math.min(1,(n-t0)/D),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;scrollTo(0,y0+(y-y0)*e);if(q<1)an=requestAnimationFrame(s)})(t0)}
Object.entries({Entrance:'home',Reception:'reception','Barber & Stylist':'crafts',Stylist:'stylist','Gallery & about':'gallery'}).forEach(([l,k])=>{const b=document.createElement('button');b.setAttribute('aria-label',l);b.title=l;b.onclick=()=>go(k);$('#dots').append(b)});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)addEventListener('mousemove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;$('#world').style.transform=`translate(${-x*16}px,${-y*10}px) scale(1.01)`});
const W=['The entrance','Barber arch','Stylist arch','Waiting lounge','Mirror wall','Arjun at work'];
$('#grid').innerHTML=W.map((n,i)=>`<div class="tile" role="button" tabindex="0" onclick="lb(${i})" onkeydown="if(event.key==='Enter')lb(${i})">${n}</div>`).join('');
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
scrollTo(0,0);history.scrollRestoration='manual';
loadMedia().catch(error => {
  console.warn(error);
  $('#loader')?.remove();
});
Promise.all(vids.map(v=>new Promise(r=>{v.readyState>=2?r():v.addEventListener('loadeddata',r,{once:true});setTimeout(r,9000)}))).then(()=>{$('#loader') && $('#loader').style && ($('#loader').style.opacity=0);setTimeout(()=>$('#loader')?.remove(),800)});
