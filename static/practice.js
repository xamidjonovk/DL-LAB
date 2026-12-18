import { chart, csv, indices } from "./lab_chart.js";
import { notebook } from "./lab_python.js";
import { taskTracker } from "./lab_tasks.js";
import { samples } from "./lab_samples.js";

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = new URL("./practice.css", import.meta.url);
const styled = new Promise((resolve) => {
  style.onload = style.onerror = resolve;
});
document.head.append(style);
await styled;
const num = (v) => String(Number(v.toFixed(5)));
const signed = (v) => (v > 0.000005 ? "+" : "") + num(v);

function shortcuts() {
  const items = [
    ["stage-0", "Tajriba", "lab"],
    ["logLab", "Daftar", "book"],
    ["analysisLab", "Grafik va kod", "code"],
    ["section-2", "Loyiha", "layers"],
    ["trainingLab", "O‘qitish", "pulse"],
    ["section-5", "Biznes", "box"],
  ];
  document
    .querySelector(".lessonNav")
    .insertAdjacentHTML(
      "beforeend",
      `<nav aria-label="Amaliy bo‘limlar" id="labNav">${items.map(([id, label, k]) => `<button data-jump="${id}">${icon(k)}${label}</button>`).join("")}</nav>`,
    );
  const nav = $("labNav");
  const buttons = [...nav.children];
  const sync = () => {
    const active =
      buttons.findLast(
        (b) =>
          $(b.dataset.jump)?.getClientRects().length &&
          $(b.dataset.jump).getBoundingClientRect().top <=
            nav.parentElement.offsetHeight + 20,
      ) || buttons[0];
    if (active.getAttribute("aria-current") === "location") return;
    buttons.forEach((b) => b.removeAttribute("aria-current"));
    active.setAttribute("aria-current", "location");
    nav.scrollLeft =
      active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  };
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        const el = $(b.dataset.jump);
        if (b.dataset.jump === "logLab") el.open = true;
        el.scrollIntoView({ block: "start" });
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }),
  );
  window.addEventListener("scroll", sync, { passive: true });
  sync();
  return () => {
    nav.remove();
    window.removeEventListener("scroll", sync);
  };
}

function journal(unit) {
  const key = "dl-lab-journal-v1-" + unit;
  let rows = [],
    base = 0,
    current;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key));
    if (Array.isArray(stored?.rows)) {
      rows = stored.rows;
      base = stored.base;
    }
  } catch {}
  const log = $("logLab");
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify({ rows, base }));
    } catch {
      $("logInfo").textContent =
        "Brauzerda saqlash imkoni yo‘q. Qaydlarni CSV shaklida yuklab oling.";
    }
  }
  function stats() {
    const prev = rows[base]?.values;
    $("readings").innerHTML = Object.entries(current.stats)
      .map(
        ([k, v], i) =>
          `<div><span>${esc(k)}</span><strong>${num(v)}</strong>${prev ? `<small>Δ ${signed(v - prev[i])}</small>` : ""}</div>`,
      )
      .join("");
    $("recordLab").disabled = rows.length >= 20;
    $("compareInfo").textContent = prev
      ? `Δ = joriy qiymat − ${base + 1}-qayd. ` + rows[base].setting
      : "Natijani qayd eting, keyin bitta parametrni o‘zgartiring.";
    if (rows.length >= 20)
      $("compareInfo").textContent +=
        " 20 ta qayd saqlandi. Yangi qayd uchun bittasini olib tashlang.";
  }
  function render() {
    const cols = Object.keys(current.stats);
    $("logCount").textContent = rows.length;
    $("saveLog").disabled = !rows.length;
    $("logRows").innerHTML = rows.length
      ? `<table><thead><tr><th>Tayanch</th><th>Sozlamalar</th>${cols.map((k) => "<th>" + esc(k) + "</th>").join("")}<th>Izoh</th><th></th></tr></thead>
    <tbody>${rows
      .map(
        (
          r,
          i,
        ) => `<tr class="${i === base ? "chosen" : ""}"><td><label><input type="radio" name="compareLab" value="${i}" ${i === base ? "checked" : ""}> ${i + 1}</label></td>
    <td>${esc(r.setting)}</td>${r.values.map((v) => "<td>" + num(v) + "</td>").join("")}<td><input type="text" placeholder="Kuzatuvim" aria-label="${i + 1}-qayd uchun izoh" maxlength="300" value="${esc(r.note)}"></td>
    <td><button aria-label="${i + 1}-qaydni olib tashlash">×</button></td></tr>`,
      )
      .join("")}</tbody></table>`
      : "Hozircha qayd yo‘q. Yuqoridagi «Qayd etish» tugmasini bosing.";
    all("#logRows tbody tr").forEach((tr, i) => {
      tr.querySelector("input[type=radio]").onchange = () => {
        base = i;
        save();
        stats();
        all("#logRows tr.chosen").forEach((t) => t.classList.remove("chosen"));
        tr.classList.add("chosen");
      };
      tr.querySelector("input[type=text]").oninput = (e) => {
        rows[i].note = e.target.value;
        save();
      };
      tr.querySelector("button").onclick = () => {
        rows.splice(i, 1);
        if (base === i) base = 0;
        else if (base > i) base--;
        save();
        render();
        stats();
      };
    });
    $("saveLog").onclick = () =>
      csv("DL-LAB-A" + unit + "-daftar", [
        ["№", "Sozlamalar", ...cols, "Izoh"],
        ...rows.map((r, i) => [i + 1, r.setting, ...r.values, r.note]),
      ]);
  }
  $("recordLab").onclick = () => {
    if (!current || rows.length >= 20) return;
    rows.push({
      setting: current.setting,
      values: Object.values(current.stats),
      note: "",
    });
    save();
    render();
    stats();
    log.open = true;
    $("labNotice").textContent = rows.length + "-qayd saqlandi.";
  };
  return (s) => {
    const first = !current;
    current = s;
    if (first) render();
    stats();
    $("labNotice").textContent = "";
  };
}

export function openBook(index) {
  let finish;
  const measured = new Promise((resolve) => {
    finish = resolve;
  });
  $("stage-0").insertAdjacentHTML(
    "beforeend",
    `
    <div id="labPending" role="status">Hisoblanmoqda…</div>
    <div id="labResults" hidden>
      <div class="log-strip"><div id="readings"></div><button id="recordLab">${icon("book")} Qayd etish</button></div>
      <div class="lc-foot"><span id="compareInfo"></span><strong role="status" id="labNotice"></strong></div>
      <details id="logLab"><summary>Tajriba daftari <b id="logCount">0</b></summary>
        <div class="lc-heading"><small id="logInfo">Solishtirish uchun tayanch qatorni tanlang. Qaydlar shu brauzer varag‘i yopilguncha saqlanadi.</small><button id="saveLog">CSV ↓</button></div>
        <div class="scroll" id="logRows"></div></details>
      <article id="analysisLab">
        <section><div id="liveChart"></div><p id="labExplanation"></p><button id="chartAction" hidden></button><small id="snapshot"></small></section>
        <section id="pythonLab"></section>
      </article>
    </div>`,
  );
  const track = taskTracker(index),
    exit = shortcuts(),
    record = journal(index + 1),
    cell = notebook($("pythonLab"));
  const jumps = all('[data-jump="analysisLab"],[data-jump="logLab"]');
  return {
    ready: measured,
    pending(error = false) {
      $("labPending").hidden = error;
      $("labResults").hidden = error || !$("snapshot").textContent;
      $("labResults").inert = true;
      jumps.forEach((b) => (b.disabled = true));
      if (error) finish();
    },
    update(data) {
      const s = samples[index](data);
      $("labPending").hidden = true;
      $("labResults").hidden = false;
      $("labResults").inert = false;
      jumps.forEach((b) => (b.disabled = false));
      track(data);
      record(s);
      chart($("liveChart"), s.plot);
      $("labExplanation").textContent = s.insight;
      $("snapshot").textContent = s.setting;
      const action = $("chartAction");
      action.hidden = !s.action;
      if (s.action) [action.textContent, action.onclick] = s.action;
      cell.update(s);
      finish();
    },
    close() {
      finish();
      exit();
      cell.close();
    },
  };
}

export function trainingHistory(metrics, name) {
  const s = metrics[name],
    h = s.history,
    g = name === "GAN",
    r = ["RNN", "LSTM", "GRU"].includes(name);
  const selected = g
    ? h.length - 1
    : h.findIndex((row) => row[1] === Math.min(...h.map((a) => a[1])));
  const score = g
    ? "CNN mosligi"
    : r
      ? "Validatsiya MAE"
      : "Validatsiya aniqligi";
  const loss = g
    ? "Ikkilik kross-entropiya"
    : r
      ? "Smooth L1 xatosi"
      : "Kross-entropiya";
  const fmtScore = (v) => (r ? fmt(v, 4) : pct(v));
  const summary = g
    ? `500 eskiz · oxirgi moslik ${pct(s.match)} · o‘rtacha standart og‘ish ${fmt(s.diversity, 4)}`
    : `O‘quv / validatsiya / test · ${s.counts.join(" / ")} · ${r ? "Test MAE (masshtablangan)" : "Test aniqligi"} ${fmtScore(s.test)}`;
  const source = g
    ? "CNN mosligi eskizning estetik sifatini o‘lchamaydi."
    : r
      ? "Sun’iy savdo tarixi. O‘tgan haftani takrorlash usulida test MAE " +
        fmtScore(metrics.seasonal.test) +
        "."
      : ["CNN", "ANN"].includes(name)
        ? "Fashion-MNIST · 10 toifa."
        : name === "MLM"
          ? "Sun’iy matnlar · yashirilgan so‘zni tiklash."
          : "Sun’iy izohlar · ibora bo‘yicha ajratilgan.";
  $("history").innerHTML = `<p>${summary}</p>
    <div class="lc-dual"><section id="trainLoss"></section><section id="trainScore"></section></div>
    <div class="lc-heading"><strong>Epoxa <output id="epoch"></output> / ${h.length}</strong>
    <button id="bestEpoch">${g ? "Yakuniy" : "Eng kam validatsiya xatosi"} · ${selected + 1}</button></div>
    <input aria-label="Epoxa" type="range" id="cursor" min="1" max="${h.length}" value="${selected + 1}">
    <p id="values"></p><small>${source} Grafiklar avvalgi o‘qitish jurnalidan olingan. Shkala ${g ? "faqat kuzatilgan qiymatlarni" : "test natijasini o‘zgartirmay, tanlangan epoxadagi o‘lchovlarni"} ko‘rsatadi.</small>`;
  const common = {
    axis: "Epoxa",
    x: indices(h.length),
    focus: selected,
    onMove: show,
  };
  const left = chart($("trainLoss"), {
    ...common,
    title: loss,
    series: {
      [g ? "Generator" : "O‘qitish"]: h.map((a) => a[0]),
      [g ? "Diskriminator" : "Validatsiya"]: h.map((a) => a[1]),
    },
  });
  const right = chart($("trainScore"), {
    ...common,
    title: score,
    zoom: true,
    series: {
      [r ? "MAE" : g ? "Moslik" : "Aniqlik"]: h.map(
        (a) => a[2] * (r ? 1 : 100),
      ),
    },
    unit: r ? "" : "%",
  });
  function show(i) {
    left(i, false);
    right(i, false);
    $("cursor").value = i + 1;
    $("epoch").value = i + 1;
    const [a, b, c] = h[i];
    $("values").textContent = g
      ? `Generator xatosi ${fmt(a, 4)}, diskriminator xatosi ${fmt(b, 4)}. Moslik ${fmtScore(c)}.`
      : `Validatsiya va o‘qitish xatolari farqi ${fmt(b, 4)} − ${fmt(a, 4)} = ${signed(b - a)}. ${score} ${fmtScore(c)}. ` +
        (i === selected
          ? "Model shu epoxadan saqlangan."
          : `Saqlangan modelning validatsiya xatosi ${fmt(h[selected][1], 4)}.`);
  }
  $("cursor").oninput = (e) => show(+e.target.value - 1);
  $("bestEpoch").onclick = () => show(selected);
  show(selected);
}
