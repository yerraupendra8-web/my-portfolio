export const PROJECTS = [
  {
    id: "orbital-studio",
    title: "Orbital Geometry Engine",
    category: "3d",
    categoryLabel: "3D / WebGL",
    year: "2026",
    shapeHint: "gyro",
    summary:
      "Real-time procedural WebGL showcase featuring dynamic polyhedral geometry, custom rim lighting, and smooth scroll choreography.",
    highlights: [
      "60 FPS Three.js rendering pipeline with adaptive pixel ratio",
      "Dual Dark & Light shader palette transitions",
      "Interactive pointer-based camera parallax and orbit controls"
    ],
    tech: ["Three.js", "WebGL", "GLSL", "Vite"]
  },
  {
    id: "nexus-commerce",
    title: "Spatial Product Configurator",
    category: "3d",
    categoryLabel: "3D / WebGL",
    year: "2025",
    shapeHint: "torus",
    summary:
      "Interactive 3D product viewer enabling live material swapping, wireframe inspection, and instant lighting presets in the browser.",
    highlights: [
      "PBR metallic and glass material system",
      "Zero-reload material & geometry switching",
      "Touch-friendly mobile orbit gestures"
    ],
    tech: ["Three.js", "JavaScript", "CSS 3D", "PBR"]
  },
  {
    id: "pulse-cloud",
    title: "Realtime Telemetry Dashboard",
    category: "fullstack",
    categoryLabel: "Full-Stack",
    year: "2025",
    shapeHint: "lattice",
    summary:
      "Low-latency monitoring console with live stream visualizations, responsive dark/light contrast modes, and clean REST integrations.",
    highlights: [
      "Responsive layout engineered for desktop and mobile",
      "Accessible keyboard navigation and theme persistence",
      "Modular component architecture"
    ],
    tech: ["TypeScript", "Node.js", "WebSockets", "REST API"]
  },
  {
    id: "aurora-design",
    title: "Chromatic UI System",
    category: "ui",
    categoryLabel: "UI Systems",
    year: "2026",
    shapeHint: "gyro",
    summary:
      "Glassmorphic design system built with semantic tokens, calibrated contrast ratios, and 3D perspective card physics.",
    highlights: [
      "Seamless Dark-first and Light-mode token parity",
      "Hardware-accelerated CSS transforms and depth layers",
      "Reusable micro-interaction primitives"
    ],
    tech: ["Design Tokens", "CSS Grid", "3D Transforms", "A11y"]
  }
];

export const SKILL_CLUSTERS = [
  {
    code: "01",
    title: "3D & Creative Web",
    description: "Real-time scenes, interactive meshes, lighting pipelines, and kinetic motion.",
    items: [
      { name: "Three.js / WebGL", level: 92 },
      { name: "3D Camera & Lighting", level: 90 },
      { name: "CSS 3D & Motion", level: 94 }
    ]
  },
  {
    code: "02",
    title: "Frontend Architecture",
    description: "Fast, accessible, responsive web interfaces with dark/light theme systems.",
    items: [
      { name: "JavaScript / TypeScript", level: 93 },
      { name: "HTML5 & Modern CSS", level: 96 },
      { name: "Performance & SEO", level: 88 }
    ]
  },
  {
    code: "03",
    title: "Backend & Delivery",
    description: "Reliable APIs, integrations, and modern build tooling from prototype to launch.",
    items: [
      { name: "Node.js & REST APIs", level: 87 },
      { name: "Vite & Modern Tooling", level: 91 },
      { name: "UI/UX Prototyping", level: 89 }
    ]
  }
];
