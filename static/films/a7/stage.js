function neuralStudio(lesson) {
  // Deterministic software 3D renderer. Every projected point is a function of film time.
  const el = (id) => document.getElementById(id);
  let ctx = el("world").getContext("2d", { willReadFrequently: true });
  const planes = new Map();
  // Reuse stationary voxel planes while the packets and camera overlay move.
  function plane(img, x, y, size, opts = {}) {
    const key = [x, y, size, opts.angle, opts.tint, opts.depth].join("/");
    if (!planes.has(key)) {
      const surface = document.createElement("canvas");
      surface.width = surface.height = Math.ceil(size * 1.55);
      const main = ctx;
      ctx = surface.getContext("2d", { willReadFrequently: true });
      try {
        pixels(img, surface.width / 2, surface.height / 2, size, {
          pitch: 0.04,
          angle: 0.23,
          ...opts,
        });
      } finally {
        ctx = main;
      }
      planes.set(key, surface);
    }
    const surface = planes.get(key);
    ctx.drawImage(surface, x - surface.width / 2, y - surface.height / 2);
  }
  const { unit, steps: S, image: I, marks: T, scenes } = lesson;
  const C = "#54dfff",
    P = "#b695ff",
    G = "#63f1b9",
    F = "#ff719d",
    A = "#ffbe66",
    W = "#f2f7ff",
    M = "#b9ccec";
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos, abs, max, min, sqrt } = Math;
  const clamp = (x) => max(0, min(1, x)),
    smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
    mix = (a, b, k) => a + (b - a) * k;
  const fade = (c, v) =>
    c +
    Math.round(clamp(v) * 255)
      .toString(16)
      .padStart(2, "0");
  const v2 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const rnd = (i) => (((sin(43.293 * i + 33.24) * 34786.5) % 1) + 1) % 1;
  let t = 0,
    beat = 0,
    u = 0,
    part = 0;
  const at = (n, d = 0.65) => smooth((u - n) / d);
  const world = (x, y, z = 0) => [x, y, z, 1];
  function camera(x, y, yaw, pitch = 0, f = 1350) {
    const a = cos(yaw),
      b = sin(yaw),
      c = cos(pitch),
      d = sin(pitch);
    return (i, j, k = 0) => {
      const depth = k * a - i * b,
        z = depth * c + j * d,
        zoom = f / (f + z);
      return [
        x + (i * a + k * b) * zoom,
        y + (j * c - depth * d) * zoom,
        z,
        zoom,
      ];
    };
  }
  function alpha(a, fn) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(a);
    fn();
    ctx.restore();
  }
  function box(x, y, w, h, c, r = 12, stroke = null, l = 1.6) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = c;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = l;
      ctx.stroke();
    }
  }
  function poly(points, c, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (c) {
      ctx.fillStyle = c;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function dot(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, max(0.1, r), 0, tau);
    ctx.fill();
  }
  function light(x, y, r, c, power = 0.55) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, fade(c, power));
    g.addColorStop(0.42, fade(c, power * 0.33));
    g.addColorStop(1, fade(c, 0));
    dot(x, y, r, g);
  }
  function txt(
    s,
    x,
    y,
    size = 34,
    c = W,
    w = 1320,
    align = "center",
    weight = 800,
  ) {
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.font = weight + " " + size + "px Manrope,sans-serif";
    ctx.fillStyle = c;
    ctx.fillText(String(s), x, y, w);
  }
  function tag(s, x, y, c = C, size = 30, w = 380) {
    ctx.font = "800 " + size + "px Manrope,sans-serif";
    const width = min(w, ctx.measureText(String(s)).width + 42);
    box(
      x - width / 2,
      y - size * 0.87,
      width,
      size * 1.74,
      "#09152bf5",
      size * 0.5,
      fade(c, 0.6),
      1.8,
    );
    txt(s, x, y, size, c, width - 24);
  }
  function line(a, b, c, w = 2) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function arrow(a, b, c, w = 4) {
    line(a, b, c, w);
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    poly(
      [
        b,
        ...[-0.52, 0.52].map((r) => [
          b[0] - 19 * cos(h + r),
          b[1] - 19 * sin(h + r),
        ]),
      ],
      c,
    );
  }
  // Charged packets run along cubic arcs between projected junctions.
  function wire(
    a,
    b,
    c = C,
    k = 1,
    bend = 0,
    speed = 0.46,
    phase = 0,
    weight = 3,
  ) {
    if (k <= 0) return;
    const x = a[0],
      y = a[1],
      X = b[0],
      Y = b[1],
      m = (x + X) / 2;
    const point = (q) => [
      x + (X - x) * q * (1.5 - 1.5 * q + q * q),
      mix(y, Y, smooth(q)) + 3 * q * (1 - q) * bend,
    ];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(m, y + bend, m, Y + bend, X, Y);
    ctx.strokeStyle = fade(c, 0.12 + 0.45 * k);
    ctx.lineWidth = weight;
    ctx.stroke();
    if (speed === 0) return;
    const q = (t * speed + phase) % 1;
    for (let i = 6; i >= 0; i--) {
      const [px, py] = point(max(0, q - i * 0.014));
      dot(px, py, (weight * 0.6 + 2.4) * (1 - i / 8), fade(c, k * (1 - i / 8)));
    }
    if (weight >= 2) {
      const [px, py] = point(q);
      light(px, py, 17, c, k * 0.67);
      dot(px, py, 2.8, W);
    }
  }
  function orb(a, r, c, label = "", intensity = 1) {
    let [x, y, , z] = a;
    r *= z || 1;
    light(x, y, r * 2.3, c, 0.29 * intensity);
    const g = ctx.createRadialGradient(x - r * 0.36, y - r * 0.45, 0, x, y, r);
    [
      [0, "#ffffff"],
      [0.13, c],
      [0.53, fade(c, 0.62)],
      [0.85, "#0d1531"],
      [1, c],
    ].forEach(([q, col]) => g.addColorStop(q, col));
    dot(x, y, r, "#111834");
    dot(x, y, r, g);
    if (r > 26) {
      ctx.strokeStyle = fade(c, 0.64);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r + 5, t, t + pi * 1.38);
      ctx.stroke();
      if (label) {
        dot(x, y, r * 0.78, "#09162ac9");
        txt(label, x, y, min(38, r * 0.75), W, r * 1.55);
      }
    }
  }
  function ring(a, r, c, tilt = 0.36) {
    const [x, y] = a,
      ang = 0.24 * sin(t * 0.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * tilt, 0, 0, tau);
    ctx.strokeStyle = fade(c, 0.68);
    ctx.lineWidth = 2;
    ctx.stroke();
    const q = t * 1.45;
    light(r * cos(q), r * tilt * sin(q), 17, c);
    dot(r * cos(q), r * tilt * sin(q), 5, W);
    ctx.restore();
  }
  function backdrop() {
    const project = camera(720, 375, 0.055 * sin(t * 0.23), -0.25, 1280);
    for (let i = -16; i <= 16; i++) {
      line(
        project(i * 80, 230, -440),
        project(i * 80, 230, 1640),
        fade(C, 0.1),
        1.2,
      );
      line(
        project(-1800, 230, 80 * i + 560),
        project(1800, 230, 80 * i + 560),
        fade(C, 0.095),
        1,
      );
    }
    for (let i = 0; i < 125; i++) {
      const x = 1440 * rnd(i) + 20 * cos(i + t * 0.3),
        y = 115 + 508 * rnd(i + 160) + 25 * sin(t * 0.3 + i);
      dot(
        x,
        y,
        1 + rnd(i) * 1.7,
        fade(i % 2 ? P : C, 0.17 + 0.12 * sin(i + t)),
      );
    }
    light(230 + 80 * sin(0.24 * t), 370, 410, C, 0.095);
    light(1080, 350 + 100 * sin(0.29 * t), 440, P, 0.12);
  }
  // Project the actual dataset as an extruded voxel surface. Individual cells can fly to new coordinates.
  function pixels(img, x, y, size, opt = {}) {
    const {
      angle = 0.3 + 0.16 * sin(t * 0.48),
      pitch = 0.08 * cos(0.53 * t),
      depth = 30,
      explode = 0,
      unroll = 0,
      scan = null,
      tint = C,
      scale = 1,
      assemble = 1,
    } = opt;
    const pr = camera(x, y, angle, pitch),
      n = img.length,
      d = size / n,
      h = size / 2,
      points = [];
    const rect = (a, b, w, l, z) => [
      pr(a, b, z),
      pr(a + w, b, z),
      pr(a + w, b + l, z),
      pr(a, b + l, z),
    ];
    const corners = rect(-h - 8, -h - 8, size + 16, size + 16, 4);
    alpha((1 - explode) * (1 - unroll), () =>
      poly(corners, "#081226c9", fade(tint, 0.58), 2.5),
    );
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const m = j * n + i,
          v = img[j][i] / 255,
          xx = i * d - h,
          yy = j * d - h;
        if (!v && n > 15 && !unroll) continue;
        const z = -v * depth,
          dx = explode * (rnd(m) * 400 - 200),
          dy = explode * (rnd(m + 1000) * 330 - 165);
        if (assemble < 1 && rnd(m + 27) > 0.12 + assemble * 0.9) continue;
        const p = pr(xx + d / 2, yy + d / 2, z);
        if (unroll > 0 || explode > 0) {
          const q = unroll;
          const xx2 = mix(p[0] + dx, x - 588 + m * 1.5, q),
            yy2 = mix(p[1] + dy, y, q);
          const width = mix(d * 0.9, 1.45, q),
            height = mix(d * 0.9, 89, q);
          ctx.fillStyle = fade(v > 0.64 ? W : tint, 0.16 + v * 0.84);
          ctx.fillRect(xx2 - width / 2, yy2 - height / 2, width, height);
          continue;
        }
        points.push([p[2], xx, yy, z, v, i, j]);
      }
    points.sort((a, b) => b[0] - a[0]);
    for (const [, xx, yy, z, v, i, j] of points) {
      let c = opt.rainbow ? [C, G, P, A][(i + j) % 4] : tint;
      if (v > 0.02 && depth > 7) {
        const a = angle > 0 ? xx : xx + d * 0.96,
          b = pitch > 0 ? yy + d * 0.96 : yy;
        poly(
          [pr(a, yy, z), pr(a, yy + d, z), pr(a, yy + d), pr(a, yy)],
          fade(c, 0.27 + 0.2 * v),
        );
        poly(
          [pr(xx, b, z), pr(xx + d, b, z), pr(xx + d, b), pr(xx, b)],
          fade(c, 0.15 + 0.13 * v),
        );
      }
      const top = rect(xx, yy, d * 0.93, d * 0.93, z);
      poly(top, fade(c, (v * 0.91 + 0.075) * scale));
      if (v > 0.5) poly(top, fade(W, (v - 0.5) * 1.48));
    }
    if (scan) {
      const [col, row, k] = scan;
      const p = rect(col * d - h, row * d - h, k * d, k * d, -depth - 3);
      poly(p, fade(A, 0.29), A, 5);
      for (const [xx, yy] of p) dot(xx, yy, 4, W);
      return pr((col + k / 2) * d - h, (row + k / 2) * d - h, -depth - 5);
    }
  }
  // Camera orbit reveals the depth of each layer. Node counts in the sketch are compressed.
  function network(x, y, w, h, counts, opt = {}) {
    const {
      flow = 1,
      reverse = false,
      focus = -1,
      labels = [],
      flat = false,
    } = opt;
    const cam = camera(
      x,
      y,
      flat ? 0 : 0.22 * sin(t * 0.39),
      flat ? 0 : 0.13 * cos(t * 0.42),
      1850,
    );
    const cols = counts.map((n, i) =>
      Array.from({ length: n }, (_, j) =>
        cam(
          w * (i / (counts.length - 1) - 0.5),
          (h * (j - (n - 1) / 2)) / max(2, n - 1),
          flat ? 0 : sin(j * 2 + i + t * 0.37) * 105,
        ),
      ),
    );
    const hues = [C, P, F, G];
    let nodes = [];
    cols.forEach((col, i) => {
      const c = i === counts.length - 1 ? G : hues[i % 4];
      const active = focus < 0 || focus === i;
      col.forEach((p, j) => {
        if (i)
          cols[i - 1].forEach((q, k) => {
            const lit = (k + j * 2) % 4 === 0;
            wire(
              reverse ? p : q,
              reverse ? q : p,
              reverse ? A : c,
              flow * (lit ? 0.88 : 0.21),
              8 * sin(k + j),
              lit ? 0.52 : 0,
              rnd(k + j * 3),
              lit ? 3 : 1.6,
            );
          });
        nodes.push([p, (active ? 1.2 : 1) * min(28, 112 / col.length), c]);
      });
    });
    nodes
      .sort((a, b) => b[0][2] - a[0][2])
      .forEach(([p, r, c]) => orb(p, r, c));
    labels.forEach(
      (l, i) =>
        l &&
        tag(
          l,
          x + w * (i / (counts.length - 1) - 0.5),
          y + h / 2 + 62,
          i === counts.length - 1 ? G : hues[i % 4],
          27,
          256,
        ),
    );
    return cols;
  }
  function grid(m, x, y, w, h, places = 2, focus = -1, c = C, reveal = 1) {
    const n = m.length,
      k = m[0].length;
    m.forEach((row, j) =>
      row.forEach((v, i) => {
        let a = x + (i - (k - 1) / 2) * w,
          b = y + (j - (n - 1) / 2) * h,
          idx = j * k + i,
          color = idx === focus ? A : v < 0 ? F : c;
        const on = clamp(reveal * n * k - idx);
        box(a - w * 0.48, b - h * 0.47, w * 0.96, h * 0.94, "#0c1831", 9);
        box(
          a - w * 0.48,
          b - h * 0.47,
          w * 0.96,
          h * 0.94,
          fade(color, idx === focus ? 0.48 : 0.09 + min(0.32, abs(v) * 0.35)),
          9,
          fade(color, idx === focus ? 1 : 0.42),
          idx === focus ? 4 : 1.6,
        );
        alpha(on, () =>
          txt(v.toFixed(places), a, b, min(34, w * 0.36), W, w * 0.86),
        );
      }),
    );
  }
  function vector(arr, x, y, w, h, n = 1, highlight = -1) {
    const dx = w / arr.length,
      peak = max(0.001, ...arr.map(abs));
    arr.forEach((v, i) => {
      const c = i === highlight ? A : v < 0 ? P : C;
      const q = clamp(n * arr.length - i);
      box(
        x + i * dx,
        y - h / 2,
        dx * 0.86,
        h,
        fade(c, 0.09 + ((0.81 * abs(v)) / peak) * q),
        min(dx * 0.15, 5),
        i === highlight ? A : null,
        3,
      );
    });
  }
  function rank(bars, x, y, w, k, dh = 100) {
    bars.forEach(([name, p], i) => {
      const c = [G, P, C, A][i % 4],
        yy = y + dh * i;
      txt(name, x - 23, yy, 32, W, 271, "right");
      box(x, yy - 20, w, 40, "#1b2b49", 12);
      const q = clamp(k * 1.5 - i * 0.22);
      if (q) {
        box(x, yy - 20, max(3, w * p * q), 40, c, 12);
        light(x + w * p * q, yy, 33, c, 0.28);
      }
      txt(
        p * q < 0.0005 && p > 0 && q === 1
          ? "<0.1%"
          : (100 * p * q).toFixed(1) + "%",
        x + w + 17,
        yy,
        32,
        c,
        160,
        "left",
      );
    });
  }
  function column(x, y, w, h, c) {
    const dx = w * 0.24;
    box(x, y - h, w, h, fade(c, 0.78), 3);
    poly(
      [
        [x, y - h],
        [x + dx, y - h - dx],
        [x + w + dx, y - h - dx],
        [x + w, y - h],
      ],
      c,
    );
    poly(
      [
        [x + w, y - h],
        [x + w + dx, y - h - dx],
        [x + w + dx, y - dx],
        [x + w, y],
      ],
      fade(c, 0.4),
    );
  }
  let rendered = -1;
  function paint(now, force = false) {
    const frame = Math.floor(now * 30 + 0.0001);
    if (!force && rendered === frame) return;
    rendered = frame;
    t = frame / 30;
    beat = min(
      15,
      max(
        0,
        T.findLastIndex((n) => n <= t),
      ),
    );
    part = Math.floor(beat / 4);
    const scene = scenes[part],
      span = T[beat + 1] - T[beat];
    u = (beat % 4) + clamp((t - T[beat]) / span);
    if (el("world").dataset.beat !== String(beat)) {
      el("step").textContent = "A" + unit + "   /   " + scene.name;
      el("heading").textContent = scene.heading;
      el("num").textContent = "0" + (part + 1) + "   /   04";
      el("speech").textContent = scene.phrases[beat % 4];
      el("world").dataset.beat = beat;
    }
    [...el("eq").children].forEach(
      (e, i) =>
        (e.style.height =
          7 + 0.41 * (lesson.levels[Math.floor(t * 20) + i - 2] || 0) + "px"),
    );
    ctx.clearRect(0, 0, 1440, 810);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    backdrop();
    const into = part === 0 ? 1 : smooth((t - scene.start) / 0.55),
      out = part === 3 ? 1 : smooth((scene.end - t) / 0.42);
    const scale = 1 + (1 - out) * 0.16 - (1 - into) * 0.1;
    ctx.translate(720, 368);
    ctx.scale(scale, scale);
    ctx.translate(-720, -368);
    ctx.globalAlpha = 0.13 + 0.87 * min(into, out);
    [neuron, prepare, dense, convolve, sequence, opinion, attention, generate][
      unit - 1
    ]();
    ctx.restore();
  }

  function neuron() {
    if (part === 0) {
      const reveal = at(1.72, 1),
        x = mix(713, 241, reveal),
        h = mix(416, 308, reveal);
      pixels(I, x, 340, h, {
        depth: 12 + at(0.75) * 48,
        angle: sin(t * 0.49) * 0.29 + 0.18,
        tint: C,
      });
      tag("28 × 28", x, 599, C);
      alpha(1 - at(0.9), () => txt("Etik", 1126, 325, 56, G));
      if (u < 2)
        alpha(at(0.94, 0.36) * (1 - reveal), () => {
          for (let i = 0; i < 4; i++)
            tag(
              [0, 99, 115, 255][i],
              i < 2 ? 293 : 1140,
              258 + 147 * (i % 2),
              [M, C, P, W][i],
              36,
            );
        });
      alpha(reveal, () => {
        const cols = network(924, 336, 702, 315, [5, 7, 5, 3], {
          labels: ["Kirish", "Neyronlar", "Neyronlar", "Chiqish"],
        });
        cols[0].forEach((p, i) =>
          wire([x + 148, 290 + i * 30], p, C, 0.9, 0, 0.58, i / 5),
        );
        alpha(at(3), () => {
          ring(cols[1][3], 64, A, 0.48);
        });
      });
    } else if (part === 1) {
      const k = at(0),
        r = at(1),
        q = at(2),
        z = at(3);
      const core = [mix(740, 1080, r), 335];
      orb(core, 85 + 25 * k, P, "Σ");
      ring(core, 145, P);
      tag("1 ta neyron", core[0], 533, P);
      alpha(1 - r, () => {
        for (let i = 0; i < 8; i++) {
          const p = [170, 141 + i * 57];
          wire(p, core, C, 0.9, 0, 0.4, i / 8);
          orb(p, 18, C);
        }
      });
      alpha(r * (1 - q), () => {
        [
          [220, "Bo‘y"],
          [458, "En"],
        ].forEach(([y, l], i) => {
          wire([447, y], [990, 335], i ? G : C, 1, 0, 0.46, i * 0.5, 6);
          orb([400, y], 47, i ? G : C, i ? "x₂" : "x₁");
          txt(l, 255, y, 43, W);
        });
        tag("2 ta kirish", 407, 584, C);
      });
      alpha(q, () => {
        plane(I, 328, 332, 361, { depth: 22 });
        for (let i = 0; i < 23; i++)
          wire(
            [515, 158 + 15 * i],
            [992, 335],
            i % 2 ? P : C,
            0.14 + z * 0.55,
            20 * sin(i),
            0.5,
            i * 0.23,
            1.8,
          );
        tag(z > 0.5 ? "28 × 28 = 784" : "28 × 28", 333, 582, C);
        alpha(z, () => tag("784 ta kirish", 714, 164, A, 34));
      });
    } else if (part === 2) {
      const data = [
        ["1.0", "× 0.8", "+0.80", C],
        ["0.5", "× (−0.4)", "−0.20", F],
        ["0.8", "× 0.6", "+0.48", G],
      ];
      data.forEach(([v, w, h, c], i) => {
        const y = 181 + i * 147,
          k = at(1 + i, 0.57);
        orb([174, y], 50, c, v);
        wire([232, y], [438, y], c, 0.7, 0, 0.6, i * 0.2);
        tag(w, 477, y, c, 40, 260);
        alpha(k, () => {
          wire([587, y], [1035, 327], c, 1, 0, 0.59, i * 0.35, 5);
          tag(h, 739, y, c, 38);
        });
      });
      const value = 0.8 * at(1) - 0.2 * at(2) + 0.48 * at(3);
      orb([1137, 327], 99, P, value.toFixed(2));
      ring([1137, 327], 138, P);
      txt("Yig‘indi", 1137, 503, 36, P);
      tag("Misol uchun 3 ta signal", 421, 606, A, 31);
      alpha(at(3.42, 0.37), () =>
        txt("0.80 − 0.20 + 0.48 = 1.08", 1060, 603, 36, G),
      );
    } else {
      const y = 319;
      orb([200, y], 78, C, "1.08");
      tag("− 0.30", 201, 472, F, 40);
      wire([285, y], [506, y], P, 0.96, 0, 0.45, 0, 6);
      orb([530, y], 69, P, (1.08 - 0.3 * at(0)).toFixed(2));
      alpha(1 - at(3), () => {
        const left = 725,
          w = 484,
          bot = 488;
        line([left, 147], [left, bot], M);
        line([left, bot], [left + w, bot], M);
        for (let i = 0; i < 3; i++) txt(i / 2, left - 35, bot - 160 * i, 26, M);
        const pos = (h) => [
          left + w * h,
          bot - 320 / (1 + Math.exp(-10 * (h - 0.5))),
        ];
        for (let i = 1; i <= 120 * at(1, 0.9); i++)
          line(pos((i - 1) / 120), pos(i / 120), G, 6);
        const p = pos(0.578);
        alpha(at(1.7), () => {
          line([p[0], bot], p, A, 3);
          orb(p, 14, A);
          tag("0.78", p[0], 545, A);
          tag("0.69", p[0] + 141, p[1] + 18, G, 39);
        });
        txt("Sigmoid", 1028, 610, 37, G);
      });
      alpha(at(3), () => {
        wire([605, y], [792, y], G);
        network(1016, 326, 443, 302, [3, 6, 4], {
          labels: ["0.69", "Qatlam", "Etik"],
        });
      });
    }
  }

  function prepare() {
    const raw = S[0].matrix;
    if (part === 0) {
      const split = at(1.72, 1);
      const x = mix(720, 320, split);
      const p = pixels(I, x, 348, 416, {
        angle: 0.32 * cos(0.38 * t),
        depth: 33,
        scan: [12, 12, 4],
      });
      alpha(1 - split, () => {
        tag("Piksel", 1150, 233, A, 43);
        wire(p, [1065, 242], A, 0.95, -68);
      });
      alpha(split, () => {
        wire(p, [724, 327], A, 0.8, -51);
        grid(raw, 1004, 331, 132, 95, 0, 2, C, at(2));
        tag("0 · qora", 857, 593, M);
        tag("255 · oq", 1165, 593, W);
      });
    } else if (part === 1) {
      plane(I, 341, 342, 358, { angle: 0.16 });
      const yScan = 164 + 354 * ((t * 0.29) % 1);
      line([149, yScan], [530, yScan], G, 4);
      light(340, yScan, 92, G, 0.16);
      const q = at(3);
      ["1   O‘lcham", "2   Toifa", "3   Takror"].forEach((s, i) => {
        const y = 179 + 143 * i,
          k = at(1 + i);
        txt(s, 678, y, 34, M, 280, "left");
        wire([534, y + 27], [658, y], C, 0.61, 0, 0.63, i * 0.3);
        tag(
          k > 0.58 ? ["28 × 28", "9 · Etik", "Nusxani ajrating"][i] : "?",
          1146,
          y,
          k > 0.58 ? G : P,
          34,
        );
      });
      alpha(q, () => {
        plane(I, 530, 508, 157, { tint: F });
        tag("Bir xil rasm", 369, 616, F);
      });
    } else if (part === 2) {
      grid(raw, 309, 335, 115, 94, 0, 2);
      tag("÷ 255", 718, 258, P, 39);
      arrow([578, 348], [844, 348], P);
      alpha(at(1), () => {
        const q = at(2),
          z = at(3);
        grid(S[2].matrix, 1129, 335, 120, 94, 3, 2, G, z);
        const a = v2([366, 195], [1189, 195], q);
        if (z < 0.97)
          tag((115 / (1 + 254 * q)).toFixed(q ? 3 : 0), a[0], a[1], A, 30);
      });
      txt("115 ÷ 255 ≈ 0.451", 720, 606, 46, G);
    } else {
      let groups = [
        ["O‘qitish", "54 000", C],
        ["Validatsiya", "6 000", P],
        ["Test", "10 000", G],
      ];
      for (let i = 0; i < 70; i++) {
        const j = i < 54 ? 0 : i < 60 ? 1 : 2,
          k = i - [0, 54, 60][j],
          a = at(1 + j + (k % 6) * 0.06, 0.54);
        const x = mix(
          262 + (i % 14) * 70,
          [118, 777, 1098][j] + (k % [9, 3, 5][j]) * 61,
          a,
        );
        const y =
          mix(
            214 + Math.floor(i / 14) * 67,
            163 + Math.floor(k / [9, 3, 5][j]) * 55,
            a,
          ) -
          61 * sin(pi * a);
        column(x, y + 38, 42, 40, groups[j][2]);
      }
      groups.forEach(([l, num, c], j) =>
        alpha(at(1 + j), () => {
          const x = [384, 862, 1240][j];
          txt(num, x, 535, 47, c);
          txt(l, x, 595, 34, W);
        }),
      );
      alpha(1 - at(1), () => tag("70 000 ta rasm", 720, 599, C, 42));
    }
  }

  function dense() {
    if (part === 0) {
      const r = at(1),
        k = at(2);
      alpha(1 - k, () => {
        pixels(I, 720, 334, 375, { unroll: r, angle: 0.4 - 0.3 * r });
        tag(r > 0.5 ? "1 × 784" : "28 × 28", 720, 596, C);
        alpha(r, () => {
          txt("1", 139, 438, 30, M);
          txt("784", 1304, 438, 30, M);
          arrow([179, 438], [1238, 438], C, 2.5);
        });
      });
      alpha(k, () => {
        network(715, 331, 1000, 349, [8, 9, 6], {
          flow: 0.84,
          labels: ["784 ta kirish", "128 ta neyron", "10 ta ball"],
        });
        txt("Qisqartirilgan chizma", 710, 622, 26, M);
      });
    } else if (part === 1) {
      const logits = S[2].vector,
        k = at(1.25, 0.39);
      alpha(1 - at(1, 0.26), () => {
        logits.forEach((v, i) => {
          const x = 135 + i * 125,
            h = v * 12;
          column(x, 381 - min(0, h), 60, abs(h), h > 0 ? C : F);
          txt(v.toFixed(1), x + 32, 552, 33, h > 0 ? C : F);
        });
        line([92, 381], [1350, 381], M);
        txt("10 ta xom ball", 720, 613, 37);
      });
      alpha(k, () => {
        plane(I, 277, 337, 314);
        rank(S[2].bars, 828, 206, 392, at(1, 0.97), 117);
        tag(
          u >= 3 ? "Asl yorliq · Ko‘ylak" : "Yorliq yashirin",
          296,
          593,
          u >= 3 ? G : M,
        );
        tag("Softmax   ·   jami 100%", 956, 581, P);
      });
    } else if (part === 2) {
      const p = mix(0.5, S[3].probability, at(2, 1.24));
      const pos = (x) => [195 + x * 779, 520 + Math.log(x) * 152];
      line([195, 120], [195, 520], M);
      line([195, 520], [999, 520], M);
      for (let i = 10; i <= 100; i++)
        line(pos((i - 1) / 100), pos(i / 100), P, 7);
      txt("Xato", 105, 154, 34, M);
      txt("To‘g‘ri sinf ulushi", 580, 613, 33);
      const a = pos(p);
      line(a, [a[0], 520], A, 3);
      orb(a, 21, A);
      ring(a, 42, A, 0.64);
      tag("p = " + p.toFixed(4), a[0], 564, A, 29);
      txt("−ln(p)", 1180, 219, 44, M);
      txt((-Math.log(p)).toFixed(6), 1180, 302, 47, G);
      alpha(at(3), () => tag("0 ga yaqin", 1198, 406, G));
    } else {
      network(720, 294, 937, 274, [7, 8, 4], {
        reverse: u < 3,
        labels: ["Kirish", "Yashirin qatlam", "Xato"],
      });
      const k = at(2);
      if (u < 3) {
        tag(
          u < 1
            ? "Xato signali ←"
            : k > 0.5
              ? "w ← w − 0.001 × gradient"
              : "Gradient → xato ortishi",
          720,
          601,
          A,
          36,
          845,
        );
      } else txt(S[4].math, 715, 599, 42, G);
    }
  }

  function convolve() {
    if (part === 0) {
      const k = at(2),
        z = at(3),
        x = mix(684, 342, k);
      const a = roundCell(1 + 11 * k),
        b = roundCell(17 - 3 * k);
      const p = pixels(I, x, 336, 440, {
        angle: 0.31 * cos(t * 0.42),
        depth: 14,
        scan: u >= 1 ? [a, b, 3] : null,
      });
      alpha(1 - k, () => {
        const q = 0.16 + min(1, u) * 0.7;
        const ix = Math.round(27 * q),
          iy = I.findIndex((row) => row[ix] > 45);
        const [xx, yy] = camera(
          x,
          336,
          0.31 * cos(t * 0.42),
          0.08 * cos(0.53 * t),
        )(((ix - 13.5) * 440) / 28, ((max(0, iy) - 13.5) * 440) / 28, -14);
        ring([xx, yy], 41, A, 1);
        light(xx, yy, 42, A);
        tag("Chegara", 1127, 212, A, 37);
        wire([xx, yy], [1026, 215], A, 0.94, -50);
      });
      alpha(k, () => {
        wire(p, [816, 333], A, 1, -50);
        grid(S[0].matrix, 1076, 335, 159, 114, 3, 4, C, z);
        tag("3 × 3 piksel", 1076, 594, C, 36);
        tag("x = 13  ·  y = 15", 346, 594, A);
      });
    } else if (part === 1) {
      const k = at(1, 0.92),
        idx = u < 1 ? -1 : u < 2 ? min(8, Math.floor(k * 9)) : 4;
      const m = [S[0].matrix, S[1].matrix, S[1].second];
      m.forEach((row, j) => {
        const x = 242 + j * 474;
        txt(["Piksel", "Vazn", "Hissa"][j], x, 149, 35, [C, P, G][j]);
        grid(row, x, 340, 126, 91, 3, idx, [C, P, G][j], j === 2 ? k : 1);
      });
      txt("×", 480, 334, 54);
      txt("=", 951, 334, 54);
      if (u >= 2) {
        const r = at(2);
        for (let i = 0; i < 9; i++) {
          const [x, y] = v2(
            [1190 + 126 * ((i % 3) - 1), 340 + 91 * (Math.floor(i / 3) - 1)],
            [845, 565],
            r,
          );
          light(x, y, 29, G);
          dot(x, y, 5, W);
        }
        tag(S[1].math, 667, 577, G, 39, 947);
        alpha(at(3), () => {
          wire([1050, 574], [1190, 574], G);
          box(1193, 536, 75, 75, fade(G, 0.39), 9, G, 3);
          light(1230, 573, 55, G);
        });
      } else txt("9 ta mos juftlik", 720, 579, 38, M);
    } else if (part === 2) {
      const k = at(0),
        z = at(2),
        q = at(3);
      const mat = S[2].matrix;
      pixels(S[2].images[0], 273, 337, 354, {
        tint: C,
        scan: [12, 14, 2],
        angle: 0.25,
      });
      tag("28 × 28", 276, 570, C);
      wire([460, 334], [561, 334], C, k, 0, 0.6);
      const peak = mat.flat().indexOf(max(...mat.flat()));
      grid(mat, 734, 330, 150, 119, 3, z > 0.4 ? peak : -1, G, k);
      tag(
        u < 1 ? "Javoblar" : u < 2 ? "ReLU · manfiy → 0" : S[2].math,
        738,
        561,
        u < 2 ? P : A,
        29,
      );
      alpha(z, () => {
        wire([886, 341], [1031, 341], A, 1, -30);
        orb([1148, 330], 66, A, "max");
      });
      alpha(q, () => {
        pixels(S[2].images[1], 1165, 333, 267, { tint: G, assemble: q });
        tag("14 × 14", 1172, 568, G);
      });
    } else {
      const k = at(1),
        z = at(2);
      const w = mix(276, 184, k);
      S[3].images.forEach((im, i) => {
        const x = mix(294 + i * 425, 180 + i * 124, k),
          y = 302 + (i - 1) * 75 * k;
        pixels(im, x, y, w, {
          tint: [P, C, G][i],
          depth: 46,
          angle: 0.45 + 0.22 * cos(t + i),
        });
        alpha(1 - k, () => tag("Kanal " + i, x, 559, [P, C, G][i]));
      });
      alpha(k, () => {
        tag("64 × 7 × 7", 306, 563, C);
        wire([534, 360], [648, 360], C);
        orb([681, 360], 56, P, "3 136");
      });
      alpha(z, () => {
        rank(S[3].bars, 1000, 209, 257, z, 125);
        tag("10 toifadan 3 tasi", 1125, 573, G);
      });
    }
  }
  function roundCell(n) {
    return Math.max(0, Math.round(n));
  }
  function sequence() {
    const values = S[0].series[0],
      means = values.reduce((a, b) => a + b) / 28;
    if (part === 0) {
      const q = at(0.65, 1.17);
      alpha(1 - at(0.65, 0.3), () => {
        pixels(I, 316, 306, 316, { angle: 0.44 * sin(t * 0.71) });
        txt("Krossovka", 766, 242, 54, C);
        txt("Keyingi 7 kun", 766, 352, 41, P);
      });
      line([69, 489], [1355, 489], M);
      for (let i = 0; i < 28; i++) {
        const x = 75 + i * 36,
          h = values[i] * 11;
        column(x, 486, 22, h * clamp(q * 28 - i), i === 27 ? A : C);
        if (i % 7 === 0) txt(i + 1, x + 13, 522, 25, M);
      }
      box(1111, 156, 232, 318, "#271f49", 17, P, 2.4);
      txt("?", 1227, 300, 89, P);
      tag("7 kun", 1227, 555, P);
      if (u < 3) tag("28 kunlik savdo", 586, 600, C, 38);
      else {
        const y = 486 - means * 11;
        line([69, y], [1070, y], A, 4);
        tag("O‘rtacha " + means.toFixed(2) + " dona", 560, 153, A);
        tag("22 ÷ 18.25 ≈ 1.21", 575, 596, G, 37);
      }
    } else if (part === 1) {
      const k = at(0, 3.2),
        last = 25 + min(2, Math.floor(k * 3));
      for (let j = 0; j < 3; j++) {
        const x = 262 + 450 * j,
          i = 25 + j,
          y = 318;
        tag(
          i + 1 + "-kun · " + values[i] + " dona",
          x,
          150,
          i === last ? A : M,
        );
        wire([x, 184], [x, y - 67], C, 0.86, 0, 0.63, j / 3);
        if (j < 2) wire([x + 73, y], [x + 374, y], P, 1, -44, 0.52, j * 0.5, 5);
        orb([x, y], 61, i === last ? A : P, "h" + (i + 1));
        if (i === last) ring([x, y], 89, A, 0.81);
        vector(S[2].heat[i], x - 183, 485, 366, 75, clamp(k * 4 - j));
      }
      txt(
        u < 3
          ? "Xotira  ·  har kuni 32 son"
          : "28-kun holati → 7 kunlik prognoz",
        720,
        604,
        37,
        G,
      );
    } else if (part === 2) {
      const [pred, actual] = S[3].series;
      const k = at(0, 0.94),
        z = at(2, 0.86);
      tag("Taxmin", 395, 147, C);
      tag("Sotuv", 1016, 147, P);
      for (let i = 0; i < 7; i++) {
        const x = 128 + i * 182;
        const h = pred[i] * 10 * clamp(7 * k - i),
          g = actual[i] * 10 * clamp(7 * z - i);
        column(x, 493, 43, h, C);
        if (g) column(x + 58, 493, 43, g, P);
        txt(i + 29 + "-kun", x + 48, 529, 26, M);
        if (i === 0 && u >= 1) txt("16.9", x + 21, 493 - h - 39, 29, C);
        if (i === 0 && u >= 2) txt("12", x + 83, 493 - g - 38, 29, P);
      }
      alpha(at(3), () => tag("|16.9 − 12| ≈ 4.9 dona", 720, 607, A, 39, 630));
    } else {
      const [actual, ...pred] = S[4].series;
      const errors = pred.map(
        (arr) => arr.reduce((sum, v, i) => sum + abs(actual[i] - v), 0) / 7,
      );
      errors.forEach((v, i) => {
        const y = 183 + i * 148,
          c = [C, P, G][i],
          q = at(i);
        tag(["RNN", "LSTM", "GRU"][i], 164, y, c, 32);
        if (u < 3) {
          const count = [1, 3, 2][i];
          alpha(q, () => {
            wire([307, y], [850, y], c, 0.88, 0, 0.57, i * 0.33, 6);
            for (let j = 0; j < count; j++)
              orb([397 + j * 162, y], 37, c, count === 1 ? "h" : j + 1);
            txt(["Holat", "Alohida xotira", "2 ta darvoza"][i], 1112, y, 34, c);
          });
        } else {
          box(
            305,
            y - 23,
            Math.max(2, v * 125 * at(3)),
            46,
            v === min(...errors) ? G : P,
            10,
          );
          txt(v.toFixed(2) + " dona", 1199, y, 38, W);
        }
      });
      txt(
        u >= 3
          ? "Kunlik o‘rtacha mutlaq xato · MAE"
          : "Xotira boshqaruvi · soddalashtirilgan",
        720,
        620,
        33,
        M,
      );
    }
  }

  function words(tokens, y, gap = 316, highlight = -1) {
    tokens.forEach((word, i) =>
      tag(
        word,
        720 + (i - (tokens.length - 1) / 2) * gap,
        y,
        i === highlight ? A : C,
        38,
        gap - 22,
      ),
    );
  }
  function opinion() {
    const chips = S[0].chips.map((x) => x.split(" · ")),
      tokens = chips.map((x) => x[0]);
    if (part === 0) {
      const z = at(2),
        r = at(3);
      alpha(1 - z, () => {
        box(207, 196, 1027, 197, "#153959", 50, C);
        poly(
          [
            [277, 391],
            [268, 460],
            [368, 391],
          ],
          "#153959",
          C,
          2,
        );
        txt("Sifati juda yomon", 720, 294, 70, W);
        txt(u < 1 ? "Mijoz izohi" : "Matn → sonlar", 720, 548, 45, P);
      });
      alpha(z, () => {
        words(tokens, 210, 411);
        chips.forEach(([, id], i) => {
          const x = 309 + i * 411;
          wire([x, 251], [x, 394], P, 0.94, 0, 0.58, i * 0.3, 5);
          alpha(r, () => orb([x, 455], 63, P, id));
        });
        tag("So‘z → lug‘atdagi raqam", 720, 596, P, 34, 581);
      });
    } else if (part === 1) {
      S[1].heat.forEach((row, j) => {
        const y = 173 + j * 158;
        tag(chips[j].join("  ·  "), 189, y, C, 31);
        wire([333, y], [455, y], C, 0.95, 0, 0.6, j * 0.26);
        const progress = at(0.35 + j * 0.69, 0.68);
        // Each learned coordinate becomes its own floating prism. Height encodes magnitude.
        const cam = camera(889, y, 0.23 * cos(t * 0.61 + j * 0.29), 0.29, 1800);
        const peak = max(...row.map(abs));
        const selected = Math.floor(t * 3) % 32;
        row.forEach((v, i) => {
          const x = (i - 15.5) * 26,
            height = (19 + (65 * abs(v)) / peak) * clamp(32 * progress - i);
          const c = i === selected ? A : v < 0 ? P : C,
            h = height / 2;
          const corner = (l, b, z) => cam(x + l, b, z);
          poly(
            [
              corner(-10, -h, 18),
              corner(10, -h, 18),
              corner(10, -h, -18),
              corner(-10, -h, -18),
            ],
            c,
          );
          poly(
            [
              corner(-10, -h, -18),
              corner(10, -h, -18),
              corner(10, h, -18),
              corner(-10, h, -18),
            ],
            fade(c, 0.34 + (0.6 * abs(v)) / peak),
            c,
          );
          if (i === selected && height > 0) {
            const [px, py] = corner(0, 0, -18);
            light(px, py, 38, A);
          }
        });
      });
      tag("3 × 32 = 96", 725, 608, P, 37);
    } else if (part === 2) {
      const a = S[1].heat,
        k = at(1),
        z = at(2),
        q = at(3);
      a.forEach((row, j) => {
        const y = mix(164 + j * 100, 364 - j * 100, q);
        txt(tokens[j], 140, y, 31, C, 205);
        vector(row, 274, y, 1044, 61, 1, z > 0.5 ? -1 : 0);
      });
      alpha(k, () => {
        for (let i = 0; i < 32; i++) {
          const x = 290 + i * 32.62;
          if (!i || z > i / 32)
            wire([x, 401], [x, 477], i ? C : A, 0.7, 0, 0.62, i / 32, 1.6);
        }
        vector(
          S[2].vector,
          274,
          522,
          1044,
          63,
          max(1 / 32, z),
          z > 0.5 ? -1 : 0,
        );
        txt("O‘rtacha", 140, 522, 30, G);
        txt(
          u < 2
            ? "(" +
                a.map((row) => row[0].toFixed(2)).join(" + ") +
                ") ÷ 3 ≈ " +
                S[2].vector[0].toFixed(2)
            : u < 3
              ? "3 × 32 → 1 × 32"
              : "Tartib o‘zgardi, o‘rtacha bir xil",
          720,
          612,
          36,
          A,
        );
      });
    } else {
      const v = S[2].vector;
      vector(v, 79, 341, 336, 132);
      const k = at(2);
      [195, 344, 493].forEach((y, i) => {
        const c = [G, P, C][i];
        wire([418, 347], [584, y], c, 1, 0, 0.55, i * 0.3);
        orb([596, y], 44, c, i + 1);
      });
      alpha(1 - k, () => {
        txt("Xom ballar", 996, 123, 32, M);
        const scores = S[2].math.replace("Logitlar", "").split("·");
        S[3].bars.forEach(([s], i) => {
          txt(s, 868, 195 + i * 149, 38, W);
          tag(
            scores[["Salbiy", "Betaraf", "Ijobiy"].indexOf(s)].trim(),
            1144,
            195 + i * 149,
            P,
            34,
          );
        });
      });
      alpha(k, () => rank(S[3].bars, 916, 195, 297, k, 149));
      tag(
        u < 3 ? "32 son → 3 ball" : "So‘z tartibi ham muhim",
        715,
        604,
        A,
        34,
        634,
      );
    }
  }
  function attention() {
    const tokens = S[0].chips.map((s) => s.split(" · ")[0]);
    tokens[2] = "?";
    const x = (i) => 246 + i * 316;
    if (part === 0) {
      words(tokens, 330, 316, 2);
      alpha(at(1), () => {
        tag("Xaridorning savoli", 720, 153, P, 32);
        ring([x(2), 330], 79, A, 0.85);
      });
      alpha(at(2), () => {
        [0, 1, 3].forEach((i) =>
          wire([x(i), 374], [x(2), 400], P, 0.83, 157, 0.53, i * 0.29, 4),
        );
        tag(
          u < 3 ? "Chap va o‘ng kontekst" : "Maxsus token  ·  ID 2",
          718,
          606,
          A,
          34,
          580,
        );
      });
    } else if (part === 1) {
      words(tokens, 170, 316, 2);
      const add = at(1, 0.86),
        heads = at(3);
      S[1].heat.forEach((row, i) => {
        alpha(at(1), () => txt("+ " + (i + 1) + "-o‘rin", x(i), 261, 31, P));
        // Undo the measured positional contribution until its spoken cue, then add it.
        const v = row.map((val, j) => val - (1 - add) * S[1].position[i][j]);
        vector(v, x(i) - 130, 361, 260, 78, at(i * 0.14));
        alpha(at(1, 0.24) * (1 - add), () =>
          vector(S[1].position[i], x(i) - 130, 490 - 129 * add, 260, 64),
        );
      });
      alpha(heads, () => {
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++)
            wire(
              [x(i), 408],
              [x(j), 492],
              [C, P, F, G][j],
              i === j ? 0.96 : 0.47,
              0,
              0.68,
              i * 0.17 + j * 0.25,
              1.8,
            );
        for (let i = 0; i < 4; i++)
          orb([x(i), 524], 38, [C, P, F, G][i], "H" + (i + 1));
      });
      txt(
        u < 1
          ? "Token vektori"
          : u < 3
            ? "So‘z + joylashuv"
            : "4 ta diqqat boshi · har birida 8 o‘lchov",
        720,
        611,
        35,
        G,
      );
    } else if (part === 2) {
      const z = at(1),
        r = at(3);
      words(tokens, 558, 316, 2);
      S[2].bars.forEach(([, v], i) => {
        const k = at(i * 0.12, 0.49);
        const c = i === 3 && u >= 2 ? G : C;
        const start = [x(2), 239],
          end = [x(i), 410];
        wire(
          r ? end : start,
          r ? start : end,
          c,
          k,
          i === 2 ? 0 : -27,
          0.49,
          i * 0.21,
          2 + v * 16 * z,
        );
        alpha(k, () => orb([x(i), 441], 34, c, r ? "V" : "K"));
        alpha(z, () => tag((100 * v).toFixed(1) + "%", x(i), 336, c, 29));
      });
      orb([x(2), 182], 55, A, "Q");
      tag(r ? "V · qiymat" : "Q · so‘rov", 313, 167, P, 33);
      txt(u < 3 ? "K · kalit" : "Vaznli yig‘indi", 1230, 164, 29, G, 304);
    } else {
      const k = at(1),
        r = at(3);
      alpha(1 - r, () => {
        for (let i = 0; i < 4; i++) {
          const y = 153 + i * 128;
          wire(
            [225, y],
            [464, 343],
            [C, P, F, G][i],
            0.95,
            0,
            0.55,
            i * 0.11,
            5,
          );
          orb([194, y], 41, [C, P, F, G][i], "H" + (i + 1));
        }
        orb([505, 343], 66, P, "Σ");
        wire([572, 343], [703, 343], P, 0.83);
        alpha(k, () => rank(S[3].bars, 936, 198, 260, k, 144));
        txt("Barcha boshlar → 2 qatlam → lug‘at", 720, 609, 32, M);
      });
      alpha(r, () => {
        tokens[2] = "qancha";
        words(tokens, 347, 316, 2);
        ring([x(2), 347], 139, G, 0.54);
        txt("Mahsulot narxi qancha turadi?", 720, 549, 54, G);
      });
    }
  }
  function generate() {
    const fake = S[1].images[0],
      data = S[0].vector;
    if (part === 0) {
      const k = at(1),
        q = at(2),
        z = at(3);
      alpha(1 - q, () => {
        pixels(k < 0.5 ? I : fake, mix(345, 1054, k), 336, 366, {
          depth: 35,
          angle: 0.29 * cos(t * 0.69),
        });
        tag("Etik", mix(1064, 356, k), 334, P, 53);
        alpha(1 - k, () => arrow([610, 337], [850, 337], C, 7));
        alpha(k, () => {
          arrow([494, 337], [833, 337], A, 7);
          tag("+ shovqin", 652, 260, A);
        });
        txt(
          u < 1 ? "Tasvir → toifa" : "Toifa + shovqin → yangi tasvir",
          720,
          596,
          39,
          W,
        );
      });
      alpha(q, () => {
        const cam = camera(714, 259, 0.49 * sin(t * 0.4), 0.28);
        data.forEach((v, i) => {
          const p = cam(
            ((i % 12) - 5.5) * 92,
            (Math.floor(i / 12) - 1.5) * 62,
            75 * v,
          );
          orb(p, 10 + 5 * abs(v), v < 0 ? P : C);
        });
        tag("48 ta tasodifiy son", 716, 132, C, 31);
        alpha(z, () => {
          for (let i = 0; i < 10; i++)
            orb([301 + i * 94, 505], 32, i === 9 ? A : P, i === 9 ? "3" : "0");
          txt("Etik kodi  ·  10 ta qiymat", 720, 605, 34, A);
        });
      });
    } else if (part === 1) {
      const k = at(1),
        q = at(2),
        z = at(3);
      alpha(1 - z, () => {
        network(720, 321, 1048, 343, [5, 7, 8, 9], {
          flow: 0.46 + 0.54 * k,
          labels: ["58", "192", "384", "784"],
        });
        txt(
          q > 0.6
            ? "784 ta yorqinlik qiymati"
            : "Generator · soddalashtirilgan",
          720,
          610,
          35,
          G,
        );
      });
      alpha(z, () => {
        pixels(fake, 720, 336, 404, { assemble: z, tint: G, depth: 38 });
        tag("Yangi eskiz  ·  28 × 28", 720, 606, G, 36, 505);
      });
    } else if (part === 2) {
      const r = at(2);
      plane(I, 279, 308, 290, { angle: 0.3 });
      plane(fake, 1163, 308, 290, { angle: -0.3, tint: G });
      orb([720, 305], 89, P, "D");
      ring([720, 305], 137, P);
      wire([438, 305], [623, 305], C, 1, -33, 0.52, 0, 5);
      wire(
        r ? [807, 305] : [1010, 305],
        r ? [1010, 305] : [807, 305],
        r ? A : G,
        1,
        23,
        0.48,
        0,
        5,
      );
      ["Asl", "Sun’iy"].forEach((s, i) =>
        tag(
          s + (u >= 1 ? "  ·  " + S[2].bars[i][1].toFixed(3) : ""),
          i ? 1164 : 279,
          528,
          i ? G : C,
          33,
        ),
      );
      tag(
        r > 0.5 ? "D vaznlari saqlanadi" : "Diskriminator",
        724,
        153,
        P,
        32,
        396,
      );
      txt(
        u < 2
          ? "D rasmlarni ajratadi"
          : "Xato → generator vaznlari yangilanadi",
        720,
        612,
        36,
        A,
      );
    } else {
      plane(fake, 297, 330, 364, { tint: G, depth: 32 });
      wire([491, 332], [602, 332], G);
      orb([632, 332], 70, P, "CNN");
      alpha(at(1), () => rank(S[3].bars, 995, 201, 248, at(1), 129));
      txt(
        u < 2
          ? "Mustaqil tekshiruv"
          : u < 3
            ? "Toifa mosligi ≠ tasvir sifati"
            : "Tajribada shovqinni o‘zgartiring",
        720,
        604,
        38,
        A,
      );
    }
  }

  return paint;
}
