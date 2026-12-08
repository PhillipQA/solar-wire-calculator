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

## Project structure

```
index.html        page markup (tabs and sections)
css/style.css     all styles
js/config.js      site settings: feedback, comments, ads, support links
js/core.js        shared helpers, wire table (VDI + ampacity), breaker sizes, file saving
js/calc.js        System, Step 1–7, Protection, Wire list tabs, wiring map, tab navigation
js/sim.js         Simulate tab (drag-and-drop builder and day simulation)
js/panel.js       Panel board tab (DIN rails, terminal wiring, checks)
js/summary.js     Summary tab (system diagram, PDF / PNG / text export)
js/site.js        feedback form, giscus comments, ads, support box
privacy.html      privacy page (needed before running ads)
```

## Visitor feedback and comments

- **Feedback form** (Feedback tab, and the floating button): opens a GitHub issue with the visitor's message filled in. Works as-is; visitors need a free GitHub account to submit.
- **Public comment thread** (optional, via [giscus](https://giscus.app)):
  1. Repo **Settings → Features → Discussions** ✔
  2. Install the giscus app on this repo: https://github.com/apps/giscus
  3. On https://giscus.app enter `PhillipQA/solar-wire-calculator`, pick the *Announcements* category, and copy `data-repo-id` and `data-category-id`.
  4. Paste them into `js/config.js` → `feedback.giscus`, set `enabled: true`, commit.

## Ads

Ads use Google AdSense and are **off** until you set them up in `js/config.js`.

1. AdSense generally does not approve `*.github.io` addresses (you don't own that domain). Buy a domain, then add it in **Settings → Pages → Custom domain**.
2. Apply at https://adsense.google.com with that domain. Approval takes days to weeks.
3. In `js/config.js` → `ads`: set `enabled: true`, your `client` (`ca-pub-…`), the ad unit IDs in `slots` (top, summary, footer) or `autoAds: true`, and add your domain to `hosts`.
4. Rename `ads.txt.example` to `ads.txt`, put your publisher ID in it, and make sure it is reachable at `https://yourdomain/ads.txt`.

Ads never load inside the Claude preview, only on the real website.

## Support links

Fill in `support` in `js/config.js` (Ko-fi, Buy Me a Coffee, PayPal links, or a GCash number) to show a "Support this tool" box in the footer. This works on github.io without a custom domain.
