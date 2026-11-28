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

// Lazy images can change the page height late (mostly on phones): re-measure once they land.
let refreshTimer;
document.querySelectorAll("img").forEach((im) => {
  if (im.complete) return;
  im.addEventListener("load", () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250);
  }, { once: true });
});
