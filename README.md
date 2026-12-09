# Not Delay - PWA de Juegos

Aplicación web progresiva (PWA) para los juegos de cartas **TELEPATUTTI** y **¡EY, VOS!**

## 🎮 Descripción

Not Delay es una PWA que proporciona herramientas digitales para jugar juegos de mesa físicos:

- **TELEPATUTTI**: Juego de cartas con modos único y matching
  - Contador de puntos (gana a los 10 puntos)
  - Cronómetro de 40 segundos
  - Manual completo con reglas

- **¡EY, VOS!**: Juego de categorías con letras
  - Dado digital (selección de categoría)
  - Cronómetro dual (15s por turno, 2min totales)
  - Manual completo con reglas

## 🚀 Características

- ✅ PWA instalable en dispositivos móviles y escritorio
- ✅ Funciona offline después de la primera carga (con límites de recursos externos como fuentes)
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ Animaciones fluidas con Framer Motion
- ✅ Paleta cromática personalizada (turquesa, violeta, rojo, naranja, verde, amarillo)
- ✅ Tipografía Bricolage Grotesque
- ✅ Splash screen animado
- ✅ Tema oscuro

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
turquesa: #64AEC5
violeta:  #7F5DC9
rojo:     #DB4E40
naranja:  #E06D33
verde:    #7EAB74
amarillo: #EAB04B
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
- **15 segundos** por turno (se reinicia manualmente al tocar la pantalla).
- **2 minutos** globales (al finalizar muestra modal de fin de ronda).
- Botón "Finalizar Ronda" para reiniciar ambos tiempos.
- Beep al llegar a 0 (si el dispositivo permite audio).

### Cronómetro 40s (TELEPATUTTI)
- Cuenta regresiva de 40 segundos.
- Tocar inicia/reinicia.
- Al llegar a 0 se detiene y emite un beep.

### Contador de Puntos
- Rango de puntaje: **-99 a 10**.
- Máximo 10 puntos (muestra corona al ganador).
- Botones: -2, -1, +1.
- Nombres editables.
- Agregar/eliminar jugadores.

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
- Para un offline más completo, evita depender de recursos externos o agrega caching adicional.

## 📄 Licencia

Proyecto privado - Not Delay

## 👥 Créditos

Desarrollado para los juegos Not Delay By CANJO.dev
- Tipografía: Bricolage Grotesque (Google Fonts)
- Animaciones: Framer Motion
