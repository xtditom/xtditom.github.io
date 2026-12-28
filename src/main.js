/**
 * XTDITOM OS v2.0 — Main Entry Point
 * Orchestrates: Three.js 3D scene, GSAP animations, Lenis smooth scroll,
 * terminal CLI, theme toggling, contact form, and custom cursor.
 */
import "./styles/index.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { loadContributionChart } from "./ui/ContributionChart.js";
import { Terminal } from "./ui/Terminal.js";
import { saveTheme, hasSavedTheme } from "./ui/theme.js";
import { getAge, getYear, articleFor } from "./ui/profile.js";

gsap.registerPlugin(ScrollTrigger);

const BACKGROUND_DELAY_MS = 5000;
const BACKGROUND_FADE_MS = 1000;

// ═══════════════════════════════════════════════════════════════
// DETECT WEBGL + DEVICE CAPABILITIES
// ═══════════════════════════════════════════════════════════════
const isDesktop = window.matchMedia(
  "(hover: hover) and (min-width: 768px)",
).matches;
const hasWebGL = (() => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
})();

// ═══════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  window.scrollTo(0, 0);
  document.body.style.overflow = "hidden";

  // The HTML holds today's values; these keep them current
  const fill = (selector, value) =>
    document.querySelectorAll(selector).forEach((el) => (el.textContent = value));
  fill("[data-age]", getAge());
  fill("[data-age-article]", articleFor(getAge()));
  fill("[data-year]", getYear());

  const contributionChart = document.querySelector(".tech__github-chart");
  if (contributionChart) {
    loadContributionChart(contributionChart).then((loaded) => {
      if (loaded) ScrollTrigger.refresh(true);
    });
  }

  // ─── THREE.JS SCENE (Desktop + WebGL only) ───
  // Loaded on demand, so phones never download the 3D library
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scene = null;
  const sceneReady =
    isDesktop && hasWebGL ? createScene().catch(() => {}) : Promise.resolve();

  async function createScene() {
    const canvas = document.getElementById("webgl-canvas");
    if (!canvas) return;
    const [{ SceneManager }, { CyberGrid }, { RisingMotes }] = await Promise.all([
      import("./scene/SceneManager.js"),
      import("./objects/CyberGrid.js"),
      import("./objects/RisingMotes.js"),
    ]);
    scene = new SceneManager(canvas, reducedMotion);
    const isDark = document.documentElement.classList.contains("dark");

    const grid = new CyberGrid(reducedMotion);
    grid.setTheme(isDark);
    scene.addObject(grid);

    if (!reducedMotion) {
      const motes = new RisingMotes(
        scene.camera, BACKGROUND_FADE_MS / 1000, scene.renderer.getPixelRatio(),
      );
      motes.setTheme(isDark);
      scene.addObject(motes);
    }
    scene.setScrollProgress(lenis.progress || 0);
  }

  function animateBackground() {
    scene.update();
    requestAnimationFrame(animateBackground);
  }

  function revealBackground() {
    sceneReady.then(() => {
      if (scene) {
        scene.timer.reset();
        animateBackground();
      }
      const page = document.documentElement;
      page.style.setProperty("--background-fade-duration", `${BACKGROUND_FADE_MS}ms`);
      page.classList.add("background-visible");
    });
  }

  // ─── LENIS SMOOTH SCROLL ───
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !reducedMotion,
    // The terminal and message box keep the wheel only while they can still
    // scroll that way. Otherwise Lenis moves the page, so it stays smooth.
    virtualScroll: ({ deltaY, event }) => {
      const box =
        event.type === "wheel" && event.target.closest("#cli-output, #message");
      if (!box) return true;
      return deltaY < 0
        ? box.scrollTop < 1
        : box.scrollTop + box.clientHeight > box.scrollHeight - 1;
    },
  });
  lenis.stop();

  const scrollToSection = (target) =>
    lenis.scrollTo(target, {
      offset: -80, // Account for nav height
      duration: 1.6,
      immediate: reducedMotion,
    });

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Scroll progress for 3D scene + progress bar
  const progressFill = document.querySelector(".scroll-progress__fill");
  lenis.on("scroll", ({ progress }) => {
    if (scene) scene.setScrollProgress(progress);
    if (progressFill) progressFill.style.width = `${progress * 100}%`;
  });

  // ─── SMOOTH SCROLL ANCHOR LINKS ───
  // Intercept all anchor links and use Lenis for smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        // The skip link moves keyboard focus as well as the page
        if (anchor.classList.contains("skip-link")) target.focus({ preventScroll: true });
        scrollToSection(target);
      }
    });
  });

  // ─── PRELOADER / BOOT SEQUENCE ───
  const preloader = document.getElementById("preloader");
  const preloaderSteps = document.querySelectorAll("[data-preloader-step]");
  const progressBar = document.getElementById("preloader-bar");
  const progressWrap = document.querySelector(".preloader__progress");

  function finishBoot() {
    preloader.style.display = "none";
    document.body.style.overflow = "";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    window.setTimeout(revealBackground, Math.max(0, BACKGROUND_DELAY_MS - performance.now()));
    lenis.start();
    animateHero();
  }

  function playBootSequence() {
    const bootTl = gsap.timeline({
      onComplete: () => {
        gsap.to(preloader, {
          yPercent: -100,
          duration: 0.5,
          ease: "power4.inOut",
          onComplete: finishBoot,
        });
      },
    });

    // Animate boot text lines
    bootTl
      .to(preloaderSteps, {
        opacity: 1,
        duration: 0.04,
        stagger: 0.07,
        ease: "none",
      })
      .to(progressWrap, { opacity: 1, duration: 0.1 }, "-=0.2")
      .to(
        progressBar,
        { width: "100%", duration: 0.5, ease: "power2.inOut" },
        "-=0.1",
      )
      // Hold the finished screen long enough to be read
      .to({}, { duration: 0.28 });
  }

  if (reducedMotion) finishBoot();
  else playBootSequence();

  // ─── HERO REVEAL ───
  function animateHero() {
    if (!reducedMotion) {
      gsap.set(".hero__name-highlight, .section__title-highlight", { "--highlight-progress": "0%" });
      gsap.to(".hero__name-highlight", {
        "--highlight-progress": "100%",
        duration: 0.85,
        delay: 0.35,
        ease: "power2.inOut",
      });
    }

    gsap.set(".section--hero [data-scroll-reveal]", {
      y: 0,
      opacity: 1,
    });

    // Hero content — stagger each child element one by one
    const heroItems = document.querySelectorAll(
      ".hero__greeting, .hero__name, .hero__tagline, .hero__bio",
    );
    if (heroItems.length) {
      gsap.set(heroItems, { y: reducedMotion ? 0 : 40, opacity: 0 });
      gsap.to(heroItems, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
      });
    }

    // Set up scroll-triggered reveals for other sections
    const slideDistance = reducedMotion ? 0 : Math.min(120, window.innerWidth * 0.11);
    document
      .querySelectorAll(".section:not(.section--hero) [data-scroll-reveal]")
      .forEach((el) => {
        const side = el.dataset.scrollReveal;
        const fromSide = side === "left" || side === "right";
        gsap.set(el, fromSide
          ? { opacity: 0, "--scroll-reveal-x": `${side === "left" ? -slideDistance : slideDistance}px` }
          : { opacity: 0, y: reducedMotion ? 0 : 40 });

        const reveal = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            once: true,
            toggleActions: "play none none none",
          },
        });
        reveal.to(el, {
          ...(fromSide ? { "--scroll-reveal-x": "0px" } : { y: 0 }),
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
        });
        const highlight = el.querySelector(".section__title-highlight");
        if (highlight && !reducedMotion) {
          reveal.to(highlight, {
            "--highlight-progress": "100%",
            duration: 0.85,
            ease: "power2.inOut",
          }, 0.18);
        }
      });

    // Terminal entrance animation
    const terminalEl = document.querySelector(".terminal");
    if (terminalEl && !reducedMotion) {
      gsap.fromTo(
        terminalEl,
        {
          scaleY: 0.5,
          scaleX: 0.9,
          rotateX: 15,
          transformOrigin: "top center",
        },
        {
          scrollTrigger: {
            trigger: "#terminal",
            start: "top 75%",
            once: true,
            toggleActions: "play none none none",
          },
          scaleY: 1,
          scaleX: 1,
          rotateX: 0,
          duration: 1.6,
          ease: "expo.out",
        },
      );
    }

    // Tech items batch animation
    ScrollTrigger.batch(".tech__item", {
      start: "top 85%",
      once: true,
      onEnter: (elements) =>
        gsap.to(elements, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform",
        }),
    });

    // Set initial state for tech items
    gsap.set(".tech__item", { opacity: 0, y: reducedMotion ? 0 : 16 });

    // ─── ACTIVE NAV LINK HIGHLIGHTING ───
    setupActiveNav();
  }

  // ─── ACTIVE NAV HIGHLIGHTING ───
  function setupActiveNav() {
    const navLinks = [
      ...document.querySelectorAll(".nav-hud__link[data-section]"),
      document.querySelector(".nav-hud__cta"),
    ];
    const sections = ["#hero", "#featured", "#tech", "#rigs", "#terminal", "#contact"];

    sections.forEach((sectionId, index) => {
      const section = document.querySelector(sectionId);
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top 40%",
        end: "bottom 40%",
        onEnter: () => setActiveLink(index),
        onEnterBack: () => setActiveLink(index),
      });
    });

    function setActiveLink(index) {
      navLinks.forEach((link) => link?.classList.remove("is-active"));
      navLinks[index]?.classList.add("is-active");
    }
  }

  // ─── THEME TOGGLE ───
  const themeBtn = document.getElementById("theme-toggle");
  const iconSun = document.getElementById("icon-sun");
  const iconMoon = document.getElementById("icon-moon");

  if (themeBtn && iconSun && iconMoon) {
    // Set initial icon
    if (document.documentElement.classList.contains("dark")) {
      iconSun.classList.remove("hidden");
    } else {
      iconMoon.classList.remove("hidden");
    }

    themeBtn.addEventListener("click", () => {
      themeBtn.style.pointerEvents = "none";

      const isDark = document.documentElement.classList.contains("dark");
      if (isDark) {
        document.documentElement.classList.remove("dark");
        saveTheme("light");
        iconSun.classList.add("hidden");
        iconMoon.classList.remove("hidden");
      } else {
        document.documentElement.classList.add("dark");
        saveTheme("dark");
        iconMoon.classList.add("hidden");
        iconSun.classList.remove("hidden");
      }

      if (scene) scene.setTheme(!isDark);

      setTimeout(() => {
        themeBtn.style.pointerEvents = "auto";
      }, 300);
    });

    // Listen for terminal theme commands
    window.addEventListener("themechange", (e) => {
      if (scene) scene.setTheme(e.detail.dark);
      if (e.detail.dark) {
        iconSun.classList.remove("hidden");
        iconMoon.classList.add("hidden");
      } else {
        iconSun.classList.add("hidden");
        iconMoon.classList.remove("hidden");
      }
    });
  }

  // OS theme sync
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) => {
      if (!hasSavedTheme()) {
        if (e.matches) {
          document.documentElement.classList.add("dark");
          iconSun?.classList.remove("hidden");
          iconMoon?.classList.add("hidden");
        } else {
          document.documentElement.classList.remove("dark");
          iconSun?.classList.add("hidden");
          iconMoon?.classList.remove("hidden");
        }
        if (scene) scene.setTheme(e.matches);
      }
    });

  // ─── MOBILE MENU ───
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (mobileMenuBtn && mobileMenu) {
    const pageBehind = document.querySelectorAll(".skip-link, #main-content, .footer");
    let isOpen = false;
    const setOpen = (open) => {
      isOpen = open;
      mobileMenuBtn.classList.toggle("is-open", open);
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      mobileMenu.classList.toggle("is-open", open);
      // Only what can be seen takes keyboard focus
      mobileMenu.inert = !open;
      pageBehind.forEach((el) => (el.inert = open));
      document.body.style.overflow = open ? "hidden" : "";
      if (open) lenis.stop();
      else lenis.start();
    };

    mobileMenuBtn.addEventListener("click", () => setOpen(!isOpen));
    // Capture: close and restart scrolling before the anchor handler scrolls
    document
      .querySelectorAll(".mobile-menu__link, .mobile-menu__cta, .nav-hud__logo")
      .forEach((link) =>
        link.addEventListener("click", () => isOpen && setOpen(false), true),
      );
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !isOpen) return;
      setOpen(false);
      mobileMenuBtn.focus();
    });
    // Wide screens have no menu button, so never leave the menu open there
    window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => {
      if (e.matches && isOpen) setOpen(false);
    });
  }

  // ─── FEATURED IMAGE CROSSFADE ───
  const imgContainer = document.getElementById("featured-image-container");
  const img1 = document.getElementById("featured-img-1");
  const img2 = document.getElementById("featured-img-2");

  if (imgContainer && img1 && img2) {
    let showingAlt = false;
    const show = (alt) => {
      showingAlt = alt;
      img1.style.opacity = alt ? "0" : "1";
      img2.style.opacity = alt ? "1" : "0";
      imgContainer.setAttribute("aria-pressed", String(alt));
    };
    const toggle = () => {
      show(!showingAlt);
      // Hide tap hint after first interaction
      const hint = imgContainer.querySelector(".featured__tap-hint");
      if (hint) hint.style.display = "none";
    };

    if (isDesktop) {
      imgContainer.addEventListener("mouseenter", () => show(true));
      imgContainer.addEventListener("mouseleave", () => show(false));
    } else {
      imgContainer.addEventListener("click", toggle);
    }
    imgContainer.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!e.repeat) toggle();
    });
  }

  // ─── CONTACT FORM ───
  const contactForm = document.getElementById("contact-form");
  const formSuccess = document.getElementById("form-success");
  const formError = document.getElementById("form-error");
  const submitBtn = contactForm?.querySelector("button[type='submit']");

  if (contactForm && formSuccess && formError && submitBtn) {
    // The message sits under the button, which may be at the edge of the screen
    const showError = (message) => {
      formError.textContent = message;
      formError.scrollIntoView({ block: "nearest" });
    };

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      formError.textContent = "";
      const originalText = submitBtn.innerText;
      submitBtn.innerText = "Transmitting...";
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.5";

      try {
        const response = await fetch(contactForm.action, {
          method: contactForm.method,
          body: new FormData(contactForm),
          headers: { Accept: "application/json" },
        });
        if (response.ok) {
          contactForm.style.display = "none";
          formSuccess.textContent =
            "[OK] Payload delivered to secure node. Connection terminated.";
          setTimeout(() => {
            formSuccess.textContent = "";
            contactForm.style.display = "";
            contactForm.reset();
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = "";
          }, 3000);
        } else {
          showError("[ERROR] Server rejected the payload.");
          submitBtn.innerText = originalText;
          submitBtn.disabled = false;
          submitBtn.style.opacity = "";
        }
      } catch {
        showError("[ERROR] Network failure.");
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        submitBtn.style.opacity = "";
      }
    });
  }

  // ─── CUSTOM CURSOR (Desktop only) ───
  if (isDesktop) {
    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    // Only now may the system cursor be hidden
    document.documentElement.classList.add("has-custom-cursor");

    let dotX = 0,
      dotY = 0,
      ringX = 0,
      ringY = 0;

    // Nothing to draw until the pointer is known, or after it leaves the window
    const setShown = (shown) => {
      dot.style.visibility = ring.style.visibility = shown ? "" : "hidden";
    };
    setShown(false);
    window.addEventListener("mousemove", (e) => {
      dotX = e.clientX;
      dotY = e.clientY;
      if (dot.style.visibility) {
        ringX = dotX;
        ringY = dotY;
        setShown(true);
      }
    });
    document.documentElement.addEventListener("mouseleave", () => setShown(false));

    const follow = reducedMotion ? 1 : 0.15;
    const cursorLoop = () => {
      ringX += (dotX - ringX) * follow;
      ringY += (dotY - ringY) * follow;
      dot.style.transform = `translate(${dotX - 4}px, ${dotY - 4}px)`;
      ring.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();

    // Hover detection
    const hoverTargets =
      "a, button, input, textarea, .tech__item, .featured__image-container, .magnetic-btn";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.add("is-hovering");
        ring.classList.add("is-hovering");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.remove("is-hovering");
        ring.classList.remove("is-hovering");
      }
    });
  }

  // ─── MAGNETIC BUTTONS ───
  if (isDesktop && !reducedMotion) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", {
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      });
      const yTo = gsap.quickTo(btn, "y", {
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      });

      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        xTo((e.clientX - rect.left - rect.width / 2) * 0.4);
        yTo((e.clientY - rect.top - rect.height / 2) * 0.4);
      });
      btn.addEventListener("mouseleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  // ─── HIDE LINK PREVIEW IN BROWSER STATUSBAR ───
  // Remove href while the pointer is over a link so the browser doesn't show
  // the URL preview. A link without href cannot hold focus, so keyboard use
  // always gets it back first.
  const hiddenLinks = new Set();
  const restoreHref = (link) => {
    if (!hiddenLinks.delete(link)) return;
    link.setAttribute("href", link.dataset.href);
    delete link.dataset.href;
  };

  // Tab must find every link, including the one resting under the pointer
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Tab") hiddenLinks.forEach(restoreHref);
    },
    true,
  );

  document.querySelectorAll("a[href]").forEach((link) => {
    // Skip anchor links (#section) — they don't show a preview
    if (link.getAttribute("href").startsWith("#")) return;

    link.addEventListener("mouseenter", () => {
      if (link === document.activeElement || hiddenLinks.has(link)) return;
      link.dataset.href = link.getAttribute("href");
      link.removeAttribute("href");
      hiddenLinks.add(link);
    });
    // The address comes back when the pointer leaves, and before a button
    // acts, so middle-click and the right-click menu see a real link
    ["mouseleave", "mousedown", "click"].forEach((type) =>
      link.addEventListener(type, () => restoreHref(link)),
    );
  });

  // ─── NAV: always visible (no hide on scroll) ───

  // ─── TAB VISIBILITY ───
  const originalTitle = document.title;

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      document.title = "XTDITOM";
    } else {
      document.title = originalTitle;
    }
  });

  // ─── TERMINAL INIT ───
  const terminal = new Terminal({ scrollToSection });
  sceneReady.then(() => scene && terminal.setSceneManager(scene));

  // ─── DYNAMIC ACCENT COLORS ON TECH HOVER ───
  const techColors = {
    html: 0xe34c26,
    css: 0x264de4,
    js: 0xf0db4f,
    python: 0xffd43b,
    git: 0xf05032,
    github: 0x8957e5,
    node: 0x339933,
    vscode: 0x007acc,
    cloudflare: 0xf38020,
    photoshop: 0x31a8ff,
    premiere: 0x9999ff,
    ai: 0x00e5ff,
    science: 0x8b5cf6,
    linux: 0xfcc624,
    uiux: 0xff61a6,
    ts: 0x3178c6,
    video: 0xff4d4d,
    custom: 0x00ffaa,
  };

  document.querySelectorAll(".tech__item").forEach((item) => {
    item.addEventListener("mouseenter", () => {
      const tech = item.getAttribute("data-tech");
      if (tech && techColors[tech] !== undefined && scene) {
        scene.setAccentColor(techColors[tech]);
      }
    });
    item.addEventListener("mouseleave", () => {
      if (scene) scene.resetAccentColor();
    });
  });
});
