/* Summary tab: combined system diagram and PDF / PNG / text export. */
{
const {$,esc:sx}=SW;
const n=SW.fmt;
const v=id=>SW.state.v(id);
const R=SW.state.R,B=SW.state.B;
const SPGget=()=>SW.state.SPG||[];
const SC={ink:"#12202f",mut:"#5a6878",cu:"#c8602a",ac:"#0a5cff",line:"#c9d1da",ok:"#0b7a43"};
const wsz=id=>R[id]?R[id].t:"—";
const bsz=k=>B[k]&&B[k].size?B[k].size+" A":"—";
function sumData(){const ser=v("ser"),par=v("par"),pw=v("pw")||620,bah=v("bah")||100;
 const dcs=SPGget().find(x=>x.dc),acs=SPGget().find(x=>!x.dc);
 return{ser,par,pw,bah,kw:ser*par*pw/1000,voc:v("voc")*ser,invw:v("invw"),bv:v("bv"),kwh:v("bv")*bah/1000,genw:v("genw"),vac:v("vac"),dcU:dcs?dcs.u:"—",acU:acs?acs.u:"—"}}
function chip(x,y,t,col){const w=t.length*7.4+18;return`<g><rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="13" fill="${col}"/><text x="${x}" y="${y+4.5}" font-size="12.5" font-weight="800" text-anchor="middle" fill="#fff">${sx(t)}</text></g>`}
function sumSvg(){const d=sumData();const I=SC.ink;let h=`<rect width="1000" height="660" fill="#ffffff"/>
 <text x="30" y="44" font-size="24" font-weight="800" fill="${SC.cu}">Hybrid solar system</text><text x="30" y="68" font-size="14" font-weight="600" fill="${SC.mut}">${sx(n(d.invw/1000,1))} kW ${sx(n(d.bv,1))} V inverter · ${sx(n(d.kw,2))} kW array · ${sx(n(d.kwh,1))} kWh battery</text>`;
 // groups
 h+=`<rect x="24" y="262" width="292" height="318" rx="18" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="8 7"/><text x="170" y="252" font-size="15" font-weight="800" font-style="italic" text-anchor="middle" fill="${I}">AC IN</text>
 <rect x="708" y="34" width="268" height="592" rx="18" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="8 7"/><text x="842" y="648" font-size="15" font-weight="800" font-style="italic" text-anchor="middle" fill="${I}">AC LOAD</text>`;
 // wires (under everything)
 const L=(x1,y1,x2,y2,c)=>`<path d="M${x1},${y1} L${x2},${y2}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 h+=`<path d="M222,330 H300 V352 H350" stroke="${SC.ac}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M222,500 H300 V448 H350" stroke="${SC.ac}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
 h+=`<path d="M420,560 V500" stroke="${SC.cu}" stroke-width="5"/><path d="M600,575 V500" stroke="${SC.cu}" stroke-width="5"/>`;
 [[455,SC.cu],[485,SC.cu],[515,SC.ac],[545,SC.ac]].forEach(([x,c])=>h+=`<path d="M${x},224 V290" stroke="${c}" stroke-width="5"/>`);
 h+=`<path d="M650,400 H745" stroke="${SC.ac}" stroke-width="5"/><path d="M745,110 V560" stroke="${I}" stroke-width="5"/>`;[110,255,400,545].forEach(y=>h+=`<path d="M745,${y} H782" stroke="${I}" stroke-width="5"/>`);
 // inverter
 h+=`<g><rect x="410" y="32" width="180" height="194" rx="16" fill="#3b4048"/><rect x="410" y="32" width="180" height="194" rx="16" fill="none" stroke="#2a2e34" stroke-width="2"/>
 <rect x="452" y="54" width="96" height="44" rx="6" fill="#0d1b2a"/><text x="500" y="82" font-size="16" font-weight="800" text-anchor="middle" fill="#5cc8ff">${sx(n(d.invw/1000,1))}kW</text>
 <path d="M500 112 l-10 18 h9 l-5 16 l15 -20 h-9 z" fill="#ff8a1f"/><rect x="410" y="176" width="180" height="50" rx="0" fill="#f08a24"/><rect x="410" y="210" width="180" height="16" rx="8" fill="#f08a24"/>
 <text x="500" y="206" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">HYBRID INVERTER</text></g>
 <text x="398" y="120" font-size="15" font-weight="800" text-anchor="end" fill="${I}">All-in-one hybrid</text><text x="398" y="140" font-size="15" font-weight="800" text-anchor="end" fill="${I}">solar inverter</text><text x="398" y="160" font-size="13" font-weight="600" text-anchor="end" fill="${SC.mut}">${sx(n(d.invw))} W · ${sx(n(d.bv,1))} V</text>`;
 // inverter-box link labels
 h+=`<text x="558" y="242" font-size="11.5" font-weight="700" fill="${SC.cu}">PV ${sx(wsz(2))}</text><text x="558" y="255" font-size="11.5" font-weight="700" fill="${SC.cu}">BAT ${sx(wsz(3))}</text><text x="558" y="268" font-size="11.5" font-weight="700" fill="${SC.ac}">AC-IN ${sx(wsz(5))}</text><text x="558" y="281" font-size="11.5" font-weight="700" fill="${SC.ac}">AC-OUT ${sx(wsz(6))}</text>`;
 // panel box
 h+=`<rect x="350" y="290" width="300" height="212" rx="12" fill="#eef0f2" stroke="#a9b1ba" stroke-width="3"/><text x="500" y="520" font-size="0"> </text>`;
 const mod=(x,y,m,lab,rat,c)=>{let g=`<rect x="${x}" y="${y}" width="${m*16-2}" height="44" rx="3" fill="#fbfbfa" stroke="#b9bfc7"/>`;for(let i=0;i<Math.min(m,2);i++)g+=`<rect x="${x+i*16+4}" y="${y+13}" width="7" height="16" rx="2" fill="${c}"/>`;if(m>2)g+=`<circle cx="${x+m*8-1}" cy="${y+22}" r="9" fill="#2b2f36"/>`;
  return g+`<text x="${x+m*8-1}" y="${y+58}" font-size="9.5" font-weight="800" text-anchor="middle" fill="${I}">${sx(lab)}</text><text x="${x+m*8-1}" y="${y+70}" font-size="9.5" font-weight="700" text-anchor="middle" fill="${SC.mut}">${sx(rat)}</text>`};
 h+=`<rect x="362" y="322" width="276" height="10" rx="2" fill="#c4cad1"/><rect x="362" y="408" width="276" height="10" rx="2" fill="#c4cad1"/>`;
 h+=mod(372,305,2,"PV",bsz("pvb"),"#2563eb")+mod(420,305,2,"DC SPD",d.dcU,"#33c26b")+mod(468,305,2,"BATT",bsz("bb"),"#2563eb");
 h+=`<text x="616" y="331" font-size="11" font-weight="800" fill="${SC.cu}">DC</text><text x="616" y="417" font-size="11" font-weight="800" fill="${SC.ac}">AC</text>`;
 let x=362;[[2,"GRID",bsz("gb"),"#2b2f36"],[2,"GEN",bsz("gnb"),"#2b2f36"],[3,"ATS","grid/gen","#2b2f36"],[2,"AC SPD",d.acU,"#33c26b"],[3,"BYPASS","ATS","#2b2f36"],[2,"LOAD",bsz("lb"),"#2b2f36"]].forEach(([m,l,r,c])=>{h+=mod(x,392,m,l,r,c);x+=m*16+4});
 h+=`<text x="500" y="286" font-size="0"> </text><text x="500" y="492" font-size="12.5" font-weight="800" text-anchor="middle" fill="${SC.mut}">PANEL BOARD · breakers, SPDs, 2 × ATS</text>`;
 // AC in: grid & generator
 h+=`<g stroke="${I}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M150 292 L128 368 M150 292 L172 368 M136 340 H164 M140 322 H160 M118 304 H182 M118 304 v8 M182 304 v8"/><circle cx="96" cy="300" r="10"/><path d="M96 282 v-6 M96 324 v-6 M78 300 h-6 M120 300 h-6"/></g>
 <text x="150" y="392" font-size="15" font-weight="800" text-anchor="middle" fill="${I}">Grid</text><text x="150" y="410" font-size="12" font-weight="600" text-anchor="middle" fill="${SC.mut}">${sx(n(d.vac))} V</text>
 <g stroke="${I}" stroke-width="4.5" fill="none" stroke-linejoin="round"><rect x="98" y="462" width="104" height="66" rx="8"/><rect x="110" y="474" width="34" height="26" rx="3"/><path d="M168 470 l-10 16 h9 l-5 14 l14 -18 h-9 z" fill="${I}"/><path d="M110 510 h34 M160 510 h30"/></g><circle cx="116" cy="536" r="6" fill="${I}"/><circle cx="184" cy="536" r="6" fill="${I}"/>
 <text x="150" y="562" font-size="15" font-weight="800" text-anchor="middle" fill="${I}">Generator</text><text x="150" y="578" font-size="12" font-weight="600" text-anchor="middle" fill="${SC.mut}">${sx(n(d.genw/1000,1))} kW</text>`;
 h+=chip(268,316,"5 · "+wsz(5),SC.ac)+chip(268,486,"7 · "+wsz(7),SC.ac);
 // solar array & battery
 h+=`<g><polygon points="356,632 470,632 488,566 374,566" fill="#1f3a70" stroke="${I}" stroke-width="3"/><path d="M402,566 386,632 M431,566 415,632 M460,566 444,632 M365,599 H479" stroke="#8fb0ff" stroke-width="1.6"/><circle cx="342" cy="560" r="10" fill="none" stroke="${I}" stroke-width="3.5"/><path d="M342 544v-5M342 581v-5M326 560h-5M363 560h-5" stroke="${I}" stroke-width="3.5"/></g>
 <text x="300" y="650" font-size="14" font-weight="800" fill="${I}">Solar array · ${sx(d.ser)}×${sx(d.par)} × ${sx(n(d.pw))} W</text>
 <g><rect x="548" y="578" width="104" height="54" rx="6" fill="none" stroke="${I}" stroke-width="4.5"/><rect x="566" y="568" width="16" height="10" fill="${I}"/><rect x="618" y="568" width="16" height="10" fill="${I}"/><path d="M604 588 l-10 14 h9 l-5 13 l14 -17 h-9 z" fill="${I}"/></g>
 <text x="600" y="650" font-size="14" font-weight="800" text-anchor="middle" fill="${I}">Battery · ${sx(n(d.bv,1))} V ${sx(n(d.bah))} Ah</text>`;
 h+=chip(420,536,"1 · "+wsz(1),SC.cu)+chip(690,538,"4 · "+wsz(4),SC.cu);
 h+=`<text x="330" y="545" font-size="12.5" font-weight="800" font-style="italic" fill="${I}">PV IN</text>`;
 // loads
 const ld=(y,t)=>`<text x="900" y="${y+62}" font-size="13" font-weight="800" text-anchor="middle" fill="${I}">${t}</text>`;
 h+=`<g stroke="${I}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <circle cx="900" cy="98" r="32"/><path d="M900 98 q-4 -22 10 -26 q6 14 -10 26 M900 98 q22 2 22 16 q-14 4 -22 -16 M900 98 q-16 16 -28 8 q2 -14 28 -8"/><path d="M900 130 v14 M882 150 h36"/>
 <rect x="852" y="220" width="96" height="62" rx="8"/><rect x="862" y="230" width="60" height="42" rx="3"/><circle cx="934" cy="240" r="3.5"/><circle cx="934" cy="256" r="3.5"/><path d="M866 282 v8 M934 282 v8"/>
 <path d="M884 404 a24 24 0 1 1 32 0 v14 h-32 z"/><path d="M886 428 h28 M890 438 h20 M900 352 v-10 M868 370 l-8 -6 M932 370 l8 -6 M860 394 h-10 M940 394 h10"/>
 <rect x="862" y="498" width="76" height="90" rx="8"/><path d="M862 518 h76"/><circle cx="900" cy="552" r="22"/><circle cx="900" cy="552" r="11"/><circle cx="876" cy="508" r="3"/></g>`;
 h+=ld(110,"Fan")+ld(255,"TV")+ld(398,"Lights")+ld(545,"Appliances");
 h+=chip(698,400,"6 · "+wsz(6)+" · "+bsz("lb"),SC.ac);
 return h}
function drawSummary(){const s=$("sumsvg");if(!s)return;s.innerHTML=sumSvg();const d=sumData();
 const k=[[n(d.kw,2)+" kW",`Solar array (${d.ser} in series × ${d.par} string${d.par>1?"s":""} × ${n(d.pw)} W)`],[n(d.voc,1)+" V",`String Voc (DC SPD ${d.dcU})`],[n(d.invw/1000,1)+" kW",`Hybrid inverter at ${n(d.bv,1)} V`],[n(d.kwh,1)+" kWh",`Battery (${n(d.bv,1)} V × ${n(d.bah)} Ah)`],[n(d.genw/1000,1)+" kW","Generator through the ATS"],[bsz("bb"),"Battery breaker (largest)"]];
 $("sumk").innerHTML=k.map(([a,b])=>`<div><b>${sx(a)}</b><span>${sx(b)}</span></div>`).join("");
 $("sum-w").innerHTML=$("list").innerHTML;$("sum-p").innerHTML=$("blist").innerHTML}
// ---- export helpers
const xmsg=(t,bad)=>{const m=$("xp-msg");m.textContent=t;m.style.color=bad?"var(--bad)":"var(--ok)"};
const saveFile=SW.saveFile;
const saveNote=r=>r==="saved"?xmsg("Saved. Check your downloads."):r==="declined"?xmsg("Download cancelled.",1):r==="busy"?xmsg("Another download is waiting. Try again in a moment.",1):r==="host"?xmsg("This app can't save files. Open the page in a browser or on a computer.",1):xmsg("Downloads aren't available in this view. Open the GitHub Pages version to download.",1);
function svgImage(scale){return new Promise((res,rej)=>{const s=$("sumsvg").cloneNode(true);s.setAttribute("xmlns","http://www.w3.org/2000/svg");s.setAttribute("width",1000*scale);s.setAttribute("height",660*scale);s.setAttribute("font-family","Figtree, Arial, Helvetica, sans-serif");
 const img=new Image();img.onload=()=>res(img);img.onerror=rej;img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(s))})}
async function diagramCanvas(scale){const img=await svgImage(scale);const c=document.createElement("canvas");c.width=1000*scale;c.height=660*scale;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return c}
const fileDate=()=>{const t=new Date();return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`};
function tableRows(id){return[...$(id).rows].map(r=>[...r.cells].map(c=>c.textContent.replace(/\s+/g," ").trim()))}
function wrap(ctx,t,w){const out=[];String(t).split(" ").forEach(word=>{const last=out[out.length-1];if(last!==undefined&&ctx.measureText(last+" "+word).width<=w)out[out.length-1]=last+" "+word;else out.push(word)});return out.length?out:[""]}
async function pdfPages(){const W=1240,H=1754,M=70,F="Arial, Helvetica, sans-serif";const pages=[];
 const page=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);pages.push(c);return x};
 const foot=(x,i)=>{x.fillStyle="#7a8794";x.font=`18px ${F}`;x.textAlign="left";x.fillText("Sizing aid only. Confirm with the Philippine Electrical Code, equipment manuals and a licensed electrician.",M,H-50);x.textAlign="right";x.fillText(`Page ${i}`,W-M,H-50);x.textAlign="left"};
 const d=sumData();let x=page();
 x.fillStyle=SC.cu;x.fillRect(0,0,W,150);x.fillStyle="#fff";x.font=`bold 50px ${F}`;x.fillText("Hybrid solar system summary",M,85);x.font=`24px ${F}`;x.fillText(`Generated ${fileDate()}`,M,122);
 const k=[...$("sumk").children].map(el=>[el.querySelector("b").textContent,el.querySelector("span").textContent]);
 const bw=(W-2*M-2*20)/3;k.forEach(([a,b],i)=>{const cx=M+(i%3)*(bw+20),cy=190+Math.floor(i/3)*130;x.fillStyle="#f4f1ec";x.fillRect(cx,cy,bw,110);x.fillStyle=SC.ink;x.font=`bold 34px ${F}`;x.fillText(a,cx+20,cy+48);x.fillStyle=SC.mut;x.font=`19px ${F}`;wrap(x,b,bw-40).slice(0,2).forEach((l,j)=>x.fillText(l,cx+20,cy+78+j*22))});
 const dg=await diagramCanvas(2.2);const dw=W-2*M,dh=dw*660/1000;x.strokeStyle="#d6dbe1";x.lineWidth=2;x.strokeRect(M,470,dw,dh);x.drawImage(dg,M,470,dw,dh);
 x.fillStyle=SC.ink;x.font=`bold 26px ${F}`;x.fillText("How it connects",M,470+dh+60);x.font=`21px ${F}`;x.fillStyle="#334";
 ["Solar array → PV breaker + DC SPD → inverter PV input.","Battery → battery breaker → inverter battery terminals.","Grid and generator → their breakers → ATS (grid preferred) → inverter AC-IN, with an AC SPD on the grid side.","Inverter AC-OUT → bypass ATS (inverter preferred, grid backup) → load breaker → house."].forEach((t,i)=>wrap(x,"• "+t,W-2*M).forEach((l,j,a)=>x.fillText(l,M,470+dh+100+i*34+j*26)));
 foot(x,1);
 // tables
 x=page();let y=M+20,pn=2;
 const table=(title,head,rows,cw,right)=>{const lh=26,pad=12;x.fillStyle=SC.ink;x.font=`bold 32px ${F}`;if(y+120>H-110){foot(x,pn++);x=page();y=M+20}x.fillText(title,M,y);y+=24;
  const tw=W-2*M,cols=cw.map(f=>f*tw);const drawHead=()=>{x.fillStyle="#efe9e1";x.fillRect(M,y,tw,44);x.fillStyle=SC.mut;x.font=`bold 19px ${F}`;let cx=M;head.forEach((hh,i)=>{if(right.includes(i)){x.textAlign="right";x.fillText(hh,cx+cols[i]-pad,y+29)}else x.fillText(hh,cx+pad,y+29);x.textAlign="left";cx+=cols[i]});y+=44};drawHead();
  x.font=`20px ${F}`;rows.forEach((r,ri)=>{const ls=r.map((t,i)=>wrap(x,t,cols[i]-2*pad));const rh=Math.max(...ls.map(l=>l.length))*lh+18;
   if(y+rh>H-110){foot(x,pn++);x=page();y=M+20;drawHead();x.font=`20px ${F}`}
   if(ri%2){x.fillStyle="#faf8f5";x.fillRect(M,y,tw,rh)}x.fillStyle=SC.ink;let cx=M;ls.forEach((l,i)=>{l.forEach((t,j)=>{if(right.includes(i)){x.textAlign="right";x.fillText(t,cx+cols[i]-pad,y+30+j*lh)}else x.fillText(t,cx+pad,y+30+j*lh);x.textAlign="left"});cx+=cols[i]});
   x.strokeStyle="#e3ddd4";x.lineWidth=1.5;x.beginPath();x.moveTo(M,y+rh);x.lineTo(M+tw,y+rh);x.stroke();y+=rh});y+=50};
 table("Wire runs",["Step","Run","Wire","One-way","To buy"],tableRows("list"),[.08,.4,.24,.13,.15],[3,4]);
 table("Breakers, surge protection and ATS",["Device","Type","Size","Voltage rating"],tableRows("blist"),[.32,.12,.14,.42],[2]);
 const notes=["Wire sizes use VDI = (Amps × Length in ft) ÷ (Voltage × Drop %), then are checked for ampacity and for the breaker that protects them.","Breakers = Current × 1.25, rounded up to the next standard size. PV uses the panels' short-circuit current (Isc).","SPDs are chosen by voltage: DC Ucpv ≥ string Voc × 1.2; AC Uc ≥ system voltage × 1.1. Keep SPD ground leads short.","The ATS and the bypass ATS must be 2-pole (switch L and N) with break-before-make, so sources can never touch."];
 if(y+60+notes.length*60>H-110){foot(x,pn++);x=page();y=M+20}x.fillStyle=SC.ink;x.font=`bold 32px ${F}`;x.fillText("Notes",M,y);y+=40;x.font=`20px ${F}`;x.fillStyle="#334";notes.forEach(t=>{wrap(x,"• "+t,W-2*M).forEach(l=>{x.fillText(l,M,y);y+=28});y+=8});
 foot(x,pn);return pages}
function jpegBytes(c){const b=atob(c.toDataURL("image/jpeg",.9).split(",")[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function makePdf(canvases){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const push=x=>{const b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length};
 const PW=595.28,PH=841.89,N=2+canvases.length*3;push("%PDF-1.4\n%âãÏÓ\n");
 const obj=(i,f)=>{offs[i]=len;push(`${i} 0 obj\n`);f();push("\nendobj\n")};
 obj(1,()=>push("<< /Type /Catalog /Pages 2 0 R >>"));
 obj(2,()=>push(`<< /Type /Pages /Kids [${canvases.map((_,i)=>`${3+i*3} 0 R`).join(" ")}] /Count ${canvases.length} >>`));
 canvases.forEach((c,i)=>{const p=3+i*3,cs=p+1,im=p+2;const jp=jpegBytes(c);const content=`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
  obj(p,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cs} 0 R >>`));
  obj(cs,()=>push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  obj(im,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jp.length} >>\nstream\n`);push(jp);push("\nendstream")})});
 const xo=len;let xr=`xref\n0 ${N+1}\n0000000000 65535 f \n`;for(let i=1;i<=N;i++)xr+=String(offs[i]).padStart(10,"0")+" 00000 n \n";push(xr);push(`trailer\n<< /Size ${N+1} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF\n`);
 return new Blob(parts,{type:"application/pdf"})}
$("xp-pdf").addEventListener("click",async()=>{const b=$("xp-pdf");b.disabled=true;xmsg("Building PDF…");try{const blob=makePdf(await pdfPages());saveNote(await saveFile(`solar-system-summary-${fileDate()}.pdf`,blob))}catch(e){xmsg("Couldn't build the PDF: "+(e&&e.message||e),1)}b.disabled=false});
$("xp-png").addEventListener("click",async()=>{const b=$("xp-png");b.disabled=true;xmsg("Building image…");try{const c=await diagramCanvas(2);const blob=await new Promise(r=>c.toBlob(r,"image/png"));saveNote(await saveFile(`solar-system-diagram-${fileDate()}.png`,blob))}catch(e){xmsg("Couldn't build the image: "+(e&&e.message||e),1)}b.disabled=false});
$("xp-txt").addEventListener("click",async()=>{const d=sumData();const t=["HYBRID SOLAR SYSTEM SUMMARY",...[...$("sumk").children].map(el=>`${el.querySelector("b").textContent} - ${el.querySelector("span").textContent}`),"","WIRE RUNS",...tableRows("list").map(r=>r.join(" | ")),"","BREAKERS, SPDs AND ATS",...tableRows("blist").map(r=>r.join(" | "))].join("\n");
 try{await navigator.clipboard.writeText(t);xmsg("Copied to clipboard.")}catch(e){xmsg("Copy was blocked by the browser.",1)}});
SW.on("calc",drawSummary);
drawSummary();
}
