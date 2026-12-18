// Each score is reproducible from build_cases.py. Sliders change decisions, not weights.
const scenarios = [
  [
    "Reklama",
    "Qaysi e’lonni ko‘rsatamiz?",
    "Google Ads’dagi bosish ehtimoli kabi baho reklama joyini tanlashda yordam beradi. 1000 marta ko‘rsatilganda nechta bosish kutilishini hisoblang.",
    "Sun’iy reklama tarixi · 4 000 namuna",
    "Moslik va oldingi faollik 100 ga bo‘linadi. Bitta neyron vaznli yig‘indini sigmoid orqali bosish ehtimoliga aylantiradi.",
    ["E’lon", "Moslik", "Faollik"],
    "Minimal bosish ehtimoli",
    10,
    "Ko‘rsatish",
    "Kutish",
    "Google Research",
    "https://research.google/pubs/ad-click-prediction-a-view-from-the-trenches/",
  ],
  [
    "Logistika",
    "Kuryer vaqtini tekshiring",
    "Yetkazish muddatini bashorat qilishdan oldin bo‘sh qiymatni to‘ldiring. G‘ayrioddiy safarlarni ajrating. Xato yozuv rejalashtirishga ta’sir qiladi.",
    "Sun’iy kuryer jurnali · daqiqa",
    "O‘quv qatorlari 12, 16, 20, 24, 28, 32, 36. Bo‘sh katakka mediana 24 tushadi. So‘ng (vaqt − 12) / 24 hisoblanadi. Yangi qiymat 1 dan oshishi mumkin.",
    ["Safar", "Xom", "Tozalangan"],
    "Tekshiruv chegarasi",
    35,
    "Tekshirish",
    "Qabul qilish",
    "Google ML",
    "https://developers.google.com/machine-learning/crash-course/numerical-data/normalization",
  ],
  [
    "Tavsiyalar",
    "Ilovalar vitrinasini tuzing",
    "Google Play’dagi tavsiya vazifasini kichik katalogda sinang. Keraksiz takliflarni kamaytirib, foydalanuvchiga mos variantlarni saqlang.",
    "Sun’iy katalog · 3 200 o‘quv juftligi",
    "Foydalanuvchining bilim va o‘yin bo‘yicha qiziqishi 84 va 31. ANN shu ikki qiymat va ilovaning ikki belgisini 24 va 12 neyronli qatlamlarda taqqoslaydi.",
    ["Ilova", "Bilim", "O‘yin"],
    "Minimal moslik",
    60,
    "Tavsiya etish",
    "Yashirish",
    "Google Play · Wide & Deep",
    "https://research.google/pubs/wide-deep-learning-for-recommender-systems/",
  ],
  [
    "Hujjatlar",
    "Raqamni operatorga yuboramizmi?",
    "Blankadagi qo‘lyozma raqamni CNN taniydi. Avtomatik qabul qilish uchun chegarani pasaytiring va noto‘g‘ri o‘qilgan raqamlar soniga qarang.",
    "UCI Digits · 1 400 ta o‘quv rasmi va 397 ta sinov rasmi",
    "8 × 8 tasvirga 16 ta filtr qo‘llanadi. Eng katta qiymatlar ajratilib, 10 ta raqam uchun ball hisoblanadi. Xato va noaniq misollar ham ataylab tanlangan.",
    ["Rasm", "Asl", "CNN"],
    "Minimal ishonch",
    85,
    "Avtomatik qabul",
    "Operatorga",
    "LeCun va boshqalar · OCR",
    "https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf#page=1",
  ],
  [
    "Energetika",
    "Keyingi soatga qancha quvvat kerak?",
    "Dispetcher talab rejasini tuzadi. Bir xonadon misolida uch modelning xatosini solishtiring. Zaxira oshsa hamma soatda quvvat yetadimi?",
    "UCI Household Power · 120 kun, 2 880 soat",
    "Har 60 ta daqiqalik kuzatuvdan o‘rtacha kW olindi. Dastlabki 100 kun o‘qitishga ajratildi. Model 24 soatga qarab navbatdagi soatni taxmin qiladi. Grafikda o‘tgan 24 soat ko‘rsatilgan.",
    ["Soat №", "Oldin, kW", "Asl, kW"],
    "Quvvat zaxirasi",
    15,
    "Yetarli",
    "Kam",
    "AWS · DeepAR",
    "https://docs.aws.amazon.com/sagemaker/latest/dg/deepar.html",
  ],
  [
    "Mijozlar xizmati",
    "Qaysi murojaatga avval javob beramiz?",
    "Aloqa markazi salbiy xabarlarni navbat boshiga qo‘yishi mumkin. Chegara oshganda qaysi shikoyatlar e’tibordan chetda qolishini tekshiring.",
    "5 ta sun’iy o‘zbekcha murojaat · NLP",
    "So‘z vektorlari o‘rtachasi uchta sinfga ajratiladi. Salbiy fikrning modeldagi ulushini kuzating. Qisqa jumlada ma’no yo‘qolishi mumkin.",
    ["Xabar", "Matn"],
    "Salbiylik chegarasi",
    60,
    "Tezkor navbat",
    "Oddiy navbat",
    "Google Cloud · CX Insights",
    "https://docs.cloud.google.com/gemini-enterprise-cx/insights/sentiment-analysis?hl=en",
  ],
  [
    "Sayohat qidiruvi",
    "Yo‘lovchi qayerga bormoqchi?",
    "Qidiruvda so‘z tartibi niyatni o‘zgartiradi. Dastlabki ikki yo‘nalishda shaharlar bir xil. Ularning joyi o‘zgarsa, manzil nima bo‘ladi?",
    "Sun’iy chiptalar · beshta shahar, 20 juftlik",
    "Ikki shahar tokeniga o‘rin vektori qo‘shiladi. Ikki diqqat boshli Transformer borish shahrini ajratadi. Bu beshta misol mashq to‘plamidan olingan. Yangi shaharlardagi aniqlik tekshirilmagan.",
    ["Qayerdan", "Qayerga", "Taxmin"],
    "Avtotanlov chegarasi",
    99,
    "Manzilni tanlash",
    "Aniqlashtirish",
    "Google Search · BERT",
    "https://blog.google/products-and-platforms/products/search/search-language-understanding-bert/",
  ],
  [
    "Mahsulot dizayni",
    "Dizaynerga qaysi eskizni beramiz?",
    "Generativ dizaynda ko‘p variant olinadi. Talabga mos eskizlarni dastlabki saralash dizayner vaqtini tejashi mumkin. Yakuniy bahoni inson beradi.",
    "Fashion-MNIST · shartli GAN, 5 ta eskiz",
    "48 tasodifiy son va toifa kodi yangi eskizga aylanadi. Alohida CNN so‘ralgan toifani qanchalik taniganini baholaydi. Ball estetik sifatni o‘lchamaydi.",
    ["Eskiz", "So‘rov", "CNN"],
    "Toifa mosligi",
    75,
    "Ko‘rib chiqish",
    "Qayta yaratish",
    "NVIDIA · GauGAN",
    "https://blogs.nvidia.com/blog/what-is-gaugan-ai-art-demo/",
  ],
];

async function business() {
  const id = page + 1,
    stamp = serial;
  const [
    industry,
    title,
    lead,
    source,
    how,
    cols,
    label,
    initial,
    yes,
    no,
    ref,
    url,
  ] = scenarios[page];
  $("stage-5").innerHTML = '<p class="pad">Ma’lumot yuklanmoqda…</p>';
  let rows;
  try {
    rows = (await (await fetch("/DL-LAB/static/cases.json")).json())[id];
  } catch {
    if (stamp === serial)
      $("stage-5").textContent = "Mashqni yuklab bo‘lmadi. Qayta oching.";
    return;
  }
  const { chart, indices } = await import("./lab_chart.js");
  if (stamp !== serial) return;
  const power = id === 5,
    courier = id === 2,
    unit = courier ? " daq" : "%";
  const models = ["RNN", "LSTM", "GRU"];
  let chosen = id === 4 ? 3 : power ? 2 : 0,
    m = 0;
  $("stage-5").innerHTML =
    `<article class="pad biz"><div class="line"><b>${esc(industry)} · A${id}</b><a href="${url}" target="_blank" rel="noopener">${ref} ${icon("external")}</a></div>
    <h2>${title}</h2><p>${lead}</p><div class="bizGrid"><section><div class="line"><h3>5 ta namuna</h3><button id="caseReset">Tiklash</button></div>
    <p>${source}</p><div class="scroll"><table><thead><tr>${cols.map((c) => "<th>" + c + "</th>").join("")}<th>${power ? "Taxmin" : courier ? "Masshtab" : "Ball"}</th></tr></thead><tbody id="examples"></tbody></table></div>
    <p>Qatorni tanlang. Chegarani o‘zgartirib, beshta qarorni solishtiring.</p>
    <label class="line" for="rule">${label}<output id="ruleVal"></output></label>
    <input id="rule" type="range" min="0" max="${courier ? 80 : id === 1 ? 30 : 100}" value="${initial}">
    <div id="choices"></div><p id="total" aria-live="polite"></p></section>
    <section><div class="line"><h3 id="caseTitle"></h3>${power ? '<select id="powerModel" aria-label="Prognoz modeli"><option>RNN</option><option>LSTM</option><option>GRU</option></select>' : ""}</div>
    <p>${how}</p><div id="caseVisual"></div><div id="caseDecision"></div><p id="caseNote"></p></section></div>
    <div class="lc-dual case-curve"><section id="ruleChart"></section>
    <section><h3>Qaror qachon o‘zgaradi?</h3><p id="switchNote"></p>
    <p>Grafikdan boshqa chegarani tanlang. Har bir nuqtada bir xil beshta namuna tekshiriladi. Natija shu namunalarga tegishli.</p></section></div>
    <small>Natijalar DL-LAB modellarida oldindan hisoblangan. Slayder qaror qoidasini o‘zgartiradi. Manbada sohadagi usul tavsiflangan. Bu mashqdagi ballar kompaniya natijalarini ifodalamaydi.</small></article>`;
  const score = (r) => r.scores[m];
  const value = (r) =>
    power
      ? score(r).toFixed(3)
      : courier
        ? r.scaled.toFixed(2)
        : (score(r) * 100).toFixed(1) + "%";
  const passes = (r, limit) =>
      power
        ? score(r) * (1 + limit / 100) >= r.cells[2]
        : courier
          ? score(r) >= limit
          : score(r) * 100 >= limit;
  const thresholds = indices(+$("rule").max + 1, 0);
  let previousModel, move, counts;
  function draw() {
    const limit = +$("rule").value;
    const pass = r => passes(r,limit);
    const count = rows.filter(pass).length;
    if (previousModel !== m) {
      previousModel = m;
      counts = thresholds.map(t => rows.filter(r => passes(r,t)).length);
      move = chart($("ruleChart"), {
        title:"Qarorlar soni", x: thresholds, axis: label + " (" + unit.trim() + ")",
        ceiling:5, series:{[yes]:counts,[no]:counts.map(v=>5-v)},
        onPick(i) { $("rule").value = i; draw(); },
      });
    }
    move(limit);
    const next = thresholds.filter(i => counts[i] !== count)
      .sort((a,b) => Math.abs(a-limit)-Math.abs(b-limit))[0];
    $("switchNote").textContent = next === undefined
      ? "Ushbu oraliqda chegarani o‘zgartirish qarorlarga ta’sir qilmaydi."
      : `Eng yaqin o‘zgarish ${next}${unit} da. “${yes}” qarori ${count} tadan ${counts[next]} taga o‘tadi. Qarori o‘zgaradigan qatorlar · ${rows.flatMap((r,i) => passes(r,next) !== pass(r) ? [i+1] : []).join(", ")}.`;
    $("ruleVal").textContent = limit + unit;
    $("examples").innerHTML = rows
      .map(
        (r, i) =>
          `<tr data-choice="${i}" class="${i === chosen ? "chosen" : ""}"><td><button aria-pressed="${i === chosen}">${esc(r.cells[0])}</button></td>${r.cells
            .slice(1)
            .map((v) => "<td>" + esc(v) + "</td>")
            .join("")}<td>${value(r)}</td></tr>`,
      )
      .join("");
    $("choices").innerHTML = rows
      .map(
        (r, i) =>
          `<span class="${pass(r) ? "pass" : ""}" title="${pass(r) ? yes : no}">${i + 1} · ${pass(r) ? "✓" : "–"}</span>`,
      )
      .join("");
    $("total").textContent =
      yes + " · " + count + " / 5   ·   " + no + " · " + (5 - count);
    const r = rows[chosen],
      v = score(r);
    $("caseTitle").textContent = chosen + 1 + "-namuna";
    const labels =
      id === 6
        ? ["Salbiy", "Betaraf", "Ijobiy"]
        : id === 7
          ? ["Toshkent", "Buxoro", "Samarqand", "Qarshi", "Nukus"]
          : id === 8
            ? products
            : null;
    const bars = r.bars || [courier ? v / 80 : v],
      max = Math.max(1, ...bars);
    $("caseVisual").innerHTML =
      (r.image ? `<img src="${r.image}" alt="Tanlangan namuna">` : "") +
      `<div class="barsMini">${bars.map((a, i) => `<div title="${esc(labels?.[i] ?? i + 1)} · ${a.toFixed(3)}"><i style="height:${Math.max(1, (100 * a) / max)}%"></i><small>${power ? "" : (labels?.[i] ?? (id === 4 ? i : ""))}</small></div>`).join("")}</div>`;
    $("caseDecision").textContent =
      value(r) + (power ? " kW" : "") + " · " + (pass(r) ? yes : no);
    $("caseNote").textContent = [
      "",
      "Mingta ko‘rsatishda taxminan " +
        Math.round(1000 * v) +
        " marta bosish kutiladi. Haqiqiy natijani kampaniyada o‘lchash kerak.",
      "(" +
        v +
        " − 12) / 24 = " +
        value(r) +
        ". Chegarani xom daqiqalarda qo‘llaymiz.",
      "Moslik bo‘yicha katalogdagi o‘rni · " +
        ([...rows].sort((a, b) => score(b) - score(a)).indexOf(r) + 1) +
        ".",
      "Avtomatik qabul qilingan xato raqamlar soni · " +
        rows.filter((q) => pass(q) && q.cells[1] !== q.cells[2]).length +
        ".",
      power
        ? "Zaxira bilan " +
          (v * (1 + limit / 100)).toFixed(3) +
          " kW. 5 soatdagi o‘rtacha mutlaq xato · " +
          models
            .map(
              (k, i) =>
                k +
                " " +
                (
                  rows.reduce(
                    (a, q) => a + Math.abs(q.cells[2] - q.scores[i]),
                    0,
                  ) / 5
                ).toFixed(3),
            )
            .join(", ") +
          " kW."
        : "",
      "Eng yuqori ulush · " +
        labels?.[r.bars?.indexOf(Math.max(...bars))] +
        ". Xabar matnini ham tekshiring.",
      "Jo‘nash shahri — " +
        r.cells[0] +
        ". Model tanlagan manzil — " +
        r.cells[2] +
        ".",
      "So‘ralgan toifa — " + r.cells[1] + ". CNN tanlovi — " + r.cells[2] + ".",
    ][id];
  }
  $("examples").onclick = (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    chosen = Number(tr.dataset.choice);
    draw();
    $("examples")
      .rows[chosen].querySelector("button")
      .focus({ preventScroll: true });
  };
  $("rule").oninput = draw;
  if (power)
    $("powerModel").onchange = (e) => {
      m = e.target.selectedIndex;
      draw();
    };
  $("caseReset").onclick = () => {
    chosen = id === 4 ? 3 : power ? 2 : 0;
    m = 0;
    if (power) $("powerModel").selectedIndex = 0;
    $("rule").value = initial;
    draw();
  };
  draw();
}
