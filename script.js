const EMAIL_TO = "hello@example.com";

const body = document.body;
const nav = document.querySelector(".nav");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const sortButtons = Array.from(document.querySelectorAll("[data-sort]"));
const projectGrid = document.querySelector("#project-grid");
const projectCards = Array.from(document.querySelectorAll(".project-card"));
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const setPressed = (buttons, activeButton) => {
  buttons.forEach((button) => {
    const active = button === activeButton;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
};

const activeValue = (selector, fallback) => {
  const active = document.querySelector(`${selector}.is-active`);
  return active ? active.dataset[selector.replace("[data-", "").replace("]", "")] : fallback;
};

const applyProjectView = () => {
  const currentFilter = document.querySelector("[data-filter].is-active")?.dataset.filter || "all";
  const currentSort = document.querySelector("[data-sort].is-active")?.dataset.sort || "mixed";

  const sorted = [...projectCards].sort((a, b) => {
    if (currentSort === "recent") {
      return b.dataset.date.localeCompare(a.dataset.date);
    }

    if (currentSort === "impact") {
      return Number(b.dataset.impact) - Number(a.dataset.impact);
    }

    const aFeatured = a.dataset.kind.includes("featured") ? 1 : 0;
    const bFeatured = b.dataset.kind.includes("featured") ? 1 : 0;
    return bFeatured - aFeatured || Number(b.dataset.impact) - Number(a.dataset.impact);
  });

  sorted.forEach((card) => {
    const match = currentFilter === "all" || card.dataset.kind.split(" ").includes(currentFilter);
    card.classList.toggle("is-hidden", !match);
    projectGrid.appendChild(card);
  });
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setPressed(filterButtons, button);
    applyProjectView();
  });
});

sortButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setPressed(sortButtons, button);
    applyProjectView();
  });
});

navToggle.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!expanded));
  navMenu.classList.toggle("is-open", !expanded);
  body.classList.toggle("is-menu-open", !expanded);
});

navMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navToggle.setAttribute("aria-expanded", "false");
    navMenu.classList.remove("is-open");
    body.classList.remove("is-menu-open");
  }
});

window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 12);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = formData.get("name") || "";
  const email = formData.get("email") || "";
  const message = formData.get("message") || "";
  const subject = encodeURIComponent(`Website inquiry from ${name}`);
  const bodyText = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

  window.location.href = `mailto:${EMAIL_TO}?subject=${subject}&body=${bodyText}`;
  formStatus.textContent = "已为你打开邮箱客户端。";
});

const canvas = document.querySelector("#motion-field");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let particles = [];
let pointer = { x: 0, y: 0, active: false };

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const resizeCanvas = () => {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(120, Math.max(54, Math.floor((width * height) / 14000)));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.42,
    vy: (Math.random() - 0.5) * 0.42,
    size: 1 + Math.random() * 2.4,
    hue: index % 4,
  }));
};

const colorFor = (hue, alpha) => {
  const colors = [
    `rgba(125, 240, 207, ${alpha})`,
    `rgba(255, 122, 95, ${alpha})`,
    `rgba(242, 208, 102, ${alpha})`,
    `rgba(125, 183, 255, ${alpha})`,
  ];
  return colors[hue % colors.length];
};

const drawCanvas = () => {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, width, height);

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (pointer.active) {
      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 170 && distance > 1) {
        const force = (170 - distance) / 170;
        particle.x += (dx / distance) * force * 1.4;
        particle.y += (dy / distance) * force * 1.4;
      }
    }

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = height + 20;
    if (particle.y > height + 20) particle.y = -20;

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 112) {
        ctx.strokeStyle = colorFor(particle.hue, 0.11 * (1 - distance / 112));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(other.x, other.y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = colorFor(particle.hue, 0.58);
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  if (!prefersReducedMotion) {
    requestAnimationFrame(drawCanvas);
  }
};

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY, active: true };
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

resizeCanvas();
drawCanvas();
applyProjectView();
