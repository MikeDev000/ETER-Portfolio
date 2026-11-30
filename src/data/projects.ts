export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectModule {
  code: string;
  name: string;
  desc: string;
}

export interface ProjectTelemetryProfile {
  frameBudget: string;
  drawCalls: string;
  instances: string;
  latency: string;
  fpsLegend: string;
  plateLegend: string;
  note: string;
}

export interface PortfolioProject {
  id: string;
  roman: "I" | "II" | "III" | "IV" | "V" | "VI";
  index: number;
  title: string;
  discipline: string;
  role: string;
  year: string;
  coords: string;
  status: string;
  architecture: string;
  stack: string[];
  summary: string;
  metrics: ProjectMetric[];
  telemetry: ProjectTelemetryProfile;
  modules: ProjectModule[];
  image: string;
  liveUrl: string;
  repoUrl: string;
  arcAngleDeg: number;
}

export const GALLERY_ARC_STEP_DEG = 26;
export const GALLERY_CYLINDER_RADIUS = 5.4;

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    id: "obra-01",
    roman: "I",
    index: 0,
    title: "Monolito Sintético",
    discipline: "Arquitectura Generativa & GLSL",
    role: "DIRECCIÓN TÉCNICA · GLSL",
    year: "2026",
    coords: "37.9715° N · 23.7257° E",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Arquitectura modular desacoplada sobre plano curvo de alabastro. Interpolación física continua sin rebotes y evaluación SDF analítica por fragmento.",
    stack: ["THREE.JS", "CUSTOM SDF SHADERS", "WEBGL2", "TYPESCRIPT"],
    summary:
      "Estudio espacial sobre proporciones dóricas traducidas a campos de distancia firmados (SDF) en tiempo real. La geometría mineral reacciona a la luz rasante sin mallas poligonales tradicionales.",
    metrics: [
      { label: "Frame Budget", value: "6.4 ms @ 60 FPS" },
      { label: "Draw Calls", value: "1 Fullscreen Quad" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 6.4 MS",
      drawCalls: "1",
      instances: "SDF ∞",
      latency: "2.8 ms",
      fpsLegend: "60 FPS · RAYMARCHING SDF",
      plateLegend: "CAPTURA DE PRODUCCIÓN · RENDER EN TIEMPO REAL",
      note: "Evaluación de distancias firmadas en un único quad de pantalla completa con oclusión ambiental analítica y cero vértices poligonales.",
    },
    modules: [
      {
        code: "MOD_01",
        name: "Evaluador SDF Dórico",
        desc: "Composición booleana suave de estrías y éntasis clásico en GLSL.",
      },
      {
        code: "MOD_02",
        name: "Iluminación Rasante Mineral",
        desc: "Cálculo de normales por gradiente tetraédrico y sombras suaves.",
      },
      {
        code: "MOD_03",
        name: "Puente de Uniforms Reactivo",
        desc: "Sincronización sin re-renders entre cursor normalizado y shader.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/monolito",
    repoUrl: "https://github.com/example/monolito",
    arcAngleDeg: -65,
  },
  {
    id: "obra-02",
    roman: "II",
    index: 1,
    title: "Telemetría Helios",
    discipline: "Sistema Espacial de Observación",
    role: "ARQUITECTURA DE SISTEMAS · WEBGPU",
    year: "2025",
    coords: "40.4168° N · 03.7038° W",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Ingesta concurrente mediante Web Workers y Ring Buffers sobre memoria compartida, proyectada sobre retículas vectoriales de alta precisión.",
    stack: ["WEBGPU", "TYPESCRIPT", "D3 TELEMETRY", "NEXT.JS"],
    summary:
      "Instrumento digital de precisión inspirado en astrolabios clásicos y consolas clínicas de telemetría. Procesa efemérides solares y trayectorias orbitales a 120 Hz sobre papel digital de alabastro.",
    metrics: [
      { label: "Throughput", value: "120k puntos/s" },
      { label: "Latencia UI", value: "3.1 ms" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 8.3 MS",
      drawCalls: "8",
      instances: "120,000",
      latency: "3.1 ms",
      fpsLegend: "120 HZ · TELEMETRÍA ACTIVA",
      plateLegend: "CAPTURA DE PRODUCCIÓN · CONSOLA ORBITAL",
      note: "Desacoplamiento total entre el hilo de decodificación orbital y el bucle de presentación gráfica a 120 Hz.",
    },
    modules: [
      {
        code: "MOD_01",
        name: "Motor de Efemérides Keplerianas",
        desc: "Resolución de órbitas y declinación solar en Web Workers dedicados.",
      },
      {
        code: "MOD_02",
        name: "Retícula Astrolabio HUD",
        desc: "Capas vectoriales con coordenadas tabulares en JetBrains Mono.",
      },
      {
        code: "MOD_03",
        name: "Buffer Circular Zero-Copy",
        desc: "Transferencia de telemetría hacia GPU sin pausas de recolección.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/helios",
    repoUrl: "https://github.com/example/helios",
    arcAngleDeg: -39,
  },
  {
    id: "obra-03",
    roman: "III",
    index: 2,
    title: "Ágora Neural",
    discipline: "Visualización de Grafos & WebGPU",
    role: "DIRECCIÓN TÉCNICA · GLSL",
    year: "2025",
    coords: "37.9755° N · 23.7225° E",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Arquitectura modular desacoplada sobre plano curvo de alabastro. Interpolación física continua sin rebotes y telemetría de cuadro en tiempo real.",
    stack: ["COMPUTE SHADERS", "INSTANCED MESH", "GLSL", "REACT THREE FIBER"],
    summary:
      "Cartografía arquitectónica de redes semánticas dispuestas como columnatas clásicas. Permite recorrer 50,000 nodos interconectados con amortiguación física y cero saturación visual.",
    metrics: [
      { label: "Nodos Activos", value: "50,000 GPU" },
      { label: "Latencia", value: "4.2 ms" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 8.3 MS",
      drawCalls: "14",
      instances: "50,000",
      latency: "4.2 ms",
      fpsLegend: "60 FPS · MSAA 4X",
      plateLegend: "CAPTURA DE PRODUCCIÓN · RENDER EN TIEMPO REAL",
      note: "Pipeline de renderizado desacoplado del hilo principal mediante buffers instanciados y amortiguación física interpolada por cuadro.",
    },
    modules: [
      {
        code: "MOD_01",
        name: "Núcleo de Renderizado Espacial",
        desc: "Pipeline WebGL/WebGPU con amortiguación física lerp.",
      },
      {
        code: "MOD_02",
        name: "Sistema HUD de Telemetría",
        desc: "Coordenadas tipográficas en JetBrains Mono y marcos de 1px.",
      },
      {
        code: "MOD_03",
        name: "Controlador de Puntero & Eje Z",
        desc: "Separación estricta entre paralaje, hover y elevación al clic.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/agora",
    repoUrl: "https://github.com/example/agora",
    arcAngleDeg: -13,
  },
  {
    id: "obra-04",
    roman: "IV",
    index: 3,
    title: "Cronos Óptico",
    discipline: "Motor Tipográfico Cinético",
    role: "INGENIERÍA GRÁFICA · MSDF",
    year: "2024",
    coords: "45.4642° N · 09.1900° E",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Renderizado de campos de distancia firmados multicanal (MSDF) con corrección de derivadas parciales fwidth para bordes tipográficos cristalinos.",
    stack: ["MSDF TEXT", "MAATH DAMPING", "CANVAS 2D", "GLSL"],
    summary:
      "Escultura tipográfica suspendida que sincroniza glifos serif romanos con métricas temporales de alta resolución. Cada carácter conserva nitidez vectorial bajo rotación espacial.",
    metrics: [
      { label: "Glifos SDF", value: "4,096 instancias" },
      { label: "Latencia", value: "3.6 ms" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 7.0 MS",
      drawCalls: "4",
      instances: "4,096",
      latency: "3.6 ms",
      fpsLegend: "60 FPS · MSDF VECTOR",
      plateLegend: "CAPTURA DE PRODUCCIÓN · ATLAS TIPOGRÁFICO",
      note: "Muestreo MSDF con anti-aliasing analítico en shader de fragmentos que preserva las serifas clásicas bajo cualquier ángulo de cámara.",
    },
    modules: [
      {
        code: "MOD_01",
        name: " Sintetizador de Atlas MSDF",
        desc: "Empaquetado de glifos Cormorant Garamond en texturas multicanal.",
      },
      {
        code: "MOD_02",
        name: "Oscilador Armónico Temporal",
        desc: "Sincronización de anillos tipográficos con amortiguación maath.",
      },
      {
        code: "MOD_03",
        name: "Filtro Analítico de Contorno",
        desc: "Reconstrucción sub-píxel de serifas mediante derivadas GPU.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/cronos",
    repoUrl: "https://github.com/example/cronos",
    arcAngleDeg: 13,
  },
  {
    id: "obra-05",
    roman: "V",
    index: 4,
    title: "Vesta Acústica",
    discipline: "Síntesis Espacial & WebAudio 3D",
    role: "DIRECCIÓN TÉCNICA · DSP & GLSL",
    year: "2024",
    coords: "41.9028° N · 12.4964° E",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Síntesis modal en AudioWorklet acoplada a un campo de ondas estacionarias en GLSL que visualiza nodos de presión acústica sobre piedra travertina.",
    stack: ["WEBAUDIO HRTF", "RAYMARCHING", "GLSL", "TYPESCRIPT"],
    summary:
      "Cámara de resonancia virtual que modela la reflexión acústica en piedra travertina. La posición del cursor modula armónicos binaurales en tiempo real.",
    metrics: [
      { label: "DSP Buffer", value: "128 samples" },
      { label: "Latencia", value: "2.4 ms" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 6.8 MS",
      drawCalls: "6",
      instances: "16,384",
      latency: "2.4 ms",
      fpsLegend: "60 FPS · HRTF BINAURAL",
      plateLegend: "CAPTURA DE PRODUCCIÓN · CAMPO DE RESONANCIA",
      note: "Acoplamiento directo entre transformada rápida de Fourier (FFT) del AudioWorklet y desplazamiento armónico de superficie en GPU.",
    },
    modules: [
      {
        code: "MOD_01",
        name: "Procesador DSP AudioWorklet",
        desc: "Convolución binaural HRTF y resonadores modales sin latencia.",
      },
      {
        code: "MOD_02",
        name: "Visualizador de Ondas Estacionarias",
        desc: "Interferencia cimática calculada por shader sobre malla densa.",
      },
      {
        code: "MOD_03",
        name: "Modulador Espacial de Cursor",
        desc: "Mapeo continuo de coordenadas normalizadas a frecuencias armónicas.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/vesta",
    repoUrl: "https://github.com/example/vesta",
    arcAngleDeg: 39,
  },
  {
    id: "obra-06",
    roman: "VI",
    index: 5,
    title: "Archivo Éter",
    discipline: "Instalación Museográfica Interactiva",
    role: "ARQUITECTO PRINCIPAL · WEBGL",
    year: "2024",
    coords: "48.8566° N · 02.3522° E",
    status: "ARCHIVO ACTIVO",
    architecture:
      "Muestreo de nubes de puntos fotogramétricas con dispersión estocástica en GPU, LOD adaptativo por paso de línea y conmutación dual 3D/Editorial.",
    stack: ["POINT CLOUD", "LIDAR", "THREE.JS", "CUSTOM GLSL"],
    summary:
      "Digitalización fotogramétrica y escaneo LiDAR de fragmentos escultóricos clásicos reconstruidos mediante nubes de partículas de alta densidad y planos láser de terracota.",
    metrics: [
      { label: "Partículas", value: "18,600 GPU" },
      { label: "Latencia", value: "3.4 ms" },
    ],
    telemetry: {
      frameBudget: "FRAME BUDGET < 7.5 MS",
      drawCalls: "12",
      instances: "18,600",
      latency: "3.4 ms",
      fpsLegend: "60 FPS · POINT CLOUD",
      plateLegend: "CAPTURA DE PRODUCCIÓN · ESCANEO LIDAR",
      note: "Reconstrucción volumétrica por scanlines con oclusión anatómica y dispersión de partículas controlada 100% en Vertex Shader.",
    },
    modules: [
      {
        code: "MOD_01",
        name: "Muestreador de Profundidad LiDAR",
        desc: "Conversión de mapas de profundidad a buffers tipados Float32Array.",
      },
      {
        code: "MOD_02",
        name: "Shader de Dispersión Estocástica",
        desc: "Ruido Simplex 3D sin deformación volumétrica de la escultura.",
      },
      {
        code: "MOD_03",
        name: "Sincronizador Dual 3D / Editorial",
        desc: "Fuente única de verdad compartida entre cilindro 3D y catálogo plano.",
      },
    ],
    image: "",
    liveUrl: "https://example.com/archivo-eter",
    repoUrl: "https://github.com/example/archivo-eter",
    arcAngleDeg: 65,
  },
];
