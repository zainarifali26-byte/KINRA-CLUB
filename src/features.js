import { gsap } from "gsap";
import { PROGRAMS, COACHES, WEEK, PLANS, FAQ, QUIZ, coachName, img } from "./data.js";
import { reduced, finePointer, scrollToEl, ScrollTrigger } from "./motion.js";

const $ = (s, r = document) => r.querySelector(s);
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* storage blocked: keep going in memory */
    }
  },
};
const meter = (n, label = "Intensity") =>
  `<div class="meter">${label}<span>${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span></div>`;

/* ---------- Programs ---------- */
export function renderPrograms() {
  $(".js-stack").innerHTML = PROGRAMS.map(
    (p, i) => `
    <article class="pcard" id="program-${p.id}">
      <div class="pcard__media"><img src="${img(p.img, true)}" srcset="${img(p.img, true)} 640w, ${img(p.img)} 1100w" sizes="(min-width: 900px) 55vw, 92vw" alt="${p.name} training at KINRA" loading="lazy" width="1100" height="1400" /><span class="pcard__num">0${i + 1} / 05</span></div>
      <div class="pcard__body">
        <span class="pcard__tag">${p.tag}</span>
        <h3>${p.name}</h3>
        <p>${p.text}</p>
        ${meter(p.intensity)}
        <ul>${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>
      </div>
    </article>`,
  ).join("");
}

/* ---------- Brooklyn time helpers ---------- */
function nyNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const g = (t) => Number(parts.find((p) => p.type === t).value);
  return { y: g("year"), m: g("month"), d: g("day"), h: g("hour"), min: g("minute") };
}
export function initClock() {
  const el = $(".js-ny-clock");
  const tick = () => {
    const n = nyNow();
    el.textContent = `${String(n.h).padStart(2, "0")}:${String(n.min).padStart(2, "0")}`;
  };
  tick();
  setInterval(tick, 20000);
}

/* ---------- Timetable ---------- */
export function initTimetable() {
  const daysEl = $(".js-days");
  const filtersEl = $(".js-tt-filters");
  const list = $(".js-tt-list");
  const empty = $(".js-tt-empty");
  let booked = store.get("kinra:booked", []);
  const now = nyNow();
  const base = new Date(Date.UTC(now.y, now.m - 1, now.d));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + i);
    return d;
  });
  let dayIndex = 0;
  let filter = "all";

  daysEl.innerHTML = days
    .map((d, i) => {
      const wd = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      return `<button class="day${i === 0 ? " is-on" : ""}" type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${i === 0 ? "Today" : wd}<b>${d.getUTCDate()}</b></button>`;
    })
    .join("");
  const types = [["all", "All"], ...PROGRAMS.map((p) => [p.id === "fight" ? "fight" : p.id, p.name])];
  filtersEl.innerHTML = types
    .map(([id, name]) => `<button class="chip${id === "all" ? " is-on" : ""}" type="button" data-f="${id}" aria-pressed="${id === "all"}">${name}</button>`)
    .join("");

  const spotsFor = (key) => {
    let h = 0;
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 2 + (h % 8);
  };

  const render = () => {
    const d = days[dayIndex];
    const key = d.toISOString().slice(0, 10);
    const classes = (WEEK[d.getUTCDay()] || []).filter(([, c]) => filter === "all" || c.type === filter);
    const nowMin = now.h * 60 + now.min;
    list.innerHTML = classes
      .map(([time, c, coach]) => {
        const id = `${key}-${time}`;
        const [hh, mm] = time.split(":").map(Number);
        const start = hh * 60 + mm;
        const isToday = dayIndex === 0;
        const past = isToday && nowMin >= start + c.len;
        const live = isToday && nowMin >= start && nowMin < start + c.len;
        const isBooked = booked.includes(id);
        const left = spotsFor(id) - (isBooked ? 1 : 0);
        return `<li class="row${past ? " is-past" : ""}">
          <div class="row__time">${time}<small>${c.len} min</small></div>
          <div>
            <div class="row__name">${c.name}${live ? '<span class="row__live">Live</span>' : ""}</div>
            <div class="row__meta">with ${coachName(coach)}</div>
            ${meter(c.level, "")}
          </div>
          <div class="row__spots">${past ? "Finished" : `${left} spots left`}</div>
          <button class="row__book" type="button" data-id="${id}" aria-pressed="${isBooked}" ${past ? "disabled" : ""} aria-label="${isBooked ? "Cancel" : "Book"} ${c.name} at ${time}">${past ? "Done" : isBooked ? "Booked ✓" : "Book"}</button>
        </li>`;
      })
      .join("");
    empty.hidden = classes.length > 0;
    if (!reduced) gsap.from(list.children, { autoAlpha: 0, x: -24, duration: 0.6, stagger: 0.05, ease: "expo.out" });
  };

  daysEl.addEventListener("click", (e) => {
    const b = e.target.closest(".day");
    if (!b) return;
    dayIndex = Number(b.dataset.i);
    daysEl.querySelectorAll(".day").forEach((x) => {
      x.classList.toggle("is-on", x === b);
      x.setAttribute("aria-selected", x === b);
    });
    render();
  });
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    setFilter(b.dataset.f);
  });
  const setFilter = (f) => {
    filter = f;
    filtersEl.querySelectorAll(".chip").forEach((x) => {
      x.classList.toggle("is-on", x.dataset.f === f);
      x.setAttribute("aria-pressed", x.dataset.f === f);
    });
    render();
  };
  list.addEventListener("click", (e) => {
    const b = e.target.closest(".row__book");
    if (!b || b.disabled) return;
    const id = b.dataset.id;
    booked = booked.includes(id) ? booked.filter((x) => x !== id) : [...booked, id];
    store.set("kinra:booked", booked);
    render();
    const again = list.querySelector(`[data-id="${id}"]`);
    if (again) {
      again.focus();
      if (!reduced) gsap.fromTo(again, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });
    }
  });
  render();
  return { setFilter };
}

/* ---------- Program finder ---------- */
export function initQuiz(timetable) {
  const stage = $(".js-quiz");
  const bar = $(".js-q-bar");
  let step = 0;
  const answers = [];

  const swap = (html, after) => {
    const show = () => {
      stage.innerHTML = html;
      after?.();
      if (!reduced) gsap.from(stage.children, { autoAlpha: 0, y: 26, duration: 0.6, stagger: 0.06, ease: "expo.out" });
    };
    if (reduced || !stage.children.length) return show();
    gsap.to(stage.children, { autoAlpha: 0, y: -20, duration: 0.25, stagger: 0.03, onComplete: show });
  };

  const question = () => {
    const q = QUIZ[step];
    bar.style.width = `${(step / QUIZ.length) * 100}%`;
    swap(`<div class="q"><p class="q__step">Question ${step + 1} of ${QUIZ.length}</p><h3>${q.q}</h3><div class="q__opts">${q.a
      .map(([label], i) => `<button class="q__opt" type="button" data-i="${i}">${label}</button>`)
      .join("")}</div></div>`, () => stage.querySelector(".q__opt")?.focus({ preventScroll: true }));
  };

  const result = () => {
    bar.style.width = "100%";
    const p = PROGRAMS.find((x) => x.id === answers[0]);
    const level = answers[1];
    const days = answers[2];
    const pattern = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6] }[days];
    const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const intro = ["Start with the two-week beginner track, then join full classes.", "Jump into classes with scaled options for the first few weeks.", "Go straight into full classes and book a baseline test."][level];
    swap(`<div class="result">
      <div class="result__card">
        <img src="${img(p.img, true)}" alt="" />
        <div class="result__body">
          <small>Your match</small>
          <h3>${p.name}</h3>
          <p>${p.text}</p>
          <div class="result__week" aria-label="Suggested training days">${week
            .map((d, i) => `<span class="${pattern.includes(i + 1) ? "on" : ""}">${d}</span>`)
            .join("")}</div>
        </div>
      </div>
      <div class="result__side">
        <p>${intro} With ${days} day${days > 1 ? "s" : ""} a week, add one Recovery session to stay fresh.</p>
        <div class="result__actions">
          <button class="btn btn--lime js-q-tt" type="button"><span>See ${p.name} classes</span></button>
          <button class="btn btn--ghost js-q-restart" type="button"><span>Start again</span></button>
        </div>
      </div>
    </div>`, () => {
      stage.querySelector(".js-q-tt").addEventListener("click", () => {
        timetable.setFilter(p.id);
        scrollToEl(document.getElementById("timetable"));
      });
      stage.querySelector(".js-q-restart").addEventListener("click", () => {
        step = 0;
        answers.length = 0;
        question();
      });
    });
  };

  stage.addEventListener("click", (e) => {
    const b = e.target.closest(".q__opt");
    if (!b) return;
    answers[step] = QUIZ[step].a[Number(b.dataset.i)][1];
    step++;
    if (step < QUIZ.length) question();
    else result();
  });
  question();
}

/* ---------- Coaches ---------- */
export function renderCoaches() {
  const grid = $(".js-coaches");
  grid.innerHTML = COACHES.map(
    (c) => `
    <article class="coach">
      <div class="coach__inner">
        <div class="coach__face coach__front">
          <img src="${img(c.img, true)}" alt="Portrait for ${c.name}" loading="lazy" width="640" height="853" />
          <span class="coach__hint" aria-hidden="true">↻</span>
          <div class="coach__label"><h3>${c.name}</h3><p>${c.role}</p></div>
        </div>
        <div class="coach__face coach__back">
          <dl>
            <div><dt>Focus</dt><dd>${c.focus}</dd></div>
            <div><dt>Favourite lift</dt><dd>${c.lift}</dd></div>
            <div><dt>Coaching style</dt><dd>${c.style}</dd></div>
          </dl>
        </div>
      </div>
      <button class="coach__btn" type="button" aria-pressed="false" aria-label="Show more about ${c.name}"></button>
    </article>`,
  ).join("");
  grid.querySelectorAll(".coach").forEach((card) => {
    const btn = card.querySelector(".coach__btn");
    const set = (on) => {
      card.classList.toggle("is-flipped", on);
      btn.setAttribute("aria-pressed", on);
    };
    btn.addEventListener("click", () => set(!card.classList.contains("is-flipped")));
    if (finePointer) {
      card.addEventListener("pointerenter", () => set(true));
      card.addEventListener("pointerleave", () => set(false));
    }
  });
}

/* ---------- Membership ---------- */
export function initPlans() {
  const grid = $(".js-plans");
  grid.innerHTML = PLANS.map(
    (p) => `
    <article class="plan${p.featured ? " plan--featured" : ""}" data-id="${p.id}">
      ${p.featured ? '<span class="plan__badge">Most chosen</span>' : ""}
      <h3>${p.name}</h3>
      <p class="plan__note">${p.note}</p>
      <div class="plan__price"><b class="js-price">$${p.monthly}</b><span>/ month</span></div>
      <p class="plan__save js-save"></p>
      <ul>${p.perks.map((x) => `<li>${x}</li>`).join("")}</ul>
      <a class="btn ${p.featured ? "btn--lime" : "btn--ink"}" href="#trial"><span>Start with a free class</span></a>
    </article>`,
  ).join("");
  const shown = PLANS.map((p) => ({ v: p.monthly }));
  const setBill = (bill) => {
    PLANS.forEach((p, i) => {
      const card = grid.children[i];
      const target = bill === "annual" ? Math.round(p.monthly * 0.85) : p.monthly;
      const priceEl = card.querySelector(".js-price");
      card.querySelector(".js-save").textContent =
        bill === "annual" ? `$${target * 12} a year, you save $${(p.monthly - target) * 12}` : "";
      gsap.to(shown[i], {
        v: target,
        duration: reduced ? 0 : 0.8,
        ease: "power3.out",
        onUpdate: () => (priceEl.textContent = `$${Math.round(shown[i].v)}`),
      });
      if (!reduced) gsap.fromTo(priceEl, { yPercent: bill === "annual" ? 30 : -30 }, { yPercent: 0, duration: 0.6, ease: "expo.out" });
    });
  };
  const sw = $(".js-billing");
  sw.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    sw.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x === b));
    setBill(b.dataset.bill);
  });
}

/* ---------- FAQ ---------- */
export function initFaq() {
  const list = $(".js-faq");
  list.innerHTML = FAQ.map(
    ([q, a], i) => `
    <div class="faq__item">
      <button class="faq__q" type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-q-${i}">${q}<span class="faq__icon" aria-hidden="true"></span></button>
      <div class="faq__a" id="faq-${i}" role="region" aria-labelledby="faq-q-${i}"><p>${a}</p></div>
    </div>`,
  ).join("");
  list.addEventListener("click", (e) => {
    const q = e.target.closest(".faq__q");
    if (!q) return;
    const panel = q.nextElementSibling;
    const open = q.getAttribute("aria-expanded") !== "true";
    q.setAttribute("aria-expanded", open);
    gsap.to(panel, {
      height: open ? "auto" : 0,
      duration: reduced ? 0 : 0.6,
      ease: "expo.out",
      onComplete: () => ScrollTrigger.refresh(),
    });
  });
}

/* ---------- Trial form: honest, nothing is sent ---------- */
export function initTrial() {
  const form = $(".js-trial");
  const sel = $(".js-trial-program");
  sel.innerHTML = `<option value="">Not sure yet</option>` + PROGRAMS.map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
  const status = form.querySelector(".trial__status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    form.name.setAttribute("aria-invalid", name ? "false" : "true");
    form.email.setAttribute("aria-invalid", okEmail ? "false" : "true");
    if (!name) {
      status.textContent = "Please add your name.";
      return form.name.focus();
    }
    if (!okEmail) {
      status.textContent = "Please add a valid email.";
      return form.email.focus();
    }
    status.textContent = `Nice one, ${name.split(" ")[0]}. This is a concept site, so nothing was sent.`;
  });
}
