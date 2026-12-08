# Hybrid Solar Wire and Breaker Sizing

A one-page calculator for planning the wiring of a hybrid solar system:
solar panels → PV breaker → hybrid inverter → battery breaker → battery, grid → inverter, and inverter → load.

- **Wire size** uses the Voltage Drop Index: `VDI = (Amps × Length in ft) ÷ (Voltage × Voltage drop %)`, then checks the wire's ampacity and makes sure it is rated for its breaker.
- **Panel board**: place DC fuses, DC/AC breakers, DC/AC SPDs and an ATS on DIN rails, wire screw terminals to the cable glands, and get a live checklist (shorts, reverse polarity, swapped L/N, missing protection, grid/generator tie, backfeed, wire colors).
- **Summary**: one system diagram (grid, generator, solar array, battery, panel board, inverter, loads) with every wire size and rating, plus PDF, PNG and text export.
- **Simulator**: drag panels, breakers, a hybrid inverter, batteries, the grid and houses onto a board, wire them up, and run a simulated day (SBU mode, blackouts with an ATS and generator, lightning surges, breaker trips, overheating wires, wiring mistake checks).
- **Surge protection (SPD)**: DC SPD rated at least string Voc × 1.2, AC SPD at least system voltage × 1.1 (275 V for 230 V), Type 2, 20/40 kA.
- **Breaker size** uses `Breaker = Current × 1.25`, rounded up to the next standard size (IEC or NEC). PV breakers use the panels' short-circuit current (Isc).

Open `index.html` in any browser, or use the GitHub Pages link. No build step or dependencies.

> Sizing aid only. Confirm against the Philippine Electrical Code, your equipment manuals and a licensed electrician.
