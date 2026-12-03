# 平均顏色小幫手 (Quad Color Average)

A static web page in Traditional Chinese, worded for elementary-school students: upload an image,
drag four corners to mark a quadrilateral, and get the average colour of that area as **HEX** and **RGB**,
each with a copy button.

Everything runs in the browser. The image never leaves your machine, and there is no build step and no dependencies.

## Using it

- **Load an image** with 選一張圖片, by dropping it on the page, or by pasting it (Ctrl/⌘+V).
- **Mark the area:** drag a numbered corner (圓點) to move it, or drag inside the quad to move all four.
  To nudge a corner, focus it and press the arrow keys (Shift moves 10 px).
- **算出顏色！** a pixel counts when its centre is inside the quad. Crossed ("bow-tie") quads use the even-odd rule,
  matching the shaded mask.
- **用真實亮度混色 (linear light):** averages physical light instead of gamma-encoded sRGB values.
  A black/white 50:50 mix comes out `#BCBCBC` instead of `#808080`. A 「這是什麼？」 panel explains it on the page.
- **這個顏色有多綠？** The result also shows the Green Chromatic Coordinate, `GCC = G ÷ (R + G + B)`,
  on the displayed RGB, as a percentage. It comes with a meter (33% = equal R/G/B), a level word, the worked formula
  with the colour's own numbers, and a kid-level explanation. Black (0 + 0 + 0) shows a "can't divide by 0" note.
  Caveat: yellow also scores 50%.
- **這個顏色有多亮？** In the same format, the result also shows BT.601 luma,
  `(0.299 × R + 0.587 × G + 0.114 × B) ÷ 255`, as a percentage. It comes with a black-to-white meter, the black-and-white
  gray it would become, and every multiplication worked out exactly (integer thousandths, so the steps match a calculator).
- Transparent pixels are alpha-weighted, and the mean opacity is reported.
- Images above 16 megapixels are analysed at reduced resolution, which keeps iOS Safari within its canvas limit.
- Layout: desktop (>1024 px), tablet (641–1024 px), phone (≤640 px), plus larger touch targets on any touch screen (`pointer: coarse`).

## Publish on GitHub Pages

1. Create a GitHub repo and push this folder to it (`index.html` must be at the repo root).
2. In the repo, go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   then pick `main` and `/ (root)`.
3. After a minute the site is live at `https://<user>.github.io/<repo>/`.

## Local development

The page uses ES modules, which browsers will not load from `file://`. Serve the folder instead:

```bash
npm start          # python3 -m http.server 8000 → http://localhost:8000
npm test           # unit tests (Node 20+, no install needed)
```

| File | Role |
|---|---|
| `index.html` | page structure and static text |
| `js/text.js` | every message the scripts show (edit wording here) |
| `js/color.js` | sRGB ↔ linear light, HEX |
| `js/geometry.js` | polygon scanline spans, bounding box, clamped translation |
| `js/average.js` | alpha-weighted average of pixels inside a polygon |
| `js/format.js` | the HEX / RGB rows and their hints |
| `js/green.js` | green share (GCC) and its level |
| `js/green-view.js` | draws the 「有多綠？」 card |
| `js/lightness.js` | lightness (BT.601 luma) and its level |
| `js/lightness-view.js` | draws the 「有多亮？」 card |
| `js/formula-dom.js` | shared builders for the worked-formula rows |
| `js/quad-editor.js` | SVG overlay and draggable corner handles |
| `js/app.js` | loading, layout, calculation, results |
