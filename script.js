/* ============================================================
   Birthday website — script.js
   ============================================================
   EDIT THE CONFIG BELOW, then put your photos in an /images folder.
   ============================================================ */
const CONFIG = {
  // Couple photos (shown on the first greeting page)
  couple: [
    { src: "images/couple1.jpeg", tag: "us ♥" },
    { src: "images/couple2.jpg", tag: "cozy us" },
    { src: "images/couple3.jpg", tag: "golden hour" },
    { src: "images/couple4.jpeg", tag: "mirror selfie" },
    { src: "images/couple5.jpg", tag: "late nights" },
    { src: "images/couple6.jpg", tag: "my favorite hug" },
    { src: "images/couple7.jpg", tag: "partners in crime" },
    { src: "images/couple8.jpg", tag: "picnic day" }
  ],
  // Her solo photos, in order from CHILD → NOW
  solo: [
    { src: "images/solo1.jpg", label: "Little you",       cap: "Already unstoppable, even back then" },
    { src: "images/solo2.jpg", label: "Sweet little you", cap: "That smile has always been the same" },
    { src: "images/solo3.jpg", label: "Growing up",       cap: "Becoming someone beautiful" },
    { src: "images/solo4.jpeg", label: "Student life",     cap: "Working hard, chasing every dream" },
    { src: "images/solo5.jpeg", label: "Silly you",        cap: "My favorite kind of funny" },
    { src: "images/solo6.jpg", label: "Adventurer",       cap: "Walking every road with courage" },
    { src: "images/solo7.jpg", label: "Golden hour",      cap: "Glowing, effortlessly" },
    { src: "images/solo8.jpg", label: "Today",            cap: "The most beautiful you yet" }
  ],
  // The final message, paragraph by paragraph
  message: [
    { big: true,  text: "Happy birthday to the most resilient, sweet, and endlessly captivating person in my world." },
    { big: false, text: "My wish for you, my baby, is that you reach every dream you hold and become everything you want to be. Even when the journey gets hard, I am always here. I'll be your road and your guide, no matter which way we go." },
    { big: false, text: "Don't pressure yourself. I know time moves so fast, but there is no need to rush. Let's live our lives slowly, because even if a goal takes a long time to reach, what matters most are the memories we make along the way." },
    { big: true,  text: "Again, happy, happy birthday to the very special person in my life. I love you so much, and nothing in this world could ever alter that." }
  ]
};

/* ============================================================
   Helpers
   ============================================================ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => Math.random() * (b - a) + a;

/* ============================================================
   Canvases: ambient floaters + fx (confetti / fireworks)
   ============================================================ */
const ambient = $("#ambient"), actx = ambient.getContext("2d");
const fx = $("#fx"), fctx = fx.getContext("2d");
let W = 0, H = 0, DPR = 1;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  [ambient, fx].forEach(c => {
    c.width = W * DPR; c.height = H * DPR;
    c.style.width = W + "px"; c.style.height = H + "px";
  });
  actx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener("resize", resize);
resize();

const GLYPHS = ["♥", "✦", "✧", "·", "♡", "✿"];
const COLORS = ["#ff7eb6", "#ffd9a0", "#b79cff", "#ffffff", "#ff4f9a", "#f7b267"];
const floaters = Array.from({ length: Math.round(Math.min(46, W / 9)) }, () => newFloater(true));

function newFloater(initial) {
  return {
    x: rand(0, W), y: initial ? rand(0, H) : H + 20,
    s: rand(8, 22), v: rand(.15, .6), sway: rand(.4, 1.4), ph: rand(0, 6.28),
    g: GLYPHS[Math.floor(rand(0, GLYPHS.length))], c: COLORS[Math.floor(rand(0, COLORS.length))],
    a: rand(.15, .6)
  };
}

const particles = []; // fx particles

function burst(x, y, opts = {}) {
  const n = opts.count || 60;
  for (let i = 0; i < n; i++) {
    const ang = opts.fan ? rand(-Math.PI * .9, -Math.PI * .1) : rand(0, Math.PI * 2);
    const sp = rand(opts.min || 2, opts.max || 9);
    particles.push({
      x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      g: opts.gravity ?? .16, life: 1, decay: rand(.006, .016) * (opts.slow ? .6 : 1),
      size: rand(4, 10), rot: rand(0, 6.28), vr: rand(-.2, .2),
      kind: opts.kind || (Math.random() < .35 ? "heart" : Math.random() < .5 ? "rect" : "dot"),
      c: opts.colors ? opts.colors[Math.floor(rand(0, opts.colors.length))] : COLORS[Math.floor(rand(0, COLORS.length))]
    });
  }
}

function confettiRain(ms = 3000) {
  const t0 = performance.now();
  const id = setInterval(() => {
    if (performance.now() - t0 > ms) return clearInterval(id);
    for (let i = 0; i < 4; i++) {
      particles.push({
        x: rand(0, W), y: -12, vx: rand(-1, 1), vy: rand(2, 4.5), g: .02, life: 1, decay: .004,
        size: rand(6, 11), rot: rand(0, 6.28), vr: rand(-.15, .15),
        kind: Math.random() < .3 ? "heart" : "rect", c: COLORS[Math.floor(rand(0, COLORS.length))]
      });
    }
  }, 60);
}

function firework() {
  const x = rand(W * .15, W * .85), y = rand(H * .15, H * .5);
  const cols = [["#ff7eb6", "#ffd9a0"], ["#b79cff", "#ffffff"], ["#ffd9a0", "#f7b267"], ["#ff4f9a", "#ffffff"]];
  burst(x, y, { count: 70, min: 1.5, max: 6.5, gravity: .06, kind: "dot", colors: cols[Math.floor(rand(0, cols.length))], slow: true });
}

function drawHeart(ctx, size) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * .6);
  ctx.bezierCurveTo(-s * 1.4, -s * .2, -s * .6, -s * 1.1, 0, -s * .4);
  ctx.bezierCurveTo(s * .6, -s * 1.1, s * 1.4, -s * .2, 0, s * .6);
  ctx.fill();
}

let tAmb = 0;
function loop() {
  requestAnimationFrame(loop);
  tAmb += .016;

  actx.clearRect(0, 0, W, H);
  for (const f of floaters) {
    f.y -= f.v; f.x += Math.sin(tAmb * f.sway + f.ph) * .35;
    if (f.y < -30) Object.assign(f, newFloater(false), { x: rand(0, W) });
    actx.globalAlpha = f.a * (.6 + .4 * Math.sin(tAmb * 2 + f.ph));
    actx.fillStyle = f.c;
    actx.font = f.s + "px serif";
    actx.fillText(f.g, f.x, f.y);
  }
  actx.globalAlpha = 1;

  fctx.clearRect(0, 0, W, H);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .992; p.rot += p.vr; p.life -= p.decay;
    if (p.life <= 0 || p.y > H + 30) { particles.splice(i, 1); continue; }
    fctx.save();
    fctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillStyle = p.c;
    if (p.kind === "heart") drawHeart(fctx, p.size * 1.6);
    else if (p.kind === "rect") fctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else { fctx.beginPath(); fctx.arc(0, 0, p.size / 3, 0, 6.283); fctx.fill(); }
    fctx.restore();
  }
}
loop();

/* ============================================================
   Stage navigation
   ============================================================ */
const stages = $$(".stage");
let current = 0;
const onEnter = {};

function go(n) {
  stages.forEach((s, i) => s.classList.toggle("active", i === n));
  current = n;
  const st = stages[n];
  st.scrollTop = 0;
  setTimeout(() => onEnter[n] && onEnter[n](), 500);
}

/* ============================================================
   Build images (consistent size handled in CSS)
   ============================================================ */
function makeImg(src, alt) {
  const box = document.createElement("div");
  box.className = "img-box";
  box.dataset.file = src;
  const img = new Image();
  img.alt = alt || "";
  img.decoding = "async";
  img.onerror = () => box.classList.add("missing");
  img.src = src;
  box.appendChild(img);
  return box;
}

// Couple gallery
const gal = $("#coupleGallery");
CONFIG.couple.forEach((p, i) => {
  const card = document.createElement("figure");
  card.className = "photo";
  card.style.setProperty("--rot", ((i % 2 ? 1 : -1) * rand(.8, 2.6)).toFixed(2) + "deg");
  card.style.setProperty("--delay", ((i % 4) * .12).toFixed(2) + "s");
  card.appendChild(makeImg(p.src, "Us"));
  if (p.tag) { const t = document.createElement("span"); t.className = "tag"; t.textContent = p.tag; card.appendChild(t); }
  gal.appendChild(card);
});

// Solo slides
const slidesEl = $("#slides"), dotsEl = $("#dots"), capEl = $("#slideCap");
CONFIG.solo.forEach((p, i) => {
  const s = document.createElement("div");
  s.className = "slide";
  s.appendChild(makeImg(p.src, p.label));
  slidesEl.appendChild(s);
  const d = document.createElement("b");
  dotsEl.appendChild(d);
});

/* ============================================================
   Scroll-reveal (works inside each scrolling stage)
   ============================================================ */
function setupReveal(stage) {
  const targets = $$(".reveal, .photo", stage);
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        if (e.target.classList.contains("photo")) {
          const r = e.target.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { count: 10, min: 1, max: 3.5, gravity: .05, kind: "heart", colors: ["#ff7eb6", "#ffd9a0"] });
        }
        io.unobserve(e.target);
      }
    });
  }, { root: stage, threshold: .22 });
  targets.forEach(t => io.observe(t));
}
stages.forEach(setupReveal);

/* ============================================================
   Music (optional: add music.mp3 next to index.html)
   ============================================================ */
const bgm = $("#bgm"), musicBtn = $("#musicBtn");
let musicOK = false;
bgm.addEventListener("canplay", () => { musicOK = true; musicBtn.hidden = false; });
bgm.querySelector("source").addEventListener("error", () => { musicBtn.hidden = true; });
function tryPlay() {
  bgm.volume = .6;
  const p = bgm.play();
  if (p && p.then) p.then(() => musicBtn.classList.add("on")).catch(() => {});
}
musicBtn.addEventListener("click", () => {
  if (bgm.paused) { bgm.play().catch(() => {}); musicBtn.classList.add("on"); }
  else { bgm.pause(); musicBtn.classList.remove("on"); }
});

/* ============================================================
   STAGE 0 → 1
   ============================================================ */
function splitTitle(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  let i = 0;
  words.forEach((w, wi) => {
    const wspan = document.createElement("span");
    wspan.className = "word";
    [...w].forEach(ch => {
      const c = document.createElement("span");
      c.className = "ch"; c.style.setProperty("--i", i++); c.textContent = ch;
      wspan.appendChild(c);
    });
    el.appendChild(wspan);
    if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
}
splitTitle($("#hbTitle"));

$("#orbBtn").addEventListener("click", e => {
  const r = e.currentTarget.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  burst(cx, cy, { count: 90, min: 3, max: 11 });
  if (musicOK) tryPlay(); else bgm.load();
  setTimeout(() => { go(1); }, 700);
});
onEnter[1] = () => {
  confettiRain(3800);
  burst(W / 2, H * .35, { count: 120, min: 4, max: 13, gravity: .2 });
  setTimeout(() => burst(W * .2, H * .5, { count: 60, fan: true, min: 6, max: 13 }), 500);
  setTimeout(() => burst(W * .8, H * .5, { count: 60, fan: true, min: 6, max: 13 }), 800);
};

/* ============================================================
   STAGE 1 → 2
   ============================================================ */
$("#btnToSurprise").addEventListener("click", e => {
  const r = e.currentTarget.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { count: 70 });
  setTimeout(() => go(2), 600);
});

/* ============================================================
   STAGE 2 : solo slideshow
   ============================================================ */
let idx = 0, timer = null, seenLast = false;
const slideEls = $$(".slide"), dotEls = $$("b", dotsEl);

function showSlide(n) {
  const total = slideEls.length;
  if (!total) return;
  idx = (n + total) % total;
  slideEls.forEach((s, i) => {
    s.classList.remove("on");
    if (i === idx) { void s.offsetWidth; s.classList.add("on"); }
  });
  dotEls.forEach((d, i) => d.classList.toggle("on", i === idx));
  const p = CONFIG.solo[idx];
  capEl.style.opacity = 0;
  setTimeout(() => {
    capEl.innerHTML = "<small>" + p.label + "</small>" + p.cap;
    capEl.style.opacity = 1;
  }, 250);
  if (idx === total - 1) seenLast = true;
}
function startAuto() {
  clearInterval(timer);
  timer = setInterval(() => showSlide(idx + 1), 4200);
}
$("#nextBtn").addEventListener("click", () => { showSlide(idx + 1); startAuto(); });
$("#prevBtn").addEventListener("click", () => { showSlide(idx - 1); startAuto(); });

// swipe support
(() => {
  let sx = 0;
  const f = $("#soloFrame");
  f.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  f.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) { showSlide(idx + (dx < 0 ? 1 : -1)); startAuto(); }
  }, { passive: true });
})();

onEnter[2] = () => {
  showSlide(0); startAuto();
  burst(W / 2, H * .4, { count: 60, min: 2, max: 7, gravity: .08, kind: "heart", colors: ["#ff7eb6", "#ffd9a0", "#b79cff"] });
};

$("#btnToGift").addEventListener("click", e => {
  clearInterval(timer);
  const r = e.currentTarget.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { count: 70 });
  setTimeout(() => go(3), 600);
});

/* ============================================================
   STAGE 3 : gift
   ============================================================ */
const gift = $("#giftBtn");
let giftOpened = false;
gift.addEventListener("click", async () => {
  if (giftOpened) return;
  giftOpened = true;
  $("#giftHint").style.display = "none";
  gift.classList.add("shake");
  await sleep(1000);
  gift.classList.remove("shake");
  gift.classList.add("open");
  const r = gift.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + 30, { count: 90, fan: true, min: 5, max: 12 });
  await sleep(900);
  gift.classList.add("done");
  $("#giftEyebrow").textContent = "psst…";
  $("#oops").classList.add("show");
  burst(W / 2, H * .45, { count: 40, min: 1, max: 4, gravity: .03, kind: "heart", colors: ["#ffd9a0", "#ff7eb6"] });
});
$("#btnToLetter").addEventListener("click", e => {
  const r = e.currentTarget.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { count: 60 });
  setTimeout(() => go(4), 600);
});

/* ============================================================
   STAGE 4 : sealed letter + typewriter + fireworks
   ============================================================ */
const envelope = $("#envelope"), letter = $("#letter"), typed = $("#typed");
let letterOpened = false, skipTyping = false, typingDone = false, fwTimer = null;

function spawnLanterns() {
  for (let i = 0; i < 9; i++) {
    const l = document.createElement("div");
    l.className = "lantern";
    l.style.left = rand(3, 94) + "vw";
    l.style.setProperty("--s", rand(.7, 1.4).toFixed(2));
    l.style.setProperty("--dx", rand(-60, 60).toFixed(0) + "px");
    l.style.animationDuration = rand(12, 20).toFixed(1) + "s";
    l.style.animationDelay = rand(0, 8).toFixed(1) + "s";
    document.body.appendChild(l);
  }
}

$("#sealBtn").addEventListener("click", async () => {
  if (letterOpened) return;
  letterOpened = true;
  const r = $("#sealBtn").getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { count: 40, min: 2, max: 8, colors: ["#ff6b7d", "#b3122d", "#ffd9a0"], kind: "dot" });
  envelope.classList.add("open");
  $(".env-paper").style.transform = "translateY(-34%)";
  await sleep(1300);
  envelope.classList.add("fade");
  await sleep(700);
  $("#envWrap").classList.add("gone");
  letter.classList.add("show");
  spawnLanterns();
  firework();
  fwTimer = setInterval(firework, 1500);
  startTyping();
});

async function typeParagraph(text, big) {
  const p = document.createElement("p");
  if (big) p.className = "big";
  typed.appendChild(p);
  p.classList.add("caret");
  for (let i = 0; i < text.length; i++) {
    if (skipTyping) { p.textContent = text; break; }
    p.textContent = text.slice(0, i + 1);
    const ch = text[i];
    await sleep(ch === "," ? 140 : (ch === "." || ch === "—") ? 260 : 28);
    if (i % 12 === 0) stages[4].scrollTo({ top: stages[4].scrollHeight, behavior: "smooth" });
  }
  p.classList.remove("caret");
}

async function startTyping() {
  await sleep(1200);
  for (const para of CONFIG.message) {
    await typeParagraph(para.text, para.big);
    if (!skipTyping) await sleep(500);
  }
  finishLetter();
}

function finishLetter() {
  if (typingDone) return;
  typingDone = true;
  $("#skipBtn").classList.add("hide");
  $("#signature").classList.add("show");
  stages[4].scrollTo({ top: stages[4].scrollHeight, behavior: "smooth" });
  // grand finale
  for (let i = 0; i < 5; i++) setTimeout(firework, i * 350);
  confettiRain(5000);
  clearInterval(fwTimer);
  fwTimer = setInterval(firework, 1100);
}

$("#skipBtn").addEventListener("click", () => {
  skipTyping = true;
  // fill everything instantly
  typed.innerHTML = "";
  CONFIG.message.forEach(m => {
    const p = document.createElement("p");
    if (m.big) p.className = "big";
    p.textContent = m.text;
    typed.appendChild(p);
  });
  finishLetter();
});

// tapping the screen also makes sparkles for fun
document.addEventListener("pointerdown", e => {
  burst(e.clientX, e.clientY, { count: 8, min: 1, max: 4, gravity: .04, kind: "heart", colors: ["#ff7eb6", "#ffd9a0", "#ffffff"] });
});
