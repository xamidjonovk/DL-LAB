import { indices } from "./lab_chart.js";

const array = JSON.stringify;
const number = (v) => Number(v.toFixed(5));
const mean = (a) => sum(a) / a.length;
const peak = (row) => row.indexOf(Math.max(...row));
const product = () => products[+$("product").value];

// A lesson snapshot contains the measurements, chart and an independently
// runnable cell. Large arrays live in the read-only input section.
function activation({ x, w, b, z, y, name }) {
  const fn = { Sigmoid: sigmoid, ReLU: (v) => Math.max(v, 0), Tanh: Math.tanh }[
    name
  ];
  const limit = Math.max(5, Math.ceil(Math.abs(z)));
  const axis = indices(101, 0).map((i) => number(((i - 50) * limit) / 50));
  const i = axis.findIndex((a) => a >= number(z));
  axis[i] = number(z);
  const slope = { Sigmoid: y * (1 - y), ReLU: z > 0 ? 1 : 0, Tanh: 1 - y * y }[
    name
  ];
  return {
    setting: `${name} · x = ${x.join(", ")} · w = ${w.join(", ")} · b = ${b}`,
    stats: { "Yig‘indi z": z, "Chiqish ŷ": y, "Siljish b": b },
    plot: {
      title: "Aktivatsiya egri chizig‘i",
      axis: "z =",
      x: axis,
      focus: i,
      series: { [name]: axis.map(fn) },
    },
    insight:
      `${name}(${fmt(z)}) = ${fmt(y, 4)}. ` +
      (name === "ReLU" && Math.abs(z) < 1e-8
        ? "Nolda chap va o‘ng hosilalar farq qiladi."
        : `Shu joydagi qiyalik ${fmt(slope, 4)}. Siljishni juda oz oshirsangiz, chiqishning o‘zgarishi taxminan qiyalik bilan siljish o‘zgarishining ko‘paytmasiga teng.`),
    hint: "b ni o‘zgartiring. Har bir x va w juftligi yig‘indiga qancha qo‘shganini tekshiring.",
    code: `from math import exp, tanh
x = ${array(x)}
w = ${array(w)}
b = ${b}

# Vaznli yig‘indi va aktivatsiya
hissa = [a * v for a, v in zip(x, w)]
z = sum(hissa) + b
y = ${{ Sigmoid: "1 / (1 + exp(-z))", ReLU: "max(0, z)", Tanh: "tanh(z)" }[name]}
print("z =", round(z, 4))
print("${name} =", round(y, 4))
qator = hissa + [b]`,
  };
}

function pixels({ data, x, y, idx, selectPoint }) {
  const raw = data.pixels.flat(),
    v = data.pixels[y][x],
    top = peak(raw);
  const ratio = +$("ratio").value,
    bins = indices(16).map(() => 0);
  raw.forEach((p) => bins[p >> 4]++);
  return {
    setting: `${product()} · namuna ${idx + 1} · (${x}, ${y}) · ${ratio}% validatsiya`,
    stats: { Piksel: v, "0–1 oralig‘ida": v / 255, Validatsiya: 600 * ratio },
    plot: {
      title: "Yorqinlik taqsimoti",
      axis: "Oraliq",
      x: indices(16, 0).map((i) => i * 16 + "–" + (i * 16 + 15)),
      ticks: indices(16, 0).map((i) => i * 16),
      focus: v >> 4,
      series: { "Piksel soni": bins },
      bars: true,
    },
    insight: `784 pikseldan ${bins[0]} tasi 0–15 oralig‘ida. O‘rtacha yorqinlik ${fmt(mean(raw), 1)}, eng yuqorisi ${raw[top]}. Ustun ostidagi son oraliqning boshlanishini bildiradi.`,
    action: [
      "Eng yorug‘ pikselni tanlash",
      () => selectPoint(top % 28, Math.floor(top / 28)),
    ],
    hint: "Bo‘lishdan oldin va keyin yorqinlik o‘rtachasini toping. foiz qiymati faqat o‘quv to‘plamiga ta’sir qiladi.",
    inputs: { piksel: raw },
    code: `foiz = ${ratio}
i = ${y} * 28 + ${x}  # qator va ustun
norma = [p / 255 for p in piksel]
print("Tanlangan:", round(norma[i], 4))
print("O‘rtacha:", round(sum(norma) / 784, 5))
val = 60000 * foiz // 100
print("O‘quv, val, test:", 60000-val, val, 10000)

qator = [0] * 16
for p in piksel:
    qator[p // 16] += 1`,
  };
}

function xorModel({ A, B, rows, epoch, loss, sampled, correct, predictions }) {
  const eta = +$("eta").value;
  const x = indices(sampled.length, 0).map((i) =>
    Math.round((i * epoch) / Math.max(1, sampled.length - 1)),
  );
  const series = Object.fromEntries(
    ["0 ⊕ 0", "0 ⊕ 1", "1 ⊕ 0", "1 ⊕ 1"].map((name, j) => [
      name,
      x.map((i) => predictions[i][j]),
    ]),
  );
  const label = A.length ? "2 → 4 → 1" : "2 → 1";
  return {
    setting: `${label} · η = ${eta} · ${epoch} epoxa`,
    stats: { "BCE xatosi": loss.at(-1), "To‘g‘ri / 4": correct, Epoxa: epoch },
    plot: {
      title: "1-sinf ehtimoli · XOR",
      axis: "Epoxa",
      x,
      series,
      ceiling: 1,
    },
    insight: epoch
      ? `Dastlabki xato ${fmt(loss[0], 5)}. Hozir ${fmt(loss.at(-1), 5)}. 0.5 chegarada ${4 - correct} ta xato tasnif bor. ` +
        (A.length
          ? "Fon ranglari tarmoqning har bir nuqtada 1 sinfiga bergan ehtimolini ko‘rsatadi."
          : "Bitta chiziq qarama-qarshi burchaklardagi sinflarni ajrata olmaydi.")
      : "Bu boshlang‘ich holat. +500 ni bosing va xato egri chizig‘ini kuzating. Keyin arxitekturani almashtirib, bir xil epoxada natijani solishtiring.",
    hint: "Joriy vaznlar bilan to‘rtta taxminni qayta hisoblang. Chegarani 0.5 dan 0.8 ga o‘zgartirib ko‘ring.",
    inputs: { A, B, rows },
    code: `from math import tanh, exp, log
qator = []
xato = 0
togri = 0
for x, y, t in rows:
    h = [tanh(u*x + v*y + b) for u,v,b in A]
    if not A:
        h = [x, y]
    z = sum(a*w for a,w in zip(h,B)) + B[-1]
    p = 1 / (1 + exp(-z))
    qator.append(p)
    togri += (p >= 0.5) == t
    xato -= log(max(1e-9, p if t else 1-p))
print("BCE:", round(xato / 4, 5))
print("To‘g‘ri:", togri, "/ 4")`,
  };
}

function filters({ data, x, y, idx, k, patch, z, pooled }) {
  const channels = data.kernel.map(
    (m, i) => sum(m.flat().map((a, j) => a * patch[j])) + data.bias[i],
  );
  const best = peak(channels);
  const pick = (i) => {
    $("filter").value = i + 1;
    $("filter").oninput();
  };
  return {
    setting: `${product()} · namuna ${idx + 1} · (${x}, ${y}) · filtr ${k + 1}`,
    stats: { "Yig‘indi z": z, ReLU: Math.max(0, z), "2 × 2 max": pooled },
    plot: {
      title: "Bir nuqtada 24 filtr javobi",
      axis: "Filtr",
      bars: true,
      x: indices(24),
      series: { "ReLU dan oldin": channels },
      focus: k,
      onPick: pick,
    },
    insight: `${channels.filter((a) => a > 0).length} ta kanal musbat javob berdi. ReLU manfiy javoblarni nolga tushiradi. Ustunni tanlab, yuqoridagi yadro va belgi xaritasini tekshiring.`,
    action: ["Eng katta z · filtr " + (best + 1), () => pick(best)],
    hint: "Bir xil 3 × 3 oynada barcha yadrolarni sinang. f sonini 1 dan 24 gacha o‘zgartiring.",
    inputs: {
      oyna: patch,
      yadrolar: data.kernel.map((m) => m.flat()),
      bias: data.bias,
    },
    code: `f = ${k + 1}
qator = []
for w, b in zip(yadrolar, bias):
    # 9 ta ko‘paytma va bitta siljish
    z = sum(a*v for a,v in zip(oyna,w)) + b
    qator.append(z)
z = qator[f-1]
print("z =", round(z, 5))
print("ReLU =", round(max(0, z), 5))
print("Eng katta z:", qator.index(max(qator))+1)`,
  };
}

function forecast({ row, models, originalModels, original }) {
  const truth = row.slice(-7),
    names = ["RNN", "LSTM", "GRU"];
  const pred = names.map((n) => models[n].pred);
  const residual = pred.map((p) => p.map((a, i) => a - truth[i]));
  const mae = residual.map((r) => mean(r.map(Math.abs)));
  const repeat = row.slice(21, 28),
    baseline = mean(repeat.map((v, i) => Math.abs(v - truth[i])));
  const best = mae.indexOf(Math.min(...mae));
  const shift = names.map((name, i) =>
    mean(pred[i].map((v, j) => Math.abs(v - originalModels[name].pred[j]))),
  );
  const change =
    row[27] === original
      ? "28-kunni o‘zgartirsangiz, asl prognoz bilan farq shu yerda chiqadi."
      : "Asl prognozdan o‘rtacha mutlaq siljish (dona) · " +
        names.map((name, i) => name + " " + fmt(shift[i])).join(" · ") +
        ". Eng ko‘p siljigan model — " +
        names[peak(shift)] +
        ".";
  return {
    setting: `${product()} · ${$("week").selectedOptions[0].text} · 28-kun ${row[27]} dona`,
    stats: Object.fromEntries(names.map((n, i) => [n + " MAE", mae[i]])),
    plot: {
      title: "Kunlik og‘ish · dona",
      x: indices(7, 29),
      axis: "Kun",
      bars: true,
      series: Object.fromEntries(names.map((n, i) => [n, residual[i]])),
    },
    insight: `Noldan yuqorida model ortiqcha, pastda kam sotuv kutgan. Eng kam xato ${names[best]} da ${fmt(mae[best])} dona. O‘tgan haftani takrorlasak, MAE ${fmt(baseline)} dona bo‘ladi. ${change}`,
    hint: "m indeksini o‘zgartiring. Musbat va manfiy xatolar bir-birini yo‘qotmasligi uchun modul olinadi.",
    inputs: { asl: truth, prognoz: pred, oldingi: repeat },
    code: `m = ${best}  # 0 RNN, 1 LSTM, 2 GRU
def farq(p):
    return [a-b for a,b in zip(p, asl)]

def mae(p):
    return sum(abs(v) for v in farq(p)) / 7

qator = farq(prognoz[m])
print("Model MAE:", round(mae(prognoz[m]), 4))
print("Oldingi hafta:", round(mae(oldingi), 4))
print("O‘rtacha og‘ish:", round(sum(qator) / 7, 4))`,
  };
}

function embeddings({ out, focus }) {
  const { vectors, words, scores, ids } = out,
    v = vectors[focus];
  const avg = v.map((_, j) => mean(vectors.map((a) => a[j])));
  const distance = Math.hypot(...v.map((a, i) => a - avg[i]));
  return {
    setting: `${words.join(" ")} · ${focus + 1}-token · ID ${ids[focus]}`,
    stats: {
      "NLP ijobiy (%)": scores.NLP[2] * 100,
      "Transformer ijobiy (%)": scores.Transformer[2] * 100,
      "L₂ masofa": distance,
    },
    plot: {
      title: "So‘z va jumla vektori",
      x: indices(v.length),
      axis: "O‘lcham",
      series: { "Tanlangan token": v, "O‘rtacha": avg },
    },
    insight: `“${words[focus]}” vektoridan jumla o‘rtachasigacha masofa ${fmt(distance, 4)}. Bir xil so‘zlarning tartibi o‘zgarsa ham arifmetik o‘rtacha saqlanadi. Transformer ballarini ham daftarga yozib solishtiring.`,
    hint: "i tanlangan so‘zning noldan boshlanadigan indeksi. Ikki vektor o‘rtasidagi masofani hisoblang.",
    inputs: { vektor: vectors },
    code: `from math import sqrt
i = ${focus}
n = len(vektor)
orta = [sum(ustun)/n for ustun in zip(*vektor)]
qator = [a-b for a,b in zip(vektor[i], orta)]
masofa = sqrt(sum(d*d for d in qator))
print("Tokenlar:", n)
print("L2 masofa:", round(masofa, 5))`,
  };
}

function attention({ out, focus }) {
  const layer = +$("layer").value,
    head = +$("head").value;
  const heads = out.maps[layer].map((m) => m[focus]);
  const v = heads[head],
    avg = v.map((_, j) => mean(heads.map((a) => a[j])));
  const entropy = -sum(v.map((p) => (p ? p * Math.log2(p) : 0)));
  return {
    setting: `${out.words.join(" ")} · ${layer + 1}-qatlam · ${head + 1}-bosh · so‘rov ${focus + 1}`,
    stats: {
      "Eng katta vazn": v[peak(v)],
      "Entropiya (bit)": entropy,
      "Top-1 (%)": out.top[0][1] * 100,
    },
    plot: {
      title: "Diqqatning taqsimlanishi",
      x: out.words.map((w, i) => i + 1 + " · " + w),
      ticks: indices(v.length),
      axis: "Kalit",
      series: { "Tanlangan bosh": v, "4 bosh o‘rtachasi": avg },
      bars: true,
      focus: peak(v),
    },
    insight: `“${out.words[focus]}” so‘rovi uchun eng katta vazn ${peak(v) + 1}-token “${out.words[peak(v)]}”ga tushdi. Entropiya 0 ga yaqinlashsa diqqat jamlanadi, ${fmt(Math.log2(v.length))} bitga yaqinlashsa tenglashadi. Bu qiymat so‘z taxminining ishonchi emas.`,
    hint: "h indeksini 0–3 orasida tanlang. Bir so‘rov uchun vaznlar yig‘indisi va entropiyani tekshiring.",
    inputs: { bosh: heads, soz: out.words },
    code: `from math import log
h = ${head}
qator = bosh[h]
i = qator.index(max(qator))
H = -sum(p*log(p)/log(2) for p in qator if p>0)
print("Yig‘indi:", round(sum(qator), 5))
print("Kalit:", i+1, soz[i])
print("Entropiya:", round(H, 4), "bit")`,
  };
}

function latent({ d, seed }) {
  const { endpoints, images, code } = d;
  const t = +$("mix").value / 100;
  const stats = {
    "D (%)": images[1].d * 100,
    "CNN (%)": images[1].confidence * 100,
    "Vektor uzunligi": Math.hypot(...code),
  };
  const setting = `${product()} · juftlik ${seed} · ${Math.round(t * 100)}%`;
  const plot = {
    title: "Yashirin vektor · 48 o‘lcham",
    axis: "O‘lcham",
    x: indices(48),
    series: { Aralashma: code },
  };
  const [a, b] = endpoints;
  const distance = (v) => Math.hypot(...v.map((p, i) => p - code[i]));
  return {
    setting,
    stats,
    plot: { ...plot, series: { ...plot.series, A: a, B: b } },
    insight: `Aralashmadan A gacha masofa ${fmt(distance(a), 3)}, B gacha ${fmt(distance(b), 3)}. Oraliq vektor generatorga beriladi. Grafikdagi 48 qiymat piksel yorqinligini bevosita ifodalamaydi.`,
    hint: "t ni 0, 0.5 va 1 da tekshiring. Ushbu kod generatorga kiradigan vektorni hisoblaydi.",
    inputs: { A: a, B: b },
    code: `from math import sqrt
t = ${t}
qator = [(1-t)*a + t*b for a,b in zip(A,B)]

def masofa(v):
    d = [p-q for p,q in zip(v,qator)]
    return sqrt(sum(x*x for x in d))

print("A gacha:", round(masofa(A), 4))
print("B gacha:", round(masofa(B), 4))`,
  };
}

export const samples = [
  activation,
  pixels,
  xorModel,
  filters,
  forecast,
  embeddings,
  attention,
  latent,
];
