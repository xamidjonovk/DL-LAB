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
// Keep existing public links stable even though the two groups have a new order.
const parts = [
  "Tajriba",
  "Tushuncha",
  "Amaliy loyiha",
  null,
  "Animatsiya",
  "Biznes",
  "Taqqoslash",
];
const order = [1, 4, 6, 0, 2, 5];
let page = 0,
  tab = 1,
  serial = 0,
  presenter = false,
  dispose = () => {},
  metrics;
const link = (i, j = 1) => "#A" + (i + 1) + "-" + (j + 1);
function nav() {
  const group = order.indexOf(tab) < 3 ? 0 : 1;
  document.body.dataset.group = group ? "practice" : "theory";
  $("lessons").innerHTML = lessons
    .map(
      (l, i) =>
        `<a href="${link(i)}" ${activeLink(page === i)}>${icon(l.icon)}<span>${l.short}</span><small>A${i + 1}</small></a>`,
    )
    .join("");
  $("tabs").innerHTML = ["Nazariya", "Amaliy"]
    .map(
      (name, i) =>
        `<a href="${link(page, order[i * 3])}" ${activeLink(i === group)}>${icon(i ? "lab" : "book")}${name}</a>`,
    )
    .join("");

}
function activeLink(current) {
  return current ? 'class="on" aria-current="page"' : "";
}
function goto(delta) {
  const n = page * 2 + (order.indexOf(tab) >= 3 ? 1 : 0) + delta;
  if (n >= 0 && n < lessons.length * 2) location.hash = link(Math.floor(n / 2), n % 2 ? 0 : 4);
}
function route() {
  const m = location.hash.match(/^#A([1-8])(?:-([1-7]))?$/);
  const nextPage = m ? +m[1] - 1 : 0;
  const nextTab = m && m[2] ? +m[2] - 1 : 4;
  const group = [0,2,5].includes(nextTab) ? 1 : 0;
  const same = nextPage === page && document.body.dataset.group === (group ? "practice" : "theory") && $("stage").children.length;
  page = nextPage; tab = group ? 0 : 4;
  if (same) {
    const target = [0,1,2,1,4,5,6].includes(nextTab) ? nextTab : 4;
    document.getElementById("section-" + target)?.scrollIntoView({behavior:"smooth"});
    return;
  }
  dispose(); dispose = () => {}; serial++; setMenu(false);
  const l = lessons[page]; nav();
  $("location").textContent = "Dars " + (page + 1) + " / " + lessons.length;
  document.title = "DL-LAB — " + l.title;
  $("label").innerHTML = "<b>A" + (page + 1) + "</b>" + l.tag;
  $("title").textContent = l.title; $("intro").textContent = l.intro;
  $("drawing").innerHTML = lessonDiagram(page);
  $("prev").disabled = !page && !group;
  $("prev").innerHTML = icon("prev") + "Ortga";
  $("next").innerHTML = (group ? (page === 7 ? "Birinchi dars" : "Keyingi mavzu") : "Amaliy") + icon("next");
  $("counter").textContent = (group + 1) + " / 2";
  const sections = group ? [[0,"Tajriba"],[2,"Amaliy loyiha"],[5,"Biznes"]] : [[4,"Animatsiya"],[1,"Tushuncha"],[6,"Taqqoslash"]];
  $("stage").innerHTML = sections.map(([id,name]) => `<section class="lesson-section" id="section-${id}"><h2 class="section-heading">${name}</h2><div id="stage-${id}"></div></section>`).join("");
  if (group) { demo(l); practice(l); business(l); }
  else { movie(l); theory(l); compareLesson(l); }
  if (m && m[2] && nextTab !== (group ? 0 : 4)) document.getElementById("section-" + nextTab)?.scrollIntoView();
  else window.scrollTo(0,0);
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
  $("stage-0").innerHTML =
    `<article><div class="line boardTitle"><h2><span class="live"></span>${names[page]}</h2><div class="row" id="actions"><button id="reset" title="Boshlang‘ich holat" aria-label="Qayta boshlash">${icon("reset")}</button></div></div><div id="bench"></div><p id="error" role="alert" hidden></p></article><div class="task">${icon("light")}<div><strong>Sinab ko‘ring</strong><p>${l.task}</p></div></div>`;
  $("reset").onclick = () => { delete document.body.dataset.group; route(); };
  experiments[page]();
}
function theory(l) {
  $("stage-1").innerHTML =
    `<article class="pad concepts">${conceptIntro(page)}${page === 2 ? '<figure class="network-art"><img src="/DL-LAB/static/neural-network-illustration.webp" alt="Kirish, yashirin va chiqish qatlamlari tasvirlangan neyron tarmoqning badiiy maketi"><figcaption>Qatlamlar maketi. Haqiqiy tarmoqdagi neyronlar va bog‘lanishlar soni masalaga bog‘liq.</figcaption></figure>' : ""}<div id="visual-explainer" class="visual-explainer"></div><div id="walk"></div><div class="formula">${l.formula}</div><div class="steps">${l.steps.map(([name, txt], i) => `<div><b>0${i + 1}</b><h3>${name}</h3><p>${txt}</p></div>`).join("")}</div><div class="note"><h3>Hisoblash misoli</h3><p>${l.example}</p></div><p class="warn">${l.trap}</p><a class="btn comparison-link" href="${link(page, 6)}">${icon("layers")} ${comparisons[page].question}</a></article>`;
  illustrate();
  renderVisualLesson(page);
}
async function practice(l) {
  const stamp = serial;
  $("stage-2").innerHTML =
    `<article class="pad"><div class="line"><h2>Savdo loyihasida</h2><a class="btn primary" target="_top" href="/DL-LAB/andoza/#${l.link}">Loyihada sinash ${icon("external")}</a></div><p>${l.use}</p>${page === 0 ? '<details class="install"><summary>Python 3.12 muhitini tayyorlash</summary><p>Loyiha papkasida yangi o‘quv muhiti uchun PowerShell buyruqlari. Avval uv o‘rnatilgan bo‘lishi kerak. Paketlar yuklanishi uchun internet kerak.</p><pre>uv venv --python 3.12 .venv-dars\nuv pip install --python .venv-dars/Scripts/python.exe -r requirements-lock.txt\n.venv-dars/Scripts/python.exe -c "import torch, tensorflow as tf; print(torch.__version__, tf.__version__)"</pre><p>Birinchi modelni o‘qitish uchun arxivning alohida nusxasida .venv-dars/Scripts/python.exe train_ann.py buyrug‘ini bajaring. Model fayllari yangilanadi.</p></details>' : ""}<div class="split"><div><div class="line"><h3>O‘qitish natijasi</h3><select aria-label="Model" id="model">${l.models.map((m) => "<option>" + m + "</option>").join("")}</select></div><div id="history">Hisoblanmoqda…</div></div><div><h3>${sources[page][0]}</h3>${pythonBlock(sources[page][1])}<p>${l.code}</p></div></div></article>`;
  $("stage-2").insertAdjacentHTML("afterbegin", '<div id="trace"></div>');
  if (page === 0) frameworkLab();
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
function dialog(title, body) {
  $("dialogTitle").textContent = title;
  $("dialogBody").innerHTML = body;
  $("modal").showModal();
  $("modal").scrollTop = 0;
  all("#dialogBody a").forEach((a) => (a.onclick = () => $("modal").close()));
}
function printLesson(content) {
  $("modal").close();
  $("print").innerHTML = content;
  window.print();
}
function plan(i) {
  const l = lessons[i];
  return `<div class="plan"><p>Dars rejimida ← va → dars qismlarini, 1–8 tugmalari mavzuni almashtiradi. Shkala yoki pikselda turgan bo‘lsangiz, avval bo‘sh joyni bosing.</p><h3>A${i + 1} · ${l.title}</h3><p>${l.goal}</p><b>1. Taxmin · 2 daqiqa</b><p>${l.ask}</p><details><summary>Javobni ochish</summary><p>${l.answer}</p></details>
 <b>2. Tajriba · 6 daqiqa</b><p>${l.task}</p><b>3. Izoh · 4 daqiqa</b><p>${l.example}</p><p>Taqqoslashda sinab ko‘ring. ${comparisons[i].question} ${comparisons[i].tryIt}</p><b>4. Loyiha · 5 daqiqa</b><p>${i === 0 ? "Ikkala kutubxonada 2 km uchun taxminni solishtiring. Vazn yangilanganda xato qanday o‘zgaradi?" : l.use}</p><b>5. Xulosa · 3 daqiqa</b><p>O‘quvchi qaysi parametrni o‘zgartirgani va natija nega o‘zgarganini bir jumlada aytsin.</p><p class="warn">${l.trap}</p></div>`;
}
$("guide").onclick = () => {
  dialog(
    "20 daqiqalik dars rejasi",
    plan(page) +
      '<div id="planActions" class="row"><button id="printPlan">Rejani chop etish</button><button id="printSheet" class="primary">O‘quvchi ish varag‘i</button></div>',
  );
  $("printSheet").onclick = () => printLesson(worksheet(page));
  $("printPlan").onclick = () =>
    printLesson(plan(page).replace("<details>", "<details open>"));
};
$("close").onclick = () => $("modal").close();
$("prev").onclick = () => goto(-1);
$("next").onclick = () => {
  if (page === lessons.length - 1 && tab === 0)
    location.hash = link(0);
  else goto(1);
};
function setMenu(open) {
  document.body.classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
}
$("menu").onclick = () => setMenu(true);
$("shade").onclick =
  $("hide").onclick =
  $("lessons").onclick =
    () => setMenu(false);
setupTheme();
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
    setMenu(false);
  }
  if (!presenter) return;
  if (e.key === "ArrowRight") goto(1);
  if (e.key === "ArrowLeft") goto(-1);
  if (/^[1-8]$/.test(e.key)) location.hash = link(+e.key - 1);
});
window.onhashchange = route;
route();

// Printable observations for the current experiment.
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
 <h3>3. Xulosa</h3><p>${comparisons[i].question} Qaysi natija siz kutgandan farq qildi? ${lesson.formula} ifodasi bilan bog‘lab tushuntiring.</p><div class="blank"></div>
 <h3>4. Amaliy qo‘llash</h3><p>${studentCases[i][2]}</p><div class="blank"></div></div>`;
}
