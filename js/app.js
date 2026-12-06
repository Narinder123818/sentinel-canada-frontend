/* Sentinel Canada — APP: state, panel, tabs, tour, stats, forecast, forms */
const HZ={fire:'Wildfire',flood:'Flood',storm:'Severe storm',heat:'Extreme heat'};
const LV=['','Advisory','Watch','Warning','Emergency'];
const REG={all:['All of Canada',[-141,41.7,-52,83]],west:['British Columbia and Yukon',[-141,48.3,-114,69.7]],prairies:['Prairies',[-120,49,-89,60.2]],central:['Ontario and Quebec',[-95.2,41.7,-57,62.6]],atlantic:['Atlantic Canada',[-68,43.3,-52.5,53.8]],north:['The North',[-136,59.5,-61,83]]};
const DRV={fire:['Temperature','Low humidity','Wind speed','Dry fuel','Recent rain'],flood:['River level','Snowmelt','Rain forecast','Soil saturation','Flood defences'],storm:['Instability','Wind shear','Humidity','Temperature','Stable air'],heat:['Daytime highs','Warm nights','Humidity','Urban heat','Breeze']};
const ACT={fire:['Avoid open fires and clear dry debris around your home.','Prepare to evacuate. Keep your vehicle fuelled and a go-bag by the door.'],flood:['Clear drains and know your local evacuation zone.','Move valuables off basement floors and avoid riverside roads.'],storm:['Secure outdoor items and charge your devices.','Shelter in a basement or interior room when a warning is issued.'],heat:['Drink water often and avoid outdoor work at midday.','Check on older neighbours and use cooling centres.']};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'k':String(n);
const ago=h=>h<1?Math.round(h*60)+' min ago':Math.round(h)+' h ago';
const $=id=>document.getElementById(id);
const trendOf=e=>{const pk=Math.min(6,Math.round(e.leadH/24));return Array.from({length:7},(_,i)=>Math.max(8,Math.min(99,Math.round(e.score-Math.abs(i-pk)*(7+e.sev*2)))))};
const driversOf=e=>DRV[e.type].map((k,i)=>[k,i===4?-(0.15+(100-e.score)/250):+(e.score/100*(0.92-i*0.13)).toFixed(2)]);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};

let data=[],region=store.get('sc-region','all'),active=new Set(Object.keys(HZ)),sel=null,tab='list';
const view=()=>data.filter(e=>active.has(e.type)&&(region==='all'||e.region===region)).sort((a,b)=>b.score-a.score);

/* ---------- Rendering ---------- */
function drawFilters(){const inReg=data.filter(e=>region==='all'||e.region===region);
  $('filters').innerHTML=Object.keys(HZ).map(t=>`<button class="pill t-${t}" data-t="${t}" aria-pressed="${active.has(t)}"><i></i>${HZ[t]} ${inReg.filter(e=>e.type===t).length}</button>`).join('');}
function drawHead(){const v=view();
  $('regionBtn').textContent=REG[region][0]+' ▾';
  $('title').textContent=`${v.length} active alert${v.length===1?'':'s'}`;
  $('subtitle').textContent=`${REG[region][0]}, next 7 days. The ${Math.min(v.length,10)} highest-risk alerts are toured on the map.`;
  $('counts').innerHTML=Object.keys(HZ).map(t=>`<span><b>${v.filter(e=>e.type===t).length}</b> ${HZ[t].toLowerCase()}</span>`).join('');
  const people=v.reduce((a,e)=>a+e.pop,0),prov=new Set(v.map(e=>e.place.slice(-2))).size;
  $('overlay').innerHTML=`<div><b>${prov}</b><span>Provinces and territories</span></div><div><b>${v.filter(e=>e.sev>=3).length}</b><span>Warnings or higher</span></div><div><b>${fmt(people)}</b><span>People in alert zones</span></div>`;}
function drawSide(){const v=view(),b=$('sbody');
  if(!v.length){b.innerHTML='<div class="card mute">No alerts match these filters. Turn on more hazards or choose another region.</div>';return;}
  if(!v.find(e=>e.id===sel))sel=v[0].id;
  const e=v.find(x=>x.id===sel),i=v.indexOf(e),tr=trendOf(e);
  if(tab==='list'){
    b.innerHTML=`<div class="card now t-${e.type}">
      <div class="tour"><button data-step="-1" aria-label="Previous alert">‹</button><span>Now showing: alert ${i+1} of ${v.length}</span><button data-step="1" aria-label="Next alert">›</button></div>
      <h3>${esc(e.name)}</h3><div class="small">${esc(e.place)} · issued ${ago(e.hAgo)}</div>
      <div style="margin-top:8px"><span class="tag">${HZ[e.type]} · ${LV[e.sev]}</span></div>
      <div class="score"><b>${e.score}</b><span class="mute">AI risk score / 100</span></div><div class="bar"><i style="width:${e.score}%"></i></div>
      <dl class="facts"><div><dt>Impact in</dt><dd>${e.leadH} h</dd></div><div><dt>People</dt><dd>${fmt(e.pop)}</dd></div><div><dt>Peak day</dt><dd>${['Today','Day 2','Day 3','Day 4','Day 5','Day 6','Day 7'][tr.indexOf(Math.max(...tr))]}</dd></div></dl>
      <div class="todo"><b>What to do now</b>${esc(ACT[e.type][e.sev>=3?1:0])}</div>
      <div class="links"><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lon}" target="_blank" rel="noopener">Directions</a><button class="btn ghost" data-tabgo="cast">See forecast</button></div></div>
      <div class="list">${v.map(x=>`<button class="li t-${x.type}${x.id===sel?' on':''}" data-id="${esc(x.id)}"><span class="dot"></span><span><strong>${esc(x.place)}</strong><small>${HZ[x.type]} · ${LV[x.sev]} · impact in ${x.leadH} h</small></span><em>${x.score}</em></button>`).join('')}</div>`;
  }else if(tab==='stats'){
    const hist=Array(24).fill(0);v.forEach(x=>{if(x.hAgo<24)hist[23-Math.floor(x.hAgo)]++});const hm=Math.max(1,...hist);
    const lv=[4,3,2,1].map(s=>[s,v.filter(x=>x.sev===s).length]);
    b.innerHTML=`<div class="big"><div><b>${v.length}</b><span>Active alerts</span></div><div><b>${fmt(v.reduce((a,x)=>a+x.pop,0))}</b><span>People in alert zones</span></div><div><b>${Math.max(...v.map(x=>x.score))}</b><span>Highest risk score</span></div><div><b>${Math.round(v.reduce((a,x)=>a+x.leadH,0)/v.length)} h</b><span>Average warning time</span></div></div>
      <div class="card"><b>When alerts were issued</b><div class="hist">${hist.map((n,h)=>`<i style="height:${n/hm*100}%" title="${n} alert(s)"></i>`).join('')}</div><div class="axis"><span>24 h ago</span><span>18 h</span><span>12 h</span><span>6 h</span><span>now</span></div></div>
      <div class="card"><b>Alerts by level</b>${lv.map(([s,n])=>`<div class="lv"><span>${LV[s]}</span><div class="bar"><i style="width:${n/v.length*100}%;background:${['','#7d8ba1','var(--heat)','var(--fire)','var(--redt)'][s]}"></i></div><span>${n}</span></div>`).join('')}</div>
      <div class="card"><b>Highest-risk communities</b><div class="list" style="margin-top:6px">${v.slice(0,5).map((x,n)=>`<button class="li t-${x.type}" data-id="${esc(x.id)}"><span class="dot"></span><span><strong>${n+1}. ${esc(x.place)}</strong><small>${HZ[x.type]}</small></span><em>${x.score}</em></button>`).join('')}</div></div>`;
  }else{
    b.innerHTML=`<div class="card t-${e.type}"><b>${HZ[e.type]} risk · ${esc(e.place)}</b><div class="small">7-day AI forecast. Band shows uncertainty; dashed line is the warning threshold (70).</div><div id="chart"><svg id="csvg" aria-label="7-day risk forecast"></svg></div></div>
      <div class="card"><b>Why the AI flagged this</b><div class="small">How much each factor pushes the risk up (red) or down (blue).</div>${driversOf(e).map(([k,x])=>{const w=Math.abs(x)*50;return `<div class="drv"><span>${k}</span><div class="tr"><i style="left:${x>=0?50:50-w}%;width:${w}%;background:${x>=0?'var(--redt)':'var(--flood)'}"></i></div><span>${x>0?'+':''}${Math.round(x*100)}</span></div>`}).join('')}</div>
      <div class="tour card"><button data-step="-1" aria-label="Previous alert">‹</button><span>Alert ${i+1} of ${v.length}</span><button data-step="1" aria-label="Next alert">›</button></div>`;
    drawChart(e,tr);
  }}
function drawChart(e,tr){const s=$('csvg');if(!s)return;const W=s.clientWidth||320,H=s.clientHeight||200,m={l:28,r:8,t:10,b:22};
  const X=i=>m.l+i*(W-m.l-m.r)/6,Y=v=>m.t+(100-v)*(H-m.t-m.b)/100,t=new Date();
  const days=tr.map((_,i)=>i?new Date(t.getFullYear(),t.getMonth(),t.getDate()+i).toLocaleDateString('en-CA',{weekday:'short'}):'Today');
  const band=tr.map((v,i)=>`${X(i)},${Y(Math.min(100,v+5+i*1.6))}`).join(' ')+' '+tr.map((v,i)=>`${X(i)},${Y(Math.max(0,v-5-i*1.6))}`).reverse().join(' ');
  s.innerHTML=[0,50,100].map(v=>`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#24324a"/><text class="ax" x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')
   +`<polygon points="${band}" fill="var(--c)" opacity=".18"/><line x1="${m.l}" x2="${W-m.r}" y1="${Y(70)}" y2="${Y(70)}" stroke="var(--redt)" stroke-dasharray="4 4"/>`
   +`<polyline points="${tr.map((v,i)=>X(i)+','+Y(v)).join(' ')}" fill="none" stroke="var(--c)" stroke-width="2.5"/>`
   +tr.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="var(--c)"><title>${days[i]}: ${v}</title></circle><text class="ax" x="${X(i)}" y="${H-5}" text-anchor="middle">${W<300&&i%2?'':days[i]}</text>`).join('');}
function drawNote(){const n=new Date(),nx=new Date(n.getTime()+15*60000),f=d=>d.toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit'});
  $('note').textContent=`Sample data for the prototype. Planned sources: NASA FIRMS, CWFIS, ECCC weather, Water Survey of Canada. Checked at ${f(n)}, next check at ${f(nx)}`;}
function render(){drawFilters();drawHead();drawSide();MAP.draw(view());}
function select(id,fly=true){sel=id;render();const e=data.find(x=>x.id===id);if(e&&fly)MAP.focus(e);}
function setRegion(r){region=r;store.set('sc-region',r);sel=null;render();MAP.bounds(REG[r][1]);const v=view();if(v[0])setTimeout(()=>select(v[0].id),900);}
function drawRegions(){const c=r=>data.filter(e=>r==='all'||e.region===r).length;
  $('regions').innerHTML=Object.entries(REG).map(([k,[n]])=>`<button class="reg${k==='all'?' all':''}" data-r="${k}"><b>${n}</b><span>${c(k)} alerts${k===region?' · your last choice':''}</span></button>`).join('');}

/* ---------- Events ---------- */
$('filters').addEventListener('click',ev=>{const b=ev.target.closest('.pill');if(!b)return;const t=b.dataset.t;active.has(t)?active.delete(t):active.add(t);render();});
$('sbody').addEventListener('click',ev=>{const st=ev.target.closest('[data-step]'),li=ev.target.closest('[data-id]'),tg=ev.target.closest('[data-tabgo]');
  if(st){const v=view(),i=v.findIndex(e=>e.id===sel);select(v[(i+ +st.dataset.step+v.length)%v.length].id);}
  else if(li)select(li.dataset.id);else if(tg)setTab(tg.dataset.tabgo);});
function setTab(t){tab=t;document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));drawSide();}
document.querySelector('.tabs').addEventListener('click',ev=>{const b=ev.target.closest('.tab');if(b)setTab(b.dataset.tab);});
svg.addEventListener('click',ev=>{const g=ev.target.closest('.mk');if(g)select(g.dataset.id);});
svg.addEventListener('keydown',ev=>{const g=ev.target.closest('.mk');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();select(g.dataset.id);}});
$('zoomCtl').addEventListener('click',ev=>{const z=ev.target.closest('button')?.dataset.z;if(z==='all')MAP.bounds(REG[region][1]);else if(z)MAP.zoom(z==='in'?.6:1.6);});
document.addEventListener('keydown',ev=>{if(ev.target.closest('input,select,textarea,dialog'))return;if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){const v=view();if(!v.length)return;const i=v.findIndex(e=>e.id===sel);select(v[(i+(ev.key==='ArrowRight'?1:-1)+v.length)%v.length].id);}});
$('regionBtn').addEventListener('click',()=>{drawRegions();$('regDlg').showModal();});
$('regions').addEventListener('click',ev=>{const b=ev.target.closest('.reg');if(!b)return;$('regDlg').close();store.set('sc-seen',1);setRegion(b.dataset.r);});
$('regDlg').addEventListener('click',ev=>{if(ev.target===$('regDlg'))$('regDlg').close();});
new ResizeObserver(()=>{if(tab==='cast'){const e=data.find(x=>x.id===sel);if(e)drawChart(e,trendOf(e));}}).observe($('sbody'));

/* Checklist */
const ITEMS=['Water: 4 litres per person per day for 3 days','Non-perishable food for 72 hours','Flashlight, radio and spare batteries','Phone power bank, fully charged','First-aid kit and a week of medications','Copies of ID and insurance in a waterproof bag','Cash in small bills','Plan for pets: food, carrier and records','Know your evacuation route and meeting place'];
let done=store.get('sc-check',[]);
function drawCheck(){$('check').innerHTML=ITEMS.map((t,i)=>`<li><label><input type="checkbox" data-i="${i}" ${done.includes(i)?'checked':''}><span>${t}</span></label></li>`).join('');$('ptext').textContent=`${done.length} of ${ITEMS.length} done`;$('pbar').style.width=done.length/ITEMS.length*100+'%';}
$('check').addEventListener('change',ev=>{const i=+ev.target.dataset.i;done=ev.target.checked?[...done,i]:done.filter(x=>x!==i);store.set('sc-check',done);drawCheck();});
$('form').addEventListener('submit',ev=>{ev.preventDefault();const pc=$('postal').value.trim().toUpperCase(),ct=$('contact').value.trim(),hz=[...document.querySelectorAll('[name=hz]:checked')].map(x=>HZ[x.value].toLowerCase()),ch=document.querySelector('[name=ch]:checked').value;
  let er='';if(!/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(pc))er='Enter a valid Canadian postal code, like K1A 0A6.';else if(!hz.length)er='Choose at least one hazard.';else if(ct.length<5)er='Enter a phone number or email address.';
  $('err').textContent=er;$('ok').style.display=er?'none':'block';if(!er)$('ok').textContent=`Demo only: ${pc} would get ${hz.join(', ')} alerts by ${ch}. Nothing is sent until the backend is connected.`;});

/* ---------- Start ---------- */
function start(useLeaflet){
  MAP=useLeaflet?LF:SV;MAP.init();
  API.getAlerts().then(list=>{data=list;render();drawCheck();drawNote();setInterval(drawNote,60000);
    MAP.bounds(REG[region][1]);
    if(!store.get('sc-seen',0)){drawRegions();$('regDlg').showModal();}else{const v=view();if(v[0])setTimeout(()=>select(v[0].id),900);}});
}
// Try a real map tile; if it loads (your own hosting), use Leaflet. If blocked, use the schematic map.
let started=false;const go=ok=>{if(started)return;started=true;start(ok&&!!window.L);};
const probe=new Image();probe.onload=()=>go(true);probe.onerror=()=>go(false);setTimeout(()=>go(false),2500);
probe.src='https://a.basemaps.cartocdn.com/dark_all/3/2/2.png';
