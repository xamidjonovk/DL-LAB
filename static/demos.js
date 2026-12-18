const colors = ["#45defa", "#af91ff", "#ffb158", "#63efb7"];
const experiments = [
  neuron,
  () => pixels(false),
  xor,
  () => pixels(true),
  series,
  () => words(false),
  () => words(true),
  latent,
];
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const range = (id, name, min, max, val, step = 1) =>
  `<label class="slider"><span class="line">${name}<output id="${id}V">${val}</output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
function value(id, d = 0) {
  const n = +$(id).value;
  $(id + "V").value = fmt(n, d);
  return n;
}
const options = (id, arr, i = 0, label = id) =>
  `<select id="${id}" aria-label="${label}">${arr.map((s, j) => `<option value="${j}" ${i === j ? "selected" : ""}>${s}</option>`).join("")}</select>`;
const choose = () => options("product", products, 7, "Mahsulot");
function action(html) {
  $("actions").insertAdjacentHTML("afterbegin", html);
}
function requestLab() {
  const stamp = serial;
  let latest = 0;
  return async (endpoint, data, render) => {
    const ticket = ++latest;
    $("error").hidden = true;
    labBook.pending();
    try {
      const res = await localInference("/api/lab/" + endpoint, {
        method: "POST",
        body: new URLSearchParams(data),
      });
      if (!res.ok)
        throw Error((await res.json()).error || "Ma’lumotni tekshiring.");
      const out = await res.json();
      // A classroom server left running during an update may only return
      // the mixed vector. Obtain its endpoints from the same seed.
      if (endpoint === "latent" && !out.endpoints && serial === stamp && ticket === latest) {
        out.endpoints = await Promise.all([0, 100].map(async mix => {
          if (+data.mix === mix) return out.code;
          const response = await localInference("/api/lab/latent", {
            method: "POST", body: new URLSearchParams({...data, mix}),
          });
          if (!response.ok) throw Error("Vektorlar yuklanmadi. Qayta urinib ko‘ring.");
          return (await response.json()).code;
        }));
      }
      if (serial === stamp && ticket === latest) render(out);
    } catch (err) {
      if (serial === stamp && ticket === latest) {
        labBook.pending(true);
        $("error").hidden = false;
        $("error").textContent = err.message;
      }
    }
  };
}
function plot(lines, palette = colors, forecast = false, epochs = 0) {
  const max = Math.max(...lines.flat().filter((n) => n != null), 0.01) * 1.08;
  const n = lines[0].length,
    X = (i) => 40 + (454 * i) / (n - 1),
    Y = (v) => 185 - (v / max) * 164;
  let s =
    '<svg class="plot" viewBox="0 0 510 216" role="img" aria-label="O‘zgarish grafigi">';
  if (forecast)
    s +=
      '<rect x="' +
      X(27) +
      '" y="10" width="94" height="176" fill="#827aff1c"/>';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    s += `<path d="M40 ${Y(v)}H495" stroke="#2b3853" stroke-dasharray="4 5"/><text x="34" y="${Y(v) + 4}" text-anchor="end">${fmt(v, max > 10 ? 0 : 2)}</text>`;
  }
  const ticks = n === 7 ? 6 : 5;
  for (let i = 0; i <= ticks; i++) {
    const j = Math.round((i * (n - 1)) / ticks);
    s +=
      '<text x="' +
      X(j) +
      '" y="207" text-anchor="middle">' +
      (epochs ? Math.round((j * epochs) / (n - 1)) : j + 1) +
      "</text>";
  }
  lines.forEach((line, k) => {
    s +=
      '<polyline fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke="' +
      palette[k] +
      '" points="' +
      line.map((v, i) => (v == null ? "" : X(i) + "," + Y(v))).join(" ") +
      '"/>';
  });
  return (
    s +
    '<rect class="marker" y="10" height="176" width="1" fill="#fff8" x="494"/></svg>'
  );
}
function neuron() {
  action('<button id="animate">' + icon("pause") + "Pauza</button>");
  $("bench").innerHTML =
    `<div class="machine"><div class="gridBG"><div id="neuron"></div><div class="calc" id="calc"></div></div><div class="controls">
 <div class="line"><h3>${icon("tune")} Parametrlar</h3><button class="link" id="change">Kirishlar</button></div>
 <label class="line">Kirishlar soni ${options("arity", ["1", "2", "3", "4", "5"], 2, "Kirishlar soni")}</label>
 <div id="weights">${[0.8, -0.4, 0.6, 0.9, -0.2].map((v, i) => range("w" + i, "Vazn w" + "₁₂₃₄₅"[i], -2, 2, v, 0.1)).join("")}</div>
 <div id="inputs" hidden>${[1, 0.5, 0.8, 0.7, 1].map((v, i) => range("x" + i, "Kirish x" + "₁₂₃₄₅"[i], 0, 1, v, 0.1)).join("")}</div>
 ${range("bias", "Siljish b", -3, 3, -0.3, 0.1)}
 <label class="line">Aktivatsiya ${options("fn", ["Sigmoid", "ReLU", "Tanh"], 0, "Aktivatsiya")}</label></div></div>
 <div class="line flow"><div id="explain"></div><button class="primary" id="advance">Qadamma-qadam ${icon("next")}</button></div>`;
  let step = 0,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgText = (x, y, s, c = "#a7b6ce", size = 15) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`;
  function draw() {
    const count = Number($("arity").value) + 1;
    for (const parent of ["inputs", "weights"])
      [...$(parent).children].forEach((item, j) => (item.hidden = j >= count));
    const indices = Array.from({ length: count }, (_, i) => i);
    const x = indices.map((i) => value("x" + i, 1)),
      w = indices.map((i) => value("w" + i, 1));
    const b = value("bias", 1),
      z = sum(x.map((v, i) => v * w[i])) + b,
      fn = +$("fn").value;
    const y = [sigmoid(z), Math.max(0, z), Math.tanh(z)][fn],
      name = ["Sigmoid", "ReLU", "Tanh"][fn];
    const dot = (cx, cy, r, c, t, label, k) =>
      `<g opacity="${step && step !== k ? 0.48 : 1}"><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="${c}0b" stroke="${c}44"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}32" stroke="${c}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="url(#lens)"/>${svgText(cx, cy + 7, t, "white", t === "Σ" ? 35 : 20)}${label ? svgText(cx, cy + r + 30, label, c, 16) : ""}</g>`;
    const wire = (path, c, width = 2) =>
      `<path d="${path}" stroke="${c}" stroke-width="${width}" fill="none" opacity=".7"/>${paused ? "" : `<circle r="4" fill="white" style="filter:drop-shadow(0 0 5px ${c})"><animateMotion path="${path}" dur="2.4s" repeatCount="indefinite"/></circle>`}`;
    let s =
      '<svg viewBox="0 0 680 334" role="img" aria-label="Tanlangan kirishlardan vaznli yig‘indi va aktivatsiya orqali natijaga"><defs><radialGradient id="lens" cx=".33" cy=".2" r=".8"><stop stop-color="#ffffff26"/><stop offset=".8" stop-color="#050b1c88"/><stop offset="1" stop-color="#ffffff0a"/></radialGradient></defs>';
    s +=
      svgText(79, 26, "Kirishlar") +
      svgText(196, 26, "Vaznlar") +
      svgText(323, 26, "Yig‘indi") +
      svgText(475, 26, "Aktivatsiya") +
      svgText(617, 26, "Natija");
    x.forEach((n, i) => {
      const yy = count === 1 ? 179 : 79 + (200 * i) / (count - 1),
        ly = yy + (179 - yy) * (count > 3 ? 0.24 : 0.43),
        c = w[i] < 0 ? "#ff9d89" : colors[0];
      s += wire(
        "M106 " + yy + " C200 " + yy + " 226 179 285 179",
        c,
        1 + Math.abs(w[i]) * 2,
      );
      s +=
        dot(
          79,
          yy,
          count === 5 ? 19 : count === 4 ? 23 : 26,
          colors[0],
          fmt(n, 1),
          "",
          1,
        ) + svgText(21, yy + 6, "x" + "₁₂₃₄₅"[i]);
      s +=
        '<rect x="153" y="' +
        (ly - 16) +
        '" width="86" height="32" rx="10" fill="#101b31" stroke="' +
        c +
        '66"/>' +
        svgText(196, ly + 6, "× " + fmt(w[i], 1), c, 17);
    });
    s += wire("M363 179H440", colors[1]) + wire("M510 179H581", colors[3]);
    s +=
      dot(323, 179, 40, colors[1], "Σ", fmt(z), 2) +
      dot(475, 179, 35, colors[1], "ƒ", name, 3) +
      dot(617, 179, 36, colors[3], fmt(y), "ŷ", 3);
    s +=
      '<path d="M323 95v36" stroke="#b298ff" stroke-dasharray="4 4"/>' +
      svgText(323, 80, "b = " + fmt(b, 1), colors[1], 17);
    $("neuron").innerHTML = s + "</svg>";
    const terms = x.map((a, i) => a * w[i]);
    $("calc").innerHTML =
      "<b>z</b> = " +
      terms
        .concat(b)
        .map(
          (a, i) =>
            (i ? (a < 0 ? " − " : " + ") : a < 0 ? "−" : "") + fmt(Math.abs(a)),
        )
        .join("") +
      " = <b>" +
      fmt(z) +
      "</b>";
    $("explain").textContent = [
      "Bu misolda kirishlar sonini 1 dan 5 gacha tanlang. Har biriga alohida vazn mos keladi. Pushti chiziq manfiy vaznni bildiradi.",
      "1. Ko‘paytirish · " + terms.map((a) => fmt(a)).join("  /  "),
      "2. Siljishni qo‘shamiz. Yig‘indi " + fmt(z) + " bo‘ladi.",
      "3. " + name + "(" + fmt(z) + ") = " + fmt(y),
    ][step];
    $("advance").innerHTML =
      ["Qadamma-qadam", "Yig‘indi", "Aktivatsiya", "Umumiy ko‘rinish"][step] +
      icon("next");
    $("animate").innerHTML =
      icon(paused ? "play" : "pause") + (paused ? "Davom etish" : "Pauza");
    labBook.update({x, w, b, z, y, name});
  }
  $("change").onclick = () => {
    $("weights").hidden = !$("weights").hidden;
    $("inputs").hidden = !$("weights").hidden;
    $("change").textContent = $("weights").hidden ? "Vaznlar" : "Kirishlar";
  };
  all(".controls input,.controls select").forEach((el) => (el.oninput = draw));
  $("animate").onclick = () => {
    paused = !paused;
    draw();
  };
  $("advance").onclick = () => {
    step = (step + 1) % 4;
    draw();
  };
  draw();
}
function raster(data, title, id, mark, gray = false) {
  const max = Math.max(...data.flat(), 0.00001),
    n = data.length;
  const size = 196 / n;
  let html =
    '<div class="raster"><div class="pixelBox" ' +
    (id
      ? 'id="' +
        id +
        '" tabindex="0" role="button" aria-label="Pikselni tanlang. Strelkalar bilan siljiting."'
      : "") +
    '><svg viewBox="0 0 196 196" shape-rendering="crispEdges">';
  data.forEach((row, y) =>
    row.forEach((v, x) => {
      const t = v / (gray ? 255 : max);
      html += `<rect x="${x * size}" y="${y * size}" width="${size}" height="${size}" fill="${gray ? "rgb(" + [v, v, v] + ")" : "rgb(" + [18 + Math.round(t * 62), 25 + Math.round(t * 191), 49 + Math.round(t * 202)] + ")"}"/>`;
    }),
  );
  if (mark)
    html += `<rect x="${(mark.x - mark.r) * size}" y="${(mark.y - mark.r) * size}" width="${(mark.r * 2 + 1) * size}" height="${(mark.r * 2 + 1) * size}" stroke="#ffa147" stroke-width="2" fill="#ff9a3755"/>`;
  return html + "</svg></div>" + title + "</div>";
}
function pixels(cnn) {
  const load = requestLab();
  let point = { x: 13, y: 15, r: cnn ? 1 : 0 },
    data,
    idx = 0;
  action(choose() + '<button id="sample">Boshqa rasm</button>');
  $("bench").innerHTML =
    `<div class="pad"><div id="pix"></div><div id="params">${cnn ? range("filter", "Filtr", 1, 24, 1) : range("ratio", "Validatsiya ulushi (%)", 5, 40, 10, 5)}</div><div id="computation"></div></div>`;
  function draw() {
    if (!data) return;
    const { x, y } = point,
      src = data.pixels;
    const read = (u, v) => src[v]?.[u] ?? 0;
    const k = cnn ? value("filter") - 1 : 0,
      kernel = data.kernel[k],
      bias = data.bias[k];
    const patch = (u, v) =>
      kernel
        .flat()
        .map((_, i) => read(u + (i % 3) - 1, v + Math.floor(i / 3) - 1) / 255);
    const conv = (u, v) =>
      sum(patch(u, v).map((p, i) => p * kernel.flat()[i])) + bias;
    const map = src.map((row, v) =>
      row.map((p, u) => (cnn ? Math.max(0, conv(u, v)) : p / 255)),
    );
    const pool = Array.from({ length: 14 }, (_, j) =>
      Array.from({ length: 14 }, (_, i) =>
        Math.max(
          ...map[2 * j].slice(i * 2, i * 2 + 2),
          ...map[2 * j + 1].slice(i * 2, i * 2 + 2),
        ),
      ),
    );
    const matrix = (arr) =>
      '<div class="matrix">' +
      arr
        .flat()
        .map(
          (v) =>
            '<code class="' +
            (v < 0 ? "neg" : "") +
            '">' +
            fmt(v, 3) +
            "</code>",
        )
        .join("") +
      "</div>";
    const focused = document.activeElement?.id === "pick";
    $("pix").innerHTML =
      '<div class="rasters">' +
      raster(src, "Kirish · 28 × 28", "pick", point, true) +
      icon("next") +
      raster(map, cnn ? "ReLU · 28 × 28" : "0–1 · 28 × 28", null, {
        x,
        y,
        r: 0,
      }) +
      (cnn
        ? icon("next") +
          raster(pool, "Max pooling · 14 × 14", null, {
            x: Math.floor(x / 2),
            y: Math.floor(y / 2),
            r: 0,
          })
        : "<div><h3>Piksel (" +
          x +
          ", " +
          y +
          ')</h3><div class="number">' +
          src[y][x] +
          " / 255</div><code>= " +
          fmt(map[y][x], 4) +
          "</code></div>") +
      "</div><p>Chapdagi rasmni bosing yoki strelkalar bilan nuqtani siljiting. " +
      (cnn
        ? "Har xarita yorqinligi o‘z maksimumiga nisbatan."
        : "O‘ng tasvirda yorqinlik ko‘k rang bilan berilgan.") +
      "</p>";
    if (focused) $("pick").focus({ preventScroll: true });
    $("pick").onclick = (e) => {
      const r = $("pick").getBoundingClientRect();
      point.x = Math.min(
        27,
        Math.max(0, Math.floor((28 * (e.clientX - r.left)) / r.width)),
      );
      point.y = Math.min(
        27,
        Math.max(0, Math.floor((28 * (e.clientY - r.top)) / r.height)),
      );
      draw();
    };
    $("pick").onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      e.stopPropagation();
      point.x = Math.max(
        0,
        Math.min(27, x + (e.key === "ArrowRight") - (e.key === "ArrowLeft")),
      );
      point.y = Math.max(
        0,
        Math.min(27, y + (e.key === "ArrowDown") - (e.key === "ArrowUp")),
      );
      draw();
    };
    if (cnn) {
      $("computation").innerHTML =
        '<div class="matrices"><div>Oyna (' +
        x +
        ", " +
        y +
        ")" +
        matrix(patch(x, y)) +
        "</div><div>Yadro " +
        (k + 1) +
        matrix(kernel) +
        "</div><div>Ko‘paytmalar" +
        matrix(patch(x, y).map((p, i) => p * kernel.flat()[i])) +
        '</div></div><div class="note">Σ = ' +
        fmt(conv(x, y) - bias, 4) +
        " · b = " +
        fmt(bias, 4) +
        " → z = " +
        fmt(conv(x, y), 4) +
        " → ReLU = " +
        fmt(map[y][x], 4) +
        " → max = " +
        fmt(pool[y >> 1][x >> 1], 4) +
        "</div>";
    } else {
      const val = value("ratio") * 600;
      $("computation").innerHTML =
        '<div class="ratio">' +
        [60000 - val, val, 10000]
          .map(
            (a, i) =>
              '<div style="flex:' + a + ";background:" + colors[i] + '"></div>',
          )
          .join("") +
        '</div><div class="line"><span>Train ' +
        (60000 - val) +
        "</span><span>Validation " +
        val +
        "</span><span>Test 10 000</span></div><p>Faqat o‘quv misoli. DL-LAB loyihasining saqlangan vaznlari o‘zgarmaydi.</p>";
    }
    labBook.update({
      data, x, y, idx, k, patch: patch(x, y), z: conv(x, y),
      pooled: pool[y >> 1][x >> 1],
      selectPoint(u,v) { point.x=u; point.y=v; draw(); }
    });
  }
  const refresh = () => {
    data = null;
    load("pixels", { item: $("product").value, sample: idx }, (d) => {
      data = d;
      draw();
    });
  };
  $("product").onchange = refresh;
  $("sample").onclick = () => {
    idx = (idx + 1) % 1000;
    refresh();
  };
  $(cnn ? "filter" : "ratio").oninput = draw;
  refresh();
}
function xor() {
  let A, B, epoch, loss, timer, predictions;
  const rows = [
    [-1, -1, 0],
    [-1, 1, 1],
    [1, -1, 1],
    [1, 1, 0],
  ];
  action(
    options(
      "arch",
      ["Yashirin qatlamsiz", "4 ta yashirin neyron"],
      1,
      "Arxitektura",
    ),
  );
  $("bench").innerHTML =
    `<div class="machine"><div class="gridBG"><canvas width="360" height="300" id="xor"></canvas><div class="key"><span>0 sinf</span><span>1 sinf</span></div></div><div class="controls"><h3 id="ep"></h3><div id="structure"></div><div id="loss"></div>${range("eta", "O‘rganish tezligi", 0.01, 1, 0.3, 0.01)}<button class="primary" id="train"></button><div class="row"><button id="one">+1 epoxa</button><button id="many">+500</button></div></div></div><div class="pad"><h3>Taxminlar</h3><div id="pred" class="line"></div><p>Nuqtadagi raqam maqsad, fon ranglari esa tarmoq taxminidir. Kirishlar ichkarida −1 va 1 ga o‘tkaziladi.</p></div>`;
  function forward(x, y) {
    const h = A.length
      ? A.map(([u, v, b]) => Math.tanh(x * u + y * v + b))
      : [x, y];
    return [h, sigmoid(sum(h.map((v, i) => v * B[i])) + B.at(-1))];
  }
  function measure() {
    const probs = rows.map(([x, y]) => forward(x, y)[1]);
    predictions.push(probs);
    loss.push(-sum(probs.map((p, i) =>
      Math.log(Math.max(1e-9, rows[i][2] ? p : 1 - p))
    )) / rows.length);
  }
  function update() {
    const da = A.map(() => [0, 0, 0]),
      db = B.map(() => 0);
    for (const [x, y, t] of rows) {
      const [h, p] = forward(x, y),
        d = p - t;
      h.forEach((v, i) => {
        db[i] += d * v;
        if (A.length)
          [x, y, 1].forEach(
            (input, j) => (da[i][j] += d * B[i] * (1 - v * v) * input),
          );
      });
      db[db.length - 1] += d;
    }
    const rate = +$("eta").value / 4;
    A.forEach((r, i) => r.forEach((_, j) => (A[i][j] -= rate * da[i][j])));
    B = B.map((v, i) => v - rate * db[i]);
    epoch++;
    measure();
  }
  function draw() {
    const ctx = $("xor").getContext("2d");
    for (let i = 0; i < 360; i += 4)
      for (let j = 0; j < 300; j += 4) {
        const p = forward((i - 180) / 116, (150 - j) / 98)[1];
        ctx.fillStyle =
          "rgb(" +
          [
            21 + Math.round(94 * p),
            Math.round(139 - 89 * p),
            Math.round(166 + 21 * p),
          ] +
          ")";
        ctx.fillRect(i, j, 4, 4);
      }
    let correct = 0;
    $("pred").innerHTML = rows
      .map(([x, y, t]) => {
        const p = forward(x, y)[1],
          ok = +(p >= 0.5) === t;
        if (ok) correct++;
        ctx.beginPath();
        ctx.arc(180 + 116 * x, 150 - 98 * y, 18, 0, 7);
        ctx.fillStyle = "#0b1225";
        ctx.fill();
        ctx.strokeStyle = ok ? "#64ffcb" : "#ffa479";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "bold 17px sans-serif";
        ctx.fillText(t, 180 + 116 * x, 156 - 98 * y);
        return (
          '<code class="' +
          (ok ? "ok" : "warn") +
          '">' +
          +(x > 0) +
          " ⊕ " +
          +(y > 0) +
          " → " +
          fmt(p) +
          "</code>"
        );
      })
      .join("");
    $("ep").textContent = epoch + " epoxa · " + correct + " / 4";
    const count = Math.min(150, epoch);
    const sampled = Array.from(
      { length: count + 1 },
      (_, i) => loss[Math.round((epoch * i) / (count || 1))],
    );
    $("loss").innerHTML =
      "Xato " +
      fmt(loss.at(-1), 4) +
      (epoch ? plot([sampled], colors, false, epoch) : "");
    $("train").textContent = timer ? "Pauza" : "O‘qitish";
    value("eta", 2);
    labBook.update({A, B, rows, epoch, loss, sampled, correct, predictions});
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function run(n) {
    for (let i = 0; i < n && epoch < 5000; i++) update();
    if (epoch === 5000) stop();
    draw();
    if (epoch === 5000) $("train").textContent = "Qayta boshlash";
  }
  function init() {
    stop();
    epoch = 0;
    A = +$("arch").value
      ? [
          [0.55, -0.51, 0.1],
          [-0.2, 0.7, -0.35],
          [0.21, 0.45, 0.19],
          [-0.55, -0.18, 0.28],
        ]
      : [];
    $("structure").innerHTML = networkPicture(A.length ? [2, 4, 1] : [2, 1]);
    B = A.length ? [0.7, -0.52, 0.31, 0.2, -0.2] : [0.4, 0.7, -0.1];
    predictions = [];
    loss = [];
    measure();
    draw();
  }
  $("train").onclick = () => {
    if (epoch === 5000) {
      init();
      return;
    }
    if (timer) stop();
    else timer = setInterval(() => run(4), 55);
    draw();
  };
  $("one").onclick = () => {
    stop();
    run(1);
  };
  $("many").onclick = () => {
    stop();
    run(500);
  };
  $("eta").oninput = draw;
  $("arch").onchange = init;
  dispose = stop;
  init();
}
function heat(vectors) {
  const peak = Math.max(...vectors.flat().map(Math.abs), 0.001);
  return (
    '<div class="heat">' +
    vectors
      .map(
        (row) =>
          "<div>" +
          row
            .map(
              (v) =>
                '<span title="' +
                fmt(v, 4) +
                '" style="background:' +
                (v < 0 ? "#b28aff" : "#3be2ff") +
                ";opacity:" +
                ((Math.abs(v) / peak) * 0.9 + 0.1) +
                '"></span>',
            )
            .join("") +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
function series() {
  const ask = requestLab();
  let original;
  action(
    choose() +
      options(
        "week",
        Array.from({ length: 8 }, (_, i) =>
          i ? i + " hafta avval" : "Oxirgi hafta",
        ),
        0,
        "Sinov haftasi",
      ),
  );
  $("bench").innerHTML =
    `<div class="pad"><div class="split"><div><h3>28 kun tarix → 7 kun sinov</h3><div id="seriesPlot"></div><div class="key four"><span>Asl sotuv</span><span>RNN</span><span>LSTM</span><span>GRU</span></div></div><div><h3>Kunlik xato · dona</h3><div id="errors"></div>${range("last", "28-kun sotuvi", 0, 100, 34)}<button id="original">Asl qiymat</button></div></div><p id="source"></p><div id="hidden"></div><p>Har jadvalda 28 qator kunlarni, 32 ustun xotira qiymatlarini ko‘rsatadi. Ko‘k musbat, binafsha manfiy. Rang kuchi har model uchun alohida hisoblanadi.</p><div class="scroll" id="forecast"></div></div>`;
  function refresh(reset) {
    const body = { item: $("product").value, offset: $("week").value };
    if (!reset) body.last = value("last");
    if (reset) $("last").disabled = true;
    ask("series", body, (d) => {
      if (reset) original = d.models;
      $("last").disabled = false;
      $("last").value = d.row[27];
      value("last");
      const models = ["RNN", "LSTM", "GRU"].map((n) => [n, d.models[n]]);
      $("seriesPlot").innerHTML = plot(
        [
          d.row,
          ...models.map(([, m]) =>
            Array(27).fill(null).concat(d.row[27], m.pred),
          ),
        ],
        colors,
        true,
      );
      $("source").textContent =
        "Sun’iy savdo tarixi. " +
        (d.original !== d.row[27]
          ? "28-kun " +
            d.original +
            " dan " +
            d.row[27] +
            " ga almashtirildi. Sinov haftasi o‘zgarishsiz qoldi."
          : "Oxirgi 7 kun modelga berilmagan. Prognoz shu 7 kun bilan solishtiriladi.");
      $("errors").innerHTML = models
        .map(([n, m], i) =>
          bar(
            n,
            m.mae / Math.max(...models.map(([, a]) => a.mae), 0.01),
            colors[i + 1],
            fmt(m.mae),
          ),
        )
        .join("");
      $("hidden").innerHTML = models
        .map(([k, m]) => "<div><h3>" + k + "</h3>" + heat(m.hidden) + "</div>")
        .join("");
      $("forecast").innerHTML =
        "<table><tr><th>Kun</th>" +
        Array.from({ length: 7 }, (_, i) => "<th>" + (29 + i) + "</th>").join(
          "",
        ) +
        "</tr>" +
        [["Asl", d.row.slice(-7)], ...models.map(([k, m]) => [k, m.pred])]
          .map(
            ([k, row]) =>
              "<tr><th>" +
              k +
              "</th>" +
              row.map((v) => "<td>" + fmt(v, 1) + "</td>").join("") +
              "</tr>",
          )
          .join("") +
          "</table>";
      labBook.update({...d, originalModels:original});
    });
  }
  $("original").onclick =
    $("product").onchange =
    $("week").onchange =
      () => refresh(true);
  $("last").oninput = () => refresh(false);
  refresh(true);
}
function bar(name, v, c, label = pct(v)) {
  return (
    '<div class="score"><span>' +
    esc(name) +
    '</span><div><div style="width:' +
    v * 100 +
    "%;background:" +
    c +
    '"></div></div><b>' +
    label +
    "</b></div>"
  );
}
function words(attention) {
  const ask = requestLab(),
    samples = attention
      ? ["Krossovka narxi _ turadi", "Sumka bugun _ keldi", "Shim qora _ bormi"]
      : [
          "Sifati yaxshi",
          "Sifati yaxshi emas",
          "Emas yaxshi sifati",
          "Narxi qancha?",
        ];
  if (attention)
    action(
      options("layer", ["1-qatlam", "2-qatlam"], 0, "Qatlam") +
        options(
          "head",
          ["1-bosh", "2-bosh", "3-bosh", "4-bosh"],
          0,
          "Diqqat boshi",
        ),
    );
  $("bench").innerHTML =
    `<div class="pad"><form class="row" id="phrase"><input type="text" aria-label="Matn" id="text" maxlength="${attention ? 300 : 500}" value="${samples[0]}"><button class="primary">${attention ? "So‘zni topish" : "Tahlil qilish"}</button></form><div id="samples" class="row">${samples.map((t) => "<button>" + t + "</button>").join("")}</div><p>${attention ? "Bitta so‘zni _ bilan almashtiring. 12 tagacha token." : "Birinchi 32 token olinadi. Raqam tokenning lug‘atdagi ID qiymati."}</p><div id="tokens" class="row"></div><div id="examine"></div></div>`;
  let out,
    focus = 0;
  function render() {
    if (!out) return;
    $("tokens").innerHTML = out.words
      .map(
        (w, i) =>
          '<button class="' +
          (focus === i ? "on" : "") +
          '">' +
          esc(w) +
          (attention ? (out.unknown[i] ? " · ?" : "") : " · " + out.ids[i]) +
          "</button>",
      )
      .join("");
    all("#tokens button").forEach(
      (btn, i) =>
        (btn.onclick = () => {
          focus = i;
          render();
        }),
    );
    if (attention) {
      const map = out.maps[+$("layer").value][+$("head").value];
      $("examine").innerHTML =
        '<div class="split"><div><h3>So‘rov ↓ · Kalit →</h3><div class="scroll"><table class="att"><tr><th></th>' +
        out.words.map((w) => "<th>" + esc(w) + "</th>").join("") +
        "</tr>" +
        map
          .map(
            (row, i) =>
              '<tr class="' +
              (focus === i ? "focus" : "") +
              '"><th><button>' +
              esc(out.words[i]) +
              "</button></th>" +
              row
                .map(
                  (v) =>
                    '<td style="background:rgba(49,161,243,' +
                    Math.sqrt(v) * 0.89 +
                    ')">' +
                    fmt(v, 2) +
                    "</td>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</table></div><p>Qator yig‘indisi " +
        fmt(sum(map[focus]), 3) +
        ". Yaxlitlash ozgina farq berishi mumkin. ? belgisi lug‘atda yo‘q so‘zni bildiradi.</p></div><div><h3>“" +
        esc(out.words[focus]) +
        "” diqqati</h3>" +
        map[focus].map((v, i) => bar(out.words[i], v, colors[0])).join("") +
        "<h3>Yashirilgan so‘z taxmini</h3>" +
        out.top.map(([w, v]) => bar(w, v, colors[1])).join("") +
        "<p>Boshni tanlash xaritani almashtiradi. Taxminda model barcha boshlaridan foydalanadi.</p></div></div>";
      all(".att button").forEach(
        (b, i) =>
          (b.onclick = () => {
            focus = i;
            render();
          }),
      );
    } else {
      const v = out.vectors[focus];
      const known = out.ids.filter((n) => n !== 1).length;
      $("examine").innerHTML =
        "<h3>“" +
        esc(out.words[focus]) +
        '” · NLP embedding</h3><div class="vector">' +
        v
          .map(
            (x) =>
              '<code style="background:' +
              (x >= 0 ? "#09415a" : "#392959") +
              '">' +
              fmt(x) +
              "</code>",
          )
          .join("") +
        "</div><p>Ko‘k musbat, binafsha manfiy. Lug‘atda " +
        known +
        " / " +
        out.ids.length +
        ' token mavjud. ID 1 notanish so‘z.</p><div class="split">' +
        Object.entries(out.scores)
          .map(
            ([k, probs]) =>
              "<div><h3>" +
              k +
              "</h3>" +
              probs
                .map((p, i) =>
                  bar(out.labels[i], p, [colors[2], colors[1], colors[3]][i]),
                )
                .join("") +
              "<p>" +
              (known < out.ids.length / 2 || Math.max(...probs) < 0.5
                ? "Noaniq · xom softmax ballari ko‘rsatilgan."
                : "Natija · " + out.labels[probs.indexOf(Math.max(...probs))]) +
              "</p></div>",
          )
          .join("") +
        "</div>";
    }
    labBook.update({out, focus});
  }
  function run() {
    out = null;
    $("tokens").replaceChildren();
    $("examine").replaceChildren();
    ask(attention ? "attention" : "text", { text: $("text").value }, (d) => {
      out = d;
      focus = attention ? d.words.indexOf("_") : 0;
      render();
    });
  }
  $("phrase").onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  all("#samples button").forEach(
    (b, i) =>
      (b.onclick = () => {
        $("text").value = samples[i];
        run();
      }),
  );
  if (attention) $("head").onchange = $("layer").onchange = render;
  run();
}
function latent() {
  const ask = requestLab();
  let seed = 12;
  action(choose() + '<button id="random">Yangi juftlik</button>');
  $("bench").innerHTML =
    `<div class="pad"><div id="triptych"></div>${range("mix", "A dan B ga aralashma (%)", 0, 100, 50)}<h3 id="seed"></h3><div id="code"></div><div id="judge" class="split"></div><p>Diskriminator asl va sun’iy tasvirni ajratadi. CNN balli tanlangan toifaga tegishli. Bu ikki ball bir xil ma’noga ega emas.</p></div>`;
  function run() {
    ask(
      "latent",
      {
        item: $("product").value,
        mix: value("mix"),
        seed,
        sample: seed % 1000,
      },
      (d) => {
        $("triptych").innerHTML = d.images
          .map(
            (img, i) =>
              '<div><img alt="28 × 28 eskiz" src="' +
              img.src +
              '"><h3>' +
              ["A · generator", "Aralashma", "B · generator", "Haqiqiy namuna"][
                i
              ] +
              "</h3><small>CNN · " +
              img.label +
              "</small></div>",
          )
          .join("");
        $("seed").textContent = "48 ta yashirin qiymat · juftlik " + seed;
        $("code").innerHTML = heat([d.code]);
        $("judge").innerHTML = [1, 3]
          .map(
            (i) =>
              "<div><h3>" +
              (i === 1 ? "Aralashma" : "Haqiqiy namuna") +
              "</h3>" +
              bar("D balli", d.images[i].d, colors[0]) +
              bar("CNN", d.images[i].confidence, colors[1]) +
              "</div>",
          )
          .join("");
        labBook.update({d, seed});
      },
    );
  }
  $("random").onclick = () => {
    seed = (seed + 1) % 10000;
    run();
  };
  $("product").onchange = $("mix").oninput = run;
  run();
}

// Schematic shapes. Numeric demos above use the actual data and model responses.
function networkPicture(layers) {
  const dots = layers.map((n, j) =>
    Array.from({ length: n }, (_, i) => [
      42 + (j * 396) / (layers.length - 1),
      81 + (i - (n - 1) / 2) * Math.min(56, 116 / Math.max(1, n - 1)),
    ]),
  );
  let wires = "",
    nodes = "";
  dots.forEach((layer, j) =>
    layer.forEach(([x, y]) => {
      if (j)
        for (const [a, b] of dots[j - 1])
          wires += `<path d="M${a} ${b} L${x} ${y}" stroke="${colors[j - 1]}" stroke-opacity=".47" stroke-width="1.7"/>`;
      nodes += `<circle cx="${x}" cy="${y}" r="12" fill="#142442" stroke="${colors[j]}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="4" fill="${colors[j]}"/>`;
    }),
  );
  return (
    '<svg class="netPic" viewBox="0 0 480 162" role="img" aria-label="Qatlamlardagi neyronlar">' +
    wires +
    nodes +
    "</svg>"
  );
}
const walkthrough = [
  [
    [
      "Kirish",
      "x = [1, 0.5]",
      "Kuzatuvdagi ikki qiymatni kirish neyronlari uzatadi.",
    ],
    [
      "Vazn",
      "w = [0.8, −0.4]",
      "Birinchi signal 0.8 qo‘shadi, ikkinchisi esa 0.2 ayiradi.",
    ],
    [
      "Siljish",
      "b = −0.6",
      "0.8 − 0.2 − 0.6 yig‘indisi nol. Siljish faollashish chegarasini ko‘chiradi.",
    ],
    [
      "Chiqish",
      "σ(0) = 0.5",
      "Sigmoid o‘rtada turibdi. Siljishni kattalashtirsak chiqish 1 tomon yaqinlashadi.",
    ],
  ],
  [
    [
      "Yig‘ish",
      "70 000 rasm",
      "Har bir rasmda 784 ta piksel va bitta sinf yorlig‘i bor.",
    ],
    ["O‘qitish", "54 000 rasm", "Model shu rasmlarda vaznlarini o‘zgartiradi."],
    [
      "Tekshirish",
      "6 000 rasm",
      "Validatsiya xatosi eng past bo‘lgan holatni eslab qolamiz.",
    ],
    [
      "Baholash",
      "10 000 rasm",
      "Tanlangan modelni avval ajratilgan testda baholaymiz.",
    ],
  ],
  [
    ["Kirish", "784 son", "Rasm satrlari bitta uzun vektorga yoziladi."],
    [
      "Yashirin",
      "128 × ReLU",
      "128 ta neyronning har biriga 784 ta kirish va bitta siljish bog‘langan.",
    ],
    ["Chiqish", "10 logit", "Har bir toifaga xom ball chiqadi."],
    [
      "Xato",
      "−ln p",
      "To‘g‘ri sinfga kichik ulush ajratilsa, xato katta bo‘ladi. Gradient chiqishdan kirishga qarab hisoblanadi.",
    ],
  ],
  [
    [
      "Rasm",
      "1 × 28 × 28",
      "Birinchi son kanallar soni. Bitta kulrang kanal bor.",
    ],
    [
      "Conv + pool",
      "24 × 14 × 14",
      "24 ta filtr va 2 × 2 pooling. Har xaritaning eni va bo‘yi ikki baravar qisqaradi.",
    ],
    [
      "Conv + pool",
      "48 × 7 × 7",
      "Har yangi filtr oldingi 24 kanalni birlashtiradi.",
    ],
    [
      "Conv → sinf",
      "64 × 7 × 7",
      "3 136 qiymat 10 ta sinf balliga aylantiriladi.",
    ],
  ],
  [
    [
      "RNN",
      "xₜ + hₜ₋₁",
      "Joriy kirish va oldingi holat birgalikda yangi holatni hosil qiladi.",
    ],
    [
      "LSTM",
      "hₜ va cₜ",
      "Alohida xotira yo‘li. cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ gₜ. Eski xotiraning f qismi saqlanadi, yangi g ning i qismi qo‘shiladi. ⊙ mos elementlarni ko‘paytiradi.",
    ],
    [
      "GRU",
      "hₜ",
      "Yangilash darvozasi eski va yangi holatni aralashtiradi. Qayta o‘rnatish darvozasi nomzod holatda o‘tmish qancha qatnashishini belgilaydi.",
    ],
    [
      "Prognoz",
      "32 → 7",
      "Uchala model oxirgi holatni 7 songa aylantiradi. Xotira tuzilishi farq qiladi.",
    ],
  ],
  [
    [
      "Matn",
      "Sifati yaxshi!",
      "Undov belgisi olib tashlanadi, harflar kichraytiriladi.",
    ],
    [
      "Token",
      "sifati · yaxshi",
      "Lug‘at har bir so‘z uchun butun sonli ID beradi.",
    ],
    [
      "Embedding",
      "2 × 32",
      "Ikki so‘zning 32 tadan qiymati bor. Ularning o‘rtachasi 32 ta son.",
    ],
    [
      "Sinf",
      "3 ball",
      "Softmax yordamida salbiy, betaraf va ijobiy ulushlar olinadi.",
    ],
  ],
  [
    [
      "So‘rov",
      "Q",
      "Qaysi so‘zning kontekstini yangilaymiz? Har tokenning o‘z so‘rovi bor.",
    ],
    [
      "Kalit",
      "QKᵀ / √8",
      "So‘rov bilan kalitlar mosligini hisoblaymiz. Bitta boshda kalit o‘lchami 8.",
    ],
    [
      "Vazn",
      "Softmax",
      "Bir satrdagi barcha ballar musbat ulushlarga aylanadi.",
    ],
    [
      "Qiymat",
      "Σ αᵢVᵢ",
      "Har bir V vektorni mos ulushga ko‘paytirib, qo‘shamiz. Har bosh shu hisobni alohida bajaradi.",
    ],
  ],
  [
    [
      "Shovqin",
      "48 son + kod",
      "48 son bilan 10 elementli toifa kodi birlashtiriladi.",
    ],
    [
      "Generator",
      "G → 784",
      "Generatordan chiqqan qiymatlarni kvadratga joylasak 28 × 28 rasm ko‘rinadi.",
    ],
    [
      "Diskriminator",
      "D(x, c)",
      "Diskriminator real tasvirga yuqori va yaratilgan tasvirga pastroq ball berishni o‘rganadi.",
    ],
    [
      "Yangilash",
      "D → G",
      "Avval D, keyin G parametrlari yangilanadi. G uchun maqsad diskriminatorga yaratilgan namunani haqiqiy deb ko‘rsatish.",
    ],
  ],
];
function illustrate() {
  let focus = 0;
  const nodes = walkthrough[page];
  const header = [
    "Neyron hisobi",
    "To‘plam qismlari",
    "ANN qatlamlari",
    "Xarita o‘lchami",
    "Xotira tuzilishi",
    "Izohdan sinfgacha",
    "Bitta diqqat boshi",
    "O‘qitish sikli",
  ][page];
  $("walk").innerHTML =
    '<div class="line"><h3>' +
    header +
    "</h3><small>Blokni bosing</small></div>" +
    (page === 2
      ? networkPicture([5, 4, 3]) +
        "<small>Qatlamlar qisqartirib chizilgan. Haqiqiy o‘lchamlar quyida berilgan.</small>"
      : "") +
    '<div class="blocks">' +
    nodes
      .map(
        ([label, value], i) =>
          "<button><strong>" +
          label +
          "</strong><code>" +
          value +
          "</code></button>",
      )
      .join("") +
    '</div><p id="why"></p>';
  const buttons = all(".blocks button");
  function show(i) {
    focus = i;
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === focus));
    $("why").textContent = nodes[i][2];
  }
  buttons.forEach((b, i) => (b.onclick = () => show(i)));
  show(0);
}
