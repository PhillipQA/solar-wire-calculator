/* Site features: visitor feedback, comments, ads and support links. Driven by js/config.js. */
{
const {$,esc}=SW;
const C=window.SITE_CONFIG||{};
const repo=C.repo||"PhillipQA/solar-wire-calculator";
const https=u=>typeof u==="string"&&u.startsWith("https://");
/** Outside scripts (ads, giscus) only run on the real website, never inside Claude. */
const hostOK=hosts=>!SW.inClaude()&&location.protocol==="https:"&&(!hosts||!hosts.length||hosts.includes(location.hostname));

// ---------- feedback form → prefilled GitHub issue
function issueUrl(){const t=$("fb-type").value,msg=$("fb-msg").value.trim(),nm=$("fb-name").value.trim();
 const first=(msg.split("\n")[0]||"").slice(0,70);
 const title=`[${t}] ${first||"Feedback"}`;
 const body=`${msg}\n\n---\nFrom: ${nm||"anonymous"}\nSent from the solar wire calculator feedback form.`;
 return`https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`}
function syncSend(){const a=$("fb-send"),ok=$("fb-msg").value.trim().length>=5;a.href=ok?issueUrl():"#";a.setAttribute("aria-disabled",String(!ok));a.classList.toggle("off",!ok);$("fb-count").textContent=`${$("fb-msg").value.length} / 2000`}
["fb-type","fb-msg","fb-name"].forEach(id=>$(id).addEventListener("input",syncSend));
$("fb-send").addEventListener("click",e=>{if($("fb-send").getAttribute("aria-disabled")==="true"){e.preventDefault();$("fb-note").textContent="Write at least a few words first."}else $("fb-note").textContent="Opened GitHub in a new tab. Press “Submit new issue” there to send it."});
$("fb-copy").addEventListener("click",async()=>{const t=`[${$("fb-type").value}] ${$("fb-msg").value.trim()}${$("fb-name").value.trim()?`\n— ${$("fb-name").value.trim()}`:""}`;try{await navigator.clipboard.writeText(t);$("fb-note").textContent="Copied. Paste it anywhere you like."}catch(e){$("fb-note").textContent="Copy was blocked by the browser."}});
$("fb-all").href=`https://github.com/${repo}/issues`;
syncSend();

// ---------- public comments (giscus)
{const g=(C.feedback||{}).giscus||{};const box=$("fb-giscus");
 if(g.enabled&&g.repoId&&g.categoryId&&hostOK()){const s=document.createElement("script");s.src="https://giscus.app/client.js";s.async=true;s.crossOrigin="anonymous";
  Object.entries({repo:g.repo||repo,"repo-id":g.repoId,category:g.category||"Announcements","category-id":g.categoryId,mapping:"pathname",strict:"0","reactions-enabled":"1","emit-metadata":"0","input-position":"top",theme:"preferred_color_scheme",lang:"en",loading:"lazy"}).forEach(([k,v])=>s.setAttribute("data-"+k,v));
  box.textContent="";box.appendChild(s)}
 else box.innerHTML=`<p class="sm mut" style="margin:0">Public comments show here on the website once they're switched on. Until then, send a suggestion with the form, or <a href="https://github.com/${esc(repo)}/issues">see what others have asked</a>.</p>`}

// ---------- ads (Google AdSense)
{const A=C.ads||{};
 if(A.enabled&&/^ca-pub-\d{10,}$/.test(A.client||"")&&hostOK(A.hosts)){
  const s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(A.client)}`;document.head.appendChild(s);
  document.querySelectorAll(".ad[data-ad]").forEach(el=>{const slot=(A.slots||{})[el.dataset.ad];if(!slot)return;
   const ins=document.createElement("ins");ins.className="adsbygoogle";ins.style.display="block";ins.setAttribute("data-ad-client",A.client);ins.setAttribute("data-ad-slot",String(slot));ins.setAttribute("data-ad-format","auto");ins.setAttribute("data-full-width-responsive","true");
   el.appendChild(ins);el.hidden=false;try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}})}}

// ---------- support box
{const P=C.support||{};const links=[["Ko-fi",P.kofi],["Buy Me a Coffee",P.buymeacoffee],["PayPal",P.paypal]].filter(([,u])=>https(u));
 if(links.length||P.gcash){$("support").hidden=false;$("sup-msg").textContent=P.message||"";
  $("sup-links").innerHTML=links.map(([t,u])=>`<a class="ib pri" href="${esc(u)}" rel="noopener">${esc(t)}</a>`).join("")+(P.gcash?`<span class="gcash">GCash: <b>${esc(P.gcash)}</b></span>`:"")}}
}
