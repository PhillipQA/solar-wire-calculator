/* Schedule of loads (PEC 2017, single-phase dwelling): branch circuits, breakers, wires, conduit, feeder and main. */
(function () {
  const { $, esc, fmt } = SW;
  const KEY = "solarSched1";

  /** Load types: label, default VA each, unit, minimum wire mm², minimum breaker A. */
  const TYPES = {
    light: ["Lighting outlets", 100, "outlet", 2.0, 15],
    co: ["Convenience outlets", 180, "gang", 3.5, 20],
    sa: ["Small appliance (kitchen)", 180, "gang", 3.5, 20],
    laundry: ["Laundry outlet", 1500, "outlet", 3.5, 20],
    acu: ["Aircon (ACU)", 1000, "unit", 3.5, 20],
    motor: ["Motor / water pump", 1840, "unit", 3.5, 20],
    wh: ["Water heater", 3500, "unit", 3.5, 20],
    range: ["Range / induction", 5000, "unit", 5.5, 30],
    other: ["Other load", 1000, "unit", 3.5, 20],
    spare: ["Spare", 0, "", 3.5, 20]
  };
  const MOTOR = { acu: 1, motor: 1 };
  /** PEC Table 3.10.1.16 copper THHN/THWN, 75°C column; 2.0/3.5/5.5 limited to 15/20/30 A breakers (PEC 2.40.1.4(D)). */
  const WIRE = [[2.0, 15], [3.5, 20], [5.5, 30], [8.0, 50], [14, 65], [22, 85], [30, 110], [38, 125], [50, 145], [60, 160], [80, 195], [100, 220], [125, 255], [150, 280], [200, 330]];
  const BRK = [15, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400];
  /** Equipment grounding conductor by breaker rating (PEC Table 2.50.6.13). */
  const GND = [[15, 2.0], [20, 3.5], [60, 5.5], [100, 8.0], [200, 14], [300, 22], [400, 30]];
  /** Typical PVC conduit for 2 conductors + ground (THHN). */
  const CON = [[3.5, "15 mm (½\")"], [8.0, "20 mm (¾\")"], [14, "25 mm (1\")"], [22, "32 mm (1¼\")"], [38, "40 mm (1½\")"], [60, "50 mm (2\")"], [100, "65 mm (2½\")"], [200, "80 mm (3\")"]];
  const RHO = 0.0216; // copper Ω·mm²/m at 75°C

  const DEF = { area: 80, rows: [
    ["Lighting outlets — living, dining, kitchen", "light", 10, 100, 15],
    ["Lighting outlets — bedrooms, toilet, outside", "light", 8, 100, 20],
    ["Convenience outlets — living, dining", "co", 8, 180, 15],
    ["Convenience outlets — bedrooms", "co", 6, 180, 20],
    ["Small appliance — kitchen counter", "sa", 4, 180, 12],
    ["Laundry outlet", "laundry", 1, 1500, 10],
    ["ACU 1 HP — master bedroom", "acu", 1, 1000, 15],
    ["ACU 1.5 HP — living room", "acu", 1, 1500, 18],
    ["Water pump 1 HP", "motor", 1, 1840, 12],
    ["Water heater — shower", "wh", 1, 3500, 12],
    ["Spare", "spare", 1, 0, 0]
  ] };
  let D;
  try { D = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!D || !Array.isArray(D.rows)) D = JSON.parse(JSON.stringify(DEF));
  const sv = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const n = (x, d) => { const v = parseFloat(x); return isFinite(v) && v >= 0 ? v : d; };
  const up = (list, x) => list.find(v => v >= x - 1e-9) || null;
  const mm = x => (x < 10 ? x.toFixed(1) : String(x));

  const body = $("sc-rows");
  const typeSel = t => `<select class="sc-t sel" aria-label="Load type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${k === t ? " selected" : ""}>${v[0]}</option>`).join("")}</select>`;
  function rowHtml(r, i) {
    return `<tr data-i="${i}">
      <td data-l="Ckt" class="sc-no">${i + 1}</td>
      <td data-l="Description"><input type="text" class="sc-d" value="${esc(r[0])}" aria-label="Circuit ${i + 1} description"></td>
      <td data-l="Type">${typeSel(r[1])}</td>
      <td data-l="Qty" class="r"><input type="number" class="sc-q" min="0" step="1" value="${r[2]}" aria-label="Quantity"></td>
      <td data-l="VA each" class="r"><input type="number" class="sc-v" min="0" step="10" value="${r[3]}" aria-label="VA each"></td>
      <td data-l="Length (m)" class="r"><input type="number" class="sc-l" min="0" step="1" value="${r[4]}" aria-label="Home-run length in meters"></td>
      <td data-l="VA" class="r sc-o sc-va"></td>
      <td data-l="Amps" class="r sc-o sc-a"></td>
      <td data-l="Breaker" class="sc-o sc-b"></td>
      <td data-l="Wire (THHN Cu)" class="sc-o sc-w"></td>
      <td data-l="Conduit" class="sc-o sc-c"></td>
      <td data-l="V-drop" class="r sc-o sc-vd"></td>
      <td><button type="button" class="ld-x sc-x" aria-label="Remove circuit ${i + 1}">✕</button></td></tr>`;
  }
  function render() { body.innerHTML = D.rows.map(rowHtml).join(""); calc(); }

  body.addEventListener("input", e => {
    e.stopPropagation();
    const tr = e.target.closest("tr"); if (!tr) return; const r = D.rows[+tr.dataset.i], c = e.target.classList;
    if (c.contains("sc-d")) r[0] = e.target.value;
    if (c.contains("sc-q")) r[2] = n(e.target.value, 0);
    if (c.contains("sc-v")) r[3] = n(e.target.value, 0);
    if (c.contains("sc-l")) r[4] = n(e.target.value, 0);
    calc();
  });
  body.addEventListener("change", e => {
    if (!e.target.classList.contains("sc-t")) return; e.stopPropagation();
    const tr = e.target.closest("tr"), r = D.rows[+tr.dataset.i], t = e.target.value, T = TYPES[t];
    r[1] = t; r[3] = T[1]; if (!r[0] || Object.values(TYPES).some(x => x[0] === r[0])) r[0] = T[0];
    tr.querySelector(".sc-v").value = r[3]; tr.querySelector(".sc-d").value = r[0]; calc();
  });
  body.addEventListener("click", e => { const b = e.target.closest(".sc-x"); if (!b) return; D.rows.splice(+b.closest("tr").dataset.i, 1); render(); });
  $("sc-add").addEventListener("click", () => { D.rows.push(["Convenience outlets", "co", 4, 180, 10]); render(); body.querySelector("tr:last-child .sc-d").select(); });
  $("sc-reset").addEventListener("click", () => { D = JSON.parse(JSON.stringify(DEF)); $("sc-area").value = D.area; render(); });
  $("sc-area").value = D.area;
  $("sc-area").addEventListener("input", e => { e.stopPropagation(); D.area = n(e.target.value, 0); calc(); });

  /** Build circuits from the Loads tab list. */
  $("sc-import").addEventListener("click", () => {
    let L; try { L = JSON.parse(localStorage.getItem("solarLoad1") || "null"); } catch (e) {}
    if (!L || !L.rows || !L.rows.length) { $("sc-msg").textContent = "Add appliances in the Loads tab first."; return; }
    const rows = []; let lights = 0, gangs = 0;
    L.rows.forEach(([name, w, q]) => {
      const nm = String(name || ""), low = nm.toLowerCase();
      if (!q || !w) return;
      if (/led|light|bulb|lamp/.test(low)) { lights += q; return; }
      const t = /aircon|acu|air ?con/.test(low) ? "acu" : /pump|motor|washing/.test(low) ? "motor" : /heater/.test(low) ? "wh" : /induction|range|stove/.test(low) ? "range" : w >= 1000 ? "other" : null;
      if (t) { for (let k = 0; k < q; k++) rows.push([nm, t, 1, Math.round(w * (MOTOR[t] ? 1.15 : 1)), 15]); }
      else gangs += q;
    });
    const out = [];
    for (let left = lights, k = 1; left > 0; left -= 12, k++) out.push([`Lighting outlets ${k}`, "light", Math.min(12, left), 100, 15]);
    for (let left = Math.max(gangs, 2), k = 1; left > 0; left -= 8, k++) out.push([`Convenience outlets ${k}`, "co", Math.min(8, left), 180, 15]);
    D.rows = [...out, ["Small appliance — kitchen counter", "sa", 4, 180, 12], ["Laundry outlet", "laundry", 1, 1500, 10], ...rows, ["Spare", "spare", 1, 0, 0]];
    $("sc-msg").textContent = `Made ${D.rows.length} circuits from the Loads tab. Lights are 12 per circuit and outlets 8 gangs per circuit, plus the kitchen and laundry circuits the PEC asks for. Edit as needed.`;
    render();
  });

  let last = null;
  function circuit(r, V) {
    const T = TYPES[r[1]] || TYPES.other, va = r[2] * r[3], I = va / V, mot = !!MOTOR[r[1]];
    const at = Math.max(T[4], up(BRK, I * 1.25) || BRK[BRK.length - 1]);
    let wi = WIRE.findIndex(w => w[0] >= T[3] && w[1] >= at);
    if (wi < 0) wi = WIRE.length - 1;
    const vdOf = i => r[4] > 0 && I > 0 ? 2 * r[4] * I * RHO / WIRE[i][0] / V * 100 : 0;
    let bumped = false;
    while (vdOf(wi) > 3 && wi < WIRE.length - 1) { wi++; bumped = true; }
    const w = WIRE[wi][0], g = Math.min(w, (GND.find(x => x[0] >= at) || GND[GND.length - 1])[1]);
    const con = (CON.find(c => c[0] >= w) || CON[CON.length - 1])[1];
    return { va, I, at, w, g, con, vd: vdOf(wi), bumped, mot, t: r[1] };
  }
  function demand(x) { const a = Math.min(x, 3000), b = Math.min(Math.max(x - 3000, 0), 117000), c = Math.max(x - 120000, 0); return { a, b, c, d: a + b * 0.35 + c * 0.25 }; }

  function calc() {
    const V = n($("vac").value, 230) || 230;
    const C = D.rows.map(r => circuit(r, V));
    [...body.rows].forEach((tr, i) => {
      const c = C[i], r = D.rows[i];
      tr.querySelector(".sc-no").textContent = i + 1;
      tr.querySelector(".sc-va").textContent = fmt(c.va, 0);
      tr.querySelector(".sc-a").textContent = fmt(c.I, 2);
      tr.querySelector(".sc-b").textContent = `${c.at} AT, 2P`;
      tr.querySelector(".sc-w").innerHTML = `2 – ${mm(c.w)} mm² + 1 – ${mm(c.g)} mm² G${c.bumped ? ` <span class="tag warnt" title="Upsized to keep voltage drop at 3% or less">VD</span>` : ""}`;
      tr.querySelector(".sc-c").textContent = c.con;
      const vd = tr.querySelector(".sc-vd"); vd.textContent = r[4] > 0 && c.va > 0 ? fmt(c.vd, 2) + "%" : "—"; vd.classList.toggle("bad", c.vd > 3);
      tr.querySelector(".sc-v").title = r[1] === "motor" ? "Motor VA = full-load amps × 230 V. Single-phase 230 V: ½ HP 4.9 A (1,130 VA), ¾ HP 6.9 A (1,590 VA), 1 HP 8 A (1,840 VA), 1½ HP 10 A (2,300 VA), 2 HP 12 A (2,760 VA)." : r[1] === "acu" ? "Use the nameplate input (VA or rated current × 230 V)." : "";
    });

    // feeder / service (PEC 2.20.3, optional method not used: standard method)
    const by = t => D.rows.reduce((s, r, i) => s + (r[1] === t ? C[i].va : 0), 0);
    const cnt = t => D.rows.filter(r => r[1] === t).length;
    const lightVA = by("light"), areaVA = D.area * 24, genLight = Math.max(areaVA, lightVA);
    const coVA = by("co");
    const saVA = D.rows.reduce((s, r, i) => s + (r[1] === "sa" ? Math.max(C[i].va, 1500) : 0), 0);
    const lauVA = D.rows.reduce((s, r, i) => s + (r[1] === "laundry" ? Math.max(C[i].va, 1500) : 0), 0);
    const sub = genLight + coVA + saVA + lauVA, dm = demand(sub);
    const others = D.rows.reduce((s, r, i) => s + (["acu", "motor", "wh", "range", "other", "spare"].includes(r[1]) ? C[i].va : 0), 0);
    const motors = C.filter(c => c.mot), big = motors.length ? Math.max(...motors.map(c => c.va)) : 0;
    const total = dm.d + others + big * 0.25, I = total / V;
    const mainAT = up(BRK, I * 1.25) || BRK[BRK.length - 1];
    const fw = WIRE.find(w => w[0] >= 8.0 && w[1] >= mainAT) || WIRE[WIRE.length - 1];
    const fg = (GND.find(x => x[0] >= mainAT) || GND[GND.length - 1])[1];
    const fcon = (CON.find(c => c[0] >= fw[0]) || CON[CON.length - 1])[1];
    const conn = C.reduce((s, c) => s + c.va, 0);
    const inv = n($("invw").value, 0);
    last = { C, V, total, I, mainAT, fw: fw[0], fg, fcon, conn };

    $("sc-tot").innerHTML = `<tr class="sc-sum"><td></td><td colspan="5"><b>Total connected load</b></td><td class="r"><b>${fmt(conn, 0)}</b></td><td class="r"><b>${fmt(conn / V, 2)}</b></td><td colspan="5"></td></tr>
      <tr class="sc-sum main"><td></td><td colspan="5"><b>Main breaker and feeder</b> <span class="mut">(after demand factors)</span></td><td class="r"><b>${fmt(total, 0)}</b></td><td class="r"><b>${fmt(I, 2)}</b></td><td><b>${mainAT} AT, 2P</b></td><td><b>2 – ${mm(fw[0])} mm² + 1 – ${mm(fg)} mm² G</b></td><td>${fcon}</td><td colspan="2"></td></tr>`;

    $("sc-calc").innerHTML = `
      <div class="box"><h3>Feeder computation (PEC 2.20.3)</h3><ul class="ld-c">
        <li>General lighting: larger of ${fmt(D.area, 1)} m² × 24 VA/m² = ${fmt(areaVA, 0)} VA, or actual lighting ${fmt(lightVA, 0)} VA → <b>${fmt(genLight, 0)} VA</b></li>
        <li>Convenience outlets (180 VA per gang): <b>${fmt(coVA, 0)} VA</b></li>
        ${cnt("sa") ? `<li>Small appliance circuits, at least 1,500 VA each: <b>${fmt(saVA, 0)} VA</b></li>` : `<li class="bad">No small appliance (kitchen) circuit yet. Dwellings need at least two 20 A small appliance circuits (PEC 2.10.1.11(C)(1)).</li>`}
        ${cnt("laundry") ? `<li>Laundry circuit, at least 1,500 VA: <b>${fmt(lauVA, 0)} VA</b></li>` : `<li class="bad">No laundry circuit yet. PEC 2.10.1.11(C)(2) asks for one 20 A laundry circuit.</li>`}
        <li>Subtotal ${fmt(sub, 0)} VA with demand factors (Table 2.20.3.3): first 3,000 VA × 100% = ${fmt(dm.a, 0)}${dm.b ? ` + ${fmt(dm.b, 0)} × 35% = ${fmt(dm.b * 0.35, 0)}` : ""}${dm.c ? ` + ${fmt(dm.c, 0)} × 25% = ${fmt(dm.c * 0.25, 0)}` : ""} → <b>${fmt(dm.d, 0)} VA</b></li>
        <li>Aircon, motors, heater, range and other fixed loads at 100%: <b>${fmt(others, 0)} VA</b></li>
        ${big ? `<li>Plus 25% of the largest motor (PEC 4.30.2.4): ${fmt(big, 0)} × 25% = <b>${fmt(big * 0.25, 0)} VA</b></li>` : ""}
        <li>Total demand: <b>${fmt(total, 0)} VA</b> ÷ ${fmt(V, 0)} V = <b>${fmt(I, 2)} A</b></li>
        <li>Main breaker ≥ ${fmt(I, 2)} × 1.25 = ${fmt(I * 1.25, 2)} A → <b>${mainAT} AT, 2P</b>; feeder <b>2 – ${mm(fw[0])} mm² THHN</b> (ampacity ${fw[1]} A ≥ ${mainAT} A) + <b>${mm(fg)} mm²</b> ground in ${fcon} conduit</li>
      </ul></div>
      <div class="box"><h3>How each circuit is sized</h3><ul class="ld-c">
        <li>Load: lighting outlets at 100 VA each (or actual watts), convenience outlets at 180 VA per single or duplex gang (PEC 2.20.1.3(I)), appliances and motors at nameplate.</li>
        <li>Breaker ≥ current × 1.25, rounded up to a standard size; at least 15 A for lighting and 20 A for outlet and appliance circuits.</li>
        <li>Wire: THHN copper, ampacity ≥ breaker (PEC Table 3.10.1.16, 75°C). Smallest sizes: 2.0 mm² for lighting, 3.5 mm² for outlets. 2.0, 3.5 and 5.5 mm² may only be protected at 15, 20 and 30 A (PEC 2.40.1.4(D)).</li>
        <li>Ground wire by breaker size (PEC Table 2.50.6.13). Conduit size is typical for two wires plus ground; check fill with PEC Chapter 9.</li>
        <li>Voltage drop uses the home-run length: 2 × L × I × 0.0216 ÷ mm² ÷ V. Above 3% on a branch circuit (PEC 2.10.2.2 FPN), the wire is upsized and marked <span class="tag warnt">VD</span>.</li>
        <li>Motors and aircon: if the breaker trips on start, PEC Table 4.30.4.2 allows up to 250% of full-load current for an inverse-time breaker.</li>
      </ul></div>
      <div class="box"><h3>On the inverter</h3><p class="sm">${inv ? (total <= inv
        ? `Total demand ${fmt(total, 0)} VA is within the ${fmt(inv, 0)} W inverter from the System tab, so the whole panel can run on backup if loads stay near the demand figure.`
        : `Total demand ${fmt(total, 0)} VA is more than the ${fmt(inv, 0)} W inverter. Put only the essential circuits on the inverter output (lights, outlets, ref, one ACU) and keep the heavy ones (water heater, range, extra ACUs) on grid only.`) : "Set the inverter size in the System tab to compare it with the panel's demand."}</p>
      <p class="sm mut">The ATS and inverter breakers from the Protection tab feed this panel. Its main breaker sits after the bypass ATS.</p></div>`;
    sv();
  }

  // export
  const header = ["Ckt", "Description", "Qty", "VA each", "VA", "Amps", "Breaker", "Wire", "Ground", "Conduit", "Length m", "V-drop %"];
  function rowsOut() {
    const { C } = last;
    const rs = D.rows.map((r, i) => [i + 1, r[0], r[2], r[3], Math.round(C[i].va), C[i].I.toFixed(2), `${C[i].at} AT 2P`, `2-${mm(C[i].w)} mm2 THHN`, `1-${mm(C[i].g)} mm2`, C[i].con, r[4], r[4] ? C[i].vd.toFixed(2) : ""]);
    rs.push(["", "TOTAL CONNECTED", "", "", Math.round(last.conn), (last.conn / last.V).toFixed(2), "", "", "", "", "", ""]);
    rs.push(["", "MAIN (after demand factors)", "", "", Math.round(last.total), last.I.toFixed(2), `${last.mainAT} AT 2P`, `2-${mm(last.fw)} mm2 THHN`, `1-${mm(last.fg)} mm2`, last.fcon, "", ""]);
    return rs;
  }
  const msg = (t, bad) => { const m = $("sc-msg"); m.textContent = t; m.classList.toggle("bad", !!bad); };
  $("sc-csv").addEventListener("click", async () => {
    const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const csv = "\ufeff" + [["SCHEDULE OF LOADS", `${fmt(last.V, 0)} V, 1-phase, 2-wire`], header, ...rowsOut()].map(r => r.map(q).join(",")).join("\r\n");
    const r = await SW.saveFile("schedule-of-loads.csv", new Blob([csv], { type: "text/csv" }));
    msg(r === "saved" ? "Saved. Check your downloads." : r === "declined" ? "Download cancelled." : "Downloads aren't available in this view. Use Copy as text, or open the GitHub Pages version.", r !== "saved");
  });
  $("sc-copy").addEventListener("click", async () => {
    const txt = ["SCHEDULE OF LOADS", header.join(" | "), ...rowsOut().map(r => r.join(" | "))].join("\n");
    try { await navigator.clipboard.writeText(txt); msg("Copied. Paste it into Excel, Word or a message."); } catch (e) { msg("Copy was blocked by the browser.", 1); }
  });

  SW.on("calc", calc);
  SW.state.schedule = () => last;
  render();
})();
