/* Shared helpers and reference data used by every part of the page. */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (x, d = 2) => Number(x).toLocaleString(undefined, { maximumFractionDigits: d });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /** Read a positive number from an input, or fall back to d. */
  const num = (id, d) => { const e = $(id); const x = e ? parseFloat(e.value) : NaN; return isFinite(x) && x > 0 ? x : d; };

  /** Wire table: [AWG, mm², VDI, ampacity A (75°C, NEC 310.16)]. */
  const WIRES = {
    cu: [["14", 2.08, 2, 15], ["12", 3.31, 3, 20], ["10", 5.26, 5, 30], ["8", 8.37, 8, 50], ["6", 13.3, 12, 65], ["4", 21.2, 20, 85], ["2", 33.6, 31, 115], ["1/0", 53.5, 49, 150], ["2/0", 67.4, 62, 175], ["3/0", 85.0, 78, 200], ["4/0", 107, 99, 230]],
    al: [["12", 3.31, 2, 15], ["10", 5.26, 3, 25], ["8", 8.37, 5, 40], ["6", 13.3, 7, 50], ["4", 21.2, 12, 65], ["2", 33.6, 20, 90], ["1/0", 53.5, 31, 120], ["2/0", 67.4, 39, 135], ["3/0", 85.0, 49, 155], ["4/0", 107, 62, 180]]
  };
  /**
   * Panel models from the seller's datasheet (STC values of each series' top power bin).
   * Lower bins of the same series have slightly lower Isc and Voc, so these values size wire safely.
   */
  const PANELS = [
    { id: "G12R-605-625N", w: 625, vmp: 41.39, imp: 15.10, voc: 49.67, isc: 15.86, size: "2382×1134×30 mm", cells: "G12R / 132 half-cell" },
    { id: "G12-620-640N", w: 640, vmp: 37.12, imp: 17.24, voc: 44.54, isc: 18.10, size: "2172×1303×30 mm", cells: "G12 / 120 half-cell" },
    { id: "G12-695-720N", w: 720, vmp: 41.30, imp: 17.43, voc: 49.56, isc: 18.30, size: "2384×1303×33 mm", cells: "G12 / 132 half-cell" },
    { id: "G12R-490-510N", w: 510, vmp: 33.91, imp: 15.04, voc: 40.69, isc: 15.79, size: "1961×1134×30 mm", cells: "G12R / 108 half-cell" },
    { id: "G12R-435-455N", w: 455, vmp: 30.21, imp: 15.06, voc: 36.25, isc: 15.81, size: "1762×1134×30 mm", cells: "G12R / 96 half-cell" }
  ];
  /** Standard breaker ratings (A). */
  const BREAKERS = {
    iec: [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630],
    nec: [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600]
  };

  /** Tiny event hub so modules can react to each other without globals. */
  const handlers = {};
  const on = (ev, fn) => (handlers[ev] = handlers[ev] || []).push(fn);
  const emit = (ev, data) => (handlers[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });

  /**
   * Save a file: inside Claude, through the downloads capability;
   * elsewhere (GitHub Pages), through a normal browser download.
   * Returns "saved" | "declined" | "busy" | "host" | "large" | "none".
   */
  async function saveFile(name, blob) {
    try {
      if (window.claude && typeof window.claude.use === "function") {
        const dl = await window.claude.use("downloads");
        if (dl) { await dl.save({ filename: name, data: blob }); return "saved"; }
        return "none";
      }
    } catch (e) {
      const c = e && e.code;
      return c === "declined" ? "declined" : c === "rate_limited" ? "busy" : c === "host_unavailable" ? "host" : c === "too_large" ? "large" : "none";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return "saved";
  }

  /** True when the page runs inside Claude (artifact viewer), where outside scripts are blocked. */
  const inClaude = () => !!(window.claude && typeof window.claude.use === "function");

  window.SW = { $, esc, fmt, clamp, num, WIRES, BREAKERS, PANELS, on, emit, saveFile, inClaude, state: {} };
})();
