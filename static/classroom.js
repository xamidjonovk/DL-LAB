// One concrete question and one short exercise for each lesson.
const studentCases = [
  [
    "Bir neyron ikki kutubxonada qanday ishlaydi?",
    "Ikkalasi ham sonlarni tensor deb ataladigan tartibli shaklda oladi. Masalan, kulrang rasm — piksel qiymatlari jadvali. Neyron har bir kirishni o‘z vazniga ko‘paytirib, natijalarni qo‘shadi.",
    "2 km yo‘l narxini bir xil vazn bilan hisoblang. Birinchi qadamdan so‘ng ikki kutubxonadagi taxmin qanday o‘zgardi?",
  ],
  [
    "Nega bir rasmni uch marta ishlatmaymiz?",
    "Maktabda mashq qilib, sinovda yangi masala yechasiz. Model ham o‘quv rasmlarida mashq qiladi. Alohida rasmlarda sozlamalarni tanlaymiz. Oxirida tegilmagan test rasmlarida natijani baholaymiz.",
    "60 000 rasmdan 20 foizini tekshirish uchun ajrating. O‘qitishga 48 000 ta qoladi. Alohida 10 000 ta test rasmi o‘zgarmaydi.",
  ],
  [
    "Bitta neyron nimaga ojiz?",
    "Ikki tugmadan faqat bittasi yoqilganda chiroq yonsin. Bitta to‘g‘ri chiziq to‘rtta holatni ajrata olmaydi. Yashirin qatlam ikkita qoida o‘rganib, ularni birlashtira oladi.",
    "Avval yashirin qatlamsiz, keyin 4 neyron bilan o‘qiting. Chiroq yonadigan ikkita nuqtani qaysi usul ajratdi?",
  ],
  [
    "CNN rasm chetini qanday topadi?",
    "Filtrni to‘qqiz katakli kichik oyna deb tasavvur qiling. U har joyda piksel qiymatlarini o‘z vaznlariga ko‘paytirib qo‘shadi. Izlangan naqshga mos joyda javob kuchayadi.",
    "Rasm chetidagi bitta nuqtani tanlang. Filtrni almashtiring. Shu nuqtada qaysi filtr kuchliroq javob berdi?",
  ],
  [
    "Kechagi sotuvdan ertangi talabni qanday topamiz?",
    "Har kuni savdo sonini kichik qayd daftarchasiga yozib boramiz. Neyron tarmoq ham tarixning foydali qismini sonlarda saqlaydi. Bu yashirin holat deyiladi.",
    "Oxirgi kun sotuvini oshiring. Yetti kunlik prognozda qaysi chiziq ko‘proq siljidi? Xatoni kuniga nechta mahsulot bilan o‘lchaymiz?",
  ],
  [
    "Bitta so‘z fikrni qanday o‘zgartiradi?",
    "“Sifati yaxshi” va “Sifati yaxshi emas” bir-biriga zid. So‘z raqami lug‘atdan kerakli qatorni topadi. O‘sha qatordagi sonlar so‘zning o‘rganilgan xususiyatlarini ifodalaydi.",
    "“Sifati yaxshi” izohiga “emas” qo‘shing. Qaysi model fikr o‘zgarganini payqadi?",
  ],
  [
    "Bo‘sh joyga qaysi so‘z mos?",
    "“Krossovka narxi _ turadi” jumlasida “narxi” muhim ishora. Diqqat har bir so‘zga ulush ajratadi. Ulushi katta so‘z ko‘proq ma’lumot uzatadi.",
    "Bo‘sh joyni tanlang va diqqat jadvalidagi qatorni kuzating. Boshni almashtirsangiz, eng kuchli bog‘lanish qayerga ko‘chadi?",
  ],
  [
    "GAN qanday qilib yangi rasm chizadi?",
    "Biri etik rasmini chizadi, ikkinchisi esa uni haqiqiy rasmlardan ajratadi. Ikkinchi tarmoqning bahosi birinchi tarmoqqa qaysi vaznlarni o‘zgartirishni hisoblashda yordam beradi.",
    "Etik toifasini saqlang. Ikki boshlang‘ich nuqta orasida yuring. Rasmning qaysi qismi birinchi o‘zgardi?",
  ],
];

function setupTheme() {
  const root = document.documentElement;
  function render() {
    const day = root.dataset.theme === "day";
    const label = day ? "Tungi" : "Kunduzgi";
    $("theme").title = label + " rejimga o‘tish";
    $("theme").setAttribute("aria-label", $("theme").title);
    const d = day
      ? "M20 15A9 9 0 019 4a9 9 0 1011 11Z"
      : "M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5";
    $("theme").innerHTML =
      `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${label} rejim</span>`;
    document.querySelector('meta[name="theme-color"]').content = day
      ? "#f4f7fc"
      : "#080d19";
  }
  $("theme").onclick = () => {
    root.dataset.theme = root.dataset.theme === "day" ? "night" : "day";
    try {
      localStorage.setItem("dl-lab-theme", root.dataset.theme);
    } catch {}
    render();
  };
  render();
}

function conceptIntro(i) {
  const [heading, text, exercise] = studentCases[i];
  return (
    `<h2>${heading}</h2><p>${text}</p>` +
    (i === 0
      ? `<div class="libraries">
    <section><div class="brand-logo"><img src="/DL-LAB/static/brands/tensorflow.svg" alt="TensorFlow logotipi"></div><h3>TensorFlow <span>· Keras</span></h3>
    <p><code>Dense</code> qatlamini quramiz. <code>compile()</code> orqali xato o‘lchovi va vaznni yangilash usulini tanlaymiz. <code>fit()</code> o‘qitish qadamlarini takrorlaydi.</p>
    <a href="https://www.tensorflow.org/guide/keras/training_with_built_in_methods" target="_blank" rel="noopener">Keras qo‘llanmasi ${icon("external")}</a></section>
    <section><div class="brand-logo"><img src="/DL-LAB/static/brands/pytorch.svg" alt="PyTorch logotipi"></div><h3>PyTorch <span>· torch.nn</span></h3>
    <p><code>Linear</code> qatlamini quramiz. <code>zero_grad()</code> eski gradientlarni tozalaydi, <code>backward()</code> xato vaznga qanday bog‘liqligini hisoblaydi. <code>step()</code> vaznni yangilaydi.</p>
    <a href="https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html" target="_blank" rel="noopener">PyTorch qo‘llanmasi ${icon("external")}</a></section>
    </div>
    <p><strong>Farqi nimada?</strong> Keras — TensorFlow bilan ishlaydigan yuqori darajali interfeys. U o‘qitish siklini tayyor beradi. PyTorch misolida har qadamni o‘zimiz yozamiz. TensorFlow’da ham <a target="_blank" rel="noopener" href="https://www.tensorflow.org/guide/autodiff">GradientTape</a> bilan qadamlarni alohida boshqarish mumkin.</p>
    <a class="btn tryNow" href="${link(i, 2)}">Ikki kodni solishtirish ${icon("next")}</a>`
      : `<div class="miniCase">${icon("lab")}<div><h3>Amalda sinab ko‘ring</h3><p>${exercise}</p></div><a class="btn tryNow" href="${link(i, 0)}">Tajribani ochish ${icon("next")}</a></div>`)
  );
}

function frameworkLab() {
  const names = ["TensorFlow · Keras", "PyTorch"];
  $("trace").insertAdjacentHTML(
    "beforebegin",
    `<article class="pad framework">
    <h2>2 km yo‘l qancha turadi?</h2>
    <p>2 km uchun haqiqiy to‘lov 6 ming so‘m. Model boshida 1 km narxini 1 ming so‘m deb oladi. Vazn — bir kilometr narxi. Taxminni topish uchun uni 2 ga ko‘paytiramiz.</p>
    <div class="runControls"><button id="beforeRun" aria-label="Avvalgi qadam">${icon("prev")}</button>
      <label for="runStep">Qadam <output id="runIndex"></output> / 4</label>
      <input type="range" id="runStep" min="0" max="4" value="0">
      <button class="primary" id="afterRun">Keyingi qadam ${icon("next")}</button></div>
    <div class="libraries">${frameworkRuns
      .map(
        (r, i) => `<section><h3>${names[i]}</h3><div class="runNumbers"></div>
    <p>${i ? "Gradientni hisoblaymiz. SGD usuli vaznni xato kamayadigan tomonga siljitadi." : "Har qadamni ko‘rish uchun fit() o‘rniga train_on_batch() bilan bir martadan o‘qitamiz."}</p></section>`,
      )
      .join("")}</div>
    <div id="runWhy" aria-live="polite"></div>
    <p>Bu hisoblar Python’da ikkala kutubxona bilan oldindan bajarilgan. Siljish nol, o‘rganish tezligi 0,0625. Bir xil qoida va boshlang‘ich vazn tufayli natijalar teng.</p>
    <details><summary>Ikkala Python kodini ochish</summary><div class="codePair">${frameworkRuns.map((r, i) => `<section><h3>${names[i]}</h3>${pythonBlock(r.code)}</section>`).join("")}</div></details>
    </article>`,
  );
  const slider = $("runStep");
  function paint(i) {
    slider.value = i;
    $("runIndex").value = i;
    $("beforeRun").disabled = i === 0;
    $("afterRun").innerHTML =
      i === 4
        ? "Qayta boshlash" + icon("reset")
        : "Keyingi qadam" + icon("next");
    const n = (x) => String(x).replace(".", ",");
    all(".runNumbers").forEach((el, k) => {
      const [, w, pred, loss] = frameworkRuns[k].rows[i];
      el.innerHTML = `<strong>${n(pred)} ming so‘m</strong><div class="gauge"><i style="width:${(pred * 100) / 6}%"></i></div>Vazn ${n(w)} · Kvadrat xato ${n(loss)}`;
    });
    const [, w, pred, loss] = frameworkRuns[0].rows[i];
    $("runWhy").textContent =
      `2 × ${n(w)} = ${n(pred)}. Xato (6 − ${n(pred)})² = ${n(loss)}. ` +
      (i === 4
        ? "Haqiqiy to‘lovga 250 so‘m yetmayapti."
        : "Taxmin past. Keyingi qadamda vazn oshadi.");
  }
  slider.oninput = () => paint(+slider.value);
  $("beforeRun").onclick = () => paint(+slider.value - 1);
  $("afterRun").onclick = () => paint((+slider.value + 1) % 5);
  paint(0);
}

// Small schematics are decorative. The interactive lesson underneath gives the numbers.
function lessonDiagram(i) {
  const blue = "var(--inkBlue)",
    teal = "var(--jade)",
    orange = "var(--amber)";
  const repeat = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join("");
  const line = (d, c = blue, a = 0.35, w = 1.6) =>
    `<path d="${d}" stroke="${c}" opacity="${a}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const dot = (x, y, c, r = 7) =>
    `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${c}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface)" stroke="${c}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="${c}"/>`;
  const mesh = (x, y, n, size, c, f) =>
    repeat(
      n * n,
      (j) =>
        `<rect x="${x + (j % n) * size}" y="${y + Math.floor(j / n) * size}" width="${size - 2}" height="${size - 2}" rx="2" fill="${c}" opacity="${f(j)}"/>`,
    );
  let art = "";
  if (i === 0 || i === 2) {
    const rows = i === 0 ? [3, 1, 1] : [3, 4, 3, 1];
    const col = rows.map((n, k) =>
      Array.from({ length: n }, (_, j) => [
        48 + (220 * k) / (rows.length - 1),
        70 + (j - (n - 1) / 2) * 34,
      ]),
    );
    col.slice(1).forEach((arr, k) =>
      arr.forEach(([x, y]) =>
        col[k].forEach(([a, b]) => {
          const mid = (a + x) / 2;
          art += line(
            `M${a} ${b} C${mid} ${b},${mid} ${y},${x} ${y}`,
            k ? teal : blue,
            i ? 0.34 : 0.76,
            i ? 1.5 : 2.7,
          );
        }),
      ),
    );
    col.forEach((arr, k) =>
      arr.forEach(([x, y]) => {
        art += dot(
          x,
          y,
          k === 0 ? blue : k === rows.length - 1 ? orange : teal,
          i === 0 && k === 1 ? 20 : 8,
        );
      }),
    );
    if (i === 0)
      art += `<circle cx="158" cy="70" r="18" fill="var(--surface)"/><text x="158" y="77" font-size="23" text-anchor="middle" fill="${teal}">Σ</text>`;
  } else if (i === 1 || i === 3 || i === 7) {
    const boot = [
      "00110000",
      "00110000",
      "00110000",
      "00111000",
      "00111110",
      "01111111",
      "01011111",
      "00000000",
    ].join("");
    art += mesh(29, 23, 8, 12, blue, (j) =>
      i === 7 ? (((j * 13) % 17) + 2) / 19 : boot[j] == 1 ? 0.92 : 0.16,
    );
    if (i === 3)
      art +=
        '<rect x="51" y="57" width="37" height="37" rx="3" stroke="var(--amber)" stroke-width="3" fill="none"/>';
    art += line("M139 70h36m-8-8 8 8-8 8", teal, 1, 3);
    if (i === 1)
      art += repeat(6, (j) =>
        line(
          `M200 ${30 + j * 16}h80`,
          j === 5 ? orange : j === 4 ? teal : blue,
          0.85,
          10,
        ),
      );
    else
      art += mesh(196, 23, 8, 12, teal, (j) =>
        i === 7
          ? boot[j] == 1
            ? 0.96
            : 0.12
          : boot[j] !== boot[j - 1]
            ? 0.96
            : 0.14,
      );
  } else if (i === 4) {
    const pts = [106, 82, 90, 56, 73, 44, 68, 74, 49, 25];
    pts.forEach((v, k) => {
      const x = 20 + 30 * k,
        c = k < 7 ? blue : teal;
      if (k) art += line(`M${x - 30} ${pts[k - 1]}L${x} ${v}`, c, 0.9, 3);
      art +=
        line(`M${x} 116V${v}`, c, 0.18, 9) + dot(x, v, k === 6 ? orange : c, 5);
    });
  } else {
    const tokens =
      i === 5 ? ["sifati", "yaxshi", "emas"] : ["narxi", "?", "turadi"];
    art += repeat(3, (j) =>
      line(
        `M155 90 Q${(205 + 104 * j) / 2} ${j === 1 ? 0 : -30} ${51 + 104 * j} 90`,
        [blue, orange, teal][j],
        0.7,
        3,
      ),
    );
    art += tokens
      .map(
        (t, j) =>
          `<rect x="${7 + 104 * j}" y="82" width="89" height="36" rx="9" fill="var(--surface)" stroke="${[blue, orange, teal][j]}" stroke-width="2"/><text x="${51 + 104 * j}" y="105" text-anchor="middle" font-size="16" font-weight="750" fill="currentColor">${t}</text>`,
      )
      .join("");
  }
  return `<svg viewBox="0 0 320 140" width="320" height="140">${art}</svg>`;
}
