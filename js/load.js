/* Load calculator: list appliances, pick backup time, get battery bank, inverter and panel count. */
(function () {
  const { $, esc, fmt } = SW;
  const KEY = "solarLoad1";

  /** Common Philippine household loads: [name, watts, hours/day, starting surge ×, hint]. */
  const PRESETS = [
    ["LED bulb", 10, 6, 1],
    ["LED tube light", 18, 6, 1],
    ["Electric fan", 60, 10, 1.5],
    ["Refrigerator (inverter)", 120, 12, 1.5, "Compressor cycles on and off, about 12 h of running a day"],
    ["Refrigerator (non-inverter)", 180, 12, 3, "Compressor cycles on and off, about 12 h of running a day"],
    ["Chest freezer", 150, 12, 3],
    ["Aircon 1 HP (inverter)", 750, 8, 1.5, "Average draw once the room is cool; it starts near 900 W"],
    ["Aircon 1.5 HP (inverter)", 1100, 8, 1.5],
    ["Aircon 1 HP (non-inverter)", 900, 8, 3],
    ["TV (LED 43–55\")", 100, 5, 1],
    ["Wi-Fi router / modem", 12, 24, 1],
    ["Phone charger", 10, 3, 1],
    ["Laptop", 65, 6, 1],
    ["Desktop PC + monitor", 250, 6, 1],
    ["Rice cooker", 700, 1, 1],
    ["Electric kettle", 1500, 0.2, 1],
    ["Microwave oven", 1200, 0.3, 1],
    ["Induction cooker", 1800, 1, 1],
    ["Flat iron", 1000, 0.5, 1],
    ["Washing machine", 500, 1, 2.5],
    ["Water pump 0.5 HP", 450, 1, 3],
    ["Water pump 1 HP", 900, 1, 3],
    ["Water heater (shower)", 3500, 0.3, 1],
    ["CCTV (4 cameras + DVR)", 40, 24, 1]
  ];
  const INV = [1000, 1500, 2000, 3000, 3600, 4000, 5000, 6000, 8000, 10000, 12000];
  const DEF = { rows: [["LED bulb", 10, 8, 6, 1], ["Electric fan", 60, 3, 10, 1.5], ["Refrigerator (inverter)", 120, 1, 12, 1.5], ["TV (LED 43–55\")", 100, 1, 5, 1], ["Wi-Fi router / modem", 12, 1, 24, 1], ["Phone charger", 10, 3, 3, 1], ["Aircon 1 HP (inverter)", 750, 1, 8, 1.5], ["Rice cooker", 700, 1, 1, 1]], hrs: 24, dod: 90, bms: 100, psh: 4.5, uah: 100 };
  let L;
  try { L = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!L || !Array.isArray(L.rows)) L = JSON.parse(JSON.stringify(DEF));
  L = Object.assign(JSON.parse(JSON.stringify(DEF)), L);

  const body = $("ld-rows");
  $("ld-presets").innerHTML = PRESETS.map(p => `<option value="${esc(p[0])}">`).join("");
  const n = (x, d) => { const v = parseFloat(x); return isFinite(v) && v >= 0 ? v : d; };
  const sv = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} };

  function rowHtml(r, i) {
    return `<tr data-i="${i}">
      <td data-l="Appliance"><input type="text" class="ld-n" list="ld-presets" value="${esc(r[0])}" aria-label="Appliance ${i + 1} name" placeholder="Type or pick"></td>
      <td data-l="Watts" class="r"><input type="number" class="ld-w" min="0" step="1" value="${r[1]}" aria-label="Watts"></td>
      <td data-l="Qty" class="r"><input type="number" class="ld-q" min="0" step="1" value="${r[2]}" aria-label="Quantity"></td>
      <td data-l="Hours / day" class="r"><input type="number" class="ld-h" min="0" max="24" step="0.5" value="${r[3]}" aria-label="Hours used per day"></td>
      <td data-l="Wh / day" class="r ld-wh"></td>
      <td class="r"><button type="button" class="ld-x" aria-label="Remove ${esc(r[0] || "row")}">✕</button></td></tr>`;
  }
  function render() { body.innerHTML = L.rows.map(rowHtml).join(""); calc(); }

  body.addEventListener("input", e => {
    const tr = e.target.closest("tr"); if (!tr) return; const r = L.rows[+tr.dataset.i];
    if (e.target.classList.contains("ld-n")) {
      r[0] = e.target.value; const p = PRESETS.find(p => p[0] === r[0]);
      if (p) { r[1] = p[1]; r[3] = p[2]; r[4] = p[3]; tr.querySelector(".ld-w").value = p[1]; tr.querySelector(".ld-h").value = p[2]; }
    }
    if (e.target.classList.contains("ld-w")) r[1] = n(e.target.value, 0);
    if (e.target.classList.contains("ld-q")) r[2] = n(e.target.value, 0);
    if (e.target.classList.contains("ld-h")) r[3] = Math.min(24, n(e.target.value, 0));
    e.stopPropagation(); calc();
  });
  body.addEventListener("click", e => { const b = e.target.closest(".ld-x"); if (!b) return; L.rows.splice(+b.closest("tr").dataset.i, 1); render(); });
  $("ld-add").addEventListener("click", () => { L.rows.push(["", 0, 1, 1, 1]); render(); body.querySelector("tr:last-child .ld-n").focus(); });
  $("ld-reset").addEventListener("click", () => { L = JSON.parse(JSON.stringify(DEF)); syncOpts(); render(); });

  // backup time and options
  const seg = $("ld-hrs");
  function syncOpts() {
    seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === L.hrs)));
    $("ld-hc").value = L.hrs; $("ld-dod").value = L.dod; $("ld-bms").value = L.bms; $("ld-psh").value = L.psh; $("ld-uah").value = L.uah;
  }
  seg.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; L.hrs = +b.dataset.v; syncOpts(); calc(); });
  [["ld-hc", "hrs", 24], ["ld-dod", "dod", 90], ["ld-bms", "bms", 100], ["ld-psh", "psh", 4.5], ["ld-uah", "uah", 100]].forEach(([id, k, d]) =>
    $(id).addEventListener("input", e => { e.stopPropagation(); L[k] = n(e.target.value, d) || d; if (k === "hrs") seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === L.hrs))); calc(); }));

  let rec = null;
  function calc() {
    const sysV = n($("bv").value, 51.2) || 51.2, eff = (n($("eff").value, 90) || 90) / 100, unitAh = L.uah || 100, pw = n($("pw").value, 620) || 620;
    let daily = 0, run = 0, surgeExtra = 0;
    [...body.rows].forEach((tr, i) => {
      const r = L.rows[i], w = r[1] * r[2], wh = w * r[3];
      daily += wh; if (r[3] > 0) run += w;
      const p = PRESETS.find(p => p[0] === r[0]), sf = p ? p[3] : r[4] || 1;
      if (r[3] > 0 && r[2] > 0) surgeExtra = Math.max(surgeExtra, r[1] * (sf - 1));
      tr.querySelector(".ld-wh").textContent = fmt(wh, 0);
      const hint = p && p[4]; tr.querySelector(".ld-n").title = hint || "";
    });
    const hrs = Math.max(1, L.hrs), dod = Math.min(100, Math.max(10, L.dod)) / 100;
    const backupWh = daily * hrs / 24, needWh = backupWh / (dod * eff), needAh = needWh / sysV;
    const unitWh = unitAh * sysV, dischA = run / (sysV * eff);
    const byEnergy = Math.ceil(needAh / unitAh - 1e-9), byCurrent = Math.ceil(dischA / (L.bms || 100) - 1e-9);
    const nBat = Math.max(1, byEnergy, byCurrent);
    const surge = run + surgeExtra, contNeed = run * 1.25;
    const invW = INV.find(s => s >= contNeed && s * 2 >= surge) || null;
    const pvW = daily / (L.psh * 0.8), nPan = Math.ceil(pvW / pw - 1e-9);
    const busV = sysV > 40 ? 48 : sysV > 20 ? 24 : 12;
    rec = { invW, nBat, bankAh: nBat * unitAh };

    $("ld-tot").innerHTML = `${fmt(daily / 1000, 2)} kWh`;
    $("ld-kpis").innerHTML = [
      [fmt(run, 0) + " W", "Running load (everything on at once)"],
      [fmt(surge, 0) + " W", "Peak with the biggest motor starting"],
      [fmt(daily / 1000, 2) + " kWh", "Energy used per 24 h"],
      [fmt(backupWh / 1000, 2) + " kWh", `Energy for ${fmt(hrs, 1)} h of backup`]
    ].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");

    const batWhy = byCurrent > byEnergy
      ? `Energy alone needs ${byEnergy}, but ${fmt(dischA, 0)} A of discharge is more than ${byEnergy} × ${fmt(L.bms, 0)} A BMS can give, so you need <b>${byCurrent}</b> for current.`
      : `${fmt(needAh, 0)} Ah ÷ ${fmt(unitAh, 0)} Ah per battery = ${fmt(needAh / unitAh, 2)}, rounded up.`;
    $("ld-bat").innerHTML = `<h3>Battery bank</h3>
      <p class="big"><b>${nBat} × ${fmt(sysV, 1)} V ${fmt(unitAh, 0)} Ah</b> <span class="mut">= ${fmt(nBat * unitWh / 1000, 2)} kWh, ${fmt(nBat * unitAh, 0)} Ah in parallel</span></p>
      <ul class="ld-c">
        <li>Backup energy: ${fmt(daily, 0)} Wh/day × ${fmt(hrs, 1)} h ÷ 24 = <b>${fmt(backupWh, 0)} Wh</b></li>
        <li>Add losses: ÷ (${fmt(dod * 100, 0)}% usable × ${fmt(eff * 100, 0)}% inverter) = <b>${fmt(needWh, 0)} Wh</b></li>
        <li>In amp-hours: ${fmt(needWh, 0)} ÷ ${fmt(sysV, 1)} V = <b>${fmt(needAh, 0)} Ah</b></li>
        <li>${batWhy}</li>
        <li>Discharge current at full running load: ${fmt(run, 0)} W ÷ (${fmt(sysV, 1)} V × ${fmt(eff * 100, 0)}%) = <b>${fmt(dischA, 0)} A</b></li>
      </ul>
      <p class="sm mut">Battery voltage and inverter efficiency come from the System tab. This assumes no solar while on backup (night, or rainy days). With sun, the panels refill the bank during the day.</p>`;

    const multi = !invW;
    $("ld-inv").innerHTML = `<h3>Inverter</h3>
      <p class="big"><b>${multi ? "Over 12 kW: two inverters in parallel, or a 3-phase unit" : fmt(invW / 1000, 1) + " kW hybrid, pure sine wave, " + busV + " V battery"}</b></p>
      <ul class="ld-c">
        <li>Continuous rating ≥ running load × 1.25 = ${fmt(run, 0)} × 1.25 = <b>${fmt(contNeed, 0)} W</b></li>
        <li>Surge: most hybrid inverters handle about 2× rated for a few seconds, so rated ≥ ${fmt(surge, 0)} ÷ 2 = <b>${fmt(surge / 2, 0)} W</b></li>
        <li>Pick the next common size that meets both${multi ? "" : `: <b>${fmt(invW, 0)} W</b>`}.</li>
        ${!multi && invW >= 3000 && busV < 48 ? `<li>Inverters of ${fmt(invW / 1000, 1)} kW and up are mostly 48 V. Consider a 48 V (51.2 V) battery so currents and cables stay small.</li>` : ""}
      </ul>
      <p class="sm mut">Choose a hybrid (on/off-grid) type so it can run from grid, generator and solar, and check its max PV input voltage against your string Voc. If you rarely run everything at once, the real peak is lower; remove rows you never use together.</p>
      <div class="pn" style="margin-top:8px"><button type="button" id="ld-apply" class="go"${multi ? " disabled" : ""}>Use ${multi ? "" : fmt(invW / 1000, 1) + " kW and " + fmt(nBat * unitAh, 0) + " Ah "}in System →</button></div>`;

    $("ld-pv").innerHTML = `<h3>Solar panels to refill a day's use</h3>
      <p class="big"><b>${nPan} × ${fmt(pw, 0)} W</b> <span class="mut">= ${fmt(nPan * pw / 1000, 2)} kWp</span></p>
      <ul class="ld-c"><li>${fmt(daily, 0)} Wh ÷ (${fmt(L.psh, 1)} sun hours × 80% losses) = <b>${fmt(pvW, 0)} W</b> of panels</li></ul>
      <p class="sm mut">Panel watts come from the System tab. Most of the Philippines gets about 4–5 peak sun hours a day.</p>`;
    sv();
  }
  document.addEventListener("click", e => {
    if (e.target.id !== "ld-apply" || !rec || !rec.invW) return;
    $("invw").value = rec.invW; $("bah").value = rec.bankAh;
    $("f").dispatchEvent(new Event("input", { bubbles: true }));
    SW.show("sys");
  });
  SW.on("calc", calc);
  syncOpts(); render();
})();
