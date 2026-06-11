/* ════════════════════════════════════════════
   Aarav & Meera · interactions & animations
════════════════════════════════════════════ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─────────────────────────────────────────────
   1 · Falling petal / heart canvas
───────────────────────────────────────────── */
(function petals() {
  if (reduceMotion) return;
  const canvas = document.getElementById("petals");
  const ctx = canvas.getContext("2d");
  let w, h, particles;

  const COLORS = ["#f3d3cf", "#e7cfa3", "#c98a8a", "#9bab8e", "#f6dcd6"];
  const COUNT = window.innerWidth < 640 ? 22 : 42;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function makeParticle(initial) {
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -20,
      r: 5 + Math.random() * 8,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      speedY: 0.4 + Math.random() * 1.1,
      drift: -0.6 + Math.random() * 1.2,
      angle: Math.random() * Math.PI * 2,
      spin: -0.02 + Math.random() * 0.04,
      sway: 0.4 + Math.random() * 0.8,
      opacity: 0.45 + Math.random() * 0.45,
    };
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    // soft petal shape
    ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.drift + Math.sin(p.y * 0.01) * p.sway;
      p.angle += p.spin;
      if (p.y - p.r > h) Object.assign(p, makeParticle(false));
      drawPetal(p);
    }
    requestAnimationFrame(tick);
  }

  resize();
  particles = Array.from({ length: COUNT }, () => makeParticle(true));
  window.addEventListener("resize", resize);
  tick();
})();

/* ─────────────────────────────────────────────
   2 · Intro curtain + name reveal (anime.js)
───────────────────────────────────────────── */
window.addEventListener("load", () => {
  const curtain = document.getElementById("curtain");

  const lift = () => {
    curtain.classList.add("lift");
    revealHero();
  };

  if (reduceMotion) {
    curtain.style.display = "none";
    revealHero();
  } else {
    setTimeout(lift, 2100);
  }

  function revealHero() {
    const hero = document.querySelectorAll(".hero .reveal");
    hero.forEach((el) => el.classList.add("in"));

    if (reduceMotion || typeof anime === "undefined") return;

    // Split each name into letters for a staggered drop-in
    document.querySelectorAll(".hero__names [data-anime]").forEach((nameEl) => {
      const text = nameEl.textContent;
      nameEl.textContent = "";
      [...text].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "letter";
        s.style.display = "inline-block";
        s.textContent = ch;
        nameEl.appendChild(s);
      });
    });

    anime
      .timeline({ easing: "easeOutExpo" })
      .add({
        targets: ".hero__names .letter",
        translateY: [60, 0],
        rotateZ: [12, 0],
        opacity: [0, 1],
        duration: 1100,
        delay: anime.stagger(70),
      })
      .add(
        {
          targets: ".hero__names .amp",
          scale: [0, 1],
          rotate: [-30, 0],
          opacity: [0, 1],
          duration: 700,
        },
        "-=700"
      );
  }
});

/* ─────────────────────────────────────────────
   3 · Scroll reveal for all sections
───────────────────────────────────────────── */
(function scrollReveal() {
  const items = document.querySelectorAll(".section .reveal, .footer");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add("in"), (i % 4) * 90);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.18 }
  );
  items.forEach((el) => io.observe(el));
})();

/* ─────────────────────────────────────────────
   4 · Countdown to the big day
───────────────────────────────────────────── */
(function countdown() {
  const target = new Date("2026-09-12T18:00:00").getTime();
  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
  };
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function update() {
    const diff = target - Date.now();
    if (diff <= 0) {
      els.days.textContent = els.hours.textContent = els.mins.textContent = els.secs.textContent = "00";
      document.querySelector(".countdown .section__title").textContent = "Today is the day 💍";
      return;
    }
    const s = Math.floor(diff / 1000);
    els.days.textContent = pad(Math.floor(s / 86400));
    els.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    els.mins.textContent = pad(Math.floor((s % 3600) / 60));
    els.secs.textContent = pad(s % 60);
  }
  update();
  setInterval(update, 1000);
})();

/* ─────────────────────────────────────────────
   5 · RSVP form
───────────────────────────────────────────── */
(function rsvp() {
  const form = document.getElementById("rsvp-form");
  const msg = document.getElementById("rsvp-msg");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.guest.value.trim();
    if (!name) {
      form.guest.focus();
      return;
    }
    const attending = form.attending.value === "yes";
    const seats = form.seats.value;

    // Persist locally (demo — swap for a real endpoint to collect responses)
    try {
      const all = JSON.parse(localStorage.getItem("am_rsvps") || "[]");
      all.push({ name, attending, seats, note: form.note.value.trim(), at: new Date().toISOString() });
      localStorage.setItem("am_rsvps", JSON.stringify(all));
    } catch (_) {}

    msg.textContent = attending
      ? `Thank you, ${name}! We can't wait to celebrate with you. 💕`
      : `We'll miss you, ${name}, but thank you for letting us know. 🤍`;
    msg.classList.add("show");
    form.reset();

    if (!reduceMotion && typeof anime !== "undefined") {
      anime({
        targets: ".rsvp__card",
        scale: [1, 1.015, 1],
        duration: 600,
        easing: "easeInOutQuad",
      });
      heartBurst();
    }
  });

  // tiny celebratory heart burst
  function heartBurst() {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const heart = document.createElement("span");
      heart.textContent = "❤";
      heart.style.cssText =
        "position:fixed;left:50%;top:70%;z-index:60;pointer-events:none;font-size:" +
        (14 + Math.random() * 16) +
        "px;color:#c98a8a;";
      document.body.appendChild(heart);
      anime({
        targets: heart,
        translateX: anime.random(-180, 180),
        translateY: anime.random(-260, -80),
        opacity: [1, 0],
        scale: [0.6, 1.4],
        rotate: anime.random(-60, 60),
        duration: 1400 + Math.random() * 600,
        easing: "easeOutCubic",
        complete: () => heart.remove(),
      });
    }
  }
})();
