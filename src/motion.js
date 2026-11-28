import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export let lenis = null;
const wdth = (v) => `"wdth" ${v}`;

/* Smooth scroll for mouse/trackpad only; phones keep native momentum scrolling */
export function initScroll() {
  if (!reduced && finePointer) {
    lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const el = id === "#top" ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToEl(el);
  });
}

export function scrollToEl(el) {
  const y = el === document.body ? 0 : el.getBoundingClientRect().top + window.scrollY - 60;
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
}

/* Loader: the word stretches open while the bar fills; never deadlocks */
export function runLoader() {
  const loader = document.querySelector(".loader");
  const word = document.querySelector(".js-loader-word");
  const num = document.querySelector(".js-loader-num");
  const bar = document.querySelector(".js-loader-bar");
  document.body.classList.add("is-loading");
  const finish = () => {
    document.body.classList.remove("is-loading");
    loader.remove();
  };
  if (reduced) {
    finish();
    return Promise.resolve();
  }
  const hero = document.querySelector(".hero__photo");
  const heroReady = hero.complete ? Promise.resolve() : new Promise((r) => hero.addEventListener("load", r, { once: true }));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();

  return new Promise((resolve) => {
    let ready = false;
    let waiting = false;
    const s = { p: 0 };
    const tl = gsap.timeline({ onComplete: () => { finish(); resolve(); } });
    tl.to(s, {
      p: 1,
      duration: 1.5,
      ease: "power3.inOut",
      onUpdate: () => {
        num.textContent = String(Math.round(s.p * 100)).padStart(2, "0");
        bar.style.transform = `scaleX(${s.p})`;
        word.style.fontVariationSettings = wdth(62 + s.p * 63);
      },
    });
    tl.add(() => {
      if (!ready) {
        waiting = true;
        tl.pause();
      }
    });
    tl.to(loader, { yPercent: -100, duration: 0.9, ease: "expo.inOut" });
    tl.add(heroIntro, "-=0.45");
    const go = () => {
      if (ready) return;
      ready = true;
      if (waiting) tl.resume();
    };
    Promise.all([heroReady, fonts]).then(go);
    setTimeout(go, 6000);
  });
}

function heroIntro() {
  gsap.from(".js-hero-word b", { yPercent: 100, autoAlpha: 0, duration: 1.1, stagger: 0.06, ease: "expo.out" });
  gsap.from(".hero__photo", { scale: 1.25, duration: 2, ease: "expo.out" });
  gsap.from(".nav", { yPercent: -100, duration: 1, ease: "expo.out", delay: 0.3 });
}

/* Hero: pin, then fly through the letter I until the photo fills the screen */
export function initHero() {
  const mask = document.querySelector(".js-hero-mask");
  const letterI = document.querySelectorAll(".js-hero-word b")[1];
  if (reduced) {
    gsap.set(".hero__copy", { autoAlpha: 1 });
    return;
  }
  const origin = () => {
    const m = mask.getBoundingClientRect();
    const r = letterI.getBoundingClientRect();
    const x = ((r.left + r.width / 2 - m.left) / m.width) * 100;
    const y = ((r.top + r.height * 0.55 - m.top) / m.height) * 100;
    return `${x}% ${y}%`;
  };
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "+=140%",
      pin: ".hero__stage",
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.to(".js-hero-hint", { autoAlpha: 0, duration: 0.1 }, 0)
    .fromTo(mask, { scale: 1, transformOrigin: origin }, { scale: 60, transformOrigin: origin, duration: 0.7, ease: "power2.in" }, 0)
    .to(mask, { autoAlpha: 0, duration: 0.12 }, 0.6)
    .to(".hero__shade", { opacity: 1, duration: 0.2 }, 0.62)
    .fromTo(".hero__copy", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.7)
    .to(".hero__facts", { opacity: 1, duration: 0.2 }, 0.8);
}

/* Ticker rows: direction follows the scroll direction, speed follows velocity */
export function initTicker() {
  if (reduced) return;
  const rows = [...document.querySelectorAll(".js-ticker")].map((row) => {
    const dir = Number(row.dataset.dir);
    gsap.set(row, { xPercent: dir > 0 ? -50 : 0 });
    return gsap.to(row, { xPercent: dir > 0 ? 0 : -50, duration: 30, ease: "none", repeat: -1 });
  });
  let dirSign = 1;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      if (self.direction !== dirSign) dirSign = self.direction;
      const v = Math.min(Math.abs(self.getVelocity()) / 400, 6);
      rows.forEach((t) => {
        gsap.to(t, { timeScale: dirSign * (1 + v), duration: 0.25, overwrite: true });
        gsap.to(t, { timeScale: dirSign, duration: 1, delay: 0.25, ease: "power2.out" });
      });
    },
  });
  gsap.utils.toArray(".js-ticker").forEach((row) => {
    gsap.fromTo(row, { skewX: 0 }, {
      skewX: -6,
      ease: "none",
      scrollTrigger: { trigger: ".ticker", start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

/* Big lines stretch from narrow to exactly the width of their column */
export function initStretch() {
  const lines = gsap.utils.toArray(".js-stretch");
  const fit = (el) => {
    const parent = el.parentElement.getBoundingClientRect().width;
    el.style.display = "inline-block";
    let lo = 62, hi = 125;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      el.style.fontVariationSettings = wdth(mid);
      if (el.getBoundingClientRect().width <= parent) lo = mid;
      else hi = mid;
    }
    el.style.display = "";
    el.dataset.fit = String(Math.floor(lo));
  };
  const measure = () => lines.forEach(fit);
  measure();
  if (reduced) {
    lines.forEach((el) => (el.style.fontVariationSettings = wdth(el.dataset.fit)));
    return;
  }
  lines.forEach((el) => {
    const s = { v: 62 };
    el.style.fontVariationSettings = wdth(62);
    gsap.to(s, {
      v: () => Number(el.dataset.fit),
      ease: "power2.out",
      onUpdate: () => (el.style.fontVariationSettings = wdth(s.v)),
      scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.5, invalidateOnRefresh: true },
    });
    gsap.from(el, { autoAlpha: 0, y: 40, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 95%", once: true } });
  });
  ScrollTrigger.addEventListener("refreshInit", measure);
}

/* Section titles squash and lean with scroll speed */
export function initVelocityTitles() {
  const titles = gsap.utils.toArray(".js-vel");
  titles.forEach((t) => {
    gsap.from(t, { autoAlpha: 0, y: 60, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 90%", once: true } });
  });
  if (reduced) return;
  const state = { v: 0 };
  const apply = () => {
    titles.forEach((t) => (t.style.fontVariationSettings = wdth(72 - Math.abs(state.v) * 10)));
    gsap.set(titles, { skewX: -state.v * 8 });
  };
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2500);
      gsap.to(state, { v: Math.abs(v) * Math.sign(v || 1), duration: 0.3, overwrite: true, onUpdate: apply });
      gsap.to(state, { v: 0, duration: 0.8, delay: 0.3, ease: "power3.out", onUpdate: apply });
    },
  });
}

/* Program cards stack: each card shrinks and dims as the next one slides over it */
export function initStack() {
  const cards = gsap.utils.toArray(".pcard");
  cards.forEach((card, i) => {
    const img = card.querySelector("img");
    if (!reduced) {
      gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 20%", scrub: true } });
      gsap.from(card.querySelectorAll(".pcard__body > *"), {
        autoAlpha: 0,
        y: 30,
        stagger: 0.06,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: card, start: "top 75%", once: true },
      });
    }
    const next = cards[i + 1];
    if (!next || reduced) return;
    // Dim only while the next card is actually sliding over this one.
    gsap.to(card, {
      scale: 0.92,
      filter: "brightness(0.6)",
      ease: "none",
      scrollTrigger: { trigger: next, start: "top 72%", end: "top 15%", scrub: true },
    });
  });
}

/* Club zones tilt up out of the floor */
export function initClub() {
  if (reduced) return;
  gsap.utils.toArray(".zone").forEach((z) => {
    gsap.fromTo(z, { rotateX: 32, y: 80, autoAlpha: 0.2 }, {
      rotateX: 0,
      y: 0,
      autoAlpha: 1,
      ease: "power2.out",
      scrollTrigger: { trigger: z, start: "top 98%", end: "top 55%", scrub: 0.6 },
    });
    gsap.fromTo(z.querySelector("img"), { yPercent: -6 }, {
      yPercent: 6,
      ease: "none",
      scrollTrigger: { trigger: z, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
  gsap.fromTo(".tilt-img", { rotate: -4, scale: 0.85 }, { rotate: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".tilt-img", start: "top bottom", end: "center 55%", scrub: true } });
}

/* First-month rail fills as you read */
export function initWeeks() {
  const fill = document.querySelector(".js-weeks-fill");
  const horizontal = window.matchMedia("(min-width: 900px)");
  if (reduced) {
    fill.style.transform = "none";
    return;
  }
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".weeks__wrap", start: "top 75%", end: "bottom 60%", scrub: true } });
  });
  mm.add("(max-width: 899px)", () => {
    gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".weeks__wrap", start: "top 70%", end: "bottom 55%", scrub: true } });
  });
  gsap.utils.toArray(".weeks__list li").forEach((li, i) => {
    gsap.from(li, {
      autoAlpha: 0,
      y: 40,
      duration: 1,
      delay: horizontal.matches ? i * 0.12 : 0,
      ease: "expo.out",
      scrollTrigger: { trigger: horizontal.matches ? ".weeks__list" : li, start: "top 85%", once: true },
    });
  });
}

/* Small reveals used across the page */
export function reveal(targets, trigger, opts = {}) {
  if (reduced) return;
  gsap.from(targets, {
    autoAlpha: 0,
    y: 40,
    duration: 1,
    stagger: 0.07,
    ease: "expo.out",
    ...opts,
    scrollTrigger: { trigger: trigger || targets, start: "top 88%", once: true },
  });
}

/* Top progress bar */
export function initProgress() {
  const bar = document.querySelector(".js-progress");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => (bar.style.transform = `scaleX(${self.progress})`),
  });
}

/* Nav: solid after the hero, hides while scrolling down, active links */
export function initNav() {
  const nav = document.querySelector(".nav");
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle("is-solid", y > 80);
      nav.classList.toggle("is-hidden", y > last && y > 400 && !document.body.classList.contains("menu-open"));
      last = y;
    },
  });
  document.querySelectorAll(".nav__links a").forEach((a) => {
    const sec = document.querySelector(a.getAttribute("href"));
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%", onToggle: (s) => a.classList.toggle("is-active", s.isActive) });
  });

  const burger = document.querySelector(".js-burger");
  const menu = document.getElementById("menu");
  const close = () => {
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    menu.hidden = true;
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
    lenis?.start();
  };
  burger.addEventListener("click", () => {
    if (burger.getAttribute("aria-expanded") === "true") return close();
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    menu.hidden = false;
    document.body.classList.add("menu-open");
    document.body.style.overflow = "hidden";
    lenis?.stop();
    if (!reduced) gsap.from(menu.children, { yPercent: 60, autoAlpha: 0, stagger: 0.05, duration: 0.7, ease: "expo.out" });
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      close();
      burger.focus();
    }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => e.matches && close());
}

/* Difference-blend cursor and magnetic buttons, mouse only */
export function initCursor() {
  if (!finePointer || reduced) return;
  const c = document.querySelector(".cursor");
  const x = gsap.quickTo(c, "x", { duration: 0.3, ease: "power3" });
  const y = gsap.quickTo(c, "y", { duration: 0.3, ease: "power3" });
  window.addEventListener("pointermove", (e) => {
    c.style.opacity = 1;
    x(e.clientX);
    y(e.clientY);
  });
  document.addEventListener("pointerover", (e) => {
    c.classList.toggle("is-big", Boolean(e.target.closest("a, button, select, input, .zone")));
  });
  document.addEventListener("pointerleave", () => (c.style.opacity = 0));
  document.querySelectorAll(".magnetic").forEach((btn) => {
    const mx = gsap.quickTo(btn, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const my = gsap.quickTo(btn, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3);
      my((e.clientY - r.top - r.height / 2) * 0.4);
    });
    btn.addEventListener("pointerleave", () => {
      mx(0);
      my(0);
    });
  });
}

export { gsap, ScrollTrigger };
