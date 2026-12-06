/* Sentinel Canada — MAP: real Leaflet basemap when tiles load, schematic SVG map otherwise */
/* ---------- Map: real Leaflet basemap when tiles can load, schematic SVG otherwise ---------- */
const P=(lo,la)=>[(lo+142)*6.1,(84.5-la)*9.4];
const SHAPES=[[-130,54.7,-127.9,52.2,-126.5,51.2,-124.2,49.9,-123.1,49.1,-123,49,-95.2,49,-95.2,49.4,-94.6,48.7,-89.5,48,-88,48.8,-84.8,46.8,-84.4,46.5,-82,46,-81.7,45,-81.7,43.3,-82.4,43,-83,42.3,-81,42.6,-79.1,42.9,-79.9,43.25,-79.4,43.65,-76.5,44.2,-74.7,45,-71.5,45,-70.8,45.4,-70,46.7,-69.2,47.45,-67.8,47.1,-67.8,45.7,-67.1,45.1,-66,45.3,-64.8,45.6,-65.5,44.7,-66.1,43.9,-65.3,43.5,-63.5,44.5,-61,45.2,-59.8,46,-60.4,47,-61.5,45.9,-63,45.8,-64.5,46.1,-64.8,47,-65.6,47.8,-64.2,48.9,-66.2,49.2,-69.5,48.2,-69.7,48.4,-67.5,49.3,-66.4,50.2,-62,50.3,-59,50.6,-57.1,51.4,-55.7,52.2,-56.2,53.6,-57.5,54.5,-60,55.4,-61.5,56.7,-62.5,58,-64.4,60.3,-65.2,59.2,-67.5,58.3,-69.2,59,-70,61,-72,61.8,-74.5,62.2,-77.8,62.5,-77.7,60.8,-77.3,59,-76.6,57.5,-77.2,55.5,-79.3,54.6,-78.9,52.5,-79.6,51.4,-80.5,51.4,-82.2,52.9,-82.3,55.1,-85,55.3,-87.5,56,-88.9,56.9,-90.8,57.3,-92.4,57.1,-93.2,58.6,-94.2,58.8,-94.7,60.5,-93.8,61.5,-92.5,62.5,-90.7,63.3,-88,64.2,-86.2,66.5,-85.5,68.5,-84.8,69.9,-89,68.8,-95,71.5,-97,68.5,-102,67.8,-108,68.3,-108.5,67.2,-113,67.8,-116,67.8,-118,69.2,-121,69.6,-125,69.4,-128.8,70.3,-131.7,69.6,-134.5,69.6,-137,69,-141,69.65,-141,60.3,-139.1,60.35,-137.6,59.2,-135.4,59.8,-133.4,58.4,-131.8,56.6,-130.1,56.1,-130,55.3],[-128.4,50.8,-125.3,50.3,-123.3,48.4,-124.8,48.6,-127.5,50],[-59.4,47.6,-52.7,47.5,-52.9,46.7,-53.6,46.7,-53.6,49.3,-55.5,49.9,-55.6,51.6,-57.1,51.4,-59.4,48.4],[-64.7,63.3,-65.5,62,-68,62.6,-71.5,63.5,-74,64.6,-77.5,64.3,-73.5,66.5,-73,68,-80,69.5,-85,69.9,-85,73.6,-80,73.7,-76,72.6,-71,71,-68,70.2,-66.5,68.5,-62,67,-63,65],[-119,71.5,-114,72.8,-105,73,-101.5,70.5,-104.5,68.6,-110,68.6,-116,69.2,-118.5,70.5],[-125.5,72,-124,74.3,-117,74.3,-115.5,73.3,-120.5,71.4],[-80,74.5,-92,74.8,-96,76.5,-92,77.5,-90,80.5,-80,82.8,-64,82.8,-70,80,-77,78.5,-78.5,76.6]];
const svg=document.getElementById('smap');let vb=[0,0,555,410],anim=0;
const SV={
  init(){let g='';for(let la=45;la<=80;la+=5)g+=`<path class="grat" d="M0 ${P(0,la)[1]}H555"/>`;for(let lo=-140;lo<=-55;lo+=10)g+=`<path class="grat" d="M${P(lo,0)[0]} 0V410"/>`;
    g+=SHAPES.map(s=>{let d='';for(let i=0;i<s.length;i+=2)d+=(i?'L':'M')+P(s[i],s[i+1]).map(v=>v.toFixed(1)).join(' ');return `<path class="land" d="${d}Z"/>`}).join('');
    svg.innerHTML=g+'<g id="mks"></g>';},
  draw(list){const k=vb[2]/555;$('mks').innerHTML=list.map(e=>{const [x,y]=P(e.lon,e.lat);return `<g class="mk t-${e.type} s${e.sev}${e.id===sel?' sel':''}" data-id="${esc(e.id)}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y}) scale(${k})" tabindex="0" role="button" aria-label="${esc(HZ[e.type]+', '+e.place)}"><circle class="p" r="6"/><circle class="r" r="11"/><circle class="d" r="${4+e.sev}"/><title>${esc(e.place)}</title></g>`}).join('');},
  go(t){cancelAnimationFrame(anim);const f=[...vb],t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?1:650;
    const step=n=>{const p=Math.min(1,(n-t0)/D),q=1-(1-p)**3;vb=f.map((v,i)=>v+(t[i]-v)*q);svg.setAttribute('viewBox',vb.join(' '));const k=vb[2]/555;for(const m of svg.querySelectorAll('.mk'))m.setAttribute('transform',`translate(${m.dataset.x} ${m.dataset.y}) scale(${k})`);if(p<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step);},
  box([a,b,c,d]){const p1=P(a,d),p2=P(c,b),w=p2[0]-p1[0],h=p2[1]-p1[1],r=svg.clientWidth/Math.max(1,svg.clientHeight);let W=Math.max(w,h*r)*1.08,H=W/r;this.go([p1[0]+w/2-W/2,p1[1]+h/2-H/2,W,H]);},
  bounds(b){this.box(b)},focus(e){this.box([e.lon-4,e.lat-2.5,e.lon+4,e.lat+2.5])},
  zoom(f){const W=vb[2]*f,H=vb[3]*f;this.go([vb[0]+(vb[2]-W)/2,vb[1]+(vb[3]-H)/2,W,H])}
};
let lmap=null,lmk={};
const LF={
  init(){$('lmap').hidden=false;svg.style.display='none';lmap=L.map('lmap',{zoomControl:false,attributionControl:true,worldCopyJump:true}).setView([58,-96],3);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap © CARTO',maxZoom:12}).addTo(lmap);
    $('mapnote').textContent='Live basemap · sample alerts';},
  draw(list){for(const m of Object.values(lmk))m.remove();lmk={};
    for(const e of list){lmk[e.id]=L.marker([e.lat,e.lon],{icon:L.divIcon({className:'',iconSize:[24,24],html:`<span class="lm t-${e.type}${e.id===sel?' sel':''}"><i></i><b></b></span>`}),title:e.place,keyboard:true}).on('click',()=>select(e.id)).addTo(lmap);}},
  bounds([a,b,c,d]){lmap.flyToBounds([[b,a],[d,c]],{duration:.8})},focus(e){lmap.flyTo([e.lat,e.lon],7,{duration:.8})},
  zoom(f){f<1?lmap.zoomIn():lmap.zoomOut()}
};
let MAP=SV;
