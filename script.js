/* =========================================================
   KONFIGURASI — edit bagian ini saja
   ========================================================= */
const CONFIG = {
  name: "Ginaaaaa",
  from: "dari your bistieeeee",
  title: "Hei, hari ini hari kamu lohhh",
  subtitle: "Aku diam-diam nyiapin beberapa kejutan kecil. Buka satu-satu ya, jangan diintip dulu.",
  startButton: "Yuk, buka! 🎁",

  candles: 3,                              // jumlah lilin di kue
  wish: "Pejamkan mata, lalu buat satu permohonan.",

  // Satu lentera = satu kenangan. Tambah atau kurangi sesuka hati.
  // src: path foto (mis. "foto/1.jpg"). Kosong = gambar pastel pengganti.
  memories: [
    { src: "foto/1.jpg", caption: "Hari pertama kita ketawa tanpa alasan", message: "Sejak hari itu aku tahu, kamu akan jadi my bistieeeee." },
    { src: "foto/2.png", caption: "Malam yang dingin, cerita panjang", message: "Tidak ada yang lebih menyenangkan daripada ngobrol sama kamu." },
    { src: "foto/3.png", caption: "Foto roblok, yang jadi favorit😹", message: "Yang penting kita ada di dalamnya." },
    // art: "bouquet" = buket lily 3D berputar (animasi, menggantikan foto). Atau pakai video: "video/file.mp4".
    { art: "bouquet", src: "", video: "", caption: "Buket kecil untukmu", message: "Terima kasih sudah selalu ada. Apa pun yang terjadi, aku di sini." }
  ],

  gift: {
    amount: "Rp100.000",
    note: "Beli sesuatu yang bikin kamu senyum hari ini.",
    // Tempel link DANA / GoPay milikmu. Kosong = tombol hanya menampilkan petunjuk.
    danaUrl: "https://link.dana.id/danakaget?c=s8xjt4z3h&r=gUtjNG&orderId=20261218101214184315010300166263113703997"
  },

  final: {
    title: "Selamat ulang tahun",
    message: "Semoga semua yang kamu harapkan tumbuh pelan-pelan dan indah."
  },

  // src kosong = melodi kotak musik dibuat otomatis. Atau isi "musik/lagu.mp3".
  music: { src: "musik/a-sky-full-of-stars.mp3", volume: 0.35 }
};

/* =========================================================
   KODE — tidak perlu diubah
   ========================================================= */
(() => {
  "use strict";
  const C = CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const scenes = $$(".scene");
  let cur = 0;

  /* ---------- Audio ---------- */
  let ac, musicOn = false, timer, audioEl;
  function ctx() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(f, t, d, v, type) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + d + 0.05);
  }
  function sfx(kind) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime;
    const seq = kind === "gift" ? [523, 659, 784, 1047, 1319] : kind === "light" ? [880, 1175] : [523, 659];
    seq.forEach((f, i) => tone(f, t + i * 0.09, 0.7, 0.08, "triangle"));
  }
  const scale = [392, 440, 523, 587, 659, 784, 880];
  let last = 3;
  function music() {
    const a = ctx(); if (!a) return;
    last = Math.max(0, Math.min(scale.length - 1, last + [-2, -1, 1, 2, 0][Math.floor(Math.random() * 5)]));
    const v = 0.07 * (C.music.volume || 0.5);
    tone(scale[last], a.currentTime + 0.02, 1.8, v, "sine");
    if (Math.random() < 0.3) tone(scale[last] * 2, a.currentTime + 0.3, 1.2, v * 0.6, "sine");
  }
  function startMusic() {
    if (musicOn) return;
    musicOn = true;
    if (C.music.src) {
      if (!audioEl) { audioEl = new Audio(C.music.src); audioEl.loop = true; audioEl.volume = C.music.volume; }
      audioEl.play().catch(() => {});
    } else { music(); timer = setInterval(music, 620); }
    $("#music").classList.add("on");
  }
  function stopMusic() {
    musicOn = false;
    if (audioEl) audioEl.pause();
    clearInterval(timer);
    $("#music").classList.remove("on");
  }

  /* ---------- Confetti ---------- */
  const cv = $("#confetti"), cx = cv.getContext("2d");
  const cols = ["#ffc46b", "#ff9fb5", "#fff3e0", "#ffd98f", "#c9a8ff", "#ffffff"];
  let P = [], raf = 0, W = 0, H = 0;
  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
  }
  function burst(x, y, n) {
    for (let i = 0; i < (n || 90); i++) {
      const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9;
      P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cols[i % cols.length], l: 1, star: Math.random() < 0.25 });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    cx.clearRect(0, 0, W, H);
    P = P.filter(p => p.y < H + 30 && p.l > 0);
    P.forEach(p => {
      p.vy += 0.2; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.l -= 0.004;
      cx.save(); cx.globalAlpha = Math.min(1, p.l * 2); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      if (p.star) { cx.font = p.w * 1.8 + "px serif"; cx.fillText("✦", 0, 0); } else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    });
    if (P.length) raf = requestAnimationFrame(tick); else { raf = 0; cx.clearRect(0, 0, W, H); }
  }

  /* ---------- Util ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3400);
  }
  let settleT;
  function goTo(n) {
    cur = Math.max(0, Math.min(scenes.length - 1, n));
    scenes.forEach((s, i) => { s.classList.toggle("on", i === cur); s.classList.remove("settled"); });
    const now = scenes[cur]; clearTimeout(settleT);
    settleT = setTimeout(() => now.classList.add("settled"), 2200);
    scenes[cur].scrollTop = 0;
    if (cur === 3) initScratch();
    if (cur === 4) finale();
  }
  function placeholder(i) {
    const g = [["#3b2d62", "#ff9fb5"], ["#2a2147", "#ffc46b"], ["#4a3578", "#ffd98f"], ["#2a2147", "#c9a8ff"]][i % 4];
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='" + g[0] + "'/><stop offset='1' stop-color='" + g[1] + "'/></linearGradient></defs>" +
      "<rect width='300' height='300' fill='url(#g)'/><text x='150' y='190' font-size='100' text-anchor='middle' fill='white' fill-opacity='.75'>✦</text></svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  /* ---------- Langit bintang ---------- */
  function stars() {
    const box = $("#sky");
    for (let i = 0; i < 55; i++) {
      const s = document.createElement("i"), z = Math.random() * 2 + 1;
      s.style.cssText = "left:" + Math.random() * 100 + "%;top:" + Math.random() * 100 + "%;width:" + z + "px;height:" + z +
        "px;animation-delay:" + -Math.random() * 3 + "s;animation-duration:" + (2 + Math.random() * 3) + "s";
      box.appendChild(s);
    }
    for (let i = 0; i < 2; i++) {
      const b = document.createElement("b");
      b.style.right = 6 + i * 30 + "%"; b.style.animationDelay = 2 + i * 4.5 + "s";
      box.appendChild(b);
    }
  }

  /* ---------- Judul per huruf ---------- */
  function splitTitle() {
    const el = $("#title"); let c = 0;
    el.textContent = ""; el.setAttribute("aria-label", C.title);
    C.title.split(" ").forEach((word, wi, all) => {
      const w = document.createElement("span"); w.className = "word"; w.setAttribute("aria-hidden", "true");
      Array.from(word).forEach(chr => {
        const o = document.createElement("span"), i = document.createElement("span");
        o.className = "w"; i.className = "ch"; i.textContent = chr;
        o.style.setProperty("--c", c); i.style.setProperty("--c", c++);
        o.appendChild(i); w.appendChild(o);
      });
      el.appendChild(w);
      if (wi < all.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }
  function jump(el) {
    el.classList.remove("jump"); void el.offsetWidth; el.classList.add("jump");
    el.addEventListener("animationend", () => el.classList.remove("jump"), { once: true });
  }

  /* ---------- Balon yang bisa dipecahkan ---------- */
  function balloons() {
    const box = document.createElement("div"), cs = ["#ff9fb5", "#ffc46b", "#c9a8ff", "#fff3e0", "#8fd3ff"];
    box.className = "balloons"; $("#s0").appendChild(box);
    const make = delay => {
      const b = document.createElement("div"), sw = document.createElement("i");
      b.className = "bl";
      b.style.left = 4 + Math.random() * 86 + "%";
      b.style.animationDuration = 16 + Math.random() * 10 + "s";
      b.style.animationDelay = delay + "s";
      b.style.setProperty("--bc", cs[Math.floor(Math.random() * cs.length)]);
      b.style.setProperty("--s", 0.8 + Math.random() * 0.5);
      sw.style.animationDuration = 3 + Math.random() * 2 + "s";
      b.appendChild(sw);
      b.addEventListener("animationiteration", e => { if (e.target === b) b.style.left = 4 + Math.random() * 86 + "%"; });
      b.addEventListener("pointerdown", e => {
        e.stopPropagation();
        if (b.classList.contains("pop")) return;
        b.classList.add("pop"); sfx("light");
        const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 35);
        setTimeout(() => { b.remove(); make(Math.random() * 3); }, 450);
      });
      box.appendChild(b);
    };
    for (let i = 0; i < 7; i++) make(-Math.random() * 20);
  }

  /* ---------- Permohonan ---------- */
  let wishText = "", sent = false;
  function wishDone() {
    $("#wTitle").textContent = "Permohonanmu sudah sampai";
    $("#wish").textContent = wishText ? "Bintangmu sudah di langit. Semoga terkabul." : "Harapan dalam hati juga terdengar sampai sini.";
    $("#wish").hidden = false; $("#toLanterns").hidden = false;
    if (wishText) { $("#fWish").textContent = "Permohonanmu: “" + wishText + "”"; $("#fWish").hidden = false; }
  }
  function sendWish(silent) {
    if (sent) return;
    const inp = $("#wishIn"), txt = silent ? "" : inp.value.trim();
    if (!silent && !txt) { toast("Tulis dulu harapannya, atau pilih wish dalam hati ya."); inp.focus(); return; }
    sent = true; wishText = txt;
    const r = $("#wishBox").getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    $("#wishBox").classList.add("gone"); $("#wTitle").textContent = "Terbang ya…"; $("#wHint").textContent = "";
    sfx("light");
    const s = document.createElement("div");
    s.className = "wstar"; s.textContent = txt || "✦";
    s.style.left = x0 + "px"; s.style.top = y0 + "px";
    document.body.appendChild(s);
    const rise = Math.max(120, y0 - innerHeight * 0.1);
    const end = () => { burst(x0 - 20, y0 - rise, 130); sfx("gift"); s.remove(); wishDone(); };
    if (!s.animate) { end(); return; }
    s.animate([
      { transform: "translate(-50%,-50%) scale(.7)", opacity: 0 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.15 },
      { transform: `translate(calc(-50% + 30px),calc(-50% - ${rise * 0.5}px)) scale(.7) rotate(6deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% - 20px),calc(-50% - ${rise}px)) scale(.12)`, opacity: 0.9 }
    ], { duration: 3000, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" }).onfinish = end;
  }
  $("#sendWish").addEventListener("click", () => sendWish(false));
  $("#silent").addEventListener("click", () => sendWish(true));

  /* ---------- Buket lily 3D (terinspirasi lily_bouquet.py karya Halil Çolak) ---------- */
  const Bouquet = (() => {
    const TAU = Math.PI * 2, W = 480, H = 576, B = 2;
    let P = null, nStatic = 0, raf = 0, t0 = 0, g, img, buf, zb, wings = [];
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const dir = (p, a) => [Math.sin(p) * Math.sin(a), Math.cos(p), Math.sin(p) * Math.cos(a)];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    function basis(d) {
      const r = Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
      let u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = u.map(v => v / l);
      return [u, [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]];
    }
    function build() {
      const R = rng(11), pts = [], dome = [0, -0.45, 0];
      const add = (p, c, k) => pts.push(p[0], p[1], p[2], c[0] * (k || 1), c[1] * (k || 1), c[2] * (k || 1));
      const at = (o, d, h, u, ex, w, ez) => [o[0] + d[0] * h + u[0] * ex + w[0] * ez, o[1] + d[1] * h + u[1] * ex + w[1] * ez, o[2] + d[2] * h + u[2] * ex + w[2] * ez];
      // kertas pembungkus
      for (let i = 0; i < 1500; i++) {
        const s = R(), a = R() * TAU, r = 0.3 + s * 1.7 + 0.1 * s * Math.sin(a * 5);
        add([r * Math.sin(a), -3.1 + s * 3.0, r * Math.cos(a)], mixc([150, 62, 92], [246, 164, 184], clamp(0.3 + 0.55 * s + 0.15 * Math.sin(a * 5))));
      }
      // daun
      for (let i = 0; i < 900; i++) {
        const d = dir(Math.acos(R() * 1.35 - 0.35), R() * TAU);
        add([dome[0] + d[0] * 1.55, dome[1] + d[1] * 1.55, dome[2] + d[2] * 1.55], mixc([16, 46, 26], [104, 158, 74], R() * 0.5), 0.8);
      }
      // lily
      const L = [[0.4, 0], [0.4, 3.14], [1.1, 0.5], [1.1, 2.0], [1.1, 3.6], [1.1, 5.1]].map(x => dir(x[0], x[1]));
      L.forEach((d, li) => {
        const [u, w] = basis(d), o = [dome[0] + d[0] * 1.7, dome[1] + d[1] * 1.7, dome[2] + d[2] * 1.7], spin = li * 1.3;
        for (let k = 0; k < 6; k++) {
          const phi = TAU * k / 6 + spin, wd = k % 2 ? 0.2 : 0.3, cp = Math.cos(phi), sp = Math.sin(phi);
          for (let n = 0; n < 95; n++) {
            const s = 0.04 + 0.96 * R(), v = R() * 2 - 1, th = 0.25 + 1.35 * Math.pow(s, 1.1), reach = 1.15 * s;
            const radial = reach * Math.sin(th) + 0.05, h = reach * Math.cos(th) + 0.12 * v * v * s;
            const across = v * wd * Math.pow(Math.sin(Math.PI * clamp(0.07 + 0.93 * s)), 0.8);
            const edge = Math.abs(v);
            let c = mixc([255, 242, 248], [250, 98, 168], clamp(1 - edge * 1.05) * (0.3 + 0.7 * clamp(1.1 - s)));
            c = mixc(c, [214, 14, 100], 0.8 * Math.exp(-Math.pow(v / (0.46 - 0.22 * s), 2)) * clamp(1 - s * 1.1));
            if (s < 0.2) c = mixc(c, [190, 216, 84], clamp(1 - s * 5) * Math.exp(-Math.pow(v / 0.3, 2)));
            if (R() < 0.05 && s > 0.2 && s < 0.65 && edge < 0.7) c = [122, 0, 44];
            add(at(o, d, h, u, radial * cp - across * sp, w, radial * sp + across * cp), c);
          }
          const a = TAU * (k + 0.5) / 6 + spin;
          for (let n = 0; n < 9; n++) {
            const q = n / 8, rr = 0.4 * q * q;
            add(at(o, d, 0.1 + 0.75 * q, u, rr * Math.cos(a), w, rr * Math.sin(a)), n > 6 ? [164, 60, 16] : [224, 226, 172]);
          }
        }
      });
      // mawar
      const rd = [];
      for (let t = 0; t < 4000 && rd.length < 8; t++) {
        const d = dir(Math.acos(R() * 1.05 - 0.1), R() * TAU);
        if (L.every(l => dot(l, d) < Math.cos(0.5)) && rd.every(r => dot(r, d) < Math.cos(0.45))) rd.push(d);
      }
      rd.forEach((d, ri) => {
        const [u, w] = basis(d), o = [dome[0] + d[0] * 1.55, dome[1] + d[1] * 1.55, dome[2] + d[2] * 1.55], a0 = R() * TAU;
        const cream = ri % 3 === 2, dk = cream ? [146, 98, 56] : [128, 34, 52], lt = cream ? [250, 230, 188] : [244, 150, 150];
        for (let n = 0; n < 110; n++) {
          const q = n / 109, ang = n * 2.4 + a0, rad = (0.04 + 0.24 * Math.pow(q, 0.8)) * (1 + 0.1 * R());
          add(at(o, d, 0.2 * Math.pow(1 - q, 0.7), u, rad * Math.cos(ang), w, rad * Math.sin(ang)), mixc(dk, lt, 0.25 + 0.75 * q));
        }
      });
      // kupu-kupu biru (posisi diperbarui tiap frame)
      const bw = [];
      for (let i = 0; i < 14; i++) bw.push({ x: 0, z: -0.25 + i * 0.035, c: [92, 70, 62] });
      for (let i = 0; i < 120; i++) {
        const s = Math.sqrt(R()), a = -0.5 + R() * 1.9;
        bw.push({ x: s * Math.cos(a) * 0.55, z: s * Math.sin(a) * 0.45, c: s > 0.88 ? [22, 34, 84] : mixc([120, 222, 255], [26, 120, 246], s) });
      }
      nStatic = pts.length / 6;
      wings = bw;
      for (let m = 0; m < 2; m++) bw.forEach(p => pts.push(0, 0, 0, p.c[0], p.c[1], p.c[2]));
      return new Float32Array(pts);
    }
    function frame(now) {
      const t = (now - t0) / 1000, yaw = t * 0.6 + 0.6, tilt = 0.5;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
      const ph = t * 0.9, bx = 2.3 * Math.sin(ph), by = 2.2 + 0.28 * Math.sin(2 * ph), bz = 1.9 * Math.cos(ph);
      const hc = Math.cos(ph + Math.PI / 2), hs = Math.sin(ph + Math.PI / 2), flap = 0.4 + 0.7 * Math.sin(t * 14);
      const cf = Math.cos(flap), sf = Math.sin(flap);
      wings.forEach((p, i) => {
        for (let m = 0; m < 2; m++) {
          const x = (m ? -p.x : p.x) * (p.c[0] === 92 ? 1 : cf), y = Math.abs(p.x) * sf * (p.c[0] === 92 ? 0 : 1), j = (nStatic + m * wings.length + i) * 6;
          P[j] = bx + x * hc + p.z * hs; P[j + 1] = by + y; P[j + 2] = bz - x * hs + p.z * hc;
        }
      });
      buf.fill(0); zb.fill(-1e9);
      const reveal = t < 3.4 ? -3.2 + t * 2.4 : 99, total = P.length / 6, sc = W / 5.8, D = 14;
      for (let i = 0; i < total; i++) {
        const j = i * 6, x = P[j], y = P[j + 1], z = P[j + 2];
        if (y > reveal) continue;
        const X = x * cy + z * sy, Z = -x * sy + z * cy, Y = y * ct - Z * st, Zd = y * st + Z * ct;
        const k = sc * D / (D - Zd), px = (W / 2 + X * k) | 0, py = (H / 2 - (Y + 0.35) * k) | 0;
        if (px < 0 || py < 0 || px > W - B || py > H - B) continue;
        const br = 1.12 * (0.72 + 0.28 * clamp(Zd / 2.2, -1, 1)), glow = y > reveal - 0.3 ? 0.7 : 0;
        const r = Math.min(255, P[j + 3] * br + glow * 255), gr = Math.min(255, P[j + 4] * br + glow * 244), bl = Math.min(255, P[j + 5] * br + glow * 248);
        const col = (255 << 24) | (bl << 16) | (gr << 8) | r;
        for (let dy = 0; dy < B; dy++) for (let dx = 0; dx < B; dx++) {
          const q = (py + dy) * W + px + dx;
          if (zb[q] < Zd) { zb[q] = Zd; buf[q] = col; }
        }
      }
      g.putImageData(img, 0, 0);
    }
    return {
      start(cv) {
        g = cv.getContext("2d");
        if (!P) P = build();
        img = g.createImageData(W, H); buf = new Uint32Array(img.data.buffer); zb = new Float32Array(W * H);
        t0 = performance.now(); cancelAnimationFrame(raf);
        const loop = now => { frame(now); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
      },
      stop() { cancelAnimationFrame(raf); raf = 0; }
    };
  })();

  /* ---------- Lentera ---------- */
  let seen = 0;
  function buildLanterns() {
    const box = $("#lanterns"), n = C.memories.length;
    $("#lnHint").textContent = "Ketuk tiap lentera (0 dari " + n + ")";
    C.memories.forEach((m, i) => {
      const b = document.createElement("button");
      b.className = "ln"; b.textContent = "✦"; b.setAttribute("aria-label", "Buka kenangan " + (i + 1));
      b.style.left = (i % 2 ? 52 : 6) + ((i * 11) % 18) + "%";
      b.style.top = (i * (340 / Math.max(n, 1))) + "px";
      b.style.animationDelay = -i * 1.1 + "s";
      b.addEventListener("click", () => {
        const v = $("#cVid"); v.pause();
        const art = m.art === "bouquet";
        v.hidden = !m.video || art; $("#cImg").hidden = !!m.video || art; $("#cArt").hidden = !art;
        Bouquet.stop();
        if (art) Bouquet.start($("#cArt"));
        else if (m.video) { v.src = m.video; v.play().catch(() => {}); }
        $("#cImg").src = m.src || placeholder(i);
        $("#cImg").onerror = () => { $("#cImg").onerror = null; $("#cImg").src = placeholder(i); };
        $("#cImg").alt = m.caption; $("#cCap").textContent = m.caption; $("#cMsg").textContent = m.message;
        $("#card").classList.add("show"); $("#card").setAttribute("aria-hidden", "false");
        sfx("light");
        if (!b.classList.contains("seen")) {
          b.classList.add("seen"); seen++;
          $("#lnHint").textContent = seen < n ? "Ketuk tiap lentera (" + seen + " dari " + n + ")" : "Semua kenangan sudah terbuka.";
          if (seen === n) $("#toScratch").hidden = false;
        }
      });
      box.appendChild(b);
    });
  }
  function closeCard() { $("#cVid").pause(); Bouquet.stop(); $("#card").classList.remove("show"); $("#card").setAttribute("aria-hidden", "true"); }
  $("#cClose").addEventListener("click", closeCard);
  $("#card").addEventListener("click", e => { if (e.target.id === "card") closeCard(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeCard(); });

  /* ---------- Kartu gosok ---------- */
  let sx, done = false, moves = 0, drawing = false;
  const sc = $("#scratch");
  function initScratch() {
    if (done) return;
    const r = sc.parentElement.getBoundingClientRect();
    sc.width = Math.round(r.width); sc.height = Math.round(r.height);
    sx = sc.getContext("2d");
    sx.globalCompositeOperation = "source-over";
    const g = sx.createLinearGradient(0, 0, sc.width, sc.height);
    g.addColorStop(0, "#d9c7a0"); g.addColorStop(0.5, "#f6e8c2"); g.addColorStop(1, "#c9b48a");
    sx.fillStyle = g; sx.fillRect(0, 0, sc.width, sc.height);
    sx.fillStyle = "#7a5c3a"; sx.font = "600 22px Fraunces,Georgia,serif"; sx.textAlign = "center";
    sx.fillText("Gosok di sini ✦", sc.width / 2, sc.height / 2 + 8);
  }
  function erase(e) {
    if (done || !sx) return;
    const r = sc.getBoundingClientRect();
    sx.globalCompositeOperation = "destination-out";
    sx.beginPath(); sx.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, 7); sx.fill();
    if (++moves % 6 === 0) check();
  }
  function check() {
    const d = sx.getImageData(0, 0, sc.width, sc.height).data;
    let n = 0, t = 0;
    for (let i = 3; i < d.length; i += 64) { t++; if (d[i] < 20) n++; }
    if (n / t > 0.5) reveal();
  }
  function reveal() {
    if (done) return;
    done = true; sc.style.opacity = 0; sc.style.pointerEvents = "none";
    $("#skip").hidden = true; $("#claims").classList.add("show");
    sfx("gift"); burst(innerWidth / 2, innerHeight * 0.35, 140);
  }
  sc.addEventListener("pointerdown", e => { drawing = true; sc.setPointerCapture(e.pointerId); erase(e); });
  sc.addEventListener("pointermove", e => { if (drawing) erase(e); });
  ["pointerup", "pointercancel"].forEach(ev => sc.addEventListener(ev, () => { drawing = false; }));
  $("#skip").addEventListener("click", reveal);
  $$(".claims [data-k]").forEach(b => b.addEventListener("click", () => {
    const u = (C.gift[b.dataset.k + "Url"] || "").trim();
    if (!/^https?:\/\//i.test(u)) { toast("Link belum diatur. Isi CONFIG.gift.danaUrl / gopayUrl di script.js."); return; }
    window.open(u, "_blank", "noopener");
  }));

  /* ---------- Finale ---------- */
  let fin = [];
  function finale() {
    const go = () => burst(Math.random() * innerWidth, innerHeight * (0.15 + Math.random() * 0.3), 80);
    go(); fin.push(setTimeout(go, 600), setTimeout(go, 1300));
    fin.push(setInterval(() => { if (cur === 4) go(); }, 4500));
  }

  /* ---------- Init ---------- */
  function init() {
    document.title = "Happy Birthday, " + C.name + "!";
    splitTitle(); $("#sub").textContent = C.subtitle; $("#start").textContent = C.startButton;
    $("#amt").textContent = C.gift.amount; $("#pn").textContent = C.gift.note;
    $("#fFrom").textContent = C.from; $("#fTitle").textContent = C.final.title;
    $("#fName").textContent = C.name; $("#fMsg").textContent = C.final.message;
    size(); addEventListener("resize", size);
    stars(); buildLanterns(); balloons();
    $$(".scene .in").forEach(n => Array.from(n.children).forEach((c, i) => c.style.setProperty("--i", i)));
    addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      $("#sky").style.translate = -x * 18 + "px " + -y * 18 + "px";
      if (cur === 0) scenes[0].querySelector(".in").style.translate = x * 10 + "px " + y * 8 + "px";
    }, { passive: true });
    requestAnimationFrame(() => requestAnimationFrame(() => goTo(0)));

    $("#start").addEventListener("click", () => {
      const b = $("#start"); if (b.disabled) return;
      b.disabled = true; b.classList.add("press");
      $("#music").hidden = false; ctx(); startMusic(); sfx("gift");
      const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 110);
      $("#s0").classList.add("go");
      setTimeout(() => goTo(1), 750);
    });
    $("#title").addEventListener("pointerdown", e => {
      const chs = $$(".ch", $("#title")), k = chs.indexOf(e.target.closest(".ch"));
      if (k < 0) return;
      sfx("light");
      const r = chs[k].getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 28);
      for (let j = k - 3; j <= k + 3; j++) if (chs[j]) setTimeout(() => jump(chs[j]), Math.abs(j - k) * 70);
    });
    $("#music").addEventListener("click", () => { musicOn ? stopMusic() : startMusic(); });
    $$("[data-next]").forEach(b => b.addEventListener("click", () => goTo(cur + 1)));
    $("#replay").addEventListener("click", () => { fin.forEach(t => { clearTimeout(t); clearInterval(t); }); location.reload(); });
  }
  init();
})();