# ¡Ey, vos! · Not Delay

PWA para jugar **¡Ey, vos!** con dado de categorías, cronómetro de turno y de ronda, modo relámpago y marcador de medallas.

## Descripción

- Dado digital para elegir la categoría (1 a 6).
- Tres niveles de dificultad:
  - Fácil: 20 s por turno · 2 min por categoría
  - Normal: 15 s por turno · 2 min por categoría
  - Difícil: 10 s por turno · 1:30 por categoría
- Ronda relámpago (cada 5 a 12 pases normales al azar, acumulados entre rondas): tras el anuncio se sortea otra categoría y se cuentan 5 segundos antes de jugar. **15 segundos por turno** para todos los jugadores, independientemente de la dificultad, con el tiempo de categoría en pausa durante esa vuelta.
- Tocá el reloj para pasar el turno. Si se acaba el tiempo, perdés y termina la ronda en modo normal. En el relámpago se pasa sin penalización y al completar la vuelta se pausa en el marcador. Podés anotar medallas o dejarlo igual. Al tocar **Siguiente categoría** se tira el dado y sigue la misma ronda con el jugador que estaba en pantalla.
- Medallas: dos toques seguidos sobre un jugador suman una medalla, tres la quitan (máximo 3 por partida). También se puede ajustar el marcador en Fin de ronda.
- Manual integrado con las reglas.
- Asistente IA flotante en la pantalla del cronómetro (Chatling).

## Tecnologías

- React 19.3.1
- Vite 8.4.5 + Tailwind CSS 4.3.5
- vite-plugin-pwa 2.0.0
- Tipografía Outfit y Work Sans (archivos locales)

## Instalación

Requiere Node.js 22+.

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
