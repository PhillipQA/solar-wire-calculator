{
/* Panel board tab: DIN-rail devices, terminal wiring and live checks. */
const {$,esc}=SW;
const BW=960,MOD=36,RX=80,RAILS=[205,425],NMOD=22,GY=612;
const DEV={
 dfuse:{n:"DC fuse",m:1,k:"dc",poles:[["a","b"]],t:[["a","t",.5,"+"],["b","b",.5,"+"]]},
 dcb:{n:"DC breaker",m:2,k:"dc",poles:[["a1","b1"],["a2","b2"]],t:[["a1","t",.5,"+"],["a2","t",1.5,"-"],["b1","b",.5,"+"],["b2","b",1.5,"-"]]},
 dspd:{n:"DC SPD",m:2,k:"dc",spd:1,t:[["p","t",.5,"+"],["m","t",1.5,"-"],["e","b",1,"PE"]]},
 acb:{n:"AC breaker",m:2,k:"ac",poles:[["a1","b1"],["a2","b2"]],t:[["a1","t",.5,"L"],["a2","t",1.5,"N"],["b1","b",.5,"L"],["b2","b",1.5,"N"]]},
 aspd:{n:"AC SPD",m:2,k:"ac",spd:1,t:[["l","t",.5,"L"],["n","t",1.5,"N"],["e","b",1,"PE"]]},
 ats:{n:"ATS",m:4,k:"ac",t:[["gl","t",.5,"L","I L"],["gn","t",1.5,"N","I N"],["xl","t",2.5,"L","II L"],["xn","t",3.5,"N","II N"],["ol","b",1.5,"L","OUT L"],["on","b",2.5,"N","OUT N"]],sw:{I:[["gl","ol"],["gn","on"]],II:[["xl","ol"],["xn","on"]]}}};
const COL={red:["#d62828","Red"],black:["#1d1d1f","Black"],brown:["#7a4a24","Brown"],blue:["#1f5fd1","Blue"],gy:["#2e9e44","Green-yellow"]};
const KEY="solarPanel1";
const sv=x=>{const e=document.getElementById(x);const v=e?parseInt(e.value):1;return v>0?Math.min(4,v):1};
let P={strings:sv("par"),devs:[],wires:[],seq:1,on:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&Array.isArray(s.devs))P=Object.assign(P,s,{on:false})}catch(e){}
P.devs=P.devs.filter(d=>DEV[d.type]);
let sel=null,pend=null,drag=null,CK=null;
const svg=$("pbsvg");
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
function glands(){const a=[];for(let i=1;i<=P.strings;i++)a.push(["pv"+i+"p","PV"+i+" +","dc","+"],["pv"+i+"m","PV"+i+" −","dc","-"]);
 a.push(["ipvp","INV PV+","dc","+"],["ipvm","INV PV−","dc","-"],["earth","EARTH","pe","PE"],["gl","GRID L","ac","L"],["gn","GRID N","ac","N"],["xl","GEN L","ac","L"],["xn","GEN N","ac","N"],["il","AC-IN L","ac","L"],["in","AC-IN N","ac","N"],["ol","AC-OUT L","ac","L"],["on","AC-OUT N","ac","N"],["hl","HOUSE L","ac","L"],["hn","HOUSE N","ac","N"]);return a}
const PEX=i=>340+i*40,PEY=548;
const dById=id=>P.devs.find(d=>d.id===id);
const dk=(d,t)=>"d"+d.id+"."+t;
function tinfo(k){if(k.startsWith("g.")){const G=glands();const i=G.findIndex(g=>g[0]===k.slice(2));if(i<0)return null;const x=50+i*(860/(G.length-1));return{x,y:GY,side:-1,h:G[i][3],name:G[i][1],k:G[i][2]}}
 if(k.startsWith("pe.")){const i=+k.slice(3);return{x:PEX(i),y:PEY,side:-1,h:"PE",name:"PE bar",k:"pe"}}
 const m=k.match(/^d(\d+)\.(\w+)$/);if(!m)return null;const d=dById(+m[1]);if(!d)return null;const D=DEV[d.type];const t=D.t.find(x=>x[0]===m[2]);if(!t)return null;
 const top=t[1]==="t";return{x:RX+d.slot*MOD+t[2]*MOD,y:RAILS[d.rail]+(top?-62:62),side:top?-1:1,h:t[3],name:D.n+" "+(t[4]||(t[3]==="+"?"+":t[3]==="-"?"−":t[3]))+(top?" (top)":" (bottom)"),k:D.k}}
function allTerms(){const a=glands().map(g=>"g."+g[0]);for(let i=0;i<8;i++)a.push("pe."+i);P.devs.forEach(d=>DEV[d.type].t.forEach(t=>a.push(dk(d,t[0]))));return a}
function autoCol(a,b){const h=[tinfo(a),tinfo(b)].map(x=>x&&x.h);if(h.includes("PE"))return"gy";if(h.includes("+"))return"red";if(h.includes("-"))return"black";if(h.includes("L"))return"brown";if(h.includes("N"))return"blue";return"black"}
function free(rail,slot,m,skip){if(slot<0||slot+m>NMOD)return false;return!P.devs.some(d=>d.id!==skip&&d.rail===rail&&slot<d.slot+DEV[d.type].m&&slot+m>d.slot)}
function nearFree(rail,slot,m,skip){for(let o=0;o<NMOD;o++){for(const s of[slot+o,slot-o])if(free(rail,s,m,skip))return s}return-1}
function addDev(type,rail,slot){const m=DEV[type].m;const s=nearFree(rail,Math.round(slot),m);if(s<0){let r2=1-rail,s2=nearFree(r2,0,m);if(s2<0)return null;rail=r2;slot=s2}else slot=s;const d={id:P.seq++,type,rail,slot};P.devs.push(d);return d}
function connect(a,b,col){if(a===b)return null;if(P.wires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a)))return null;const w={id:P.seq++,a,b,col:col||autoCol(a,b)};P.wires.push(w);return w}
function wpath(a,b){const A=tinfo(a),B=tinfo(b);if(!A||!B)return"";const k=Math.max(36,Math.min(110,Math.abs(B.y-A.y)*.5+30));
 return`M${A.x},${A.y} C${A.x},${A.y+A.side*k} ${B.x},${B.y+B.side*k} ${B.x},${B.y}`}
// ---------- drawing
function devSvg(d){const D=DEV[d.type],w=D.m*MOD,x=RX+d.slot*MOD,y=RAILS[d.rail]-80;const s=sel&&sel.k==="d"&&sel.id===d.id;
 let h=`<g class="dev" data-dev="${d.id}" transform="translate(${x},${y})"><rect x="1" y="0" width="${w-2}" height="160" rx="5" fill="#fbfbfa" stroke="${s?"#ffb400":"#b9bfc7"}" stroke-width="${s?3:1.5}"/>
 <rect x="1" y="0" width="${w-2}" height="34" rx="5" fill="#eceef0"/><rect x="1" y="126" width="${w-2}" height="34" rx="5" fill="#eceef0"/>`;
 if(d.type==="dcb"||d.type==="acb"){for(let i=0;i<2;i++)h+=`<rect x="${i*MOD+9}" y="62" width="18" height="34" rx="3" fill="${d.type==="dcb"?"#2563eb":"#2b2f36"}"/><rect x="${i*MOD+11}" y="64" width="14" height="13" rx="2" fill="#fff" opacity=".35"/>`;
  h+=`<rect x="5" y="100" width="${w-10}" height="12" rx="2" fill="${d.type==="dcb"?"#e3ecff":"#eceef0"}"/><text x="${w/2}" y="109.5" font-size="8" font-weight="800" text-anchor="middle" fill="#334">${d.type==="dcb"?"DC 2P":"AC 2P"}</text><text x="${w/2}" y="50" font-size="8" font-weight="800" text-anchor="middle" fill="#556">I-ON</text>`}
 else if(d.type==="dfuse"){h+=`<rect x="6" y="44" width="${w-12}" height="66" rx="4" fill="#dfe2e6" stroke="#b9bfc7"/><circle cx="${w/2}" cy="64" r="9" fill="#9aa1aa"/><path d="M${w/2-5} 64h10" stroke="#fff" stroke-width="2"/><text x="${w/2}" y="100" font-size="7.5" font-weight="800" text-anchor="middle" fill="#334">FUSE</text>`}
 else if(d.type==="dspd"||d.type==="aspd"){h+=`<rect x="${w/2-14}" y="52" width="28" height="16" rx="3" class="led" fill="#7fd99c"/><text x="${w/2}" y="88" font-size="9" font-weight="800" text-anchor="middle" fill="#334">SPD</text><text x="${w/2}" y="102" font-size="8" font-weight="700" text-anchor="middle" fill="#667">${d.type==="dspd"?"DC Type 2":"AC Type 2"}</text><path d="M${w/2+2} 106 l-6 9 h5 l-3 7 l8 -10 h-5 z" fill="#ffb400"/>`}
 else if(d.type==="ats"){h+=`<rect x="8" y="44" width="${w-16}" height="70" rx="6" fill="#e6e9ed" stroke="#b9bfc7"/><circle cx="${w/2}" cy="78" r="18" fill="#2b2f36"/><rect x="${w/2-3}" y="62" width="6" height="18" rx="2" fill="#ffb400"/><text x="${w/2-34}" y="66" font-size="9" font-weight="800" text-anchor="middle" fill="#334">I</text><text x="${w/2}" y="56" font-size="8" font-weight="800" text-anchor="middle" fill="#334">0</text><text x="${w/2+34}" y="66" font-size="9" font-weight="800" text-anchor="middle" fill="#334">II</text>
  <text x="${w/2-34}" y="104" font-size="7.5" font-weight="800" text-anchor="middle" fill="#334">MAIN</text><text x="${w/2+34}" y="104" font-size="7.5" font-weight="800" text-anchor="middle" fill="#334">BACKUP</text><circle class="led" cx="${w/2-34}" cy="88" r="4" fill="#9aa1aa"/><circle cx="${w/2+34}" cy="88" r="4" fill="#9aa1aa"/><text x="${w/2}" y="122" font-size="8" font-weight="800" text-anchor="middle" fill="#334">ATS</text>`}
 return h+`</g>`}
function draw(){
 let h=`<defs><linearGradient id="pbE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f4f6"/><stop offset="1" stop-color="#dfe2e6"/></linearGradient>
 <linearGradient id="pbR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5e8ec"/><stop offset=".5" stop-color="#aeb5be"/><stop offset="1" stop-color="#d3d7dc"/></linearGradient></defs>
 <rect x="20" y="20" width="920" height="600" rx="26" fill="url(#pbE)" stroke="#b5bbc3" stroke-width="3"/><rect x="40" y="40" width="880" height="560" rx="16" fill="#f7f8f9" stroke="#d6dade"/>
 ${[[52,52],[908,52],[52,588],[908,588]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#cfd4da" stroke="#9aa1aa"/>`).join("")}`;
 RAILS.forEach((y,i)=>{h+=`<rect x="60" y="${y-16}" width="840" height="32" rx="3" fill="url(#pbR)" stroke="#9aa1aa"/>`;for(let x=72;x<896;x+=30)h+=`<rect x="${x}" y="${y-4}" width="16" height="8" rx="3" fill="#8e959e" opacity=".55"/>`;
  h+=`<text x="62" y="${y-92}" font-size="13" font-weight="800" fill="${i?"#1f5fd1":"#b2541f"}">${i?"AC side":"DC side"}</text>`});
 h+=`<rect x="318" y="${PEY-11}" width="364" height="22" rx="4" fill="#d1ab3a" stroke="#9a7a1e"/><text x="500" y="${PEY+34}" font-size="12" font-weight="800" text-anchor="middle" fill="#556">PE / ground bar</text>`;
 P.devs.forEach(d=>h+=devSvg(d));
 const G=glands();G.forEach((g,i)=>{const x=50+i*(860/(G.length-1));const dc=g[2]==="dc";
  h+=dc?`<rect x="${x-8}" y="${GY+6}" width="16" height="40" rx="3" fill="#1d1d1f"/><rect x="${x-5}" y="${GY+46}" width="10" height="8" fill="#1d1d1f"/>`:`<rect x="${x-11}" y="${GY+6}" width="22" height="28" rx="4" fill="#2b2f36"/><rect x="${x-8}" y="${GY+34}" width="16" height="12" fill="#2b2f36"/>`;
  const [l1,l2]=g[1].split(" ");h+=`<text x="${x}" y="${GY+68}" font-size="10.5" font-weight="800" text-anchor="middle" fill="var(--ink)">${esc(l1)}</text><text x="${x}" y="${GY+81}" font-size="10.5" font-weight="800" text-anchor="middle" fill="${g[3]==="+"?"#d62828":g[3]==="-"?"var(--ink)":g[3]==="L"?"#7a4a24":g[3]==="N"?"#1f5fd1":"#2e9e44"}">${esc(l2||"")}</text>`});
 // wires
 P.wires.forEach(w=>{const d=wpath(w.a,w.b);if(!d)return;const c=COL[w.col]||COL.black;const s=sel&&sel.k==="w"&&sel.id===w.id;
  h+=`${s?`<path d="${d}" fill="none" stroke="#ffb400" stroke-width="12" stroke-linecap="round" opacity=".7"/>`:""}<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c[0]}" stroke-width="5.5" stroke-linecap="round"/>${w.col==="gy"?`<path d="${d}" fill="none" stroke="#f2d21b" stroke-width="5.5" stroke-dasharray="9 9"/>`:""}<path class="wl" d="${d}"/><path class="wh" data-w="${w.id}" d="${d}"/>`});
 if(drag&&drag.t==="w"&&drag.cur){const A=tinfo(drag.k);if(A)h+=`<path d="M${A.x},${A.y} C${A.x},${A.y+A.side*60} ${drag.cur[0]},${drag.cur[1]} ${drag.cur[0]},${drag.cur[1]}" fill="none" stroke="#ffb400" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>`}
 // terminals on top
 allTerms().forEach(k=>{const t=tinfo(k);if(!t)return;const p=pend===k;
  h+=`<g class="trm" data-term="${k}"><circle cx="${t.x}" cy="${t.y}" r="13" fill="transparent"/><circle class="sc" cx="${t.x}" cy="${t.y}" r="7.5" fill="#d5d9de" stroke="${p?"#ffb400":"#6b7480"}" stroke-width="${p?4:1.6}"/><path d="M${t.x-4} ${t.y+3} L${t.x+4} ${t.y-3}" stroke="#6b7480" stroke-width="1.6"/></g>`;
  if(k.startsWith("d")){const lab=(()=>{const m=k.match(/^d(\d+)\.(\w+)$/);const D=DEV[dById(+m[1]).type];const tt=D.t.find(x=>x[0]===m[2]);return tt[4]||(tt[3]==="-"?"−":tt[3])})();
   h+=`<text x="${t.x}" y="${t.side<0?t.y+20:t.y-12}" font-size="${lab.length>3?7.5:9}" font-weight="800" text-anchor="middle" fill="#556" pointer-events="none">${esc(lab)}</text>`}});
 svg.innerHTML=h;svg.classList.toggle("on",!!P.on)}
// ---------- checks
function build(o){const T=allTerms();const par={};T.forEach(k=>par[k]=k);const f=k=>{if(par[k]==null)return k;while(par[k]!==k){par[k]=par[par[k]];k=par[k]}return k};const u=(a,b)=>{if(par[a]==null||par[b]==null)return;par[f(a)]=f(b)};
 P.wires.forEach(w=>u(w.a,w.b));for(let i=1;i<8;i++)u("pe.0","pe."+i);
 P.devs.forEach(d=>{const D=DEV[d.type];if(D.poles&&((D.k==="dc"&&o.dc)||(D.k==="ac"&&o.ac)))D.poles.forEach(([a,b])=>u(dk(d,a),dk(d,b)));if(D.sw&&o.ats){const md=Array.isArray(o.ats)?o.ats[P.devs.filter(x=>x.type==="ats").indexOf(d)]:o.ats;if(md&&D.sw[md])D.sw[md].forEach(([a,b])=>u(dk(d,a),dk(d,b)))}});
 return f}
function check(){const g=r=>"g."+r;const same=(f,a,b)=>f(a)===f(b);
 const nA=P.devs.filter(d=>d.type==="ats").length;const combos=[[]];for(let i=0;i<nA;i++){const c2=[];combos.forEach(c=>{c2.push([...c,"I"],[...c,"II"])});combos.splice(0,combos.length,...c2)}
 const cache={};const B=(o,c)=>{const k=JSON.stringify([o,c]);return cache[k]||(cache[k]=build({...o,ats:c}))};
 const any=(o,a,b)=>combos.some(c=>same(B(o,c),a,b));
 const fO=build({});
 const items=[],E=new Set(),W=new Set();
 const path=(t,a,b,dc,dev,wrong)=>{let s="todo",m="";if(any({},a,b)){s="bad";m=`Connected straight through, with no ${dev}.`}else if(any(dc?{dc:1}:{ac:1},a,b))s="ok";else if(any({dc:1,ac:1},a,b)){s="bad";m=`Only connected through ${wrong}.`}items.push({s,t,m})};
 for(let i=1;i<=P.strings;i++){
  path(`PV${i} + → DC breaker or fuse → INV PV+`,g(`pv${i}p`),g("ipvp"),1,"DC breaker or fuse","an AC breaker. Use a DC-rated breaker or fuse");
  path(`PV${i} − → DC breaker → INV PV−`,g(`pv${i}m`),g("ipvm"),1,"DC breaker or fuse","an AC breaker. Use a DC-rated breaker")}
 {const ds=P.devs.filter(d=>d.type==="dspd");const fD=build({dc:1});const ok=ds.some(d=>same(fD,dk(d,"p"),g("ipvp"))&&same(fD,dk(d,"m"),g("ipvm"))&&same(fO,dk(d,"e"),"pe.0"));
  const rev=ds.some(d=>same(fD,dk(d,"p"),g("ipvm"))&&same(fD,dk(d,"m"),g("ipvp")));
  items.push({s:ok?"ok":rev?"bad":"todo",t:"DC SPD: + to PV+, − to PV−, ground to PE bar",m:rev?"The SPD's + and − are reversed.":ds.length&&!ok?"Wire all three SPD terminals.":""})}
 items.push({s:same(fO,g("earth"),"pe.0")?"ok":"todo",t:"EARTH cable → PE bar",m:""});
 const wa="a DC breaker. Use an AC breaker";
 path("GRID L → grid breaker → ATS → inverter AC-IN L",g("gl"),g("il"),0,"grid breaker",wa);
 path("GRID N → grid breaker → ATS → inverter AC-IN N",g("gn"),g("in"),0,"grid breaker",wa);
 path("GEN L → AC breaker → ATS → inverter AC-IN L",g("xl"),g("il"),0,"generator breaker",wa);
 path("GEN N → AC breaker → ATS → inverter AC-IN N",g("xn"),g("in"),0,"generator breaker",wa);
 path("AC-OUT L → (bypass ATS) → load breaker → HOUSE L",g("ol"),g("hl"),0,"load breaker",wa);
 path("AC-OUT N → (bypass ATS) → load breaker → HOUSE N",g("on"),g("hn"),0,"load breaker",wa);
 const byp=P.devs.some(d=>d.type==="ats"&&any({ac:1},dk(d,"ol"),g("hl")));
 if(byp){path("Bypass: GRID L → breaker → bypass ATS → HOUSE L",g("gl"),g("hl"),0,"breaker",wa);path("Bypass: GRID N → breaker → bypass ATS → HOUSE N",g("gn"),g("hn"),0,"breaker",wa)}
 {const as=P.devs.filter(d=>d.type==="aspd");const ok=as.some(d=>any({dc:1,ac:1},dk(d,"l"),g("gl"))&&any({dc:1,ac:1},dk(d,"n"),g("gn"))&&same(fO,dk(d,"e"),"pe.0"));
  items.push({s:ok?"ok":"todo",t:"AC SPD on the grid side: L, N, ground to PE bar",m:as.length&&!ok?"Wire L and N on the grid side and its ground to the PE bar.":""})}
 const G=glands(),gk=new Map(G.map(x=>["g."+x[0],x]));
 const scan=f=>{const nets={};allTerms().forEach(k=>{const r=f(k);(nets[r]=nets[r]||[]).push(k)});
  Object.values(nets).forEach(ks=>{if(ks.length<2)return;const roles=new Set(ks.filter(k=>gk.has(k)).map(k=>k.slice(2)));const pe=ks.some(k=>k.startsWith("pe."))||roles.has("earth");
   const has=r=>roles.has(r);const dc=[...roles].some(r=>gk.get("g."+r)[2]==="dc"),ac=[...roles].some(r=>gk.get("g."+r)[2]==="ac");
   const devT=t=>ks.some(k=>{const m=k.match(/^d(\d+)\./);return m&&dById(+m[1])?.type===t});
   if(dc&&ac)E.add("DC and AC wiring are connected together.");
   const pp=[...roles].filter(r=>/^pv\dp$|^ipvp$/.test(r)),mm=[...roles].filter(r=>/^pv\dm$|^ipvm$/.test(r));
   if(pp.length&&mm.length){const sh=pp.some(p=>mm.includes(p.replace(/p$/,"m")));E.add(sh?"Short circuit: a PV + and − are joined.":"Reverse polarity: a PV + is connected to a − terminal.")}
   const L=["gl","xl","il","ol","hl"].filter(has),N=["gn","xn","in","on","hn"].filter(has);
   if(L.length&&N.length){const sh=L.some(l=>N.includes(l.replace(/l$/,"n")));E.add(sh?"Short circuit: L and N are joined.":"L and N are swapped somewhere.")}
   if(pe&&(dc||ac))E.add("A live wire is connected to ground (PE).");
   if((has("gl")||has("gn"))&&(has("xl")||has("xn")))E.add("The grid and generator are tied together. They must only meet through the ATS.");
   if((has("ol")||has("on"))&&(has("gl")||has("gn")))E.add("The inverter's AC output is connected to the grid side. That backfeeds the grid. Use a 2-pole ATS so they can never touch.");
   if((has("ol")||has("on"))&&(has("xl")||has("xn")))E.add("The inverter's AC output is connected to the generator side.");
   if((has("ol")||has("on"))&&(has("il")||has("in")))E.add("The inverter's AC output is looped back to its own AC input.");
   if(ac&&devT("dspd"))E.add("A DC SPD is on an AC circuit. Use an AC SPD.");
   if(dc&&devT("aspd"))E.add("An AC SPD is on a DC circuit. Use a DC SPD.")})};
 scan(build({dc:1,ac:1}));combos.forEach(c=>scan(B({dc:1,ac:1},c)));
 P.wires.forEach(w=>{const h=[tinfo(w.a),tinfo(w.b)].map(t=>t&&t.h);
  if(h.includes("PE")&&w.col!=="gy")W.add("Ground wires should be green-yellow.");
  if(!h.includes("PE")&&w.col==="gy")W.add("Green-yellow is only for ground. Use another color for live wires.");
  if(h.includes("+")&&w.col==="black"&&!h.includes("-"))W.add("DC + wires are usually red, and − black.");
  if(h.includes("-")&&w.col==="red"&&!h.includes("+"))W.add("DC − wires are usually black, and + red.")});
 return{items,E:[...E],W:[...W]}}
function render(){draw();CK=check();const it=CK.items,ok=it.filter(x=>x.s==="ok").length;
 $("pb-pr").textContent=`${ok} of ${it.length} circuits done`;$("pb-pb").style.width=(ok/it.length*100)+"%";
 $("pb-ck").innerHTML=it.map(x=>`<li class="${x.s}"><i>${x.s==="ok"?"✓":x.s==="bad"?"✕":"○"}</i><span>${esc(x.t)}${x.m?`<small>${esc(x.m)}</small>`:""}</span></li>`).join("");
 const iss=[...CK.E.map(x=>`<li class="e">${esc(x)}</li>`),...CK.W.map(x=>`<li class="w">${esc(x)}</li>`)];
 $("pb-is").innerHTML=iss.length?iss.join(""):`<li class="o">No problems found.</li>`;
 const done=ok===it.length&&!CK.E.length;
 $("pb-st").innerHTML=done?`<div class="pbmsg ok">Panel wired correctly. Press Power on.</div>`:"";
 if(P.on&&CK.E.length){P.on=false;svg.classList.remove("on")}
 $("pb-on").textContent=P.on?"Power off":"Power on";
 selBar();save()}
function selBar(){const el=$("pbsel");
 if(!sel){el.innerHTML=`<span class="mut">Tap a device or wire to change or remove it.</span>`;return}
 if(sel.k==="w"){const w=P.wires.find(x=>x.id===sel.id);if(!w){sel=null;return selBar()}const A=tinfo(w.a),B=tinfo(w.b);
  el.innerHTML=`<b>Wire</b><span>${esc(A?A.name:"?")} → ${esc(B?B.name:"?")}</span><select id="pbw-c" aria-label="Wire color">${Object.entries(COL).map(([k,v])=>`<option value="${k}"${k===w.col?" selected":""}>${v[1]}</option>`).join("")}</select><button type="button" class="ib warn" id="pb-del">Remove wire</button>`;
  $("pbw-c").addEventListener("change",e=>{w.col=e.target.value;render()})}
 else{const d=dById(sel.id);if(!d){sel=null;return selBar()}const nw=P.wires.filter(w=>w.a.startsWith("d"+d.id+".")||w.b.startsWith("d"+d.id+".")).length;
  el.innerHTML=`<b>${esc(DEV[d.type].n)}</b><span class="mut">${d.rail?"AC rail":"DC rail"}, slot ${d.slot+1}</span>${nw?`<button type="button" class="ib" id="pb-unw">Remove its wires (${nw})</button>`:""}<button type="button" class="ib warn" id="pb-del">Remove</button>`;
  if($("pb-unw"))$("pb-unw").addEventListener("click",()=>{P.wires=P.wires.filter(w=>!w.a.startsWith("d"+d.id+".")&&!w.b.startsWith("d"+d.id+"."));render()})}
 $("pb-del").addEventListener("click",delSel)}
function delSel(){if(!sel)return;if(sel.k==="w")P.wires=P.wires.filter(w=>w.id!==sel.id);else{const id=sel.id;P.devs=P.devs.filter(d=>d.id!==id);P.wires=P.wires.filter(w=>!w.a.startsWith("d"+id+".")&&!w.b.startsWith("d"+id+"."))}sel=null;render()}
// ---------- input
function sp(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}}
svg.addEventListener("pointerdown",e=>{const t=e.target.closest("[data-term]");
 if(t){e.preventDefault();drag={t:"w",k:t.dataset.term,x0:e.clientX,y0:e.clientY,moved:false};svg.setPointerCapture(e.pointerId);return}
 const wh=e.target.closest("[data-w]");if(wh){sel={k:"w",id:+wh.dataset.w};render();return}
 const dv=e.target.closest("[data-dev]");
 if(dv){e.preventDefault();const d=dById(+dv.dataset.dev);const p=sp(e);drag={t:"d",d,off:p.x-(RX+d.slot*MOD)};svg.setPointerCapture(e.pointerId);sel={k:"d",id:d.id};render();return}
 if(pend){pend=null}if(sel){sel=null}render()});
svg.addEventListener("pointermove",e=>{if(!drag)return;const p=sp(e);
 if(drag.t==="d"){const D=DEV[drag.d.type];const rail=Math.abs(p.y-RAILS[0])<Math.abs(p.y-RAILS[1])?0:1;const slot=Math.round((p.x-drag.off-RX)/MOD);
  if(free(rail,slot,D.m,drag.d.id)&&(rail!==drag.d.rail||slot!==drag.d.slot)){drag.d.rail=rail;drag.d.slot=slot;draw()}}
 else{if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6)drag.moved=true;drag.cur=[p.x,p.y];draw()}});
svg.addEventListener("pointerup",e=>{if(!drag)return;const d=drag;drag=null;
 if(d.t==="d"){render();return}
 if(d.moved){const el=document.elementFromPoint(e.clientX,e.clientY);const t=el&&el.closest("[data-term]");if(t&&t.dataset.term!==d.k){const w=connect(d.k,t.dataset.term);if(w)sel={k:"w",id:w.id}}pend=null;render();return}
 if(pend&&pend!==d.k){const w=connect(pend,d.k);pend=null;if(w)sel={k:"w",id:w.id}}else pend=pend===d.k?null:d.k;render()});
svg.addEventListener("pointercancel",()=>{drag=null;draw()});
document.addEventListener("keydown",e=>{if(!sel||svg.closest(".tp").hidden)return;if((e.key==="Delete"||e.key==="Backspace")&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();delSel()}});
// palette
const PAL=[["dfuse","DC fuse"],["dcb","DC breaker 2P"],["dspd","DC SPD"],["acb","AC breaker 2P"],["aspd","AC SPD"],["ats","ATS"]];
const palIcon=t=>{const c=t==="dcb"?"#2563eb":t==="acb"?"#2b2f36":t==="dspd"||t==="aspd"?"#33c26b":t==="ats"?"#ffb400":"#9aa1aa";return`<svg viewBox="0 0 26 38"><rect x="1" y="1" width="24" height="36" rx="3" fill="#fbfbfa" stroke="#9aa1aa"/><rect x="7" y="12" width="12" height="14" rx="2" fill="${c}"/></svg>`};
$("pbpal").innerHTML=PAL.map(([t,n])=>`<button type="button" data-t="${t}">${palIcon(t)}<span>${n}</span></button>`).join("");
let pd=null;
$("pbpal").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;pd={t:b.dataset.t,x0:e.clientX,y0:e.clientY,id:e.pointerId,g:null}});
window.addEventListener("pointermove",e=>{if(!pd||e.pointerId!==pd.id)return;if(!pd.g&&Math.hypot(e.clientX-pd.x0,e.clientY-pd.y0)>8){pd.g=document.createElement("div");pd.g.className="ghost";pd.g.innerHTML=palIcon(pd.t);document.body.appendChild(pd.g)}if(pd.g){pd.g.style.left=e.clientX-20+"px";pd.g.style.top=e.clientY-30+"px"}});
window.addEventListener("pointerup",e=>{if(!pd||e.pointerId!==pd.id)return;const q=pd;pd=null;const D=DEV[q.t];
 if(q.g){q.g.remove();const r=svg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;const p=sp(e);const rail=Math.abs(p.y-RAILS[0])<Math.abs(p.y-RAILS[1])?0:1;const d=addDev(q.t,rail,(p.x-RX)/MOD-D.m/2);if(d)sel={k:"d",id:d.id};render()}
 else{const d=addDev(q.t,D.k==="dc"?0:1,0);if(d)sel={k:"d",id:d.id};render()}});
window.addEventListener("pointercancel",e=>{if(pd&&e.pointerId===pd.id){pd.g?.remove();pd=null}});
// controls
$("pb-str").value=P.strings;
$("pb-str").addEventListener("change",e=>{P.strings=+e.target.value;const ok=new Set(allTerms());P.wires=P.wires.filter(w=>ok.has(w.a)&&ok.has(w.b));render()});
$("pb-on").addEventListener("click",()=>{if(P.on){P.on=false;render();return}
 if(CK.E.length){svg.classList.remove("bang");void svg.offsetWidth;svg.classList.add("bang");$("pb-st").innerHTML=`<div class="pbmsg bad">${CK.E.some(x=>/Short/.test(x))?"Bang! Short circuit, the breakers tripped.":"Can't power on safely."} Fix the problems first.</div>`;return}
 P.on=true;render();if(CK.items.some(x=>x.s!=="ok"))$("pb-st").innerHTML=`<div class="pbmsg ok">Powered on. Some circuits aren't finished yet.</div>`});
let arm=0;$("pb-clr").addEventListener("click",()=>{if(!arm){arm=1;$("pb-clr").textContent="Tap again to clear";$("pb-clr").classList.add("warn");setTimeout(()=>{arm=0;$("pb-clr").textContent="Clear panel";$("pb-clr").classList.remove("warn")},2500);return}
 arm=0;$("pb-clr").textContent="Clear panel";$("pb-clr").classList.remove("warn");P.devs=[];P.wires=[];P.on=false;sel=null;pend=null;render()});
function example(){P.devs=[];P.wires=[];P.on=false;sel=null;pend=null;const n=P.strings;const g=r=>"g."+r;
 const gx=r=>{const G=glands();const i=G.findIndex(x=>x[0]===r);return 50+i*(860/(G.length-1))};const slotAt=(x,m)=>Math.max(0,Math.min(NMOD-m,Math.round((x-RX)/MOD-m/2)));
 let out;
 if(n===1){out=addDev("dcb",0,slotAt((gx("pv1p")+gx("pv1m"))/2,2));connect(g("pv1p"),dk(out,"a1"));connect(g("pv1m"),dk(out,"a2"))}
 else{let s0=0;const F=[];for(let i=1;i<=n;i++){const fp=addDev("dfuse",0,s0++),fm=addDev("dfuse",0,s0++);F.push([fp,fm]);connect(g(`pv${i}p`),dk(fp,"b"));connect(g(`pv${i}m`),dk(fm,"b"))}
  out=addDev("dcb",0,s0);F.forEach(([fp,fm])=>{connect(dk(fp,"a"),dk(out,"a1"));connect(dk(fm,"a"),dk(out,"a2"),"black")})}
 const ds=addDev("dspd",0,out.slot+3);
 connect(dk(out,"b1"),g("ipvp"));connect(dk(out,"b2"),g("ipvm"));connect(dk(ds,"p"),dk(out,"a1"));connect(dk(ds,"m"),dk(out,"a2"));connect(dk(ds,"e"),"pe.0");
 const sg=slotAt((gx("gl")+gx("gn"))/2,2);
 const plan=[["aspd",sg-3],["acb",sg],["acb",slotAt((gx("xl")+gx("xn"))/2,2)],["ats",slotAt((gx("il")+gx("in"))/2,4)],["ats",slotAt((gx("ol")+gx("on"))/2,4)],["acb",slotAt((gx("hl")+gx("hn"))/2,2)]];
 const st=[];let end=0;plan.forEach(([t,d],i)=>{st[i]=Math.max(0,d,end);end=st[i]+DEV[t].m});
 for(let i=plan.length-1,lim=NMOD;i>=0;i--){st[i]=Math.min(st[i],lim-DEV[plan[i][0]].m);lim=st[i]}
 const [as2,gb,xb,at,bp,lb]=plan.map(([t],i)=>{const d={id:P.seq++,type:t,rail:1,slot:st[i]};P.devs.push(d);return d});
 connect(g("gl"),dk(gb,"b1"));connect(g("gn"),dk(gb,"b2"));connect(dk(gb,"a1"),dk(at,"gl"));connect(dk(gb,"a2"),dk(at,"gn"));
 connect(g("xl"),dk(xb,"b1"));connect(g("xn"),dk(xb,"b2"));connect(dk(xb,"a1"),dk(at,"xl"));connect(dk(xb,"a2"),dk(at,"xn"));
 connect(dk(at,"ol"),g("il"));connect(dk(at,"on"),g("in"));
 connect(dk(as2,"l"),dk(gb,"a1"));connect(dk(as2,"n"),dk(gb,"a2"));connect(dk(as2,"e"),"pe.4");
 connect(g("ol"),dk(bp,"gl"));connect(g("on"),dk(bp,"gn"));connect(dk(gb,"a1"),dk(bp,"xl"));connect(dk(gb,"a2"),dk(bp,"xn"));
 connect(dk(bp,"ol"),dk(lb,"a1"));connect(dk(bp,"on"),dk(lb,"a2"));connect(dk(lb,"b1"),g("hl"));connect(dk(lb,"b2"),g("hn"));
 connect(g("earth"),"pe.1")}
$("pb-ex").addEventListener("click",()=>{example();render()});
if(!P.devs.length&&!P.wires.length)example();
render();
}
