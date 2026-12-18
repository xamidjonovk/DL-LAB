const $ = (id) => document.getElementById(id);
const icons = {
  chart: "M3 3v18h18M8 15v-4m5 4V5m5 10V8",
  chat: "M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5",
  design: "M12 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v5m-2.5-2.5h5",
  lab: "M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1L14 10V3M8 14h8",
  upload: "M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6",
  download: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
  scan: "M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m0-3h18",
  bars: "M4 20v-7h3v7Zm7 0V4h3v16Zm7 0V9h3v11Z",
  trend: "M2 18l7-7 4 4 8-9m-6 0h6v6",
  box: "M12 2 2 7v10l10 5 10-5V7ZM2 7l10 5 10-5m-10 5v10M7 5l10 5",
};
const icon = (key) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[key] +
  '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.i)));
const sum = (a) => a.reduce((s, x) => s + x, 0);
const pct = (x) => (100 * x).toFixed(1).replace(".", ",") + "%";
const num = (x) => x.toLocaleString("ru-RU");
const months = "yan fev mar apr may iyn iyl avg sen okt noy dek".split(" ");
const date = (d) =>
  Number(d.slice(-2)) + " " + months[Number(d.slice(5, 7)) - 1];
const names = Array.from($("item").options, (o) => o.text);
const item = () => Number($("item").value);
let errors,
  plan,
  metrics,
  selected,
  view,
  version = 0,
  photoVersion = 0;
const summaries = {},
  fileByItem = {},
  stock = [90, 76, 100, 83, 66, 48, 96, 124, 113, 90],
  feedback = {};
function message(msg) {
  const box = $("error");
  (document.querySelector("dialog[open]") || document.body).append(box);
  box.hidden = false;
  box.textContent = msg;
  clearTimeout(errors);
  errors = setTimeout(() => (box.hidden = true), 6000);
}
async function api(url, data) {
  const body = new FormData();
  for (const [k, v] of Object.entries(data || {}))
    if (v != null) body.append(k, v);
  const res = await localInference("/api/" + url, data ? { method: "POST", body } : {}),
    out = await res.json();
  if (!res.ok) throw Error(out.error || "Ma’lumotni tekshiring.");
  return out;
}
function exportFile() {
  if (!plan) return;
  const comments = summaries[item()];
  const data = [
    [
      "category",
      "date",
      "sales",
      "forecast",
      "stock_at_cutoff",
      "order_for_week",
      "model",
      "source",
      "reviews_positive",
      "reviews_neutral",
      "reviews_negative",
      "reviews_uncertain",
      "review_source",
    ],
  ];
  plan.dates.forEach((d, i) =>
    data.push([
      names[item()],
      d,
      plan.history[i] ?? "",
      plan.forecast[i - 28] ?? "",
      i === 27 ? plan.stock : "",
      i === 27 ? plan.order : "",
      plan.model,
      plan.demo ? "demo" : "csv",
      ...["Ijobiy", "Betaraf", "Salbiy", "Noaniq"].map((k) =>
        i === 27 && comments ? comments.counts[k] || 0 : "",
      ),
      i === 27 && comments ? comments.source : "",
    ]),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + data.map((r) => r.join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = "DL-LAB-" + names[item()] + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function refresh(file = fileByItem[item()]) {
  const key = ++version;
  $("export").disabled = true;
  if (!$("stock").checkValidity()) {
    $("stock").reportValidity();
    $("order").textContent = "—";
    $("decision").textContent =
      "Qoldiq uchun 0 dan 10 000 000 gacha butun son kiriting.";
    return;
  }
  const id = item();
  try {
    const p = await api("plan", {
      item: id,
      stock: $("stock").value,
      model: $("model").value,
      file,
    });
    if (key !== version) return;
    plan = p;
    fileByItem[id] = file;
    stock[id] = p.stock;
    $("csv").close();
    $("error").hidden = true;
    $("source").textContent =
      (p.demo ? "Namuna ma’lumotlari" : file.name) +
      " • " +
      date(p.dates[0]) +
      " – " +
      date(p.dates[27]) +
      " " +
      p.dates[27].slice(0, 4);
    $("last").textContent = num(sum(p.history.slice(-7)));
    $("next").textContent = num(sum(p.forecast));
    $("order").textContent = num(p.order);
    $("decision").innerHTML =
      "<i>" +
      icon("box") +
      "</i><div>" +
      (p.order
        ? "Haftalik talabni qoplash uchun yana <strong>" +
          num(p.order) +
          " dona</strong> kerak."
        : "Mavjud zaxira yetarli. Hafta oxirida <strong>" +
          num(p.stock - sum(p.forecast)) +
          " dona</strong> qolishi kutilmoqda.") +
      "</div>";
    $("range").textContent =
      date(p.dates[28]) +
      " – " +
      date(p.dates[34]) +
      " " +
      p.dates[34].slice(0, 4);
    $("week").innerHTML = p.forecast
      .map(
        (x, i) =>
          "<div>" + date(p.dates[28 + i]) + "<b>" + num(x) + "</b></div>",
      )
      .join("");
    const t = p.check;
    $("check").textContent =
      (t
        ? "So‘nggi " +
          t.days +
          " kun bo‘yicha o‘rtacha mutlaq xato kuniga " +
          p.model +
          " uchun " +
          num(t.model) +
          " dona, oldingi haftani takrorlash usuli uchun " +
          num(t.naive) +
          " dona. " +
          (t.model > t.naive ? "Bu davrda oddiy usul aniqroq chiqdi. " : "")
        : "Xatoni hisoblash uchun kamida 35 kun kerak. ") +
      "Model sun’iy savdo tarixida o‘qitilgan. Hisobga yetkazib berish muddati, aksiyalar va xavfsizlik zaxirasi kiritilmagan.";
    drawSales();
    $("export").disabled = false;
  } catch (e) {
    if (key === version) {
      message(e.message);
      $("export").disabled = !plan;
    }
  }
}
function showSummary() {
  const info = summaries[item()];
  $("summary").hidden = !info;
  if (!info) return;
  $("summary").textContent =
    (info.source === "demo" ? "Namuna fikrlar" : "Mijozlar fikri") +
    " · " +
    Object.entries(info.counts)
      .map(([k, v]) => k + " " + v)
      .join(" · ") +
    ". " +
    (info.counts.Salbiy
      ? "Buyurtmadan oldin salbiy izohlarni tekshiring."
      : "Izohlarni ko‘rish");
}
function product() {
  showSummary();
  $("art").innerHTML = artwork(item());
  $("stock").value = stock[item()];
  refresh();
}
$("item").onchange = product;
$("model").onchange = () => refresh();
$("period").onchange = drawSales;
$("stock").oninput = () => refresh();
for (const [id, d] of [
  ["plus", 1],
  ["minus", -1],
])
  $(id).onclick = () => {
    $("stock").value = Math.min(
      10000000,
      Math.max(0, Number($("stock").value) + d),
    );
    refresh();
  };
$("export").onclick = exportFile;
$("import").onclick = () => {
  $("csvFile").value = "";
  $("csv").showModal();
};
$("apply").onclick = () =>
  $("csvFile").files[0]
    ? refresh($("csvFile").files[0])
    : message("Avval CSV fayl tanlang.");
$("reset").onclick = () => refresh(null);
document
  .querySelectorAll(".close")
  .forEach((btn) => (btn.onclick = () => btn.closest("dialog").close()));
$("recognize").onclick = () => {
  $("image").value = "";
  $("matches").replaceChildren();
  $("confirm").hidden = true;
  $("photo").showModal();
};
async function classify(data) {
  const ticket = ++photoVersion;
  $("confirm").hidden = true;
  $("matches").textContent = "Rasm tahlil qilinmoqda…";
  try {
    const out = await api("image", data);
    if (ticket !== photoVersion) return;
    selected = out.CNN[0].item;
    $("matches").innerHTML =
      '<div class="row"><img alt="Modelga berilgan rasm" src="' +
      out.image +
      '"><div>' +
      ["CNN", "ANN"]
        .map(
          (k) =>
            "<b>" +
            k +
            "</b> · " +
            names[out[k][0].item] +
            " " +
            pct(out[k][0].score),
        )
        .join("<br>") +
      "</div></div>";
    $("confirm").hidden = false;
    $("confirm").textContent = names[selected] + " toifasini tanlash";
  } catch (e) {
    $("matches").textContent = e.message;
  }
}
$("image").onchange = () => {
  if ($("image").files.length) classify({ file: $("image").files[0] });
};
let sample = 0;
$("try").onclick = () => {
  $("image").value = "";
  classify({ item: item(), sample: sample++ % 1000 });
};
$("confirm").onclick = () => {
  $("item").value = selected;
  $("photo").close();
  product();
};

// Canvas scales with the containing panel. The right band is out-of-sample.
function chart(id, a, b, labels, forecast) {
  const canvas = $(id),
    w = canvas.clientWidth,
    h = canvas.clientHeight,
    r = devicePixelRatio;
  if (!w || !h) return;
  canvas.width = w * r;
  canvas.height = h * r;
  const ctx = canvas.getContext("2d");
  ctx.scale(r, r);
  ctx.font = "600 11px Manrope";
  const values = forecast ? a.concat(b.slice(1)) : a;
  const max = Math.max(...a, ...b, 0.001);
  const step = forecast
    ? Math.max(1, Math.ceil(max / 20) * 5)
    : Math.ceil(max * 50) / 200;
  const left = forecast && max > 999 ? 54 : 34,
    right = w - 19,
    base = h - 25;
  const X = (i) => left + (i * (right - left)) / (values.length - 1);
  const Y = (v) => base - ((base - 12) * v) / (step * 4);
  const pivot = forecast ? a.length - 1 : 0;
  if (forecast) {
    ctx.fillStyle = "#ecfaf7";
    ctx.fillRect(X(pivot), 12, right - X(pivot), base - 12);
  }
  ctx.textAlign = "right";
  ctx.fillStyle = "#637389";
  for (let i = 0; i <= 4; i++) {
    const y = Y(step * i);
    ctx.fillText(num(+(step * i).toFixed(2)), left - 8, y + 4);
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "#dbe3ef";
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }
  ctx.textAlign = "center";
  const count = Math.min(
    labels.length - 1,
    Math.max(2, Math.floor((right - left) / 72)),
  );
  for (let i = 0; i <= count; i++) {
    const j = Math.round((i * (labels.length - 1)) / count);
    ctx.fillText(labels[j], X(j), h - 3);
  }
  function trace(arr, start, color, dashed) {
    ctx.beginPath();
    arr.forEach((v, i) => ctx.lineTo(X(start + i), Y(v)));
    ctx.strokeStyle = color;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = 2.7;
    ctx.setLineDash(dashed ? [6, 6] : []);
    ctx.stroke();
    if (!dashed) {
      ctx.lineTo(X(arr.length - 1), base);
      ctx.lineTo(left, base);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, base);
      grad.addColorStop(0, color + "34");
      grad.addColorStop(1, color + "02");
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.setLineDash([]);
    if (forecast)
      arr.forEach((v, i) => {
        if (dashed && !i) return;
        ctx.beginPath();
        ctx.arc(
          X(start + i),
          Y(v),
          i === arr.length - 1 ? 4.2 : 2.8,
          0,
          2 * Math.PI,
        );
        ctx.fillStyle = "white";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();
      });
  }
  trace(a, 0, "#294ff1", false);
  trace(b, pivot, "#008576", true);
  if (forecast) {
    const tip = $("point");
    tip.hidden = true;
    canvas.onpointermove = (e) => {
      const i = Math.max(
        0,
        Math.min(
          values.length - 1,
          Math.round(
            ((e.offsetX - left) / (right - left)) * (values.length - 1),
          ),
        ),
      );
      tip.hidden = false;
      tip.textContent = labels[i] + " · " + num(values[i]) + " dona";
      tip.style.left =
        Math.max(0, Math.min(w - tip.offsetWidth, X(i) - 55)) + "px";
      tip.style.top = Y(values[i]) - 36 + "px";
    };
    canvas.onpointerleave = () => (tip.hidden = true);
  }
}
function drawSales() {
  if (!plan) return;
  const n = Number($("period").value);
  chart(
    "salesChart",
    plan.history.slice(-n),
    [plan.history.at(-1), ...plan.forecast],
    plan.dates.slice(-n - 7).map(date),
    true,
  );
}
const topics = [
  [
    "TensorFlow va PyTorch",
    ["ANN", "CNN"],
    "TensorFlow’da oddiy tarmoq va PyTorch’da konvolyutsion tarmoq bir xil Fashion-MNIST rasmlarida sinovdan o‘tdi.",
  ],
  [
    "Ma’lumot tayyorlash",
    ["CNN", "RNN", "NLP"],
    "Piksellar 0–1 oralig‘iga keltiriladi. Savdo ketma-ketligi oldingi 28 kun o‘rtachasiga bo‘linadi. Matn kichik harflarga o‘tkaziladi va takrorlar olib tashlanadi.",
  ],
  [
    "Oddiy neyron tarmoq",
    ["ANN"],
    "784 piksel → 128 neyron → 10 toifa. Dropout o‘qitish paytida neyronlarning 20 foizini vaqtincha o‘chiradi.",
  ],
  [
    "Tasvirni tasniflash",
    ["CNN", "ANN"],
    "CNN uchta 3 × 3 filtr qatlamidan foydalanadi. Filtrlar soni 24, 48 va 64. ANN bilan bir xil test to‘plamida solishtiring.",
  ],
  [
    "Talab prognozi",
    ["RNN", "LSTM", "GRU"],
    "Har bir model 28 kunlik tarixdan 7 kunni hisoblaydi. Har birida 32 ta yashirin birlik bor. Eng past validatsiya xatosi asosiy modelni belgilaydi.",
  ],
  [
    "O‘zbekcha matn tahlili",
    ["NLP", "Transformer"],
    "So‘zlar 32 o‘lchovli vektorlarga aylantiriladi. Oddiy model ularning o‘rtachasidan foydalanadi.",
  ],
  [
    "Transformer",
    ["MLM", "Transformer", "NLP"],
    "Ikki enkoder qatlami va to‘rtta diqqat boshi so‘zlarning o‘rni hamda kontekstini hisobga oladi. Kichik to‘plamda sodda model yaxshiroq chiqishi mumkin.",
  ],
  [
    "Tasvir generatsiyasi",
    ["GAN"],
    "Generator 48 ta tasodifiy son va toifa kodidan eskiz chizadi. Diskriminator uni haqiqiy rasmdan farqlashni o‘rganadi. Barqarorlik uchun BatchNorm, Dropout va yumshatilgan yorliqlar ishlatilgan.",
  ],
];
function lab(i) {
  Array.from($("topics").children).forEach((b, j) =>
    b.classList.toggle("on", i === j),
  );
  $("mask").hidden = i !== 6;
  $("labTitle").textContent = "A" + (i + 1) + " · " + topics[i][0];
  $("about").textContent = topics[i][2];
  $("net").replaceChildren(...topics[i][1].map((x) => new Option(x, x)));
  learn();
}
function learn() {
  if (!metrics || !metrics[$("net").value]) return;
  const name = $("net").value,
    s = metrics[name],
    g = name === "GAN",
    r = ["RNN", "LSTM", "GRU"].includes(name);
  const h = s.history;
  $("numbers").textContent =
    (g
      ? "CNN bilan moslik " + pct(s.match)
      : r
        ? "Test MAE " +
          num(s.test) +
          " · Oddiy usul " +
          num(metrics.seasonal.test)
        : "Test aniqligi " +
          pct(s.test) +
          " · Validatsiya " +
          pct(s.validation)) +
    " · " +
    h.length +
    " epoxa";
  $("keys").innerHTML = g
    ? "<span>Generator</span><span>Diskriminator</span>"
    : "<span>O‘qitish</span><span>Validatsiya</span>";
  $("info").textContent = g
    ? "54 000 ta o‘quv rasmi. 500 eskizda CNN bilan moslik o‘lchandi. Piksel qiymatlarining toifa ichidagi o‘rtacha standart og‘ishi " +
      num(s.diversity) +
      ". Bu inson bahosini almashtirmaydi."
    : "O‘qitish / validatsiya / test — " +
      s.counts.map(num).join(" / ") +
      ". " +
      (r
        ? "Sun’iy savdo oynalari vaqt bo‘yicha ajratilgan. MAE oldingi 28 kun o‘rtachasiga nisbatan hisoblanadi. Kichikroq qiymat yaxshiroq. Grafikda Smooth L1 xatosi."
        : (name === "MLM"
            ? "Yashirilgan so‘z bo‘yicha aniqlik. Testda iboralar tanish, mahsulot va ibora juftliklari yangi. "
            : ["NLP", "Transformer"].includes(name)
              ? "Sun’iy izohlar iboralar bo‘yicha ajratilgan. "
              : "Fashion-MNIST rasmlari. ") +
          "Grafikda kross-entropiya xatosi.");
  chart(
    "learning",
    h.map((t) => t[0]),
    h.map((t) => t[1]),
    h.map((_, i) => String(i + 1)),
    false,
  );
}
$("net").onchange = learn;
topics.forEach(([title], i) => {
  const b = document.createElement("button");
  b.innerHTML = "<b>A" + (i + 1) + "</b>" + title;
  b.onclick = () => lab(i);
  $("topics").append(b);
});
async function generate() {
  const id = item();
  $("generate").disabled = true;
  $("collection").textContent = names[id];
  $("gallery").replaceChildren();
  try {
    const images = await api("design", { item: id });
    if (id === item())
      $("gallery").innerHTML = images
        .map(
          (x, i) =>
            '<a download="eskiz-' +
            (i + 1) +
            '.png" href="' +
            x.image +
            '"><img src="' +
            x.image +
            '" alt="Eskiz ' +
            (i + 1) +
            '">' +
            names[x.item] +
            " · " +
            pct(x.score) +
            "</a>",
        )
        .join("");
  } catch (e) {
    message(e.message);
  } finally {
    $("generate").disabled = false;
  }
}
$("generate").onclick = generate;
function sampleReviews() {
  return (
    names[item()] +
    " juda qulay\nNarxi qancha?\nO‘lchami kichik keldi\nSifati juda yaxshi"
  );
}
function examples() {
  $("reviews").value = sampleReviews();
  $("reviews").oninput();
}
$("reviews").oninput = () => {
  delete summaries[item()];
  showSummary();
  feedback[item()] = $("reviews").value;
  $("opinions").textContent =
    "Izohlarni kiritib, “Tahlil qilish” tugmasini bosing.";
};
$("examples").onclick = examples;
$("analyze").onclick = async () => {
  const active = item();
  const text = $("reviews").value;
  try {
    const results = await api("review", { text });
    if (active !== item() || text !== $("reviews").value) return;
    const counts = {};
    results.forEach((x) => {
      const k = x.Transformer.label;
      counts[k] = (counts[k] || 0) + 1;
    });
    summaries[item()] = {
      counts,
      source: text === sampleReviews() ? "demo" : "input",
    };
    showSummary();
    const p = document.createElement("p");
    p.textContent =
      "Transformer · " +
      Object.entries(counts)
        .map(([k, n]) => k + " " + n)
        .join(" · ");
    $("opinions").replaceChildren(p);
    for (const row of results) {
      const div = document.createElement("div");
      div.className = "review";
      const label = document.createElement("div");
      label.textContent = row.text;
      div.append(label);
      for (const k of ["NLP", "Transformer"]) {
        const s = document.createElement("span");
        s.textContent =
          k +
          " · " +
          row[k].label +
          (row[k].score ? " " + pct(row[k].score) : "");
        div.append(s);
      }
      const t = document.createElement("small");
      t.textContent = "Lug‘atdagi so‘zlar · " + (row.known.join(", ") || "—");
      div.append(t);
      $("opinions").append(div);
    }
  } catch (e) {
    message(e.message);
  }
};
function route() {
  view = ["savdo", "fikr", "studio", "lab", "natijalar"].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : "savdo";
  document
    .querySelectorAll("main section")
    .forEach((s) => (s.hidden = s.id !== view));
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("on", a.hash === "#" + view));
  document.querySelectorAll(".category").forEach((b) => {
    b.textContent = names[item()] + " · Toifani o‘zgartirish";
    b.onclick = () => (location.hash = "savdo");
  });
  if (view === "fikr") {
    if (feedback[item()] === undefined) examples();
    else {
      $("reviews").value = feedback[item()];
      if (summaries[item()]) $("analyze").click();
      else $("reviews").oninput();
    }
  }
  if (view === "studio") generate();
  if (view === "natijalar" && !$("net").value) lab(0);
  const frame = $("classroom");
  frame.hidden = view !== "lab";
    if(frame.hidden) frame.contentDocument?.querySelector("#film")?.pause();
  if (!frame.hidden && !frame.hasAttribute("src")) frame.src = "/DL-LAB/";
  document.body.classList.toggle("teaching",!frame.hidden);
  window.scrollTo(0, 0);
}
window.onhashchange = route;
new ResizeObserver(drawSales).observe($("salesChart"));
new ResizeObserver(learn).observe($("learning"));
product();
route();
api("metrics")
  .then((data) => {
    metrics = data;
    if ($("net").value) learn();
  })
  .catch((e) => message(e.message));

$("mask").onsubmit = async (e) => {
  e.preventDefault();
  $("net").value = "MLM";
  learn();
  try {
    const list = await api("word", { text: $("sentence").value });
    $("choices").textContent = list
      .map((x) => x.word + " " + pct(x.score))
      .join(" · ");
  } catch (e) {
    $("choices").textContent = e.message;
  }
};
