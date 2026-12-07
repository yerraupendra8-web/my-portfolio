import * as THREE from "three";

const THEME_PALETTES = {
  dark: {
    bg: new THREE.Color("#07080d"),
    core: new THREE.Color("#1e293b"),
    coreEmissive: new THREE.Color("#0f172a"),
    wire: new THREE.Color("#f59e0b"),
    ringPrimary: new THREE.Color("#38bdf8"),
    ringSecondary: new THREE.Color("#f59e0b"),
    satellite: new THREE.Color("#7dd3fc"),
    particles: new THREE.Color("#94a3b8"),
    grid: new THREE.Color("#1e293b"),
    keyLight: new THREE.Color("#fbbf24"),
    rimLight: new THREE.Color("#38bdf8"),
    fillLight: new THREE.Color("#818cf8"),
    particleOpacity: 0.72,
    gridOpacity: 0.32
  },
  light: {
    bg: new THREE.Color("#f4f3ef"),
    core: new THREE.Color("#dbe2ea"),
    coreEmissive: new THREE.Color("#c7d2fe"),
    wire: new THREE.Color("#d97706"),
    ringPrimary: new THREE.Color("#2563eb"),
    ringSecondary: new THREE.Color("#d97706"),
    satellite: new THREE.Color("#1d4ed8"),
    particles: new THREE.Color("#475569"),
    grid: new THREE.Color("#cbd5e1"),
    keyLight: new THREE.Color("#f59e0b"),
    rimLight: new THREE.Color("#2563eb"),
    fillLight: new THREE.Color("#6366f1"),
    particleOpacity: 0.45,
    gridOpacity: 0.42
  }
};

export class PortfolioScene {
  constructor(canvas, onRotationUpdate) {
    this.canvas = canvas;
    this.onRotationUpdate = onRotationUpdate;

    this.currentTheme =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    this.targetPalette = THEME_PALETTES[this.currentTheme];

    this.activeShape = "gyro";
    this.wireframeMode = false;
    this.scrollProgress = 0;

    this.pointer = { x: 0, y: 0 };
    this.drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      velX: 0,
      velY: 0,
      rotX: 0.2,
      rotY: -0.35
    };

    this.clock = new THREE.Clock();
    this.animFrameId = null;

    this.initScene();
    this.initLights();
    this.initSculpture();
    this.initParticles();
    this.initFloorGrid();
    this.bindEvents();
    this.applyThemeImmediate(this.currentTheme);
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = THEME_PALETTES[this.currentTheme].bg.clone();
    this.scene.fog = new THREE.FogExp2(THEME_PALETTES[this.currentTheme].bg.getHex(), 0.048);

    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0.25, 7.6);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
  }

  initLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfbbf24, 2.2);
    this.keyLight.position.set(5, 6, 5);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(0x38bdf8, 18, 20);
    this.rimLight.position.set(-4.5, -2.5, 3.5);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(0x818cf8, 10, 18);
    this.fillLight.position.set(2.5, 4, -4);
    this.scene.add(this.fillLight);
  }

  initSculpture() {
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    // Shared materials so theme colors lerp smoothly across shapes
    this.coreMaterial = new THREE.MeshStandardMaterial({
      color: this.targetPalette.core.clone(),
      emissive: this.targetPalette.coreEmissive.clone(),
      emissiveIntensity: 0.35,
      metalness: 0.78,
      roughness: 0.22,
      flatShading: true
    });

    this.wireMaterial = new THREE.MeshBasicMaterial({
      color: this.targetPalette.wire.clone(),
      wireframe: true,
      transparent: true,
      opacity: 0.65
    });

    this.ringPrimaryMat = new THREE.MeshStandardMaterial({
      color: this.targetPalette.ringPrimary.clone(),
      emissive: this.targetPalette.ringPrimary.clone(),
      emissiveIntensity: 0.25,
      metalness: 0.65,
      roughness: 0.25
    });

    this.ringSecondaryMat = new THREE.MeshStandardMaterial({
      color: this.targetPalette.ringSecondary.clone(),
      emissive: this.targetPalette.ringSecondary.clone(),
      emissiveIntensity: 0.25,
      metalness: 0.7,
      roughness: 0.2
    });

    this.satelliteMat = new THREE.MeshStandardMaterial({
      color: this.targetPalette.satellite.clone(),
      emissive: this.targetPalette.satellite.clone(),
      emissiveIntensity: 0.35,
      metalness: 0.5,
      roughness: 0.2,
      flatShading: true
    });

    // 1. GYRO CORE GROUP
    this.gyroGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), this.coreMaterial);
    const cageMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38, 0), this.wireMaterial);
    this.gyroGroup.add(coreMesh, cageMesh);

    this.gyroRings = [];
    const ringConfigs = [
      { radius: 1.82, tube: 0.028, rx: Math.PI / 3, ry: 0.3, mat: this.ringPrimaryMat },
      { radius: 2.15, tube: 0.022, rx: -Math.PI / 4, ry: Math.PI / 3, mat: this.ringSecondaryMat },
      { radius: 2.48, tube: 0.018, rx: Math.PI / 6, ry: -Math.PI / 4, mat: this.ringPrimaryMat }
    ];
    ringConfigs.forEach((cfg) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 96), cfg.mat);
      ring.rotation.set(cfg.rx, cfg.ry, 0);
      this.gyroRings.push(ring);
      this.gyroGroup.add(ring);
    });

    this.satellites = [];
    const satGeo = new THREE.OctahedronGeometry(0.12, 0);
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Mesh(satGeo, this.satelliteMat);
      const angle = (i / 6) * Math.PI * 2;
      sat.userData = {
        angle,
        radius: 2.15 + (i % 2) * 0.35,
        speed: 0.35 + (i % 3) * 0.14,
        tilt: (i % 2 === 0 ? 1 : -1) * 0.5
      };
      this.satellites.push(sat);
      this.gyroGroup.add(sat);
    }
    this.rootGroup.add(this.gyroGroup);

    // 2. TORUS KNOT GROUP
    this.torusGroup = new THREE.Group();
    const knotMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.02, 0.3, 180, 28, 2, 3),
      this.coreMaterial
    );
    const knotWire = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.08, 0.33, 96, 16, 2, 3),
      this.wireMaterial
    );
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.022, 16, 96),
      this.ringSecondaryMat
    );
    haloRing.rotation.x = Math.PI / 2.4;
    this.torusGroup.add(knotMesh, knotWire, haloRing);
    this.torusGroup.visible = false;
    this.rootGroup.add(this.torusGroup);

    // 3. CRYSTAL LATTICE GROUP (3x3x3 breathing matrix)
    this.latticeGroup = new THREE.Group();
    this.latticeNodes = [];
    const nodeGeo = new THREE.OctahedronGeometry(0.22, 0);
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const isCenter = x === 0 && y === 0 && z === 0;
          const node = new THREE.Mesh(
            nodeGeo,
            isCenter ? this.ringSecondaryMat : (x + y + z) % 2 === 0 ? this.coreMaterial : this.satelliteMat
          );
          const spacing = 0.85;
          node.position.set(x * spacing, y * spacing, z * spacing);
          node.userData.basePos = node.position.clone();
          node.userData.phase = x * 0.7 + y * 1.1 + z * 0.5;
          this.latticeNodes.push(node);
          this.latticeGroup.add(node);
        }
      }
    }
    const latticeShell = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.55, 2.55), this.wireMaterial);
    this.latticeGroup.add(latticeShell);
    this.latticeGroup.visible = false;
    this.rootGroup.add(this.latticeGroup);
  }

  initParticles() {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.5 + Math.random() * 11;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    this.particleMaterial = new THREE.PointsMaterial({
      color: this.targetPalette.particles.clone(),
      size: 0.045,
      transparent: true,
      opacity: this.targetPalette.particleOpacity,
      sizeAttenuation: true
    });

    this.particles = new THREE.Points(geometry, this.particleMaterial);
    this.scene.add(this.particles);
  }

  initFloorGrid() {
    this.gridMat = new THREE.LineBasicMaterial({
      color: this.targetPalette.grid.clone(),
      transparent: true,
      opacity: this.targetPalette.gridOpacity
    });

    const size = 28;
    const divisions = 28;
    const step = size / divisions;
    const half = size / 2;
    const vertices = [];

    for (let i = 0; i <= divisions; i++) {
      const p = -half + i * step;
      vertices.push(-half, 0, p, half, 0, p);
      vertices.push(p, 0, -half, p, 0, half);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    this.floorGrid = new THREE.LineSegments(geo, this.gridMat);
    this.floorGrid.position.y = -3.4;
    this.scene.add(this.floorGrid);
  }

  bindEvents() {
    this.onResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    this.onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this.drag.active) {
        const dx = e.clientX - this.drag.lastX;
        const dy = e.clientY - this.drag.lastY;
        this.drag.velY = dx * 0.008;
        this.drag.velX = dy * 0.008;
        this.drag.rotY += this.drag.velY;
        this.drag.rotX += this.drag.velX;
        this.drag.lastX = e.clientX;
        this.drag.lastY = e.clientY;
      }
    };

    this.onPointerDown = (e) => {
      // Only initiate drag when clicking background/canvas or non-interactive areas
      if (e.target.closest("a, button, input, textarea, .glass-card, .hud-card, .site-header")) {
        return;
      }
      this.drag.active = true;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      document.body.classList.add("is-grabbing");
    };

    this.onPointerUp = () => {
      this.drag.active = false;
      document.body.classList.remove("is-grabbing");
    };

    window.addEventListener("resize", this.onResize);
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
  }

  setTheme(theme) {
    this.currentTheme = theme === "light" ? "light" : "dark";
    this.targetPalette = THEME_PALETTES[this.currentTheme];
  }

  applyThemeImmediate(theme) {
    const p = THEME_PALETTES[theme === "light" ? "light" : "dark"];
    this.scene.background.copy(p.bg);
    this.scene.fog.color.copy(p.bg);
    this.coreMaterial.color.copy(p.core);
    this.coreMaterial.emissive.copy(p.coreEmissive);
    this.wireMaterial.color.copy(p.wire);
    this.ringPrimaryMat.color.copy(p.ringPrimary);
    this.ringPrimaryMat.emissive.copy(p.ringPrimary);
    this.ringSecondaryMat.color.copy(p.ringSecondary);
    this.ringSecondaryMat.emissive.copy(p.ringSecondary);
    this.satelliteMat.color.copy(p.satellite);
    this.satelliteMat.emissive.copy(p.satellite);
    this.particleMaterial.color.copy(p.particles);
    this.particleMaterial.opacity = p.particleOpacity;
    this.gridMat.color.copy(p.grid);
    this.gridMat.opacity = p.gridOpacity;
    this.keyLight.color.copy(p.keyLight);
    this.rimLight.color.copy(p.rimLight);
    this.fillLight.color.copy(p.fillLight);
  }

  setShape(shapeName) {
    this.activeShape = shapeName;
    this.gyroGroup.visible = shapeName === "gyro";
    this.torusGroup.visible = shapeName === "torus";
    this.latticeGroup.visible = shapeName === "lattice";
  }

  setWireframe(enabled) {
    this.wireframeMode = Boolean(enabled);
    this.coreMaterial.wireframe = this.wireframeMode;
    this.ringPrimaryMat.wireframe = this.wireframeMode;
    this.ringSecondaryMat.wireframe = this.wireframeMode;
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  lerpThemeColors(dt) {
    const alpha = Math.min(1, dt * 6);
    const p = this.targetPalette;

    this.scene.background.lerp(p.bg, alpha);
    this.scene.fog.color.lerp(p.bg, alpha);
    this.coreMaterial.color.lerp(p.core, alpha);
    this.coreMaterial.emissive.lerp(p.coreEmissive, alpha);
    this.wireMaterial.color.lerp(p.wire, alpha);
    this.ringPrimaryMat.color.lerp(p.ringPrimary, alpha);
    this.ringPrimaryMat.emissive.lerp(p.ringPrimary, alpha);
    this.ringSecondaryMat.color.lerp(p.ringSecondary, alpha);
    this.ringSecondaryMat.emissive.lerp(p.ringSecondary, alpha);
    this.satelliteMat.color.lerp(p.satellite, alpha);
    this.satelliteMat.emissive.lerp(p.satellite, alpha);
    this.particleMaterial.color.lerp(p.particles, alpha);
    this.particleMaterial.opacity += (p.particleOpacity - this.particleMaterial.opacity) * alpha;
    this.gridMat.color.lerp(p.grid, alpha);
    this.gridMat.opacity += (p.gridOpacity - this.gridMat.opacity) * alpha;
    this.keyLight.color.lerp(p.keyLight, alpha);
    this.rimLight.color.lerp(p.rimLight, alpha);
    this.fillLight.color.lerp(p.fillLight, alpha);
  }

  animate() {
    this.animFrameId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.lerpThemeColors(dt);

    // Apply inertia when not actively dragging
    if (!this.drag.active) {
      this.drag.velX *= 0.94;
      this.drag.velY *= 0.94;
      this.drag.rotX += this.drag.velX;
      this.drag.rotY += this.drag.velY + dt * 0.22;
    }

    // Responsive placement: offset right on wide screens in Hero, glide gracefully on scroll
    const isWide = window.innerWidth >= 960;
    const s = this.scrollProgress;
    const targetX = isWide ? Math.cos(s * Math.PI * 1.4) * 2.15 : 0;
    const targetY = Math.sin(s * Math.PI) * 0.45 + 0.05;
    const targetScale = isWide ? 1 - s * 0.16 : 0.78 - s * 0.1;

    this.rootGroup.position.x += (targetX - this.rootGroup.position.x) * 0.06;
    this.rootGroup.position.y += (targetY - this.rootGroup.position.y) * 0.06;
    const nextScale = this.rootGroup.scale.x + (targetScale - this.rootGroup.scale.x) * 0.06;
    this.rootGroup.scale.setScalar(nextScale);

    // Combine drag rotation + pointer tilt + scroll twist
    const targetRotX = this.drag.rotX + this.pointer.y * 0.22 + s * 0.9;
    const targetRotY = this.drag.rotY + this.pointer.x * 0.35 + s * 1.6;
    this.rootGroup.rotation.x += (targetRotX - this.rootGroup.rotation.x) * 0.08;
    this.rootGroup.rotation.y += (targetRotY - this.rootGroup.rotation.y) * 0.08;

    // Shape-specific secondary motion
    if (this.gyroGroup.visible) {
      this.gyroRings.forEach((ring, idx) => {
        ring.rotation.z += dt * (0.28 + idx * 0.14) * (idx % 2 === 0 ? 1 : -1);
      });
      this.satellites.forEach((sat) => {
        const u = sat.userData;
        const a = u.angle + elapsed * u.speed;
        sat.position.set(
          Math.cos(a) * u.radius,
          Math.sin(a * 1.4) * u.tilt,
          Math.sin(a) * u.radius
        );
        sat.rotation.x += dt * 1.1;
        sat.rotation.y += dt * 0.9;
      });
    }

    if (this.latticeGroup.visible) {
      this.latticeNodes.forEach((node) => {
        const pulse = 1 + Math.sin(elapsed * 1.8 + node.userData.phase) * 0.12;
        node.position.copy(node.userData.basePos).multiplyScalar(pulse);
        node.rotation.y += dt * 0.7;
      });
    }

    // Subtle camera depth glide on scroll
    const camZ = 7.6 + Math.sin(s * Math.PI) * 1.3;
    const camX = this.pointer.x * 0.25;
    const camY = 0.25 + this.pointer.y * 0.18;
    this.camera.position.x += (camX - this.camera.position.x) * 0.05;
    this.camera.position.y += (camY - this.camera.position.y) * 0.05;
    this.camera.position.z += (camZ - this.camera.position.z) * 0.05;
    this.camera.lookAt(0, 0, 0);

    // Slow cosmic particle drift
    this.particles.rotation.y = elapsed * 0.03 + s * 0.35;
    this.particles.rotation.x = Math.sin(elapsed * 0.08) * 0.06;

    // Report live rotation to HUD
    if (this.onRotationUpdate) {
      const degX = Math.round(((this.rootGroup.rotation.x * 180) / Math.PI) % 360);
      const degY = Math.round(((this.rootGroup.rotation.y * 180) / Math.PI) % 360);
      this.onRotationUpdate(degX, degY);
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    this.renderer.dispose();
  }
}
