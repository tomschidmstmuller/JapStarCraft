# JapStarCraft

Native static implementation of the Terran Command website.

## Run

```powershell
python -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Architecture

- `index.html` contains the semantic page structure.
- `css/App.css` contains the complete visual system and responsive rules.
- `js/main.js` owns DOM lifecycle, navigation, timers, audio triggers, and scroll reveals.
- `js/scenes.js` owns the native Three.js hero and quantum scenes.
- `js/audio.js` owns the Web Audio engine.
- `vendor/three.module.js` is a local copy of Three.js. No frontend framework or build step is used.
