{
/* Calculator tabs: system inputs, wire runs, protection, wiring map and tab navigation. */
const T=SW.WIRES;
const STEPS=[
 {id:1,a:"pv",b:"pvb",from:"Solar panels",to:"PV breaker",k:"pv",ac:0,len:10,note:"String cable from the array on the carport down to the DC PV breaker."},
 {id:2,a:"pvb",b:"inv",from:"PV breaker",to:"Hybrid inverter",k:"pv",ac:0,len:1,note:"From the PV breaker to the inverter's PV input terminals."},
 {id:3,a:"inv",b:"bb",from:"Hybrid inverter",to:"Battery breaker",k:"bat",ac:0,len:1,note:"Inverter battery terminals to the DC battery breaker. This run carries the most current."},
 {id:4,a:"bb",b:"bat",from:"Battery breaker",to:"Battery",k:"bat",ac:0,len:0.5,note:"Battery breaker to the battery (or battery bus bar if you add more packs)."},
 {id:5,a:"ats",b:"inv",from:"Grid / ATS",to:"Hybrid inverter",k:"grid",ac:1,len:10,note:"Utility supply through the ATS to the inverter's AC input. The same wire carries generator power when the ATS switches over."},
 {id:6,a:"inv",b:"load",from:"Hybrid inverter",to:"Load",k:"load",ac:1,len:5,note:"Inverter AC output to the load panel board."},
 {id:7,a:"gen",b:"ats",from:"Generator",to:"ATS",k:"gen",ac:1,len:5,note:"Generator output to the ATS generator input. The ATS picks the grid when it is on, and the generator during a blackout."}];
const {$}=SW;
const S={unit:"m",mat:"cu",std:"iec"};
const n=SW.fmt;
$("steps").innerHTML=STEPS.map(s=>`<article class="st ${s.ac?"ac":"dc"}" id="s${s.id}">
 <div class="sh"><div><div class="num">Step ${s.id}</div><h3>${s.from} → ${s.to}</h3></div><span class="tag">${s.ac?"AC":"DC"}</span></div>
 <p class="note">${s.note}</p>
 <div class="f2"><div><label for="len${s.id}">One-way length (<span class="u">m</span>)</label><input id="len${s.id}" type="number" step="0.1" min="0" value="${s.len}"></div>
 <div><label for="vd${s.id}">Voltage drop (%)</label><input id="vd${s.id}" type="number" step="0.1" min="0.1" value="2"></div></div>
 <div class="out"><svg class="xs" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/><circle id="ins${s.id}" cx="40" cy="40" r="20" fill="${s.ac?"var(--ac)":"#1b2533"}"/><circle id="core${s.id}" cx="40" cy="40" r="14" fill="#d9793f"/><circle id="hl${s.id}" cx="35" cy="35" r="5" fill="#fff" opacity=".35"/></svg><div class="awg" id="awg${s.id}">—</div><div class="mm" id="mm${s.id}"></div></div>
 <div class="kv"><div><b id="cur${s.id}">—</b><span>Current</span></div><div><b id="vdi${s.id}">—</b><span>Your VDI</span></div><div><b id="act${s.id}">—</b><span>Actual drop</span></div><div><b id="brk${s.id}">—</b><span>Breaker</span></div></div>
 <div class="why" id="why${s.id}"></div>
 <div class="calc" id="calc${s.id}"></div>
</article>`).join("");
const IDS=["pmodel","isc","vmp","ser","par","voc","pw","bah","invw","eff","bv","vac","gridA","genw","safe","pv156",...STEPS.flatMap(s=>["len"+s.id,"vd"+s.id])];
const KEY="solarVDI2";
try{const sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv){IDS.forEach(k=>{if(sv[k]!=null){if(k==="safe"||k==="pv156")$(k).checked=sv[k];else $(k).value=sv[k]}});S.unit=sv.unit||"m";S.mat=sv.mat||"cu";S.std=sv.std||"iec"}}catch(e){}
function seg(id,key){const el=$(id);const set=()=>el.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===S[key])));el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S[key]=b.dataset.v;set();calc()});set()}
seg("unit","unit");seg("mat","mat");seg("std","std");
const R={},B={};let SPG=[];
SW.state.R=R;SW.state.B=B;SW.state.SPG=SPG;
function v(id){return parseFloat($(id).value)}
SW.state.v=v;SW.state.unit=()=>S.unit;
function calc(){
 const m=$("safe").checked?1.25:1,mt=m>1?" × 1.25":"";
 try{const o={unit:S.unit,mat:S.mat,std:S.std};IDS.forEach(k=>o[k]=(k==="safe"||k==="pv156")?$(k).checked:$(k).value);localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}
 document.querySelectorAll(".u").forEach(e=>e.textContent=S.unit);
 const pvA=v("isc")*v("par"),pvV=v("vmp")*v("ser");
 const batA=v("invw")/(v("bv")*v("eff")/100),loadA=v("invw")/v("vac");
 $("dpv").innerHTML=`Array: <b>${n(pvV,1)} V</b> (Vmp × series), <b>${n(pvA,1)} A</b> (Isc × strings), string Voc <b>${n(v("voc")*v("ser"),1)} V</b>`;
 $("dbat").innerHTML=`Battery current at full power: ${n(v("invw"))} ÷ (${n(v("bv"))} × ${n(v("eff"))}%) = <b>${n(batA,1)} A</b>`;
 $("dac").innerHTML=`Load current at full output: ${n(v("invw"))} ÷ ${n(v("vac"))} = <b>${n(loadA,1)} A</b>`;
 const base={pv:[pvA,pvV,"Isc × strings"],bat:[batA,v("bv"),"W ÷ (battery V × eff.)"],grid:[v("gridA"),v("vac"),"max AC input"],load:[loadA,v("vac"),"W ÷ AC V"],gen:[v("genw")/v("vac"),v("vac"),"generator W ÷ AC V"]};
 const STD=SW.BREAKERS[S.std];
 const p156=$("pv156").checked,vocS=v("voc")*v("ser");
 const BK=[
  {k:"pvb",name:"PV breaker",run:"Solar panels → Hybrid inverter",dc:1,A:pvA,f:p156?1.5625:1.25,src:`Isc ${n(v("isc"),2)} A × ${n(v("par"))} string${v("par")>1?"s":""} = ${n(pvA,1)} A (total short-circuit current)`,volt:`DC, rated above string Voc ${n(vocS,1)} V`,steps:"Steps 1 and 2"},
  {k:"bb",name:"Battery breaker",run:"Hybrid inverter → Battery",dc:1,A:batA,f:1.25,src:`${n(v("invw"))} W ÷ (${n(v("bv"))} V × ${n(v("eff"))}%) = ${n(batA,1)} A`,volt:`DC, rated above ${n(Math.ceil(v("bv")*1.15))} V (battery full-charge voltage)`,steps:"Steps 3 and 4"},
  {k:"gb",name:"Grid breaker",run:"Grid → Hybrid inverter",dc:0,A:v("gridA"),f:1.25,src:`Max AC input current ${n(v("gridA"),1)} A`,volt:`AC ${n(v("vac"))} V, 2-pole`,steps:"Step 5"},
  {k:"gnb",name:"Generator breaker",run:"Generator → ATS",dc:0,A:v("genw")/v("vac"),f:1.25,src:`${n(v("genw"))} W ÷ ${n(v("vac"))} V = ${n(v("genw")/v("vac"),1)} A`,volt:`AC ${n(v("vac"))} V, 2-pole (many generators have one built in)`,steps:"Step 7"},
  {k:"lb",name:"Load breaker",run:"Hybrid inverter → Load",dc:0,A:loadA,f:1.25,src:`${n(v("invw"))} W ÷ ${n(v("vac"))} V = ${n(loadA,1)} A`,volt:`AC ${n(v("vac"))} V, 2-pole`,steps:"Step 6"}];
 BK.forEach(b=>{b.need=b.A*b.f;b.size=(b.A>0&&isFinite(b.need))?(STD.find(x=>x>=b.need)||null):null;B[b.k]=b});
 B.ats={size:Math.max(B.gb.size||0,B.gnb.size||0)||null};B.gen=B.gnb;
 $("brks").innerHTML=BK.map(b=>`<article class="bk ${b.dc?"dc":"ac"}"><div class="sh"><h3>${b.name}</h3><span class="tag" style="background:${b.dc?"var(--cu2)":"var(--ac2)"};color:${b.dc?"var(--cu)":"var(--ac)"}">${b.dc?"DC":"AC"}</span></div>
  <div class="ln">${b.run}</div>
  <div class="amp">${b.size?b.size+"<small>A</small>":(b.A>0?"Over "+STD[STD.length-1]+" A":"—")}</div>
  <div class="ln">Current: <b>${b.src}</b></div>
  <div class="ln">Breaker: ${n(b.A,1)} × ${b.f===1.25?"1.25":"1.25 × 1.25"} = <b>${n(b.need,1)} A</b> → next standard size <b>${b.size?b.size+" A":"—"}</b></div>
  <div class="ln">Type: <b>${b.volt}</b></div>
  <div class="ln">Protects the wire in ${b.steps}</div></article>`).join("");
 const DCU=[500,600,800,1000,1200,1500],ACU=[150,275,320,385,440];
 const dcNeed=vocS*1.2,dcU=DCU.find(x=>x>=dcNeed)||null,acNeed=v("vac")*1.1,acU=ACU.find(x=>x>=acNeed)||null;
 const toM=x=>S.unit==="ft"?x/3.28084:x;const L1=toM(v("len1")),L6=toM(v("len6"));
 const SP=[
  {name:"DC SPD (solar panels)",dc:1,need:1,u:dcU?dcU+" V DC":"over 1500 V",calc:`String Voc ${n(vocS,1)} V × 1.2 = ${n(dcNeed,0)} V → ${dcU?dcU+" V DC":"—"} (Ucpv)`,spec:"Type 2, In 20 kA, Imax 40 kA, 2-pole (+ and −) to ground",where:"At the inverter's PV input, right after the PV breaker."+(L1>10?` Your panel run is ${n(L1,1)} m (over 10 m), so add a second DC SPD at the array end.`:"")},
  {name:"AC SPD (grid side)",dc:0,need:1,u:acU+" V AC",calc:`${n(v("vac"))} V × 1.1 = ${n(acNeed,0)} V → ${acU} V (Uc)`,spec:"Type 2, In 20 kA, Imax 40 kA, 1P+N (or 2P) to ground",where:"At the main panel or the inverter's grid input, after the grid breaker. Surges from the utility line enter here."},
  {name:"AC SPD (load side)",dc:0,need:L6>10,u:acU+" V AC",calc:`Same rating as the grid side: ${acU} V (Uc)`,spec:"Type 2, In 20 kA, Imax 40 kA, 1P+N (or 2P) to ground",where:L6>10?`Recommended: your load panel is ${n(L6,1)} m from the inverter (over 10 m).`:"Optional: the load panel is close to the inverter. Add one if the house has its own sub-panel far from the inverter."}];
 SPG=SP;SW.state.SPG=SP;$("spds").innerHTML=SP.map(b=>`<article class="bk ${b.dc?"dc":"ac"}"><div class="sh"><h3>${b.name}</h3><span class="tag" style="background:${b.dc?"var(--cu2)":"var(--ac2)"};color:${b.dc?"var(--cu)":"var(--ac)"}">${b.need?"Needed":"Optional"}</span></div>
  <div class="amp" style="font-size:36px">${b.u}</div>
  <div class="ln">Rating: <b>${b.calc}</b></div>
  <div class="ln">Type: <b>${b.spec}</b></div>
  <div class="ln">Where: ${b.where}</div></article>`).join("");
 $("blist").innerHTML=BK.map(b=>`<tr><td>${b.name}</td><td>${b.dc?"DC":"AC"}</td><td class="r">${b.size?b.size+" A":"—"}</td><td>${b.volt}</td></tr>`).join("")+`<tr><td>ATS (automatic transfer switch)</td><td>AC</td><td class="r">${Math.max(B.gb.size||0,B.gnb.size||0)} A+</td><td>AC ${n(v("vac"))} V, 2-pole, utility priority</td></tr><tr><td>Bypass ATS (optional: inverter or grid to the house)</td><td>AC</td><td class="r">${B.lb.size||"—"} A+</td><td>AC ${n(v("vac"))} V, 2-pole (switches L and N), inverter priority</td></tr>`+SP.filter(b=>b.need).map(b=>`<tr><td>${b.name}</td><td>${b.dc?"DC":"AC"} SPD</td><td class="r">20/40 kA</td><td>${b.u}, Type 2</td></tr>`).join("");
 const SB={pv:"pvb",bat:"bb",grid:"gb",load:"lb",gen:"gnb"};
 const tab=T[S.mat];const rows=[];
 STEPS.forEach(s=>{
  const [A0,V,src]=base[s.k];const A=A0*m;const L=v("len"+s.id),P=v("vd"+s.id);
  const Lft=S.unit==="m"?L*3.28084:L;const id=s.id;
  const ok=A>0&&V>0&&L>0&&P>0&&isFinite(A)&&isFinite(V);
  if(!ok){$("awg"+id).textContent="—";$("mm"+id).textContent="";["cur","vdi","act"].forEach(k=>$(k+id).textContent="—");$("why"+id).className="why";$("why"+id).textContent="Fill in the values above.";$("calc"+id).textContent="";R[id]=null;return}
  const vdi=A*Lft/(V*P);
  const bk=B[SB[s.k]],bs=bk&&bk.size?bk.size:0;
  $("brk"+id).textContent=bs?bs+" A":"—";
  const iV=tab.findIndex(r=>r[2]>=vdi),iA0=tab.findIndex(r=>r[3]>=A),iB=tab.findIndex(r=>r[3]>=Math.max(A,bs));const iA=iB;
  $("cur"+id).textContent=n(A,1)+" A";$("vdi"+id).textContent=n(vdi);
  $("calc"+id).textContent=`VDI = (${n(A,1)} A × ${n(Lft,1)} ft) ÷ (${n(V,1)} V × ${n(P)}) = ${n(vdi)} · current = ${src}${mt}`;
  const w=$("why"+id);
  if(iV<0||iA<0){$("awg"+id).innerHTML="Over 4/0";$("mm"+id).textContent="";$("act"+id).textContent="—";w.className="why bad";
   w.textContent=iV<0?`VDI ${n(vdi)} is beyond the table. Shorten the run, raise the voltage, allow more drop, or run parallel cables.`:`${n(Math.max(A,bs),1)} A is beyond a single 4/0 wire. Use parallel cables or split the load.`;R[id]={t:"Over 4/0",mm:"",L,Lft};rows.push([s,R[id]]);return}
  const i=Math.max(iV,iA),r=tab[i];
  {const cr=10+(i/(tab.length-1))*20;$("core"+id).setAttribute("r",cr);$("core"+id).setAttribute("fill",S.mat==="cu"?"#d9793f":"#b9c3cd");$("ins"+id).setAttribute("r",cr+5+cr*.12);$("hl"+id).setAttribute("r",Math.max(3,cr*.3));$("hl"+id).setAttribute("cx",40-cr*.35);$("hl"+id).setAttribute("cy",40-cr*.35)}
  $("awg"+id).innerHTML=`${r[0]}<small>AWG</small>`;$("mm"+id).textContent=`≈ ${r[1]} mm² ${S.mat==="cu"?"copper":"aluminum"}`;
  $("act"+id).textContent=n(A*Lft/(V*r[2]))+"%";
  w.className="why";
  w.textContent=iV>=iA?`Sized by voltage drop: wire VDI ${r[2]} ≥ ${n(vdi)}. Rated ${r[3]} A, protected by the ${bs} A ${bk.name.toLowerCase()}.`:iB>iA0?`Sized by breaker: the ${bs} A ${bk.name.toLowerCase()} needs wire rated at least ${bs} A, so ${r[0]} AWG (rated ${r[3]} A). Voltage drop alone needs ${tab[iV][0]} AWG.`:`Sized by current: voltage drop only needs ${tab[iV][0]} AWG, but ${n(A,1)} A needs ${r[0]} AWG (rated ${r[3]} A).`;
  R[id]={t:r[0]+" AWG",mm:"≈ "+r[1]+" mm²",L,Lft};rows.push([s,R[id]]);
 });
 const u=S.unit;
 $("list").innerHTML=rows.map(([s,x])=>{const buy=Math.ceil(x.L*2*1.1*2)/2;return`<tr><td>${s.id}</td><td>${s.from} → ${s.to}</td><td>${x.t} <span class="mut">${x.mm}</span></td><td class="r">${n(x.L,1)} ${u}</td><td class="r">${n(buy,1)} ${u}</td></tr>`}).join("");
 STEPS.forEach(s=>{const el=$("sub-s"+s.id);if(el)el.textContent=R[s.id]?R[s.id].t:"—"});
 const sb=$("sub-brk");if(sb)sb.textContent=BK.map(b=>b.size||"—").join(" · ")+" A + SPD";
 draw();SW.emit("calc");
}
const NODES={pv:["Solar panels","dc"],pvb:["PV breaker + SPD","brk"],inv:["Hybrid inverter","inv"],grid:["Grid","ac"],gen:["Generator","ac"],ats:["ATS","ats"],load:["Load","ac"],bb:["Battery breaker","brk"],bat:["Battery","dc"]};
const WIDE={pv:[.075,.5],pvb:[.3,.5],inv:[.54,.5],ats:[.54,.14],grid:[.78,.14],gen:[.3,.14],load:[.89,.5],bb:[.54,.87],bat:[.84,.87]};
const NAR={pv:[.17,.05],gen:[.5,.05],grid:[.83,.05],pvb:[.17,.2],ats:[.67,.2],inv:[.5,.48],load:[.78,.74],bb:[.22,.74],bat:[.22,.93]};
const svg=$("map");
function draw(){
 const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
 const P=W>=900?WIDE:NAR,bw=Math.min(132,W*(P===WIDE?.4:.3)),fs=P===WIDE?14:12.5;
 const pos=k=>[P[k][0]*W,P[k][1]*H];
 let h=`<defs><filter id="ds" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#12202f" flood-opacity=".18"/></filter></defs>`;
 [...STEPS,{a:"grid",b:"ats",ac:1}].forEach(s=>{const[a,b]=[pos(s.a),pos(s.b)];const c=s.ac?"var(--ac)":"var(--cu)";h+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".9"/><line class="flow" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`});
 for(const k in NODES){const[x,y]=pos(k),[t0,kind]=NODES[k];const sz=B[k]&&B[k].size?B[k].size+" A":"";const t=t0;const w=kind==="inv"?bw+20:bw,hh=kind==="inv"?62:sz?54:46;
  const fill=kind==="inv"?"var(--ink)":"var(--sf)",tc=kind==="inv"?"var(--bg)":"var(--ink)";
  const st=kind==="brk"?`stroke="var(--mut)" stroke-dasharray="5 4"`:kind==="ats"?`stroke="var(--ac)" stroke-dasharray="5 4"`:kind==="ac"?`stroke="var(--ac)"`:kind==="dc"?`stroke="var(--cu)"`:`stroke="none"`;
  h+=`<rect x="${x-w/2}" y="${y-hh/2}" width="${w}" height="${hh}" rx="12" fill="${fill}" ${st} stroke-width="2" filter="url(#ds)"/><text x="${x}" y="${sz?y-3:y+5}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${tc}">${t}</text>${sz?`<text x="${x}" y="${y+15}" text-anchor="middle" font-size="13" font-weight="700" fill="${kind==="brk"?"var(--cu)":"var(--ac)"}">${sz}</text>`:""}`}
 STEPS.forEach(s=>{const[a,b]=[pos(s.a),pos(s.b)];const tt=P===WIDE?.5:s.b==="inv"?.4:s.a==="inv"?.6:.5,mx=a[0]+(b[0]-a[0])*tt,my=a[1]+(b[1]-a[1])*tt;const lab=`${s.id} · ${R[s.id]?R[s.id].t:"—"}`;const tw=lab.length*7.6+18;const c=s.ac?"var(--ac)":"var(--cu)";
  h+=`<g class="e" data-s="${s.id}"><rect x="${mx-tw/2}" y="${my-14}" width="${tw}" height="28" rx="14" fill="${c}"/><text x="${mx}" y="${my+5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">${lab}</text></g>`});
 svg.innerHTML=h;
}
svg.addEventListener("click",e=>{const g=e.target.closest("g.e");if(g)show("s"+g.dataset.s)});
const TABS=[["ov","Overview","map"],["load","Loads","battery + inverter"],["sys","System","settings"],...STEPS.map(s=>["s"+s.id,"Step "+s.id,s.from.replace("Hybrid ","")+" → "+s.to.replace("Hybrid ","")]),["brk","Protection","breakers + SPD"],["list","Wire list","to buy"],["sim","Simulate","drag & drop"],["pb","Panel board","wiring"],["sum","Summary","PDF export"],["sch","Schedule of loads","PEC"],["fb","Feedback","comments"]];
$("tabs").innerHTML=TABS.map(([k,t,sub])=>`<button type="button" role="tab" id="tab-${k}" data-go="${k}" aria-selected="false"><span>${t}</span><small id="sub-${k}">${sub}</small></button>`).join("");
let cur="ov";
function show(k){
 if(!TABS.some(t=>t[0]===k))k="ov";cur=k;
 const step=/^s\d$/.test(k);
 document.querySelectorAll(".tp").forEach(p=>p.hidden=!(p.dataset.t===k||(step&&p.dataset.t==="steps")));
 document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.go===k)));
 if(step){const i=+k.slice(1);document.querySelectorAll(".st").forEach(a=>a.classList.toggle("on",a.id===k));
  $("spn").innerHTML=`<button type="button" data-go="${i>1?"s"+(i-1):"sys"}">← ${i>1?"Step "+(i-1):"System"}</button><button type="button" class="go" data-go="${i<STEPS.length?"s"+(i+1):"brk"}">Next: ${i<STEPS.length?"Step "+(i+1):"Protection"} →</button>`}
 $("tab-"+k).scrollIntoView({block:"nearest",inline:"nearest"});
 try{localStorage.setItem(KEY+"tab",k)}catch(e){}
 if(k==="ov")requestAnimationFrame(draw);
}
SW.show=show;
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)show(b.dataset.go)});
$("tabs").addEventListener("keydown",e=>{if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;const i=TABS.findIndex(t=>t[0]===cur);const j=(i+(e.key==="ArrowRight"?1:-1)+TABS.length)%TABS.length;show(TABS[j][0]);$("tab-"+TABS[j][0]).focus()});
const ro=new ResizeObserver(draw);ro.observe(svg);
// ---- panel model picker
{const sel=$("pmodel"),note=$("pmodel-note");
 sel.insertAdjacentHTML("beforeend",SW.PANELS.map(p=>`<option value="${p.id}">${p.id} (${p.w} W)</option>`).join(""));
 const show=()=>{const p=SW.PANELS.find(x=>x.id===sel.value);
  note.textContent=p?`${p.cells}, ${p.size}. Values are for the ${p.w} W version: Vmp ${p.vmp} V, Imp ${p.imp} A, Voc ${p.voc} V, Isc ${p.isc} A. If your label shows a lower wattage in this series, set Panel watts to match; keeping these Isc and Voc is the safe side for sizing.`:"Pick a model to fill in its values, or type your own from the panel's back label."};
 sel.addEventListener("change",()=>{const p=SW.PANELS.find(x=>x.id===sel.value);if(p){$("isc").value=p.isc;$("vmp").value=p.vmp;$("voc").value=p.voc;$("pw").value=p.w}show();calc()});
 ["isc","vmp","voc"].forEach(id=>$(id).addEventListener("input",()=>{const p=SW.PANELS.find(x=>x.id===sel.value);if(p&&+$(id).value!==p[id==="vmp"?"vmp":id]){sel.value="";show()}}));
 try{const sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv&&sv.pmodel)sel.value=sv.pmodel}catch(e){}show();
 SW.state.showPanel=show}
$("f").addEventListener("input",calc);
let t0="ov";try{t0=localStorage.getItem(KEY+"tab")||"ov"}catch(e){}
show(t0);
$("copy").addEventListener("click",async()=>{const txt=[...$("list").rows].map(r=>[...r.cells].map(c=>c.textContent).join(" | ")).join("\n");try{const bt=[...$("blist").rows].map(r=>[...r.cells].map(c=>c.textContent).join(" | ")).join("\n");await navigator.clipboard.writeText("WIRES\nStep | Run | Wire | One-way | To buy\n"+txt+"\n\nBREAKERS AND SPDs\nDevice | Type | Size | Voltage rating\n"+bt);$("copy").textContent="Copied"}catch(e){$("copy").textContent="Copy blocked"}setTimeout(()=>$("copy").textContent="Copy list",1500)});
calc();
}
