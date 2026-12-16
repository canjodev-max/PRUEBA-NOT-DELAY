# Not Delay - PWA de Juegos

Aplicación web progresiva (PWA) para jugar **¡EY, VOS!**

## 🎮 Descripción

Not Delay es una PWA que proporciona herramientas digitales para jugar juegos de mesa físicos:

- **¡EY, VOS!**: Juego de categorías con letras
  - Dado digital (selección de categoría)
  - Cronómetro dual (por turno y tiempo global)
  - Modo Relámpago (turno rápido para todos los jugadores)
  - Manual completo con reglas

## 🚀 Características

- ✅ PWA instalable en dispositivos móviles y escritorio
- ✅ Funciona offline después de la primera carga (con límites de recursos externos como fuentes)
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ Animaciones fluidas con Framer Motion
- ✅ Fondo de láminas geométricas en la paleta del juego
- ✅ Tipografía Outfit para títulos y Bricolage Grotesque para el cuerpo
- ✅ Interfaz clara con fondo blanco, láminas de color y tarjetas blancas
- ✅ Splash screen animado

## 📦 Tecnologías

- **React 18.2.0** - Framework UI
- **Vite 5.0.8** - Build tool
- **Tailwind CSS 3.4.0** - Estilos
- **Framer Motion 10.16.16** - Animaciones
- **vite-plugin-pwa 0.20.5** - Service Worker y manifest

## 🛠️ Instalación

### Requisitos previos
- Node.js 18+
- npm

### Pasos

1. Clona el repositorio:
```bash
git clone <tu-repositorio>
cd <carpeta-del-repo>
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador

## 📝 Scripts disponibles

```bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Construye para producción
npm run preview  # Previsualiza build de producción
```

## 🎨 Paleta de colores

```css
rojo:    #E60012
azul:    #0038FF
amarillo:#FFCC00
verde:   #00B140
```

## 📱 Instalación como PWA

### En móviles (Android/iOS):
1. Abre la app en el navegador.
2. En Android/desktop compatible aparecerá el aviso de instalación.
3. En iOS (Safari): Compartir → "Agregar a pantalla de inicio".

### En desktop (Chrome/Edge):
1. Busca el ícono de instalación en la barra de direcciones.
2. Haz clic en "Instalar Not Delay".

## 📂 Estructura del proyecto

```text
.
├── public/
│   ├── icons/                 # Iconos PWA (fuentes + tamaños generados)
│   └── offline.html
├── src/
│   ├── components/
│   │   ├── AnimatedBackground.jsx
│   │   ├── ContadorPuntos.jsx
│   │   ├── Cronometro.jsx
│   │   ├── Cronometro40.jsx
│   │   ├── Dado.jsx
│   │   ├── InstallPrompt.jsx
│   │   ├── Manual.jsx
│   │   └── ManualEyVos.jsx
│   ├── App.jsx
│   ├── GameLibrary.jsx
│   ├── GameMenu.jsx
│   ├── GameFunction.jsx
│   ├── SplashScreen.jsx
│   ├── main.jsx
│   └── index.css
├── .github/workflows/static.yml
├── tailwind.config.js
├── vite.config.js
├── postcss.config.js
├── package.json
└── README.md
```

## 🎯 Comportamiento de componentes

### Cronómetro (¡EY, VOS!)
- Menú flotante previo para elegir **cantidad de jugadores (2-6)**, sus nombres y la **dificultad** (Fácil, Normal, Experto).
- **15 segundos** por turno y **2 minutos** globales, con pausa y reanudación.
- Jugadores con nombre editable, hasta **3 estrellas** y hasta **6 jugadores**.
- **Pausar/Reanudar**: botón de pausa dentro del cronómetro (en el lugar del antiguo botón de ronda aleatoria).
- **Finalizar Ronda** reinicia ambos tiempos; **Reiniciar partida** también limpia las estrellas.
- Modal de fin de ronda al agotarse el tiempo global.
- Beep al llegar a 0 (si el dispositivo permite audio).

### Dado Digital
- Animación de giro (respeta `prefers-reduced-motion`).
- Números 1-6.
- Color del resultado aleatorio dentro de la paleta.

## 🌐 Deploy

### Netlify / Vercel
1. Conecta tu repositorio.
2. Build command: `npm run build`
3. Publish directory: `dist`

### GitHub Pages (proyecto en subruta)
Si publicas como `https://usuario.github.io/<repo>/`, configura `BASE_PATH` al construir:

```bash
BASE_PATH=/<repo>/ npm run build
```

El workflow incluido (`.github/workflows/static.yml`) ya construye y publica `dist/`.

## ✅ Notas PWA

- El manifest lo genera `vite-plugin-pwa` desde `vite.config.js` (no hay manifest estático duplicado).
- Los íconos/manifest usan rutas relativas para funcionar también en deploys con `BASE_PATH` (subruta).
- Para un offline más completo, evita depender de recursos externos o agrega caching adicional.

## 📄 Licencia

Proyecto privado - Not Delay

## 👥 Créditos

Desarrollado para los juegos Not Delay By CANJO.dev
- Tipografía: Outfit y Bricolage Grotesque (Google Fonts)
- Animaciones: Framer Motion
