# AGENTS.md — Blueprint & Reglas Estrictas de Ingeniería (Portafolio Cyber-Classical)

Este archivo define las reglas inquebrantables de arquitectura, dirección de arte, interacción 3D y calidad de código para este repositorio. Todo agente de IA o desarrollador debe leer y cumplir estas directrices antes de generar o modificar código.

---

## 1. Identidad del Proyecto y Dirección de Arte ("Cyber-Classical Minimalism")
El objetivo es construir un portafolio personal técnicamente sobresaliente que rechace por completo las plantillas genéricas oscuras con neones. La dirección de arte fusiona:
1. **Minimalismo clínico y telemetría HUD** inspirados en el menú principal de *Detroit: Become Human*.
2. **Proporción, curaduría y sobriedad editorial** de una galería de escultura clásica griega.

### Sistema Cerrado de Tokens Visuales
Usa **exclusivamente** esta paleta de colores en CSS, Tailwind y materiales WebGL:
- `--bg-alabaster`: `#F8F7F4` (Fondo principal del lobby, niebla/escena 3D y papel de la vista editorial).
- `--ink-obsidian`: `#141413` (Tipografía principal, partículas base de alta densidad y marcos HUD).
- `--accent-terracotta`: `#C84B31` (Acento cálido en partículas desplazadas, esfera de entrada y estados activos).
- `--hud-slate`: `#64748B` (Coordenadas técnicas, telemetría sutil y metadatos secundarios).
- `--stone-travertine`: `#E5E2DC` (Líneas divisorias de `1px`, bordes y superficies de contraste suave).

### Jerarquía Tipográfica
- **Display / Títulos de Obra:** Serif editorial de proporciones clásicas (`Cormorant Garamond` o `Instrument Serif`).
- **Cuerpo / Lectura Técnica:** Sans-serif geométrica limpia (`Inter` o `Plus Jakarta Sans`).
- **HUD / Discurso IA / Stack:** Monospace técnica (`JetBrains Mono`).

### Estética Prohibida (Anti-Patterns)
- **PROHIBIDO** usar fondos oscuros (`#000`, `slate-950`, `zinc-900`) como tema base.
- **PROHIBIDO** usar gradientes neón, *glassmorphism* pesado, sombras paralelas difusas (`box-shadow` grandes) o bordes redondeados tipo tarjeta SaaS (`rounded-xl`, `rounded-2xl`).
- **PROHIBIDO** usar animaciones de rebote infantil (*spring bounce* exagerado). Todo movimiento debe tener amortiguación física elegante (*damping* / *cubic-bezier* suave).

---

## 2. Secuencia UX y Resolución Arquitectónica (ADR-01: Opción C)

### Flujo de Usuario (100% Operable con Mouse)
1. **Fase 1 — Lobby del Anfitrión IA (`intro`):**
   - Pantalla completa en `#F8F7F4`. Una nube de ~18,000–20,000 partículas converge en el centro formando una máscara/rostro escultórico 3D con respiración orgánica.
   - Marcos HUD minimalistas en las esquinas con telemetría discreta.
   - En la zona inferior central se despliega el discurso de bienvenida de la IA con tipografía cinética.
   - Debajo del rostro aparece un botón esférico minimalista (`EntrySphere`) que permite ingresar a la experiencia principal.
2. **Fase 2 — Experience: Muro Panorámico Curvo 2.5D/3D (`gallery`):**
   - **Decisión cerrada (ADR-01 Opción C):** Se descarta el recorrido FPS con teclado y las salas arquitectónicas pesadas. Los proyectos se exhiben como obras curadas dispuestas sobre un **cilindro cóncavo / muro panorámico curvo** en el espacio 3D sobre fondo `#F8F7F4`, siguiendo una curaduría clásica minimalista (numeración romana, proporciones limpias).
3. **Fase 3 — Experiencia Dual (`editorial`):**
   - Desde el HUD superior derecho, el usuario puede alternar instantáneamente entre el **Muro Espacial 3D** y la **Vista Editorial Plana** (`EditorialView`), compartiendo exactamente el mismo contenido y línea estética.

### Reglas Estrictas de Interacción en el Muro Curvo 3D (CRÍTICO)
El comportamiento del puntero debe respetar esta separación exacta de responsabilidades:
1. **`mousemove` = Control Espacial 3D:** El movimiento del cursor sobre el viewport controla **únicamente** la inclinación y el paralaje suave de la cámara/escena 3D (interpolado con *lerp* / `maath`), dando sensación de profundidad real.
2. **Desplazamiento Horizontal Continuo:** El recorrido lateral a lo largo del muro curvo se realiza mediante arrastre (`drag`), rueda del ratón (`wheel`) o botones laterales minimalistas (`<` y `>`).
3. **`hover` sobre una Tarjeta (Sin cambio de profundidad):** Pasar el cursor sobre un proyecto transforma el puntero personalizado en un indicador circular minimalista (`+`) y activa un sutil feedback visual de contraste/borde. **NUNCA eleves ni adelantes la tarjeta en el eje Z durante el `hover`.**
4. **`click` sobre una Tarjeta = Elevación en el Eje Z:** Únicamente al hacer **clic** sobre una tarjeta específica, esa obra se desprende de la curvatura del cilindro avanzando hacia la cámara en el **eje Z**, mientras las tarjetas adyacentes se atenúan suavemente y se despliega la ficha técnica (`ProjectDetailModal`).

---

## 3. Arquitectura de Software y Reglas de Frontera

```text
src/
├── app/
│   ├── globals.css                # Tokens CSS (#F8F7F4), utilidades HUD y tipografía
│   ├── layout.tsx                 # Server Component: fuentes, metadata SEO y contenedor raíz
│   └── page.tsx                   # Orquestador principal de fases
├── components/
│   ├── canvas/                    # CAPA WEBGL AISLADA (R3F / Three.js)
│   │   ├── SceneContainer.tsx     # <Canvas>, iluminación suave y post-procesado sutil
│   │   ├── CameraRig.tsx          # Paralaje espacial de cámara vinculado al cursor
│   │   ├── ParticleMask.tsx       # Escultura facial de partículas con shaders GLSL
│   │   ├── CurvedGallery.tsx      # Cilindro cóncavo 2.5D/3D con drag, wheel y navegación
│   │   └── ProjectCard3D.tsx      # Obra individual: hover (+), click -> elevación en eje Z
│   ├── hud/                       # CAPA DOM FLOTANTE (Interfaz minimalista)
│   │   ├── WelcomeOverlay.tsx     # Discurso de bienvenida de la IA + esfera de entrada
│   │   ├── GalleryHud.tsx         # Controles < >, título de exhibición y switch 3D/Plano
│   │   ├── CustomCursor.tsx       # Cursor circular (+) sincronizado con hover 3D
│   │   └── ProjectDetailModal.tsx # Ficha museográfica desplegable al seleccionar obra
│   └── editorial/                 # SEGUNDA EXPERIENCIA (Vista plana editorial)
│       ├── EditorialView.tsx      # Catálogo continuo con estética de publicación de museo
│       └── EditorialCard.tsx      # Ficha técnica plana con numeración romana y métricas
├── shaders/
│   ├── particle.vert              # Respiración Simplex y repulsión radial en GPU
│   └── particle.frag              # Renderizado de puntos con suavizado y acento terracota
├── data/
│   └── projects.ts                # SINGLE SOURCE OF TRUTH (Arreglo tipado de proyectos)
├── store/
│   └── usePortfolioStore.ts       # Estado global Zustand (fase, proyecto activo, hover, modo)
├── hooks/
│   └── useMouseNormalized.ts      # Coordenadas normalizadas (-1 a 1) con amortiguación
└── lib/
    └── math.ts                    # Matemática de arco cilíndrico, ángulos y lerp
```

### Fronteras Arquitectónicas Obligatorias
- **Aislamiento de `src/components/canvas/`:** Prohibido importar etiquetas HTML (`div`, `span`, `button`, `h1`) dentro de `canvas/`. Aquí solo vive código de Three.js, React Three Fiber y Drei.
- **Aislamiento de `src/components/hud/` y `editorial/`:** Prohibido importar `three` o `@react-three/fiber` en componentes DOM. La comunicación entre el DOM y WebGL ocurre exclusivamente mediante `usePortfolioStore`.
- **Fuente Única de Datos (`src/data/projects.ts`):** Toda la información de proyectos (título, numeración romana, año, rol, arquitectura, métricas, imágenes, enlaces) debe residir aquí. Tanto `CurvedGallery` (3D) como `EditorialView` (2D) consumen esta misma estructura sin duplicar datos.

---

## 4. Estándares de Rendimiento, Next.js y TypeScript

1. **Next.js App Router & React:**
   - Mantén `layout.tsx` y componentes estructurales como **Server Components**. Coloca `"use client"` únicamente en los componentes interactivos de hoja.
   - Configura carga optimizada de fuentes con `next/font/google` exponiendo variables CSS (`--font-serif`, `--font-sans`, `--font-mono`).
2. **Higiene del Bucle WebGL (`useFrame`):**
   - **NUNCA** llames a `setState` de React dentro de `useFrame`. Para leer estado sin provocar re-renders a 60 FPS, utiliza `usePortfolioStore.getState()` o `useRef`.
   - **Cómputo de Partículas en GPU:** Jamás iteres arreglos de miles de partículas en CPU por cada frame. Pasa la coordenada 3D del cursor como `uniform vec3 uPointer` al *Vertex Shader* (`maskVertex.glsl`) y resuelve la repulsión elástica y el ruido Simplex en GLSL.
   - **Gestión de Memoria:** Implementa siempre limpieza explícita (`geometry.dispose()`, `material.dispose()`, `texture.dispose()`) al desmontar componentes 3D.
3. **TypeScript Estricto:**
   - Prohibido el uso de `any` o `@ts-ignore`. Define interfaces explícitas (`PortfolioProject`, `ExperiencePhase`, `GalleryState`).
4. **Degradación Elegante (Progressive Enhancement):**
   - Si el dispositivo no soporta WebGL o presenta restricciones severas de GPU, la aplicación debe habilitar automáticamente `EditorialView` sin errores ni pantallas en blanco.

---

## 5. Protocolo de Trabajo para Agentes de IA

- **Verificación Visual Obligatoria:** Tras implementar o modificar cualquier componente de interfaz o escena 3D, levanta o inspecciona `http://localhost:3000` en un navegador real, verifica la consola (cero errores de hidratación o compilación GLSL) y audita el contraste, tipografía y comportamiento del cursor.
- **Consulta de APIs Vigentes:** Verifica las firmas actuales de Next.js (App Router), `@react-three/fiber`, `@react-three/drei` y `gsap` antes de escribir controladores de eventos o shaders.
- **Entrega Incremental:** Trabaja respetando el orden de sprints (Cimientos y Datos → Máscara de Partículas → Secuencia Intro/HUD → Muro Curvo 3D con selección en Z → Vista Editorial Dual → Optimización y Deploy).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
