import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";

import {
  initScroll,
  runLoader,
  initHero,
  initTicker,
  initStretch,
  initVelocityTitles,
  initStack,
  initClub,
  initWeeks,
  initProgress,
  initNav,
  initCursor,
  reveal,
  ScrollTrigger,
} from "./motion.js";
import { renderPrograms, initClock, initTimetable, initQuiz, renderCoaches, initPlans, initFaq, initTrial } from "./features.js";

// Content first, so the page is complete even before any animation runs.
renderPrograms();
renderCoaches();
initClock();
const timetable = initTimetable();
initQuiz(timetable);
initPlans();
initFaq();
initTrial();

initScroll();
initNav();
initCursor();
initProgress();

runLoader().then(() => {
  initHero();
  initTicker();
  initStretch();
  initVelocityTitles();
  initStack();
  initClub();
  initWeeks();
  reveal(".manifesto__text", ".manifesto__grid");
  reveal(".coach", ".js-coaches");
  reveal(".plan", ".js-plans");
  reveal(".faq__item", ".js-faq");
  reveal(".tt__days, .tt__filters", ".tt__days");
  reveal(".finder__box", ".finder");
  reveal(".trial__form > *", ".trial__form");
  ScrollTrigger.refresh();
});

window.addEventListener("load", () => ScrollTrigger.refresh());

// Lazy images: fade them in when they land, stop the placeholder shimmer,
// and re-measure scroll positions in case the page height changed.
let refreshTimer;
document.querySelectorAll("main img").forEach((im) => {
  const frame = im.closest(".pcard__media, .zone, .coach__face, .tilt-img, .result__card");
  const done = () => {
    im.classList.remove("is-pending");
    im.classList.add("is-ready");
    if (frame) frame.style.animation = "none";
  };
  if (im.complete && im.naturalWidth) return done();
  im.classList.add("is-pending");
  im.addEventListener("load", () => {
    done();
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250);
  }, { once: true });
  im.addEventListener("error", done, { once: true });
});
