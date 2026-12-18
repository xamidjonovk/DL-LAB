const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const paths = {
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  atom: "M12 11v2M4 4C10-2 26 16 20 20S-2 10 4 4ZM20 4C14-2-2 16 4 20S26 10 20 4Z",
  net: "M4 5l8 7-8 7M20 6l-8 6 8 6M4 3a2 2 0 1 0 .1 0M4 17a2 2 0 1 0 .1 0M12 10a2 2 0 1 0 .1 0M20 4a2 2 0 1 0 .1 0M20 16a2 2 0 1 0 .1 0",
  grid: "M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  chat: "M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5",
  spark: "M11 3Q10 12 2 12q8 1 9 10 1-9 9-10-8 0-9-9M19 2v5m-2.5-2.5h5",
  cube: "M12 2 2 7v10l10 5 10-5V7ZM2 7l10 5 10-5M12 12v10M7 5l10 5",
  box: "M4 7h16l1 14H3zM8 9V6a4 4 0 018 0v3",
  external: "M5 19 19 5M8 5h11v11",
  menu: "M3 6h18M3 12h18M3 18h18",
  book: "M12 5C8 3 6 3 2 4v15q5-1 10 1 5-2 10-1V4q-5-1-10 1v15",
  screen: "M3 4h18v13H3zM12 17v4M7 21h10M10 8l5 2.5-5 2.5Z",
  teacher: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
  lab: "M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1L14 10V3M8 14h8",
  code: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18",
  quiz: "M8 5H4v16h16V5h-4M9 3h6v4H9zm-1 11 3 3 5-6",
  reset: "M3 4v6h6M4 10a8 8 0 1 1 1 8",
  next: "M4 12h16m-6-6 6 6-6 6",
  prev: "M20 12H4m6-6-6 6 6 6",
  play: "M6 4v16l14-8Z",
  pause: "M8 5v14m8-14v14",
  tune: "M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4m-6 2v4",
  check: "M4 12l5 5L20 6",
  light: "M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9zM10 21h4",
};
const icon = (k) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="' +
  paths[k] +
  '"/></svg>';
all("[data-icon]").forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (x, d = 2) => Number(x).toFixed(d),
  pct = (x) => fmt(x * 100, 1) + "%";
const tabs = [
    "Tajriba",
    "Nazariya",
    "Amaliy loyiha",
    "Bilim sinovi",
    "Animatsiya", "Biznes",
  ],
  signs = ["lab", "book", "code", "quiz", "play", "box"];
const order = [4, 0, 1, 2, 5, 3];
let page = 0,
  tab = 0,
  serial = 0,
  presenter = false,
  dispose = () => {},
  answers = {},
  metrics;
try {
  answers = JSON.parse(localStorage.getItem("neuroLab-v1") || "{}") || {};
} catch {}
const link = (i, j = 0) => "#A" + (i + 1) + "-" + (j + 1);
const correct = (i) =>
  lessons[i].quiz.filter((q, k) => answers[i]?.[k] === q[2]).length;
function nav() {
  const done = lessons.filter((l, i) => correct(i) === 3).length;
  $("done").textContent = done + " / 8";
  document.querySelector("progress").value = done;
  $("lessons").innerHTML = lessons
    .map(
      (l, i) =>
        `<a href="${link(i, 4)}" class="${page === i ? "on" : ""}" ${page === i ? 'aria-current="page"' : ""}>${icon(l.icon)}<span>${l.short}</span><small>${correct(i) === 3 ? icon("check") : "A" + (i + 1)}</small></a>`,
    )
    .join("");
  $("tabs").innerHTML = order
    .map(
      (i) =>
        `<a href="${link(page, i)}" class="${tab === i ? "on" : ""}">${icon(signs[i])}${tabs[i]}</a>`,
    )
    .join("");
}
function goto(delta) {
  const n = page * order.length + order.indexOf(tab) + delta;
  if (n >= 0 && n < order.length * lessons.length)
    location.hash = link(Math.floor(n / order.length), order[n % order.length]);
}
function route() {
  const m = location.hash.match(/^#A([1-8])(?:-([1-6]))?$/);
  page = m ? +m[1] - 1 : 0;
  tab = m && m[2] ? +m[2] - 1 : 4;
  const pos = order.indexOf(tab);
  document.body.classList.toggle("focused", tab === 4 || tab === 2);
  dispose();
  dispose = () => {};
  serial++;
  document.body.classList.remove("open");
  const l = lessons[page];
  nav();
  $("location").textContent = "A" + (page + 1) + " · " + l.short;
  document.title = "DL-LAB — " + l.title;
  $("label").innerHTML = "<b>A" + (page + 1) + "</b>" + l.tag;
  $("title").textContent = l.title;
  $("intro").textContent = l.intro;
  $("prev").disabled = !pos && !page;
  $("prev").innerHTML = icon("prev") + (pos ? "Ortga" : "Oldingi mavzu");
  $("next").innerHTML =
    (tab === 3
      ? page === 7
        ? "Natijalar"
        : "Keyingi mavzu"
      : tabs[order[pos + 1]]) + icon("next");
  $("counter").textContent = pos + 1 + " / " + order.length;
  $("stage").replaceChildren();
  [demo, theory, practice, quiz, movie, business][tab](l);
  const active = document.querySelector("#tabs .on");
  $("tabs").scrollLeft = active.offsetLeft - $("tabs").offsetLeft - 16;
  window.scrollTo(0, 0);
}
function demo(l) {
  const names = [
    "Neyron simulyatori",
    "Piksel va to‘plam",
    "XOR tajribasi",
    "Filtr simulyatori",
    "Prognozlar taqqoslanishi",
    "So‘z vektorlari",
    "Diqqat xaritasi",
    "Yashirin fazo",
  ];
  $("stage").innerHTML =
    `<article><div class="line boardTitle"><h2><span class="live"></span>${names[page]}</h2><div class="row" id="actions"><button id="reset" title="Boshlang‘ich holat" aria-label="Qayta boshlash">${icon("reset")}</button></div></div><div id="bench"></div><p id="error" role="alert" hidden></p></article><div class="task">${icon("light")}<div><strong>Sinab ko‘ring</strong><p>${l.task}</p></div></div>`;
  $("reset").onclick = route;
  experiments[page]();
}
function theory(l) {
  $("stage").innerHTML =
    `<article class="pad"><h2>${l.goal}</h2><div id="walk"></div><div class="formula">${l.formula}</div><div class="steps">${l.steps.map(([name, txt], i) => `<div><b>0${i + 1}</b><h3>${name}</h3><p>${txt}</p></div>`).join("")}</div><div class="note"><h3>Hisoblash misoli</h3><p>${l.example}</p></div><p class="warn">${l.trap}</p></article>`;
  illustrate();
}
async function practice(l) {
  const stamp = serial;
  $("stage").innerHTML =
    `<article class="pad"><div class="line"><h2>Savdo loyihasida</h2><a class="btn primary" target="_top" href="/DL-LAB/andoza/#${l.link}">Loyihada sinash ${icon("external")}</a></div><p>${l.use}</p>${page === 0 ? '<details class="install"><summary>Python 3.12 muhitini tayyorlash</summary><p>Loyiha papkasida yangi o‘quv muhiti uchun PowerShell buyruqlari. Avval uv o‘rnatilgan bo‘lishi kerak. Paketlar yuklanishi uchun internet kerak.</p><pre>uv venv --python 3.12 .venv-dars\nuv pip install --python .venv-dars/Scripts/python.exe -r requirements-lock.txt\n.venv-dars/Scripts/python.exe -c "import torch, tensorflow as tf; print(torch.__version__, tf.__version__)"</pre><p>Birinchi modelni o‘qitish uchun arxivning alohida nusxasida .venv-dars/Scripts/python.exe train_ann.py buyrug‘ini bajaring. Model fayllari yangilanadi.</p></details>' : ""}<div class="split"><div><div class="line"><h3>O‘qitish natijasi</h3><select aria-label="Model" id="model">${l.models.map((m) => "<option>" + m + "</option>").join("")}</select></div><div id="history">Hisoblanmoqda…</div></div><div><h3>${sources[page][0]}</h3>${pythonBlock(sources[page][1])}<p>${l.code}</p></div></div></article>`;
  $("stage").insertAdjacentHTML("afterbegin", '<div id="trace"></div>');
  showTrace(page + 1, stamp);
  try {
    metrics ??= await localInference("/api/metrics").then((r) => r.json());
    if (stamp !== serial) return;
    const update = () => {
      const name = $("model").value,
        s = metrics[name],
        h = s.history,
        g = name === "GAN",
        r = ["RNN", "LSTM", "GRU"].includes(name);
      const graph = plot(
        [h.map((x) => x[0]), h.map((x) => x[1])],
        ["#4ddafa", "#b590ff"],
      );
      const data = g
        ? "500 ta eskiz · standart og‘ish " + fmt(s.diversity, 3)
        : "O‘qitish / validatsiya / test<br>" + s.counts.join(" / ");
      $("history").innerHTML =
        `<div class="number">${g ? pct(s.match) : r ? fmt(s.test, 3) : pct(s.test)}</div>${g ? "CNN toifasiga moslik" : r ? "Test MAE · masshtablangan" : "Test aniqligi"}<p>${data}</p>${graph}<div class="key"><span>${g ? "Generator" : "O‘qitish"}</span><span>${g ? "Diskriminator" : "Validatsiya"}</span></div>
 <p>${h.length} epoxa · ${g ? "ikkilik kross-entropiya" : r ? "Smooth L1" : "kross-entropiya"} xatosi</p>
 <label>Epoxa <output id="epoch"></output><input id="cursor" type="range" min="1" max="${h.length}" value="${h.length}"></label><p id="values"></p>
 <p>${g ? "Yuqori moslik estetik sifatni o‘lchamaydi." : r ? "Sun’iy savdo · o‘tgan haftani takrorlash MAE " + fmt(metrics.seasonal.test, 3) : ["CNN", "ANN"].includes(name) ? "Fashion-MNIST · 10 toifa" : "Sun’iy matnlar · " + (name === "MLM" ? "yangi mahsulot va ibora juftliklari" : "ibora bo‘yicha ajratilgan izohlar")}</p>`;
      $("cursor").oninput = () => {
        const i = +$("cursor").value - 1;
        $("epoch").value = i + 1;
        $("values").textContent =
          "Xatolar " +
          fmt(h[i][0], 3) +
          " va " +
          fmt(h[i][1], 3) +
          " · " +
          (g ? "Moslik " : r ? "Validatsiya MAE " : "Validatsiya aniqligi ") +
          (r ? fmt(h[i][2], 3) : pct(h[i][2]));
        $("history")
          .querySelector(".marker")
          .setAttribute("x", 40 + (i * 454) / (h.length - 1));
      };
      $("cursor").oninput();
    };
    $("model").onchange = update;
    update();
  } catch {
    if (stamp === serial)
      $("history").textContent = "Natijalar yuklanmadi. Sahifani yangilang.";
  }
}
function quiz(l) {
  const a = (answers[page] ??= {});
  $("stage").innerHTML =
    `<article class="pad"><div class="line"><h2>O‘zingizni tekshiring</h2><b>${correct(page)} / 3</b></div>${l.quiz.map(([q, opts, key, note], i) => `<div class="question"><h3>${i + 1}. ${q}</h3><div class="choices">${opts.map((o, j) => `<button class="${a[i] === j ? (j === key ? "yes" : "no") : ""}" data-q="${i}" data-a="${j}">${"ABC"[j]}. ${o}</button>`).join("")}</div>${a[i] === undefined ? "" : `<p class="${a[i] === key ? "ok" : "warn"}">${a[i] === key ? "To‘g‘ri. " : "Yana urinib ko‘ring. "}${note}</p>`}</div>`).join("")}<div class="line"><button id="retry">Qayta ishlash</button><button id="score">Natijalar</button></div></article>`;
  function save() {
    try {
      localStorage.setItem("neuroLab-v1", JSON.stringify(answers));
    } catch {}
    nav();
    quiz(l);
  }
  all("[data-q]").forEach(
    (b) =>
      (b.onclick = () => {
        a[b.dataset.q] = +b.dataset.a;
        save();
        document
          .querySelector(
            '[data-q="' + b.dataset.q + '"][data-a="' + b.dataset.a + '"]',
          )
          .focus({ preventScroll: true });
      }),
  );
  $("retry").onclick = () => {
    answers[page] = {};
    save();
  };
  $("score").onclick = results;
}
function dialog(title, body) {
  $("dialogTitle").textContent = title;
  $("dialogBody").innerHTML = body;
  $("modal").showModal();
  $("modal").scrollTop = 0;
  all("#dialogBody a").forEach((a) => (a.onclick = () => $("modal").close()));
}
function results() {
  dialog(
    "Natijalar",
    `<p>Ushbu brauzerda saqlanadi. To‘g‘ri javoblar soni <b>${lessons.reduce((s, _, i) => s + correct(i), 0)} / 24</b></p>` +
      lessons
        .map(
          (l, i) =>
            `<a class="line result" href="${link(i, 3)}">A${i + 1} · ${l.title}<b>${correct(i)} / 3</b></a>`,
        )
        .join(""),
  );
}
function printLesson(content) {
  $("modal").close();
  $("print").innerHTML = content;
  window.print();
}
function plan(i) {
  const l = lessons[i];
  return `<div class="plan"><p>Dars rejimida ← va → dars qismlarini, 1–8 tugmalari mavzuni almashtiradi. Shkala yoki pikselda turgan bo‘lsangiz, avval bo‘sh joyni bosing.</p><h3>A${i + 1} · ${l.title}</h3><p>${l.goal}</p><b>1. Taxmin · 2 daqiqa</b><p>${l.ask}</p><details><summary>Javobni ochish</summary><p>${l.answer}</p></details>
 <b>2. Tajriba · 6 daqiqa</b><p>${l.task}</p><b>3. Izoh · 4 daqiqa</b><p>${l.example}</p><b>4. Loyiha · 5 daqiqa</b><p>${l.use}</p><b>5. Tekshiruv · 3 daqiqa</b><p>Uch savolga javob oling. O‘quvchi qaysi parametrni o‘zgartirgani va natija nega o‘zgarganini bir jumlada aytsin.</p><p class="warn">${l.trap}</p></div>`;
}
$("guide").onclick = () => {
  dialog(
    "20 daqiqalik dars rejasi",
    plan(page) +
      '<div id="sheetActions" class="row"><button id="printPlan">Rejani chop etish</button><button id="work" class="primary">O‘quvchi ish varag‘i</button></div>',
  );
  $("work").onclick = () => printLesson(worksheet(page));
  $("printPlan").onclick = () =>
    printLesson(
      plan(page).replace("<details>", "<details open>") +
        "<h3>Javob kaliti</h3>" +
        lessons[page].quiz
          .map(
            (q, i) =>
              "<p>" + (i + 1) + ". " + "ABC"[q[2]] + " · " + q[3] + "</p>",
          )
          .join(""),
    );
};
function cheat() {
  const glossary = [
    [
      "AI → ML → Deep learning",
      "Sun’iy intellekt keng soha. Mashinaviy o‘rganish ma’lumotdan qoida topadi. Chuqur o‘rganish ko‘p qatlamli tarmoqlardan foydalanadi.",
    ],
    [
      "Train · validation · test",
      "Vaznlarni o‘rganish → sozlamani tanlash → xolis yakuniy sinov.",
    ],
    [
      "Batch · epoxa",
      "Batch — bir qadamda ishlatilgan misollar guruhi. Epoxa — o‘quv to‘plamidan bir marta o‘tish.",
    ],
    [
      "Loss · accuracy · MAE",
      "Loss optimallashtiriladi. Accuracy to‘g‘ri javoblar ulushi. MAE mutlaq xatolar o‘rtachasi.",
    ],
    [
      "Gradient · learning rate",
      "Gradient — vaznlar bo‘yicha hosilalar. O‘rganish tezligi yangilanish qadamini boshqaradi.",
    ],
    [
      "Dropout · overfitting",
      "O‘qitishda tasodifiy faolliklarni o‘chirish ortiqcha moslashishni kamaytirishi mumkin.",
    ],
    [
      "Softmax · logit",
      "Logit — xom ball. Softmax har bir ball eksponentini barcha eksponentlar yig‘indisiga bo‘ladi.",
    ],
    [
      "Inference",
      "O‘rgatilgan vaznlarni o‘zgartirmasdan yangi kirishdan natija olish.",
    ],
  ];
  const compare = [
    ["ANN", "Vektor", "Zich qatlam", "Kiyim toifasi"],
    ["CNN", "Piksel panjarasi", "Mahalliy filtr", "Kiyim toifasi"],
    ["RNN", "Ketma-ketlik", "Yashirin holat", "7 kun sotuv"],
    ["LSTM", "Ketma-ketlik", "Alohida xotira", "7 kun sotuv"],
    ["GRU", "Ketma-ketlik", "2 darvoza", "7 kun sotuv"],
    ["NLP modeli", "Tokenlar", "O‘rtacha vektor", "Fikr kayfiyati"],
    ["Transformer", "Tokenlar", "Diqqat va o‘rin", "So‘z yoki sinf"],
    ["GAN", "Shovqin va toifa", "G va D raqobati", "Yangi eskiz"],
  ];
  const table =
    '<div class="scroll"><table><thead><tr><th>Model</th><th>Kirish</th><th>Asosiy g‘oya</th><th>Natija</th></tr></thead><tbody>' +
    compare
      .map(
        (r) => "<tr>" + r.map((t) => "<td>" + t + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>";
  const content =
    lessons
      .map(
        (l, i) =>
          `<div class="entry"><a href="${link(i, 1)}">A${i + 1} · ${l.title} · ${l.tag}</a><code>${l.formula}</code><p>${l.example}</p></div>`,
      )
      .join("") +
    glossary
      .map(
        ([t, x]) => '<div class="entry"><b>' + t + "</b><p>" + x + "</p></div>",
      )
      .join("");
  dialog(
    "AI va neyron tarmoqlar",
    `<div class="row"><input id="search" placeholder="Atama yoki mavzu qidiring" aria-label="Qidiruv"><button id="paper">Chop etish</button></div>${table}<div id="entries">${content}</div><p id="nothing" hidden>Atama topilmadi.</p>`,
  );
  $("search").oninput = () => {
    const clean = (t) => t.toLowerCase().replace(/[‘’ʻʼ']/g, "");
    all(".entry").forEach(
      (e) =>
        (e.hidden = !clean(e.textContent).includes(clean($("search").value))),
    );
    $("nothing").hidden = !!all(".entry:not([hidden])").length;
  };
  $("paper").onclick = () =>
    printLesson("<h1>DL-LAB · Qisqa qo‘llanma</h1>" + table + content);
}
$("sheet").onclick = cheat;
$("close").onclick = () => $("modal").close();
$("prev").onclick = () => goto(-1);
$("next").onclick = () => (page === 7 && tab === 3 ? results() : goto(1));
$("menu").onclick = () => document.body.classList.add("open");
$("shade").onclick =
  $("hide").onclick =
  $("lessons").onclick =
    () => document.body.classList.remove("open");
function mode(on) {
  presenter = on;
  document.body.classList.toggle("present", on);
  $("teach").innerHTML =
    icon("screen") + (on ? "Darsdan chiqish" : "Dars rejimi");
  window.scrollTo(0, 0);
}
$("teach").onclick = () => {
  mode(!presenter);
  if (presenter) document.documentElement.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen();
};
document.onfullscreenchange = () => {
  if (!document.fullscreenElement) mode(false);
};
document.addEventListener("keydown", (e) => {
  if ($("modal").open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === "Escape") {
    mode(false);
    document.body.classList.remove("open");
  }
  if (!presenter) return;
  if (e.key === "ArrowRight") goto(1);
  if (e.key === "ArrowLeft") goto(-1);
  if (/^[1-8]$/.test(e.key)) location.hash = link(+e.key - 1);
});
window.onhashchange = route;
route();

// A blank classroom handout intentionally excludes the answer key.
function worksheet(i) {
  const lesson = lessons[i];
  const fields = [
    "Vazn yoki siljish",
    "Validatsiya ulushi",
    "Yashirin qatlam",
    "Filtr va piksel",
    "28-kun sotuvi",
    "Izoh matni",
    "Bosh va qatlam",
    "Aralashma foizi",
  ];
  return `<div class="handout"><h1>A${i + 1} · ${lesson.title}</h1>
 <p>Ism ____________________________________   Guruh _________________   Sana ____________</p>
 <h3>1. Tajribadan oldin</h3><p>${lesson.ask}</p><div class="blank"></div>
 <h3>2. Kuzatish</h3><p>${lesson.task}</p>
 <table><tr><th>Urinish</th><th>${fields[i]}</th><th>Taxminim</th><th>Kuzatuvim</th></tr>
 ${[1, 2, 3].map((k) => "<tr><td>" + k + "</td><td></td><td></td><td></td></tr>").join("")}</table>
 <h3>3. Xulosa</h3><p>Qaysi natija siz kutgandan farq qildi? ${lesson.formula} ifodasi bilan bog‘lab tushuntiring.</p><div class="blank"></div>
 <h3>4. Mustaqil tekshiruv</h3>${lesson.quiz.map(([q, opts], j) => "<p><b>" + (j + 1) + ". " + q + "</b><br>" + opts.map((s, k) => "□ " + "ABC"[k] + ". " + s).join(" &nbsp; ") + "</p>").join("")}</div>`;
}
