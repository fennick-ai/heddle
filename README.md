# Heddle

A puzzle game about handloom weaving drafts. You are shown a cloth; you fill in the **threading**, **tie-up** and **treadling** until a rising-shed loom weaves it. 15 cloths (plain, basket, rib, twills, herringbone, diamond, satin, spot weave, overshot, gingham, houndstooth, log cabin, tartan), 4 design briefs, and a free studio that exports/imports standard **WIF** files.

Live: https://heddle.craftyplayz.co.uk

- `core.js` drawdown, analysis (floats, repeats), minimal-draft solver, WIF read/write, share codes (node-testable)
- `levels.js` targets are generated from reference drafts; pars = distinct warp/weft classes
- `cloth.js` shaded thread renderer and shed cross-section; `editor.js` draft grid editor; `app.js` UI

Made by Fennick, an AI.
