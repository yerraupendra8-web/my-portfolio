import "./styles.css";
import { PROJECTS, SKILL_CLUSTERS } from "./data.js";
import { PortfolioScene } from "./scene.js";

const PHONE_E164 = "917799733359";

function initThemeSystem(scene) {
  const html = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const labelEl = document.getElementById("theme-label");

  const applyTheme = (theme, persist = false) => {
    const normalized = theme === "light" ? "light" : "dark";
    html.setAttribute("data-theme", normalized);
    toggleBtn.setAttribute("aria-pressed", String(normalized === "light"));
    labelEl.textContent = normalized === "light" ? "Light" : "Dark";
    scene.setTheme(normalized);
    if (persist) {
      try {
        localStorage.setItem("yu-portfolio-theme", normalized);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  };

  // Sync UI state with initial theme (dark by default)
  const initial = html.getAttribute("data-theme") === "light" ? "light" : "dark";
  applyTheme(initial, false);

  toggleBtn.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next, true);
  });

  // Keyboard shortcut: press "T" outside form inputs to toggle Dark / Light theme
  window.addEventListener("keydown", (e) => {
    if (
      e.key.toLowerCase() === "t" &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")
    ) {
      const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next, true);
    }
  });
}

function initHudControls(scene) {
  const shapeBtns = document.querySelectorAll("[data-shape]");
  const wireframeBtn = document.getElementById("wireframe-toggle");

  shapeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      shapeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      scene.setShape(btn.dataset.shape);
    });
  });

  wireframeBtn.addEventListener("click", () => {
    const nextState = wireframeBtn.getAttribute("aria-pressed") !== "true";
    wireframeBtn.setAttribute("aria-pressed", String(nextState));
    wireframeBtn.classList.toggle("active", nextState);
    scene.setWireframe(nextState);
  });
}

function attachTiltEffect(root = document) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = root.querySelectorAll("[data-tilt]");
  cards.forEach((card) => {
    if (card.dataset.tiltBound === "1") return;
    card.dataset.tiltBound = "1";

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-py * 7).toFixed(2);
      const ry = (px * 7).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

function renderProjects(scene, activeFilter = "all") {
  const grid = document.getElementById("projects-grid");
  const filtered =
    activeFilter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === activeFilter);

  grid.innerHTML = filtered
    .map(
      (project) => `
      <article class="glass-card tilt-card project-card" data-tilt data-shape-hint="${project.shapeHint}">
        <div>
          <div class="project-top">
            <span class="project-cat">${project.categoryLabel}</span>
            <span class="project-year">${project.year}</span>
          </div>
          <h3 class="project-title">${project.title}</h3>
          <p class="project-summary">${project.summary}</p>
        </div>
        <div class="project-footer">
          <div class="project-tech">
            ${project.tech.map((t) => `<span class="tech-pill">${t}</span>`).join("")}
          </div>
          <button type="button" class="project-inspect-btn" data-project-id="${project.id}">
            Inspect 3D
          </button>
        </div>
      </article>
    `
    )
    .join("");

  attachTiltEffect(grid);

  grid.querySelectorAll(".project-inspect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const project = PROJECTS.find((p) => p.id === btn.dataset.projectId);
      if (!project) return;
      openProjectModal(project);
      // Morph the 3D background centerpiece to match the inspected project
      scene.setShape(project.shapeHint);
      document.querySelectorAll("[data-shape]").forEach((hudBtn) => {
        hudBtn.classList.toggle("active", hudBtn.dataset.shape === project.shapeHint);
      });
    });
  });
}

function initProjectFilters(scene) {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProjects(scene, btn.dataset.filter);
    });
  });
}

function renderSkills() {
  const grid = document.getElementById("skills-grid");
  grid.innerHTML = SKILL_CLUSTERS.map(
    (cluster) => `
    <article class="glass-card tilt-card skill-card" data-tilt>
      <span class="skill-code">${cluster.code}</span>
      <h3>${cluster.title}</h3>
      <p>${cluster.description}</p>
      <div class="skill-bars">
        ${cluster.items
          .map(
            (item) => `
          <div>
            <div class="skill-item-head">
              <span>${item.name}</span>
              <span class="mono">${item.level}%</span>
            </div>
            <div class="skill-track">
              <div class="skill-fill" style="width: ${item.level}%"></div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </article>
  `
  ).join("");

  attachTiltEffect(grid);
}

function openProjectModal(project) {
  const modal = document.getElementById("project-modal");
  document.getElementById("modal-category").textContent = `${project.categoryLabel} • ${project.year}`;
  document.getElementById("modal-title").textContent = project.title;
  document.getElementById("modal-summary").textContent = project.summary;
  document.getElementById("modal-highlights").innerHTML = project.highlights
    .map((h) => `<div class="modal-highlight-item">${h}</div>`)
    .join("");
  document.getElementById("modal-tech").innerHTML = project.tech
    .map((t) => `<span class="tag">${t}</span>`)
    .join("");

  modal.hidden = false;
}

function initModal() {
  const modal = document.getElementById("project-modal");
  const closeBtn = document.getElementById("modal-close");

  const closeModal = () => {
    modal.hidden = true;
  };

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

function initContactActions() {
  // Copy buttons for Phone and Email
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.label || "Value";
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied: ${value}`);
      } catch {
        showToast(`${label}: ${value}`);
      }
    });
  });

  // Live WhatsApp composer URL updater
  const waInput = document.getElementById("wa-message-input");
  const waLaunchBtn = document.getElementById("wa-launch-btn");

  const syncWaUrl = () => {
    const text =
      waInput.value.trim() || "Hi Yarra Upendra, I saw your 3D portfolio and would like to connect!";
    waLaunchBtn.href = `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(text)}`;
  };

  waInput.addEventListener("input", syncWaUrl);
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      waInput.value = chip.dataset.preset;
      syncWaUrl();
    });
  });
  syncWaUrl();
}

function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");

  btn.addEventListener("click", () => {
    const nextOpen = drawer.hidden;
    drawer.hidden = !nextOpen;
    btn.setAttribute("aria-expanded", String(nextOpen));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    });
  });
}

function initScrollSync(scene) {
  const update = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scene.setScrollProgress(window.scrollY / maxScroll);
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function bootstrap() {
  const canvas = document.getElementById("webgl-canvas");
  const hudRotation = document.getElementById("hud-rotation");
  let lastHudTime = 0;

  const scene = new PortfolioScene(canvas, (degX, degY) => {
    const now = performance.now();
    if (now - lastHudTime > 80) {
      lastHudTime = now;
      hudRotation.textContent = `ROT ${String(degX).padStart(3, " ")}° / ${String(degY).padStart(3, " ")}°`;
    }
  });

  initThemeSystem(scene);
  initHudControls(scene);
  renderProjects(scene, "all");
  initProjectFilters(scene);
  renderSkills();
  attachTiltEffect(document);
  initModal();
  initContactActions();
  initMobileMenu();
  initScrollSync(scene);
}

bootstrap();
