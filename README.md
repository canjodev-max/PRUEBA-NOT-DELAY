# ¡Ey, vos! · Not Delay

PWA para jugar **¡Ey, vos!** con dado de categorías, cronómetro de turno y de ronda, modo relámpago y marcador de medallas.

## Descripción

- Dado digital para elegir la categoría (1 a 6).
- Tres niveles de dificultad:
  - Fácil: 20 s por turno · 2 min por categoría
  - Normal: 15 s por turno · 2 min por categoría
  - Difícil: 10 s por turno · 1:30 por categoría
- Ronda relámpago: **15 segundos por turno** para todos los jugadores, independientemente de la dificultad, con el tiempo de categoría en pausa durante esa vuelta.
- Tocá el reloj para pasar el turno. Si se acaba el tiempo, perdés y termina la ronda (también en la vuelta relámpago).
- Medallas: dos toques seguidos sobre un jugador suman una medalla, tres la quitan (máximo 3 por partida). También se puede ajustar el marcador en Fin de ronda.
- Manual integrado con las reglas.
- Asistente IA flotante en la pantalla del cronómetro (Chatling).

## Tecnologías

- React 18.2.0
- Vite 5.0.8 + Tailwind CSS 3.4.0
- vite-plugin-pwa 0.20.5
- Tipografía Outfit y Work Sans (archivos locales)

## Instalación

Requiere Node.js 18+.

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción + Ey-Vos-Caja.html standalone
npm run preview  # Vista previa del build
```

## Estructura

```text
.
├── public/
│   ├── icons/              # Iconos PWA
│   └── OFL.txt             # Licencia de las fuentes
├── src/
│   ├── components/
│   │   └── ManualEyVos.jsx
│   ├── App.jsx
│   ├── Die.jsx
│   ├── Players.jsx
│   ├── SplashScreen.jsx
│   ├── useMedals.js
│   ├── useScreenTransition.js
│   ├── index.css
│   ├── splash.css
│   ├── table.css
│   └── main.jsx
├── .github/workflows/static.yml
├── Ey-Vos-Caja.html        # Versión standalone de un solo archivo
├── index.html
├── standalone.mjs
├── tailwind.config.js
├── vite.config.js
└── postcss.config.js
```

## Deploy

El workflow `.github/workflows/static.yml` compila y publica `dist/` en GitHub Pages en cada push a `main`. Para publicar en una subruta, configurá `BASE_PATH` al construir:

```bash
BASE_PATH=/<repo>/ npm run build
```

## Créditos

Desarrollado para los juegos Not Delay By CANJO.dev.
