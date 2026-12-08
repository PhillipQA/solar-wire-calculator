# Hybrid Solar Wire and Breaker Sizing

A one-page calculator for planning the wiring of a hybrid solar system:
solar panels → PV breaker → hybrid inverter → battery breaker → battery, grid → inverter, and inverter → load.

- **Wire size** uses the Voltage Drop Index: `VDI = (Amps × Length in ft) ÷ (Voltage × Voltage drop %)`, then checks the wire's ampacity and makes sure it is rated for its breaker.
- **Breaker size** uses `Breaker = Current × 1.25`, rounded up to the next standard size (IEC or NEC). PV breakers use the panels' short-circuit current (Isc).

Open `index.html` in any browser, or use the GitHub Pages link. No build step or dependencies.

> Sizing aid only. Confirm against the Philippine Electrical Code, your equipment manuals and a licensed electrician.
