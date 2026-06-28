const SPOTLIGHT_R = 260;

const canvas = document.querySelector(".reveal-canvas");
const revealLayer = document.querySelector(".hero-reveal-layer");
const mobileToggle = document.querySelector(".mobile-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const mobileLinks = document.querySelectorAll(".mobile-menu a");

let rafId = 0;
let target = { x: -999, y: -999 };
let current = { x: -999, y: -999 };

const setCanvasSize = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
};

const applyMask = (x, y) => {
  const maskUrl = `radial-gradient(circle ${SPOTLIGHT_R}px at ${x}px ${y}px, rgba(255,255,255,1) 0%, rgba(255,255,255,1) 40%, rgba(255,255,255,0.75) 60%, rgba(255,255,255,0.4) 75%, rgba(255,255,255,0.12) 88%, rgba(255,255,255,0) 100%)`;
  revealLayer.style.setProperty("mask-image", maskUrl);
  revealLayer.style.setProperty("-webkit-mask-image", maskUrl);
};

const settleMask = () => {
  current.x += (target.x - current.x) * 0.18;
  current.y += (target.y - current.y) * 0.18;
  applyMask(current.x, current.y);

  if (Math.abs(target.x - current.x) > 0.5 || Math.abs(target.y - current.y) > 0.5) {
    rafId = requestAnimationFrame(settleMask);
  } else {
    current = { ...target };
    rafId = 0;
  }
};

const handlePointerMove = (event) => {
  target = { x: event.clientX, y: event.clientY };
  if (!rafId) {
    rafId = requestAnimationFrame(settleMask);
  }
};

const openMenu = (open) => {
  mobileToggle.setAttribute("aria-expanded", String(open));
  mobileMenu.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
};

mobileToggle.addEventListener("click", () => {
  const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
  openMenu(!expanded);
});

mobileLinks.forEach((link) => {
  link.addEventListener("click", () => openMenu(false));
});

window.addEventListener("mousemove", handlePointerMove);
window.addEventListener("resize", setCanvasSize);

setCanvasSize();
applyMask(current.x, current.y);

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(rafId);
});
