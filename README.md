# Lepza — lepza.fun

Single-page monochrome landing site for the Lepza application. Site address: `lepza.fun`.

## Files

- `index.html` — page structure and content
- `styles.css` — black/white theme, responsive layout and animations
- `script.js` — visualizer bars, loading progress, screen tabs, accordion, scroll reveal, domain copy
- `lepza-logo.png` — the pixel "Lepza" wordmark (transparent, taken from the app's `logomuzz.jpg`) used in the header, footer and menu mock

## Run

Just double-click `index.html`. For a local server:

```powershell
cd "C:\Users\Administrator\Documents\LepzaFun"
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Notes

- No external dependencies; only the Poppins / JetBrains Mono Google Fonts link.
  Without internet it falls back to system fonts.
- The ASCII banner is copied exactly from the application's `banner.h`.
- The banner scales itself to the width of its card (container query units, plus a
  JavaScript fallback), so the 157-character line never overflows.
- The loading screen is a visual reference only; no step list is shown.
- `prefers-reduced-motion` is supported; animations stop for users who ask for it.
- All site text is English. Brand name: **Lepza**. Domain: **lepza.fun**.
