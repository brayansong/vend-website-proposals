# Project Handoff (`HANDOFF.md`)

## Project Overview
- **Project**: VEND Website Design
- **Reference / Staging Site**: `https://abc17419.sg-host.com/` (VEND Marketplace — Brisbane independent brands, local makers, artists & small businesses marketplace)
- **Workspace**: `/Users/brayan/Downloads/Development/VEND Website Design`

## Strict Brand & Content Constraints
- **Exact VEND Palette Preserved**: `#F05A28` / `#F45124` (hover `#D9431D`), `#F7F3EE`, `#F4EEE7`, `#F5F1EC`, `#E8E1D8`, `#FFFFFF`, `#000000` / `#252525`, `#5F5F5F`.
- **Exact VEND Logos Preserved**: Header `vend-logo.png`, Footer `vend-logo-dark.png` on `#F05A28` footer.
- **Exact Fonts Preserved**: `Rubik` (headings) + `Work Sans` (body & buttons).
- **Exact Original Copy & Images Preserved**: All content & photography come directly from `https://abc17419.sg-host.com/`.

## Final 5 Named Versions (20 Pages Each = 100 HTML Pages Total, QA Verified)
Preview Hub: `http://localhost:8080/` (`index.html`)

1. **V1 — Brisbane Classic（经典对称版）** (`option-1/`): Single-row clean nav (6 links), 50/50 split hero, structured 4-col grids, left-sidebar Shop.
2. **V2 — Editorial Studio（杂志导读版）** (`option-2/`): Centered two-tier masthead, full-width visual hero with frosted card, sticky left-column section intros, top horizontal Shop filter bar.
3. **V3 — Quick Shop（高效速购版）** (`option-3/`): Integrated search header + quick category strip, compact hero bringing New Arrivals above the fold, compact horizontal category/brand/location cards.
4. **V4 — Market Direct（澳洲电商版）** (`option-4/`): Classic AU marketplace structure — utility bar + seamless centered search + shop nav, 8-tile visual category strip, inline category quick-filter pills, borderless 1:1 product grid with flush bottom frosted `+ Quick Add`, accordion PDP.
5. **V5 — Pure Minimal（极简精品版）** (`option-5/`): Single-row ultra-clean 74px header with toggleable search drawer, airy warm-cream split hero, minimalist text category bar, borderless gallery product grid with underline filter tabs, hairline brand directory.

## QA Verification Summary
- Audited all 5 versions + comparison hub in browser (`1280px` viewport): HTTP 200, **0 console errors**, **0 failed requests**, **0 broken images**, **0 horizontal overflow**, **0 nav wraps/overlaps**, uniform card alignment, V1/V2-style full-card `1px solid #E8E1D8` warm borders applied across all 5 versions (including V4 & V5), keyboard `:focus-visible` outlines across all interactive controls.
- Wrote full professional design rationale & client presentation document in `DESIGN_PROPOSAL.md` AND embedded it directly into the `http://localhost:8080/` (`index.html`) comparison hub with a 1-click **English (AU) / 中文版** bilingual toggle (`?lang=en` / `?lang=zh` supported).

## Next Steps
- **Live Client Preview (GitHub Pages)**:
  - English (AU) Proposal Hub: `https://brayansong.github.io/vend-website-proposals/?lang=en`
  - Chinese Proposal Hub: `https://brayansong.github.io/vend-website-proposals/?lang=zh`
  - GitHub Repository: `https://github.com/brayansong/vend-website-proposals`
- Share the live HTTPS link with the client/boss to pick the winning version, then proceed to final refinement or WordPress/Avada/WooCommerce theme implementation.
