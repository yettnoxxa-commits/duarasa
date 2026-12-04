document.documentElement.classList.remove("no-js");

const root = document.documentElement;
const loadingScreen = document.querySelector(".loading-screen");
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll(".nav-links a");
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const typingText = document.querySelector("#typing-text");
const siteHeader = document.querySelector(".site-header");
const scrollProgressBar = document.querySelector(".scroll-progress-bar");

if (loadingScreen) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("is-loading");
  window.setTimeout(() => {
    loadingScreen.classList.add("is-hidden");
    loadingScreen.setAttribute("aria-hidden", "true");
    root.classList.remove("is-loading");
    window.setTimeout(() => loadingScreen.remove(), 600);
  }, prefersReducedMotion ? 0 : 1350);
}

let scrollUpdatePending = false;
function updateScrollChrome() {
  const scrollTop = window.scrollY || root.scrollTop;
  const scrollableHeight = root.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? Math.min(scrollTop / scrollableHeight, 1) : 0;
  scrollProgressBar.style.transform = `scaleX(${progress})`;
  siteHeader.classList.toggle("is-scrolled", scrollTop > 8);
  scrollUpdatePending = false;
}

function requestScrollChromeUpdate() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  window.requestAnimationFrame(updateScrollChrome);
}

window.addEventListener("scroll", requestScrollChromeUpdate, { passive: true });
window.addEventListener("resize", requestScrollChromeUpdate);
updateScrollChrome();

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#101a28" : "#f5f8fc");
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("firza-theme");
} catch (error) {
  console.warn("Preferensi tema tidak dapat dibaca dari penyimpanan lokal.", error);
  savedTheme = null;
}
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
setTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme);

if (typingText) {
  const phrases = ["Web Developer", "UI/UX Designer", "Frontend Enthusiast"];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let phraseIndex = 0;
  let deleting = false;

  function typeNextCharacter() {
    const phrase = phrases[phraseIndex];
    const nextText = deleting
      ? phrase.slice(0, typingText.textContent.length - 1)
      : phrase.slice(0, typingText.textContent.length + 1);
    typingText.textContent = nextText;

    if (!deleting && nextText === phrase) {
      deleting = true;
      window.setTimeout(typeNextCharacter, 1400);
      return;
    }

    if (deleting && nextText.length === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      window.setTimeout(typeNextCharacter, 300);
      return;
    }

    window.setTimeout(typeNextCharacter, deleting ? 45 : 85);
  }

  if (prefersReducedMotion) {
    typingText.textContent = phrases[0];
  } else {
    typingText.textContent = "";
    window.setTimeout(typeNextCharacter, 350);
  }
}

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  try {
    localStorage.setItem("firza-theme", nextTheme);
  } catch (error) {
    console.warn("Preferensi tema tidak dapat disimpan di penyimpanan lokal.", error);
  }
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Buka menu navigasi" : "Tutup menu navigasi");
  navPanel.classList.toggle("is-open", !isExpanded);
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
      if (window.location.hash !== link.hash) {
        window.history.pushState(null, "", link.hash);
      }
    }
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka menu navigasi");
    navPanel.classList.remove("is-open");
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    projectCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  });
});

if ("IntersectionObserver" in window) {
  const revealGroups = new Map();
  document.querySelectorAll(".reveal").forEach((element) => {
    const group = element.closest("[data-reveal-group]") || element.parentElement;
    const siblings = revealGroups.get(group) || [];
    siblings.push(element);
    revealGroups.set(group, siblings);
  });
  revealGroups.forEach((siblings) => {
    siblings.forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${index * 100}ms`);
    });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const values = new FormData(contactForm);
  const subject = `Pesan portofolio dari ${values.get("name")}`;
  const body = `${values.get("message")}\n\nDari: ${values.get("name")}\nEmail: ${values.get("email")}`;
  const recipient = "firzamirawi3@gmail.com";
  formStatus.textContent = "Aplikasi email akan dibuka untuk mengirim pesan Anda.";
  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
