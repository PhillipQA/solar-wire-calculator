{
/* Simulate tab: drag-and-drop system builder and day simulation. */
const {$,esc,clamp}=SW;
const gv=SW.num;
const n=(x,d=0)=>SW.fmt(x,d);
const WT=SW.WIRES.cu;
const AW=g=>WT.find(r=>r[0]===g)||WT[2];
const RAT=SW.BREAKERS.iec.filter(x=>x<=250);
const BW=1000,BH=620;
const DEF={
 panel:{n:"Solar panel",w:100,h:74,ports:{o:[1,.5,"pv"]},p:()=>({w:620,voc:gv("voc",52),vmp:gv("vmp",44),isc:gv("isc",15)})},
 dcb:{n:"DC breaker",w:96,h:74,ports:{a:[0,.5,"dc"],b:[1,.5,"dc"]},p:()=>({r:63,trip:false})},
 inv:{n:"Hybrid inverter",w:136,h:100,ports:{pv:[0,.5,"pv","PV"],gin:[.5,0,"gin","GRID IN"],aout:[1,.5,"aout","LOAD"],bat:[.5,1,"bat","BAT"]},p:()=>({w:gv("invw",6000),eff:gv("eff",90),maxv:500,minv:60})},
 bat:{n:"Battery",w:100,h:78,ports:{t:[.5,0,"bat"]},p:()=>({v:gv("bv",51.2),ah:100,soc:80})},
 acb:{n:"AC breaker",w:96,h:74,ports:{a:[0,.5,"ac"],b:[1,.5,"ac"]},p:()=>({r:40,trip:false})},
 grid:{n:"Grid",w:96,h:78,ports:{o:[.5,1,"gin"]},p:()=>({v:gv("vac",230)})},
 dspd:{n:"DC SPD",w:100,h:74,ports:{l:[.5,1,"dspd"]},p:()=>{const need=gv("voc",52)*gv("ser",6)*1.2;return{u:[500,600,800,1000,1200,1500].find(x=>x>=need)||1500}}},
 aspd:{n:"AC SPD",w:100,h:74,ports:{l:[.5,1,"aspd"]},p:()=>({u:275})},
 gen:{n:"Generator",w:104,h:80,ports:{o:[0,.5,"gen"]},p:()=>({w:gv("genw",5000),tank:25,fuel:25,mode:"auto",trip:false})},
 ats:{n:"ATS",w:112,h:80,ports:{u:[.3,0,"ac","IN I"],g:[1,.5,"ac","IN II"],o:[.5,1,"ac","OUT"]},p:()=>({})},
 house:{n:"House",w:100,h:84,ports:{i:[0,.5,"load"]},p:()=>({load:1500})}};
const AC=new Set(["gin","aout","load","ac","aspd","gen"]);
function icon(t,c){const p=c?c.p:{};
 if(t==="panel")return`<svg class="ic" viewBox="0 0 40 40"><polygon points="3,31 31,31 37,11 9,11" fill="#1f3a70" stroke="#0e1a33"/><path d="M16,11 13,31 M24,11 21,31 M6,21 H34" stroke="#8fb0ff" stroke-width="1.2"/><path d="M9,11 H37" stroke="#fff" stroke-opacity=".6"/></svg>`;
 if(t==="dcb"||t==="acb"){const on=!p.trip;return`<svg class="ic" viewBox="0 0 40 40"><rect x="10" y="3" width="20" height="34" rx="4" fill="var(--card)" stroke="${t==="dcb"?"var(--cu)":"var(--ac)"}" stroke-width="2.2"/><rect x="15" y="${on?8:22}" width="10" height="10" rx="2" fill="${on?"var(--ok)":"var(--bad)"}"/><text x="20" y="34" font-size="7" font-weight="800" text-anchor="middle" fill="currentColor">${t==="dcb"?"DC":"AC"}</text></svg>`}
 if(t==="dspd"||t==="aspd")return`<svg class="ic" viewBox="0 0 40 40"><rect x="8" y="3" width="24" height="34" rx="4" fill="var(--card)" stroke="${t==="dspd"?"var(--cu)":"var(--ac)"}" stroke-width="2.2"/><path d="M22.5 7 L13.5 21.5 H19.5 L16.5 33 L26.5 17 H20.5 Z" fill="#ffb400" stroke="#b97800" stroke-width=".8" stroke-linejoin="round"/></svg>`;
 if(t==="gen"){const on=c&&c._run;return`<svg class="ic" viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="22" rx="4" fill="${on?"#ffb400":"var(--card)"}" stroke="currentColor" stroke-width="2.2"/><circle cx="15" cy="20" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 14v12M9 20h12" stroke="currentColor" stroke-width="1.4"/><text x="28" y="24" font-size="10" font-weight="800" text-anchor="middle" fill="currentColor">G</text><circle cx="10" cy="34" r="2.5" fill="currentColor"/><circle cx="30" cy="34" r="2.5" fill="currentColor"/></svg>`}
 if(t==="ats"){const ps0=c?c._pos:"I";const ps=ps0==="I"||ps0==="grid"?"grid":ps0==="II"||ps0==="gen"?"gen":"none";return`<svg class="ic" viewBox="0 0 40 40"><rect x="3" y="5" width="34" height="30" rx="4" fill="var(--card)" stroke="var(--ac)" stroke-width="2.2"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="30" cy="20" r="2.6" fill="currentColor"/><circle cx="20" cy="30" r="2.6" fill="currentColor"/><path d="M20 30 L${ps==="gen"?"30 20":ps==="grid"?"12 12":"25 13"}" stroke="${ps==="none"?"var(--bad)":"var(--ok)"}" stroke-width="3" stroke-linecap="round"/></svg>`}
 if(t==="inv")return`<svg class="ic" viewBox="0 0 40 40"><rect x="3" y="6" width="34" height="28" rx="5" fill="#2a3a4f" stroke="#4a5e78"/><path d="M8 20 q3 -8 6 0 t6 0 t6 0 t6 0" stroke="#ffb400" stroke-width="2.4" fill="none"/></svg>`;
 if(t==="bat"){const s=Math.max(0,Math.min(100,p.soc??80));const col=s<25?"var(--bad)":s<50?"#ffb400":"var(--ok)";return`<svg class="ic" viewBox="0 0 40 40"><rect x="4" y="11" width="29" height="19" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="33" y="16" width="4" height="9" rx="1" fill="currentColor"/><rect x="6.5" y="13.5" width="${24*s/100}" height="14" rx="1.5" fill="${col}"/></svg>`}
 if(t==="grid")return`<svg class="ic" viewBox="0 0 40 40"><path d="M20 3 L12 37 M20 3 L28 37 M15 26 H25 M16.5 17 H23.5 M7 10 H33 M7 10 v4 M33 10 v4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
 if(t==="house"){const lit=c&&c._lit;return`<svg class="ic" viewBox="0 0 40 40"><path d="M4 19 L20 5 L36 19" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="17" width="24" height="19" rx="1.5" fill="var(--card)" stroke="currentColor" stroke-width="2"/><rect x="12" y="21" width="7" height="6" fill="${lit?"#ffb400":"var(--line)"}"/><rect x="22" y="23" width="6" height="13" fill="${lit?"#ffd25a":"var(--line)"}"/></svg>`}
 return""}
const KEY="solarSim1";
let S={comps:[],wires:[],seq:1,t:360,run:true,spd:10,cyc:true,sun:80,grid:true,sw:50,cut:20,onGrid:false,cutOff:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&Array.isArray(s.comps))S=Object.assign(S,s)}catch(e){}
S.comps=S.comps.filter(c=>DEF[c.type]);
let LOG=[],sel=null,pend=null,drag=null,R=null,tk=0,SIMMIN=0;
const board=$("board"),wsvg=$("wsvg"),bwrap=$("bwrap");let SC=1;
function fit(){const w=bwrap.clientWidth;if(!w)return;SC=clamp(w/BW,.6,1);board.style.transform=`scale(${SC})`;$("bsz").style.width=BW*SC+"px";$("bsz").style.height=BH*SC+"px"}
const fro=new ResizeObserver(fit);fro.observe(bwrap);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const cById=id=>S.comps.find(c=>c.id===id);
const pk=(c,p)=>c.id+"."+p;
const tstr=()=>{const m=Math.floor(S.t)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const log=s=>{LOG.unshift(tstr()+"  "+s);LOG=LOG.slice(0,40);$("log").innerHTML=LOG.map(x=>`<div>${esc(x)}</div>`).join("")};
function ppos(k){const[i,p]=k.split(".");const c=cById(+i);if(!c)return null;const d=DEF[c.type],q=d.ports[p];if(!q)return null;return[c.x+q[0]*d.w,c.y+q[1]*d.h,q]}
function kindOf(k){const[i,p]=k.split(".");const c=cById(+i);return c?DEF[c.type].ports[p][2]:""}
function cname(c){const same=S.comps.filter(x=>x.type===c.type);return DEF[c.type].n+(same.length>1?" "+(same.indexOf(c)+1):"")}
function place(c){const el=$("c"+c.id);if(el){el.style.left=c.x+"px";el.style.top=c.y+"px"}}
function mkComp(c){const d=DEF[c.type];const el=document.createElement("div");el.className="cmp"+(c.type==="inv"?" inv":"");el.id="c"+c.id;el.dataset.id=c.id;el.tabIndex=0;
 el.style.width=d.w+"px";el.style.height=d.h+"px";
 let h=`<span class="icw">${icon(c.type,c)}</span><b>${esc(d.n)}</b><span class="sv"></span>`;
 for(const p in d.ports){const q=d.ports[p];const lab=q[3];let ls="";
  if(lab){ls=q[0]===0?"right:24px;top:2px":q[0]===1?"left:24px;top:2px":q[1]===0?"bottom:22px;left:50%;transform:translateX(-50%)":"top:22px;left:50%;transform:translateX(-50%)"}
  h+=`<div class="port${AC.has(q[2])?" ac":""}" data-k="${c.id}.${p}" style="left:${q[0]*d.w-10}px;top:${q[1]*d.h-10}px" title="${esc(lab||d.n)}">${lab?`<span style="${ls}">${lab}</span>`:""}</div>`}
 el.innerHTML=h;board.appendChild(el);place(c)}
function addComp(type,x,y){const d=DEF[type];const c={id:S.seq++,type,x:Math.round(clamp(x,6,BW-d.w-6)),y:Math.round(clamp(y,6,BH-d.h-6)),p:d.p()};S.comps.push(c);mkComp(c);return c}
function defG(a,b){const k=[kindOf(a),kindOf(b)];if(k.includes("bat"))return"2/0";if(k.includes("pv"))return"12";return"10"}
function connect(a,b,g,len){if(a===b)return;if(a.split(".")[0]===b.split(".")[0])return;if(S.wires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a)))return;
 const w={id:S.seq++,a,b,g:g||defG(a,b),len:len||2};S.wires.push(w);return w}
function delSel(){if(!sel)return;if(sel.k==="c"){const id=sel.id;S.comps=S.comps.filter(c=>c.id!==id);S.wires=S.wires.filter(w=>+w.a.split(".")[0]!==id&&+w.b.split(".")[0]!==id);$("c"+id)?.remove()}else S.wires=S.wires.filter(w=>w.id!==sel.id);select(null);tick(0);save()}
function wctl(a,b){const[x1,y1,q1]=a,[x2,y2,q2]=b;const dir=q=>!q?[0,0]:q[0]===0?[-1,0]:q[0]===1?[1,0]:q[1]===0?[0,-1]:[0,1];const d1=dir(q1),d2=dir(q2);const k=Math.max(40,Math.hypot(x2-x1,y2-y1)*.4);
 return[x1,y1,x1+d1[0]*k,y1+d1[1]*k,x2+d2[0]*k,y2+d2[1]*k,x2,y2]}
function wpath(a,b){const c=wctl(a,b);return`M${c[0]},${c[1]} C${c[2]},${c[3]} ${c[4]},${c[5]} ${c[6]},${c[7]}`}
function wmid(a,b){const c=wctl(a,b);return[(c[0]+3*c[2]+3*c[4]+c[6])/8,(c[1]+3*c[3]+3*c[5]+c[7])/8]}
function ftbPos(){const t=$("ftb");if(!sel){t.hidden=true;return}let x,y;
 if(sel.k==="w"){const w=S.wires.find(v=>v.id===sel.id);const a=w&&ppos(w.a),b=w&&ppos(w.b);if(!a||!b){t.hidden=true;return}[x,y]=wmid(a,b);y-=14}
 else{const c=cById(sel.id);if(!c){t.hidden=true;return}const d=DEF[c.type];x=c.x+d.w/2;y=c.y-16}
 t.hidden=false;t.style.left=clamp(x*SC,t.offsetWidth/2+4,BW*SC-t.offsetWidth/2-4)+"px";t.style.top=Math.max(y*SC,t.offsetHeight+4)+"px"}
function buildFtb(){const t=$("ftb");if(!sel){t.hidden=true;t.innerHTML="";return}
 if(sel.k==="w"){const w=S.wires.find(v=>v.id===sel.id);if(!w)return;
  t.innerHTML=`<select id="fw-g" aria-label="Wire size">${WT.map(r=>`<option value="${r[0]}"${r[0]===w.g?" selected":""}>${r[0]} AWG</option>`).join("")}</select><button type="button" class="del" id="fw-del">Remove wire</button>`;
  $("fw-g").addEventListener("change",e=>{w.g=e.target.value;if($("iw-g"))$("iw-g").value=w.g;tick(0);save()});
 }else{const c=cById(sel.id);if(!c)return;const nw=S.wires.filter(w=>+w.a.split(".")[0]===c.id||+w.b.split(".")[0]===c.id).length;
  t.innerHTML=`${nw?`<button type="button" id="fw-unw">Remove its wires (${nw})</button>`:""}<button type="button" class="del" id="fw-del">Remove</button>`;
  if($("fw-unw"))$("fw-unw").addEventListener("click",()=>{const id=c.id;S.wires=S.wires.filter(w=>+w.a.split(".")[0]!==id&&+w.b.split(".")[0]!==id);log(`Removed the wires on ${cname(c)}.`);buildFtb();tick(0);save()})}
 $("fw-del").addEventListener("click",delSel);
 t.addEventListener("pointerdown",e=>e.stopPropagation(),{once:false});
 ftbPos()}
function geom(){let h="";const ws=R?R.ws:{};
 S.wires.forEach(w=>{const a=ppos(w.a),b=ppos(w.b);if(!a||!b)return;const d=wpath(a,b);const x=ws[w.id]||{};const role=x.dc===false||(x.dc==null&&AC.has(kindOf(w.a)))?"ac":"dc";
  const I=x.I||0;const dur=I>0.05?clamp(2.2-Math.log10(1+I)*0.9,.25,2.2):1;
  h+=`<path class="wire ${role}${x.hot?" hot":""}${sel&&sel.k==="w"&&sel.id===w.id?" sel":""}" d="${d}"/><path class="fl${I>0.05?" live":""}" style="animation-duration:${dur.toFixed(2)}s" d="${d}"/><path class="hit" data-w="${w.id}" d="${d}"/>`});
 ftbPos();
 if(drag&&drag.t==="wire"&&drag.cur){const a=ppos(drag.k);if(a)h+=`<path class="wire tmp" d="${wpath(a,[drag.cur[0],drag.cur[1],null])}"/>`}
 wsvg.innerHTML=h}
function analyze(dt){SIMMIN+=dt;
 const ports=[];S.comps.forEach(c=>{for(const p in DEF[c.type].ports)ports.push(pk(c,p))});
 const par={};ports.forEach(k=>par[k]=k);
 const f=k=>{while(par[k]!==k){par[k]=par[par[k]];k=par[k]}return k};
 const u=(a,b)=>{if(par[a]==null||par[b]==null)return;const x=f(a),y=f(b);if(x!==y)par[x]=y};
 S.wires=S.wires.filter(w=>par[w.a]!=null&&par[w.b]!=null);
 S.wires.forEach(w=>u(w.a,w.b));
 S.comps.forEach(c=>{if((c.type==="dcb"||c.type==="acb")&&!c.p.trip)u(pk(c,"a"),pk(c,"b"))});
 const gens=S.comps.filter(c=>c.type==="gen");
 gens.forEach(g=>{const run=!g.p.trip&&g.p.fuel>0&&(g.p.mode==="on"||(g.p.mode==="auto"&&!S.grid));if(run!==!!g._run&&g._init)log(run?`${cname(g)} started${!S.grid?" (grid is down)":""}.`:`${cname(g)} stopped.`);g._run=run;g._init=1});
 const gridsAll=S.comps.filter(c=>c.type==="grid");
 const inv0=S.comps.find(c=>c.type==="inv");
 const srcOf=r=>{if(S.grid&&gridsAll.some(g=>f(pk(g,"o"))===r))return"grid";if(gens.some(g=>g._run&&f(pk(g,"o"))===r))return"generator";if(inv0&&S.invOn!==false&&!S.dmg&&!inv0.p.off&&f(pk(inv0,"aout"))===r)return"inverter";return null};
 S.comps.filter(c=>c.type==="ats").forEach(a=>{const sI=srcOf(f(pk(a,"u"))),sII=srcOf(f(pk(a,"g")));
  let pos=sI?"I":sII?"II":"none";
  if(pos==="I"&&a._pos==="II"&&sII&&SIMMIN<(a._hold||0))pos="II";
  if(a._pos==="I"&&pos!=="I")a._hold=SIMMIN+30;
  a._src=pos==="I"?sI:pos==="II"?sII:null;
  if(a._pos&&pos!==a._pos)log(`${cname(a)} switched to ${pos==="none"?"no source":`input ${pos} (${a._src})`}.`);a._pos=pos;
  if(pos==="I")u(pk(a,"u"),pk(a,"o"));else if(pos==="II")u(pk(a,"g"),pk(a,"o"))});
 const net={};ports.forEach(k=>{const r=f(k);(net[r]=net[r]||[]).push(k)});
 const NK={};for(const r in net)NK[r]=new Set(net[r].map(kindOf));
 const E=new Set(),Wn=new Set(),bad=new Set();
 const cin=r=>[...new Set(net[r].map(k=>+k.split(".")[0]))];
 const badN={};
 for(const r in net){const K=NK[r];if(net[r].length<2)continue;const dcK=K.has("pv")||K.has("bat"),acK=K.has("gin")||K.has("aout")||K.has("load")||K.has("gen");let b=0;
  const cs0=cin(r).map(cById);if(cs0.some(c=>c&&c.type==="grid")&&cs0.some(c=>c&&c.type==="gen")){E.add("The grid and generator are tied together without an ATS. That backfeeds the utility line and can hurt line workers. Use an ATS.");b=1}
  if(K.has("gen")&&K.has("aout")){E.add("The generator is wired to the inverter's LOAD output. Wire it to the inverter's GRID IN through the ATS.");b=1}
  if(K.has("pv")&&K.has("bat")){E.add("Solar panels are wired straight to the battery. Panels must go to the inverter's PV input.");b=1}
  if(K.has("gin")&&K.has("aout")){E.add("The grid is wired to the inverter's LOAD output. That backfeeds the grid. Wire the grid to GRID IN.");b=1}
  if(dcK&&acK){E.add("DC and AC are wired together. Keep panel and battery wiring separate from grid and house wiring.");b=1}
  if(acK&&K.has("dc")){E.add("A DC breaker is on an AC circuit. Use an AC breaker there.");b=1}
  if(dcK&&K.has("ac")){E.add("An AC breaker is on a DC circuit. DC needs a DC-rated breaker; an AC breaker may not stop a DC arc.");b=1}
  if(acK&&K.has("dspd")){E.add("A DC surge protector is on an AC circuit. Use an AC SPD there.");b=1}
  if(dcK&&K.has("aspd")){E.add("An AC surge protector is on a DC circuit. DC needs a DC-rated SPD.");b=1}
  if(b){badN[r]=1;cin(r).forEach(i=>bad.add(i))}}
 const invs=S.comps.filter(c=>c.type==="inv");if(invs.length>1)Wn.add("Only the first inverter is simulated.");
 const inv=invs[0];const sun=S.sun/100;const vac=inv?gv("vac",230):230;
 const N=inv?{pv:f(pk(inv,"pv")),bat:f(pk(inv,"bat")),gin:f(pk(inv,"gin")),out:f(pk(inv,"aout"))}:{};
 const panels=S.comps.filter(c=>c.type==="panel");
 const sp={};panels.forEach(c=>sp[c.id]=c.id);const sf=x=>{while(sp[x]!==x)x=sp[x];return x};
 S.wires.forEach(w=>{const a=+w.a.split(".")[0],b=+w.b.split(".")[0];if(sp[a]!=null&&sp[b]!=null)sp[sf(a)]=sf(b)});
 const strs={};panels.forEach(c=>{if(inv&&f(pk(c,"o"))===N.pv&&!badN[N.pv])(strs[sf(c.id)]=strs[sf(c.id)]||[]).push(c)});
 let S2=Object.values(strs).map(g=>({g,n:g.length,voc:g.reduce((s,c)=>s+c.p.voc,0),vmp:g.reduce((s,c)=>s+c.p.vmp,0),pw:g.reduce((s,c)=>s+c.p.w,0),isc:Math.min(...g.map(c=>c.p.isc))}));
 let pvFault=false;
 if(S2.length&&inv){const mv=Math.max(...S2.map(s=>s.voc));if(mv>inv.p.maxv){E.add(`PV over-voltage: string Voc ${n(mv)} V is above the inverter's max PV input of ${n(inv.p.maxv)} V. Use fewer panels in series.`);pvFault=true;bad.add(inv.id)}
  S2.forEach(s=>{if(s.vmp<inv.p.minv)Wn.add(`String of ${s.n} panel${s.n>1?"s":""} (${n(s.vmp)} V) is below the inverter's MPPT start voltage of ${n(inv.p.minv)} V, so it won't produce.`)});
  if(new Set(S2.map(s=>s.n)).size>1)Wn.add("Parallel strings have different panel counts. Strings in parallel should match.")}
 const valid=pvFault?[]:S2.filter(s=>s.vmp>=(inv?inv.p.minv:0));
 const pvCap=valid.reduce((s,x)=>s+x.pw*sun,0);
 const loose=panels.filter(c=>!S.wires.some(w=>w.a===pk(c,"o")||w.b===pk(c,"o"))).length;if(loose)Wn.add(`${loose} solar panel${loose>1?"s are":" is"} not wired.`);
 const panelsCut=panels.filter(c=>S.wires.some(w=>w.a===pk(c,"o")||w.b===pk(c,"o"))&&!(inv&&f(pk(c,"o"))===N.pv)).length;if(panelsCut&&inv)Wn.add(`${panelsCut} wired panel${panelsCut>1?"s don't":" doesn't"} reach the inverter's PV input.`);
 const B=inv&&!badN[N.bat]?S.comps.filter(c=>c.type==="bat"&&f(pk(c,"t"))===N.bat):[];
 if(new Set(B.map(b=>b.p.v)).size>1){E.add("Batteries with different voltages are wired in parallel.");B.forEach(b=>bad.add(b.id))}
 const cap=B.reduce((s,b)=>s+b.p.v*b.p.ah,0);const Vb=B.length?B[0].p.v:gv("bv",51.2);
 const soc=cap?B.reduce((s,b)=>s+b.p.soc*b.p.v*b.p.ah,0)/cap:0;
 const grids=S.comps.filter(c=>c.type==="grid");
 const utilIn=inv&&!badN[N.gin]&&grids.some(g=>f(pk(g,"o"))===N.gin);
 const genIn=inv&&!badN[N.gin]?gens.filter(g=>f(pk(g,"o"))===N.gin):[];
 const gridConn=utilIn||genIn.length>0||(inv&&!badN[N.gin]&&S.comps.some(c=>c.type==="ats"&&(f(pk(c,"o"))===N.gin||f(pk(c,"u"))===N.gin)));
 const src=S.grid&&utilIn?"grid":genIn.some(g=>g._run)?"gen":null;
 const gridAvail=!!src;
 if(gens.length&&grids.length&&inv&&genIn.length&&!S.comps.some(c=>c.type==="ats"))Wn.add("The generator is wired straight to the inverter. Use an ATS so the grid and generator share the input safely.");
 const H=inv&&!badN[N.out]?S.comps.filter(c=>c.type==="house"&&f(pk(c,"i"))===N.out):[];
 const HG=S.comps.filter(c=>c.type==="house"&&!H.includes(c)&&!badN[f(pk(c,"i"))]&&(NK[f(pk(c,"i"))].has("gin")||NK[f(pk(c,"i"))].has("gen"))&&!NK[f(pk(c,"i"))].has("aout"));
 const hl=S.comps.filter(c=>c.type==="house"&&!S.wires.some(w=>w.a===pk(c,"i")||w.b===pk(c,"i"))).length;if(hl)Wn.add(`${hl} house${hl>1?"s are":" is"} not wired.`);
 const hasK=(r,k)=>r!=null&&NK[r]&&NK[r].has(k);
 if(inv){if(S2.length&&!hasK(N.pv,"dc"))Wn.add("No DC breaker between the panels and the inverter.");
  if(B.length&&!hasK(N.bat,"dc"))Wn.add("No DC breaker between the battery and the inverter.");
  if(gridConn&&!hasK(N.gin,"ac"))Wn.add("No AC breaker between the grid and the inverter.");
  if(H.length&&!hasK(N.out,"ac"))Wn.add("No AC breaker between the inverter and the house.");
  if(S2.length&&!hasK(N.pv,"dspd"))Wn.add("No DC surge protector (SPD) on the solar panel wiring.");
  if(gridConn&&!hasK(N.gin,"aspd"))Wn.add("No AC surge protector (SPD) on the grid input.")}
 const spdOK=new Set();
 S.comps.filter(c=>c.type==="dspd"||c.type==="aspd").forEach(c=>{const r=f(pk(c,"l"));if(badN[r])return;
  if(c.type==="dspd"){if(inv&&r===N.pv&&S2.length){const mv=Math.max(...S2.map(s=>s.voc));if(c.p.u<mv){E.add(`${cname(c)} is rated ${n(c.p.u)} V but the string Voc is ${n(mv)} V. It would conduct all the time and burn out. Use a higher-voltage DC SPD.`);bad.add(c.id)}else spdOK.add(c.id)}}
  else{const K=NK[r];if(K&&(K.has("gin")||K.has("aout")||K.has("load")||K.has("gen")||(inv&&r===N.gin))){const va=gv("vac",230);if(c.p.u<va*1.1){E.add(`${cname(c)} is rated ${n(c.p.u)} V, too close to the ${n(va)} V supply. Use at least ${n(Math.ceil(va*1.1))} V (275 V is standard for 230 V).`);bad.add(c.id)}else spdOK.add(c.id)}}});
 if(S.comps.length&&!inv)Wn.add("Add a hybrid inverter to connect everything.");
 // energy
 const load=H.reduce((s,h)=>s+h.p.load,0);const eff=inv?inv.p.eff/100:.9;
 let pvUse=0,chg=0,dis=0,gridW=0,served=false,mode="—";
 if(!gridAvail)S.onGrid=false;
 if(cap){if(gridAvail&&soc<=S.sw)S.onGrid=true;if(S.onGrid&&soc>=S.sw+10)S.onGrid=false;if(soc<=S.cut)S.cutOff=true;if(S.cutOff&&soc>=S.cut+5)S.cutOff=false}else{S.onGrid=false;S.cutOff=false}
 const batOK=cap>0&&!S.cutOff&&!(gridAvail&&S.onGrid);
 const over=inv&&load>inv.p.w;
 if(over){E.add(`Inverter overloaded: ${n(load)} W load is above its ${n(inv.p.w)} W rating. Output is off.`);bad.add(inv.id)}
 if(inv&&S.dmg)E.add("The inverter was damaged by a surge. Select it and press Repair.");
 const invOff=!!inv&&(S.dmg||!!inv.p.off);
 if(inv){const need=load/eff;
  if(invOff){mode=S.dmg?"Inverter damaged by surge, output off":"Inverter off for maintenance"}
  else if(over){mode="Inverter overload, output off"}
  else if(load===0){mode=pvCap>0?"No load, solar charging battery":"Idle";served=true}
  else if(pvCap>=need){pvUse=need;served=true;mode="Running on solar"}
  else if(batOK){pvUse=pvCap;dis=need-pvCap;served=true;mode=pvCap>0?"Solar + battery":"Running on battery"}
  else if(gridAvail){gridW=load;served=true;const nm=src==="gen"?"On generator":"On grid";mode=S.onGrid?`${nm} (battery below ${S.sw}%)`:nm}
  else{mode=cap?`Blackout: battery at ${S.cut}% cutoff`:"Blackout: no power source";if(genIn.length&&!genIn.some(g=>g._run))mode+=genIn.some(g=>g.p.fuel<=0)?" (generator out of fuel)":genIn.some(g=>g.p.trip)?" (generator tripped)":""}
  if(!invOff&&cap&&soc<99.9){chg=Math.min(Math.max(0,pvCap-pvUse),cap*.5);pvUse+=chg}}
 const gDirect=gridAvail||(S.grid&&HG.length&&grids.some(g=>HG.some(h=>f(pk(h,"i"))===f(pk(g,"o")))));
 let gridD=0;HG.forEach(h=>{const r0=f(pk(h,"i"));h._lit=(S.grid&&grids.some(g=>f(pk(g,"o"))===r0))||gens.some(g=>g._run&&f(pk(g,"o"))===r0);if(h._lit)gridD+=h.p.load});
 H.forEach(h=>h._lit=served&&!over&&!invOff);
 if(inv&&(invOff||over)&&HG.some(h=>h._lit))mode+=" · house on grid bypass";
 S.invOn=!!inv&&!invOff&&!over&&(pvCap>0||(cap>0&&!S.cutOff)||gridAvail);
 S.comps.filter(c=>c.type==="house"&&!H.includes(c)&&!HG.includes(c)).forEach(h=>h._lit=false);
 const genLoad=src==="gen"?gridW:0;
 gens.forEach(g=>{g._load=0});
 if(src==="gen"){const g=genIn.find(g=>g._run);if(g){g._load=genLoad;if(genLoad>g.p.w){g.p.trip=true;g._run=false;log(`${cname(g)} overloaded (${n(genLoad)} W > ${n(g.p.w)} W) and shut down.`)}}}
 if(dt>0)gens.forEach(g=>{if(g._run){g.p.fuel=Math.max(0,g.p.fuel-(.25+.0004*g._load)*dt/60);if(g.p.fuel<=0){g._run=false;log(`${cname(g)} ran out of fuel.`)}}});
 if(dt>0&&cap){const dWh=(chg*.95-dis)*dt/60;B.forEach(b=>b.p.soc=clamp(b.p.soc+dWh/cap*100,0,100))}
 // currents
 const Vpv=valid.length?valid.reduce((s,x)=>s+x.vmp,0)/valid.length:1;
 const Ipv=valid.length?pvUse/Vpv:0;const Istr=valid.length?Ipv/valid.length:0;
 const Ibat=B.length?Math.abs(dis-chg)/Vb:0;
 const Igrid=gridW/vac,Iout=served&&!over&&!invOff?load/vac:0;
 const role=r=>!inv?null:r===N.pv?"pv":r===N.bat?"bat":r===N.gin?"gin":r===N.out?"out":null;
 const roleI={pv:Ipv,bat:Ibat,gin:Igrid,out:Iout};const roleV={pv:Vpv,bat:Vb,gin:vac,out:vac};
 const ws={};
 S.wires.forEach(w=>{const r=f(w.a);const ro=role(r);const K=NK[r];const dc=K?(K.has("pv")||K.has("bat")||K.has("dc")):!AC.has(kindOf(w.a));
  const ca=cById(+w.a.split(".")[0]),cb=cById(+w.b.split(".")[0]);let I=ro&&!badN[r]?roleI[ro]:0;let V=ro?roleV[ro]:(dc?Vpv:vac);
  if(ca&&cb&&ca.type==="panel"&&cb.type==="panel")I=valid.some(s=>s.g.includes(ca))?Istr:0;
  const hs=[ca,cb].find(c=>c&&c.type==="house");
  if(hs){I=hs._lit?hs.p.load/vac:0;V=vac}
  if([ca,cb].some(c=>c&&(c.type==="dspd"||c.type==="aspd")))I=0;
  if(!ro&&!hs){const live=net[r].some(k=>{const c=cById(+k.split(".")[0]);return c&&((c.type==="grid"&&S.grid)||(c.type==="gen"&&c._run))});I=live?gridD/vac:0;V=vac}
  const a=AW(w.g);const hot=I>a[3];if(hot&&!w._hot)log(`Wire ${w.g} AWG is overheating (${n(I,1)} A > ${a[3]} A).`);w._hot=hot;
  const Lft=w.len*3.28084;const vd=I>0&&V>0?I*Lft/(V*a[2]):0;
  ws[w.id]={I,V,dc,hot,vd,ro,r}});
 const bs={};
 S.comps.filter(c=>c.type==="dcb"||c.type==="acb").forEach(c=>{let I=0;if(!c.p.trip){const r=f(pk(c,"a"));const ro=role(r);
   I=ro&&!badN[r]?roleI[ro]:0;const w=S.wires.find(w=>f(w.a)===r&&ws[w.id]);
   if(!ro){const ww=S.wires.filter(x=>f(x.a)===r).map(x=>ws[x.id]?.I||0);I=ww.length?Math.max(...ww):0}
   if(I>c.p.r+1e-6){c.p.trip=true;log(`${cname(c)} tripped (${n(I,1)} A > ${c.p.r} A rating).`)}}
  bs[c.id]=I});
 S.comps.filter(c=>c.type==="dcb"||c.type==="acb").forEach(c=>{const r=f(pk(c,"a"));
  const wires=S.wires.filter(w=>f(w.a)===r||(c.p.trip&&f(w.a)===f(pk(c,"b"))));const isSpd=w=>[w.a,w.b].some(k=>{const x=cById(+k.split(".")[0]);return x&&(x.type==="dspd"||x.type==="aspd")});const small=wires.filter(w=>!isSpd(w)&&AW(w.g)[3]<c.p.r);
  if(small.length)Wn.add(`${cname(c)} is ${c.p.r} A but a wire on it is only rated ${Math.min(...small.map(w=>AW(w.g)[3]))} A. The breaker won't protect that wire.`);
  if(c.p.trip)Wn.add(`${cname(c)} is tripped. Select it and press Reset.`)});
 return{E:[...E],W:[...Wn],bad,ws,bs,spdOK,gridConn,src,pvCap:pvUse,pvAvail:pvCap,load:served&&!over&&!invOff?load:0,loadSet:load,soc,cap,chg,dis,gridW:gridW+gridD,mode,inv,N,valid,role,Vb,vac,f};
}
function tick(dt){R=analyze(dt);render()}
function render(){
 const r=R;
 S.comps.forEach(c=>{const el=$("c"+c.id);if(!el)return;el.classList.toggle("err",r.bad.has(c.id));el.classList.toggle("sel",!!sel&&sel.k==="c"&&sel.id===c.id);el.classList.toggle("trip",!!c.p.trip);
  if(["dcb","acb","bat","house","gen","ats"].includes(c.type))el.querySelector(".icw").innerHTML=icon(c.type,c);
  let t="";
  if(c.type==="panel"){const on=r.valid.some(s=>s.g.includes(c));t=on?n(c.p.w*S.sun/100)+" W":"0 W"}
  else if(c.type==="dcb"||c.type==="acb")t=c.p.trip?`${c.p.r} A · TRIPPED`:`${c.p.r} A · ${n(r.bs[c.id]||0,1)} A`;
  else if(c.type==="inv")t=`${n(r.load)} W out`;
  else if(c.type==="bat"){t=`${n(c.p.soc)}%`+(r.chg>r.dis+1?" · charging":r.dis>r.chg+1?" · discharging":"")}
  else if(c.type==="grid")t=S.grid?"ON":"OFF (blackout)";
  else if(c.type==="house")t=`${n(c.p.load)} W · ${c._lit?"on":"dark"}`;
  else if(c.type==="dspd"||c.type==="aspd")t=`${n(c.p.u)} V · ${r.spdOK.has(c.id)?"active":r.bad.has(c.id)?"wrong rating":"not wired"}`;
  else if(c.type==="gen")t=c.p.trip?"OVERLOAD":c.p.fuel<=0?"NO FUEL":c._run?`${n(c._load||0)} W · ${n(c.p.fuel,1)} L`:`off · ${n(c.p.fuel,1)} L`;
  else if(c.type==="ats")t=c._pos==="I"||c._pos==="II"?`on ${c._pos} · ${c._src}`:"no source";
  if(c.type==="inv"&&S.dmg)t="DAMAGED";else if(c.type==="inv"&&c.p.off)t="OFF";
  el.querySelector(".sv").textContent=t});
 geom();
 $("r-pv").textContent=n(r.pvCap)+" W";$("r-ld").textContent=n(r.load)+" W";$("r-gd").textContent=n(r.gridW)+" W";$("r-gd2").textContent=r.src==="gen"?"From generator":"From grid";
 $("r-bt").textContent=r.cap?n(r.soc)+"%":"—";$("r-bt2").textContent=r.cap?(r.chg>r.dis+1?`Battery +${n(r.chg-r.dis)} W`:r.dis>r.chg+1?`Battery −${n(r.dis-r.chg)} W`:"Battery idle"):"Battery";
 $("r-sb").style.width=(r.cap?r.soc:0)+"%";$("r-sb").style.background=r.soc<25?"var(--bad)":r.soc<50?"#ffb400":"var(--ok)";
 $("mode").textContent=r.mode;
 const iss=[...r.E.map(x=>`<li class="e">${esc(x)}</li>`),...r.W.map(x=>`<li class="w">${esc(x)}</li>`)];
 $("iss").innerHTML=iss.length?iss.join(""):S.comps.length?`<li class="o">All checks passed.</li>`:`<li class="w">The board is empty. Drag parts on, or press Load example.</li>`;
 $("clk").textContent=tstr();$("sunv").textContent=S.sun+"%";$("sun").value=S.sun;
 liveInsp();
}
const SPEC={panel:[["w","Panel watts (W)",10],["voc","Voc (V)",.1],["vmp","Vmp (V)",.1],["isc","Isc (A)",.01]],inv:[["w","Rated power (W)",100],["eff","Efficiency (%)",1],["maxv","Max PV input voltage (V)",1],["minv","MPPT start voltage (V)",1]],bat:[["v","Voltage (V)",.1],["ah","Capacity (Ah)",1],["soc","Charge (%)",1]],grid:[["v","Voltage (V)",1]],gen:[["w","Rated power (W)",100],["tank","Tank size (L)",1]],dspd:[["u","Max continuous voltage Ucpv (V DC)",10]],aspd:[["u","Max continuous voltage Uc (V AC)",5]],house:[["load","Load (W)",50]]};
function select(s){sel=s;buildInsp();buildFtb();if(R)render()}
function buildInsp(){const el=$("insp");
 if(!sel){el.innerHTML=`<h3>Selected</h3><p class="sm mut" style="margin:0">Tap a part or a wire to change or remove it. A small toolbar also appears on the board next to what you selected. On a keyboard, Delete removes it too.</p>`;return}
 if(sel.k==="c"){const c=cById(sel.id);if(!c){sel=null;return buildInsp()}let h=`<h3>${esc(cname(c))}</h3>`;
  (SPEC[c.type]||[]).forEach(([k,l,st])=>{h+=`<label for="ip-${k}">${l}</label><input id="ip-${k}" data-k="${k}" type="number" step="${st}" value="${+(+c.p[k]).toFixed(2)}">`});
  if(c.type==="inv")h+=`<p class="sm mut" style="margin:6px 0 0">Check the PV voltage limits in your inverter's datasheet.</p>`;
  if(c.type==="gen")h+=`<label for="ip-mode">Start mode</label><select id="ip-mode">${[["auto","Auto: starts when the grid goes down"],["on","Always on"],["off","Off"]].map(([v,t])=>`<option value="${v}"${c.p.mode===v?" selected":""}>${t}</option>`).join("")}</select>`;
  if(c.type==="ats")h+=`<p class="sm mut" style="margin:6px 0 0">Input I is the preferred source, input II the backup. Grid + generator: grid on I, generator on II, OUT to the inverter's GRID IN. Bypass: inverter LOAD on I, grid on II, OUT to the house breaker. It waits 30 minutes before switching back to I.</p>`;
  if(c.type==="dspd"||c.type==="aspd")h+=`<p class="sm mut" style="margin:6px 0 0">Wire it to the line it protects. It carries no current until a surge hits, then sends the surge to ground.</p>`;
  if(c.type==="house")h+=`<div class="chips">${[["Lights + fans",300],["Fridge + TV",800],["Water pump",1100],["Aircon",1500],["Whole house",3500]].map(([t,w])=>`<button type="button" data-ld="${w}">${t} ${w} W</button>`).join("")}</div>`;
  if(c.type==="dcb"||c.type==="acb")h+=`<label for="ip-r">Rating (A)</label><select id="ip-r">${RAT.map(x=>`<option value="${x}"${x===c.p.r?" selected":""}>${x} A</option>`).join("")}</select>`;
  h+=`<div class="live" id="ilive"></div><div class="row2">`;
  if(c.type==="inv"&&S.dmg)h+=`<button type="button" class="ib pri" id="ip-fix">Repair inverter</button>`;
  if(c.type==="inv")h+=`<button type="button" class="ib" id="ip-ioff">${c.p.off?"Turn inverter on":"Turn off (maintenance)"}</button>`;
  if(c.type==="gen")h+=`<button type="button" class="ib pri" id="ip-fuel">Refuel</button>${c.p.trip?`<button type="button" class="ib pri" id="ip-grst">Reset generator</button>`:""}`;
  if(c.type==="dcb"||c.type==="acb")h+=`<button type="button" class="ib pri" id="ip-tg">${c.p.trip?"Reset (turn on)":"Turn off"}</button>`;
  h+=`<button type="button" class="ib" id="ip-del">Delete</button></div>`;el.innerHTML=h;
  el.querySelectorAll("input[data-k]").forEach(i=>i.addEventListener("input",()=>{const x=parseFloat(i.value);if(isFinite(x)&&x>=0){c.p[i.dataset.k]=x;tick(0);save()}}));
  el.querySelectorAll("[data-ld]").forEach(b=>b.addEventListener("click",()=>{c.p.load=+b.dataset.ld;$("ip-load").value=c.p.load;tick(0);save()}));
  if($("ip-r"))$("ip-r").addEventListener("change",e=>{c.p.r=+e.target.value;tick(0);save()});
  if($("ip-mode"))$("ip-mode").addEventListener("change",e=>{c.p.mode=e.target.value;tick(0);save()});
  if($("ip-fuel"))$("ip-fuel").addEventListener("click",()=>{c.p.fuel=c.p.tank;log(`${cname(c)} refueled (${n(c.p.tank)} L).`);tick(0);save()});
  if($("ip-grst"))$("ip-grst").addEventListener("click",()=>{c.p.trip=false;log(`${cname(c)} reset.`);buildInsp();tick(0);save()});
  if($("ip-ioff"))$("ip-ioff").addEventListener("click",()=>{c.p.off=!c.p.off;log(c.p.off?"Inverter turned off for maintenance.":"Inverter turned back on.");buildInsp();tick(0);save()});
  if($("ip-fix"))$("ip-fix").addEventListener("click",()=>{S.dmg=false;log("Inverter repaired.");buildInsp();tick(0);save()});
  if($("ip-tg"))$("ip-tg").addEventListener("click",()=>{c.p.trip=!c.p.trip;log(`${cname(c)} turned ${c.p.trip?"off":"on"}.`);buildInsp();tick(0);save()});
 }else{const w=S.wires.find(x=>x.id===sel.id);if(!w){sel=null;return buildInsp()}const ca=cById(+w.a.split(".")[0]),cb=cById(+w.b.split(".")[0]);
  el.innerHTML=`<h3>Wire</h3><p class="sm mut" style="margin:0">${esc(cname(ca))} → ${esc(cname(cb))}</p>
  <label for="iw-g">Wire size</label><select id="iw-g">${WT.map(r=>`<option value="${r[0]}"${r[0]===w.g?" selected":""}>${r[0]} AWG (≈${r[1]} mm², ${r[3]} A)</option>`).join("")}</select>
  <label for="iw-l">One-way length (m)</label><input id="iw-l" type="number" step="0.1" min="0.1" value="${w.len}">
  <div class="live" id="ilive"></div><div class="row2"><button type="button" class="ib pri" id="iw-rec">Use recommended size</button><button type="button" class="ib" id="ip-del">Remove wire</button></div>`;
  $("iw-g").addEventListener("change",e=>{w.g=e.target.value;if($("fw-g"))$("fw-g").value=w.g;tick(0);save()});
  $("iw-l").addEventListener("input",e=>{const x=parseFloat(e.target.value);if(x>0){w.len=x;tick(0);save()}});
  $("iw-rec").addEventListener("click",()=>{const g=recommend(w);if(g){w.g=g;$("iw-g").value=g;if($("fw-g"))$("fw-g").value=g;log(`Wire set to recommended ${g} AWG.`);tick(0);save()}});
 }
 $("ip-del").addEventListener("click",delSel);
}
function recommend(w){if(!R)return null;const x=R.ws[w.id];if(!x)return null;const inv=R.inv;const ca=cById(+w.a.split(".")[0]),cb=cById(+w.b.split(".")[0]);
 let I=0,V=x.V||230;const hs=[ca,cb].find(c=>c&&c.type==="house");
 if(hs)I=hs.p.load/R.vac;
 else if(x.ro==="pv"){const pp=[ca,cb].find(c=>c&&c.type==="panel");I=pp&&ca.type==="panel"&&cb.type==="panel"?pp.p.isc:(R.valid.length?R.valid.reduce((s,v)=>s+v.isc,0):gv("isc",15));V=R.valid.length?R.valid[0].vmp:V}
 else if(x.ro==="bat")I=inv.p.w/(R.Vb*inv.p.eff/100);
 else if(x.ro==="gin")I=gv("gridA",40);
 else if(x.ro==="out")I=inv.p.w/R.vac;
 else I=x.I;
 I*=1.25;let br=0;S.comps.filter(c=>(c.type==="dcb"||c.type==="acb")&&(R.f(pk(c,"a"))===x.r||R.f(pk(c,"b"))===x.r)).forEach(c=>br=Math.max(br,c.p.r));
 const vdi=I*w.len*3.28084/(V*2);const r=WT.find(r=>r[2]>=vdi&&r[3]>=Math.max(I,br));return r?r[0]:"4/0"}
function liveInsp(){const el=$("ilive");if(!el||!sel)return;
 if(sel.k==="w"){const x=R.ws[sel.id];const w=S.wires.find(v=>v.id===sel.id);if(!x||!w)return;const a=AW(w.g);
  el.innerHTML=`<div>Current now: <b>${n(x.I,1)} A</b> (wire rated ${a[3]} A)</div><div>Voltage drop now: <b style="color:${x.vd>2?"var(--bad)":"var(--ink)"}">${n(x.vd,2)}%</b>${x.vd>2?" (over 2%)":""}</div>${x.hot?`<div style="color:var(--bad)"><b style="color:var(--bad)">Overheating.</b> Use a thicker wire.</div>`:""}`}
 else{const c=cById(sel.id);if(!c)return;
  if(c.type==="dcb"||c.type==="acb")el.innerHTML=`<div>Current now: <b>${n(R.bs[c.id]||0,1)} A</b> of ${c.p.r} A</div><div>State: <b>${c.p.trip?"Tripped / off":"On"}</b></div>`;
  else if(c.type==="bat")el.innerHTML=`<div>Stored: <b>${n(c.p.v*c.p.ah*c.p.soc/100/1000,2)} kWh</b> of ${n(c.p.v*c.p.ah/1000,2)} kWh</div>`;
  else if(c.type==="house")el.innerHTML=`<div>Power: <b>${c._lit?"On":"Off"}</b></div>`;
  else if(c.type==="inv")el.innerHTML=`<div>Mode: <b>${esc(R.mode)}</b></div>`;
  else if(c.type==="gen")el.innerHTML=`<div>State: <b>${c.p.trip?"Tripped (overload)":c.p.fuel<=0?"Out of fuel":c._run?"Running":"Off"}</b></div><div>Load: <b>${n(c._load||0)} W</b> of ${n(c.p.w)} W</div><div>Fuel: <b>${n(c.p.fuel,1)} L</b> of ${n(c.p.tank)} L</div>`;
  else if(c.type==="ats")el.innerHTML=`<div>Switched to: <b>${c._pos==="I"||c._pos==="II"?`input ${c._pos} (${c._src})`:"No source"}</b></div>`;
  else el.innerHTML="";
  if(c.type==="bat"&&document.activeElement!==$("ip-soc")&&$("ip-soc"))$("ip-soc").value=n(c.p.soc)}}
// palette
const PAL=["panel","dcb","dspd","inv","bat","acb","aspd","grid","ats","gen","house"];
$("pal").innerHTML=PAL.map(t=>`<button type="button" data-t="${t}">${icon(t)}<span>${DEF[t].n}</span></button>`).join("");
let pd=null;
$("pal").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;pd={t:b.dataset.t,x0:e.clientX,y0:e.clientY,g:null,id:e.pointerId}});
window.addEventListener("pointermove",e=>{if(!pd||e.pointerId!==pd.id)return;if(!pd.g&&Math.hypot(e.clientX-pd.x0,e.clientY-pd.y0)>8){pd.g=document.createElement("div");pd.g.className="ghost";pd.g.innerHTML=icon(pd.t);document.body.appendChild(pd.g)}
 if(pd.g){pd.g.style.left=e.clientX-26+"px";pd.g.style.top=e.clientY-26+"px"}});
window.addEventListener("pointerup",e=>{if(!pd||e.pointerId!==pd.id)return;const p=pd;pd=null;const d=DEF[p.t];
 if(p.g){p.g.remove();const b=board.getBoundingClientRect(),wr=bwrap.getBoundingClientRect();
  if(e.clientX>=wr.left&&e.clientX<=wr.right&&e.clientY>=wr.top&&e.clientY<=wr.bottom){const c=addComp(p.t,(e.clientX-b.left)/SC-d.w/2,(e.clientY-b.top)/SC-d.h/2);select({k:"c",id:c.id});tick(0);save()}}
 else{const sp=freeSpot(d);const c=addComp(p.t,sp[0],sp[1]);select({k:"c",id:c.id});tick(0);save()}});
function freeSpot(d){const x0=bwrap.scrollLeft/SC,x1=Math.min(BW,(bwrap.scrollLeft+bwrap.clientWidth)/SC);
 for(let y=20;y<BH-d.h;y+=40)for(let x=Math.max(10,x0+10);x<x1-d.w;x+=40){if(!S.comps.some(c=>{const e=DEF[c.type];return x<c.x+e.w+24&&x+d.w+24>c.x&&y<c.y+e.h+24&&y+d.h+24>c.y}))return[x,y]}
 return[x0+40,BH-d.h-20]}
window.addEventListener("pointercancel",e=>{if(pd&&e.pointerId===pd.id){pd.g?.remove();pd=null}});
// board interactions
function markPend(){board.querySelectorAll(".port").forEach(p=>p.classList.toggle("pend",p.dataset.k===pend))}
board.addEventListener("pointerdown",e=>{const pt=e.target.closest(".port");
 if(pt){e.preventDefault();drag={t:"wire",k:pt.dataset.k,x0:e.clientX,y0:e.clientY,moved:false};board.setPointerCapture(e.pointerId);return}
 const ce=e.target.closest(".cmp");
 if(ce){e.preventDefault();const c=cById(+ce.dataset.id);if(!c)return;const b=board.getBoundingClientRect();drag={t:"move",c,dx:(e.clientX-b.left)/SC-c.x,dy:(e.clientY-b.top)/SC-c.y};board.setPointerCapture(e.pointerId);if(!sel||sel.k!=="c"||sel.id!==c.id)select({k:"c",id:c.id});return}
 const h=e.target.closest(".hit");if(h){select({k:"w",id:+h.dataset.w});return}
 if(pend){pend=null;markPend()}if(sel)select(null)});
board.addEventListener("pointermove",e=>{if(!drag)return;const b=board.getBoundingClientRect();
 if(drag.t==="move"){const d=DEF[drag.c.type];drag.c.x=Math.round(clamp((e.clientX-b.left)/SC-drag.dx,6,BW-d.w-6));drag.c.y=Math.round(clamp((e.clientY-b.top)/SC-drag.dy,6,BH-d.h-6));place(drag.c);geom()}
 else{if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6)drag.moved=true;drag.cur=[(e.clientX-b.left)/SC,(e.clientY-b.top)/SC];geom()}});
board.addEventListener("pointerup",e=>{if(!drag)return;const d=drag;drag=null;
 if(d.t==="move"){save();return}
 if(d.moved){const el=document.elementFromPoint(e.clientX,e.clientY);const pt=el&&el.closest(".port");if(pt&&pt.dataset.k!==d.k){const w=connect(d.k,pt.dataset.k);if(w)select({k:"w",id:w.id})}pend=null;markPend();tick(0);save();return}
 if(pend&&pend!==d.k){const w=connect(pend,d.k);pend=null;if(w)select({k:"w",id:w.id});tick(0);save()}else pend=pend===d.k?null:d.k;markPend();geom()});
board.addEventListener("pointercancel",()=>{drag=null;geom()});
document.addEventListener("keydown",e=>{if(!sel||$("board").closest(".tp").hidden)return;if((e.key==="Delete"||e.key==="Backspace")&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();delSel()}});
// controls
function syncCtl(){$("play").textContent=S.run?"Pause":"Play";$("spd").value=S.spd;$("cyc").checked=S.cyc;$("sun").value=S.sun;$("sun").disabled=S.cyc;
 $("gridb").textContent=S.grid?"Grid: ON":"Grid: blackout";$("gridb").className="ib "+(S.grid?"on":"off");$("t-sw").value=S.sw;$("t-ct").value=S.cut}
$("play").addEventListener("click",()=>{S.run=!S.run;syncCtl();save()});
$("spd").addEventListener("input",e=>{S.spd=+e.target.value;save()});
$("cyc").addEventListener("change",e=>{S.cyc=e.target.checked;syncCtl();tick(0);save()});
$("sun").addEventListener("input",e=>{S.sun=+e.target.value;tick(0);save()});
$("gridb").addEventListener("click",()=>{S.grid=!S.grid;log(S.grid?"Grid power restored.":"Blackout: grid power lost.");syncCtl();tick(0);save()});
$("t-sw").addEventListener("input",e=>{const x=+e.target.value;if(x>=0&&x<=100){S.sw=x;tick(0);save()}});
$("t-ct").addEventListener("input",e=>{const x=+e.target.value;if(x>=0&&x<=100){S.cut=x;tick(0);save()}});
function surge(){if(!R||!R.inv){log("Lightning surge: there's no inverter on the board.");return}
 const inSp=(net,t)=>S.comps.filter(c=>c.type===t&&R.f(pk(c,"l"))===net&&R.spdOK.has(c.id));
 const hit=[],saved=[];
 const pvW=S.comps.some(c=>c.type==="panel"&&R.f(pk(c,"o"))===R.N.pv);
 if(pvW){const sp=inSp(R.N.pv,"dspd");if(sp.length)saved.push(...sp);else hit.push("solar panel wiring")}
 if(R.gridConn){const sp=inSp(R.N.gin,"aspd");if(sp.length)saved.push(...sp);else hit.push("grid line")}
 saved.forEach(c=>{const el=$("c"+c.id);if(el){el.classList.remove("zap");void el.offsetWidth;el.classList.add("zap")}});
 if(hit.length){S.dmg=true;log(`Lightning surge came in on the ${hit.join(" and ")} with no working SPD. The inverter is damaged.`)}
 else if(saved.length)log(`Lightning surge clamped to ground by ${saved.map(cname).join(" and ")}. No damage.`);
 else log("Lightning surge: nothing is wired to the inverter.");
 board.classList.remove("flash");void board.offsetWidth;board.classList.add("flash");
 if(sel&&sel.k==="c")buildInsp();tick(0);save()}
$("surge").addEventListener("click",surge);
let clrArm=0;
$("clr").addEventListener("click",()=>{if(!clrArm){clrArm=1;$("clr").textContent="Tap again to clear";$("clr").classList.add("warn");setTimeout(()=>{clrArm=0;$("clr").textContent="Clear board";$("clr").classList.remove("warn")},2500);return}
 clrArm=0;$("clr").textContent="Clear board";$("clr").classList.remove("warn");clearBoard();tick(0);save()});
function clearBoard(){S.comps.forEach(c=>$("c"+c.id)?.remove());S.comps=[];S.wires=[];sel=null;pend=null;buildInsp()}
function example(){clearBoard();
 const P=[];for(let i=0;i<6;i++)P.push(addComp("panel",16+i*106,16));
 const g=addComp("grid",880,16),gn=addComp("gen",880,140),at=addComp("ats",740,150),ga=addComp("acb",560,150),iv=addComp("inv",432,250),pb=addComp("dcb",196,270),bb=addComp("dcb",430,440),bt=addComp("bat",600,470),la=addComp("acb",740,350),hs=addComp("house",880,340),a2=addComp("ats",640,250);
 const ds=addComp("dspd",300,150),as=addComp("aspd",700,18);
 pb.p.r=20;bb.p.r=200;ga.p.r=50;la.p.r=40;
 for(let i=5;i>0;i--)connect(pk(P[i],"o"),pk(P[i-1],"o"),"12",1.5);
 connect(pk(P[0],"o"),pk(pb,"a"),"12",10);connect(pk(pb,"b"),pk(iv,"pv"),"12",1);
 connect(pk(iv,"bat"),pk(bb,"a"),"3/0",1);connect(pk(bb,"b"),pk(bt,"t"),"3/0",.5);
 connect(pk(g,"o"),pk(at,"u"),"8",10);connect(pk(gn,"o"),pk(at,"g"),"8",5);connect(pk(at,"o"),pk(ga,"b"),"8",1);connect(pk(ga,"a"),pk(iv,"gin"),"8",1);
 connect(pk(iv,"aout"),pk(a2,"u"),"8",1);connect(pk(at,"u"),pk(a2,"g"),"8",2);connect(pk(a2,"o"),pk(la,"a"),"8",1);connect(pk(la,"b"),pk(hs,"i"),"8",5);
 connect(pk(ds,"l"),pk(pb,"b"),"10",.5);connect(pk(as,"l"),pk(ga,"a"),"10",.5);
 log("Example loaded: 6 panels in series, breakers, DC and AC SPDs, hybrid inverter, battery, grid + generator ATS, bypass ATS (inverter or grid to the house), and house.")}
$("ex").addEventListener("click",()=>{example();tick(0);save()});
// boot
S.comps.forEach(mkComp);if(!S.comps.length)example();
syncCtl();buildInsp();tick(0);
const sec=board.closest(".tp");
setInterval(()=>{if(sec.hidden||drag)return;
 if(S.run){S.t=(S.t+S.spd)%1440;if(S.cyc){const h=S.t/60;S.sun=h>6&&h<18?Math.round(Math.sin(Math.PI*(h-6)/12)*100):0}tick(S.spd)}
 else if(S.cyc===false)tick(0);
 if(++tk%8===0)save()},250);
}
