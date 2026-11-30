export interface ProjectMetric {
  label: string;
  value: string;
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
  architecture: string;
  stack: string[];
  summary: string;
  metrics: ProjectMetric[];
  image: string;
  liveUrl: string;
  repoUrl: string;
  arcAngleDeg: number;
}

export const GALLERY_ARC_STEP_DEG = 26;
export const GALLERY_CYLINDER_RADIUS = 9.2;

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    id: "obra-01",
    roman: "I",
    index: 0,
    title: "Monolito Sintético",
    discipline: "Arquitectura Generativa & GLSL",
    role: "Lead Creative Technologist",
    year: "2026",
    coords: "37.9715° N · 23.7257° E",
    architecture: "Raymarching SDF Pipeline en WebGL2 con iluminación rasante",
    stack: ["THREE.JS", "CUSTOM SDF SHADERS", "WEBGL2", "TYPESCRIPT"],
    summary:
      "Estudio espacial sobre proporciones dóricas traducidas a campos de distancia firmados (SDF) en tiempo real. La geometría mineral reacciona a la luz rasante sin mallas poligonales tradicionales.",
    metrics: [
      { label: "Frame Budget", value: "16.2 ms @ 60 FPS" },
      { label: "Draw Calls", value: "1 Fullscreen Quad" },
    ],
    image: "/textures/work-01.svg",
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
    role: "Principal Frontend Architect",
    year: "2025",
    coords: "40.4168° N · 03.7038° W",
    architecture: "Streaming de telemetría orbital con workers y buffers compartidos",
    stack: ["WEBGPU", "TYPESCRIPT", "D3 TELEMETRY", "NEXT.JS"],
    summary:
      "Instrumento digital de precisión inspirado en astrolabios clásicos y consolas clínicas de telemetría. Procesa efemérides solares y trayectorias orbitales a 120 Hz sobre papel digital de alabastro.",
    metrics: [
      { label: "Throughput", value: "120k puntos/s" },
      { label: "Latencia UI", value: "< 4.5 ms" },
    ],
    image: "/textures/work-02.svg",
    liveUrl: "https://example.com/helios",
    repoUrl: "https://github.com/example/helios",
    arcAngleDeg: -39,
  },
  {
    id: "obra-03",
    roman: "III",
    index: 2,
    title: "Ágora Neural",
    discipline: "Visualización de Grafos & WebGL",
    role: "Graphics & Systems Engineer",
    year: "2025",
    coords: "37.9755° N · 23.7225° E",
    architecture: "InstancedMesh con simulación física por ping-pong FBO en GPU",
    stack: ["FBO PING-PONG", "INSTANCED MESH", "GLSL", "REACT THREE FIBER"],
    summary:
      "Cartografía arquitectónica de redes semánticas dispuestas como columnatas clásicas. Permite recorrer 50,000 nodos interconectados con amortiguación física y cero saturación visual.",
    metrics: [
      { label: "Nodos Activos", value: "50,000 GPU" },
      { label: "Memoria VRAM", value: "38 MB" },
    ],
    image: "/textures/work-03.svg",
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
    role: "Creative Developer",
    year: "2024",
    coords: "45.4642° N · 09.1900° E",
    architecture: "Atlas MSDF multi-canal con amortiguación armónica",
    stack: ["MSDF TEXT", "MAATH DAMPING", "GLSL", "ZUSTAND"],
    summary:
      "Escultura tipográfica suspendida que sincroniza glifos serif romanos con métricas temporales de alta resolución. Cada carácter conserva nitidez vectorial bajo rotación espacial.",
    metrics: [
      { label: "Glifos SDF", value: "4,096 instancias" },
      { label: "Sub-pixel AA", value: "0.02 px delta" },
    ],
    image: "/textures/work-04.svg",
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
    role: "Audio-Visual Systems Engineer",
    year: "2024",
    coords: "41.9028° N · 12.4964° E",
    architecture: "AudioWorklet HRTF acoplado a trazado acústico en shaders",
    stack: ["WEBAUDIO HRTF", "RAYMARCHING", "GLSL", "TYPESCRIPT"],
    summary:
      "Cámara de resonancia virtual que modela la reflexión acústica en piedra travertina. La posición del cursor modula armónicos binaurales en tiempo real.",
    metrics: [
      { label: "DSP Buffer", value: "128 samples" },
      { label: "Jitter Audio", value: "< 0.8 ms" },
    ],
    image: "/textures/work-05.svg",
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
    role: "Architect & Technical Director",
    year: "2024",
    coords: "48.8566° N · 02.3522° E",
    architecture: "Muestreo de nubes de puntos LiDAR con compresión cuantizada",
    stack: ["POINT CLOUD", "LIDAR", "THREE.JS", "CUSTOM GLSL"],
    summary:
      "Digitalización fotogramétrica y escaneo LiDAR de fragmentos escultóricos clásicos reconstruidos mediante nubes de partículas de alta densidad y planos láser de terracota.",
    metrics: [
      { label: "Densidad", value: "18,600 partículas" },
      { label: "Lighthouse", value: "98 / 100" },
    ],
    image: "/textures/work-06.svg",
    liveUrl: "https://example.com/archivo-eter",
    repoUrl: "https://github.com/example/archivo-eter",
    arcAngleDeg: 65,
  },
];
