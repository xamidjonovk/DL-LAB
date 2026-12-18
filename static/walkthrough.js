Prism.languages.insertBefore("python", "operator", {
  call: /\b[a-zA-Z_]\w*(?=\()/,
  library: /\b(?:np|torch|nn|tf|ctx)\b/,
});
// The four chapters and the diagrams are built from the same saved examples.
async function movie(l) {
  const stamp = serial,
    unit = page + 1;
  $("stage-4").innerHTML = '<p role="status">Animatsiya tayyorlanmoqda…</p>';
  try {
    const res = await fetch("/DL-LAB/static/films/chapters.json");
    const chapters = (await res.json())[unit];
    if (stamp !== serial) return;
    const duration = chapters.at(-1).end;
    const time = (t) =>
      Math.floor(t / 60) + ":" + String(Math.floor(t) % 60).padStart(2, "0");
    const partAt = (t) =>
      Math.max(
        0,
        chapters.findLastIndex((c) => t >= c.start),
      );
    const poster =
      chapters[0].cues[3] + (chapters[0].end - chapters[0].cues[3]) * 0.7;
    $("stage-4").innerHTML = `<article class="cinema">
      <div id="screen">
      <div class="frame"><hyperframes-player id="film" runtime-src="/DL-LAB/static/vendor/hyperframe.runtime.iife.js" width="1440" height="810" assets-loading-ui="none" disable-click-to-play></hyperframes-player>
      <button id="overlay" aria-label="Animatsiyani boshlash" disabled></button></div>
      <div class="transport"><button id="watch" class="primary" disabled aria-label="Boshlash">${icon("play")}</button>
      <button id="rewind" aria-label="Boshidan ko‘rish" title="Boshidan ko‘rish" disabled>${icon("reset")}</button>
      <span id="clock">0:00</span><input type="range" aria-label="Animatsiya vaqti" id="seek" min="0" max="${duration}" value="0" step="0.05" disabled><span>${time(duration)}</span>
      <button id="sound" aria-pressed="true" aria-label="Ovozni o‘chirish" title="Ovozni o‘chirish"></button>
      <select id="speed" aria-label="Tezlik">${[0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => `<option value="${v}" ${v === 1 ? "selected" : ""}>${v}×</option>`).join("")}</select>
      <button id="expand" aria-label="Katta ekran" title="Katta ekran">${icon("screen")}</button></div></div>
      <div class="chapters"><div class="line"><h2>Bosqichlar</h2><small>O‘zbekcha ovoz</small></div>
      <nav aria-label="Kadrlar">${chapters.map((c, i) => `<button data-part="${i}" disabled><span>0${i + 1}</span>${esc(c.name)}<small>${time(c.start)}</small></button>`).join("")}</nav>
      <label><input type="checkbox" id="single"> Har bosqichda to‘xtash</label>
      <div id="caption" aria-live="polite"></div>
      <div class="filmInfo"><a href="https://github.com/xamidjonovk/DL-LAB/releases/download/v1.0/DL-LAB-A${unit}.mp4" download class="filmDownload" aria-label="A${unit} darsini MP4 shaklida yuklab olish"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg> MP4 yuklash</a>
      <a href="https://huggingface.co/islomov/gapi-uz-gapiring-v2" target="_blank" rel="noopener" title="Gapiring by Gapi, an adaptation of Kyutai Pocket TTS (CC BY 4.0)">Gapiring v2</a></div></div></article>
      <div class="task">${icon("light")}<div><strong>Kuzatish uchun savol</strong><p>${esc(l.ask)}</p></div><a href="${link(page, 2)}" class="btn">Hisobni ko‘rish ${icon("next")}</a></div>`;
    const player = $("film"),
      control = $("watch"),
      seek = $("seek"),
      screen = $("screen"),
      parts = all("[data-part]");
    let active = -1,
      preview = true,
      running = false,
      stop = chapters[0].end,
      end = false;
    function refresh(t) {
      if (stamp !== serial) return;
      const i = partAt(t);
      if (i !== active) {
        active = i;
        parts.forEach((b, k) =>
          b.setAttribute("aria-current", String(i === k)),
        );
        const [question, answer] = filmPrompts[unit - 1][i];
        $("caption").innerHTML =
          `<p class="captionText"></p><strong>${esc(question)}</strong>
          <details><summary>Javobni tekshirish</summary><p>${esc(answer)}</p></details>`;
        $("caption").querySelector("details").ontoggle = (e) => {
          if (e.target.open) pauseFilm();
        };
      }
      const line =
        chapters[i].phrases[
          Math.max(
            0,
            chapters[i].cues.findLastIndex((c) => t >= c),
          )
        ];
      const transcript = $("caption").querySelector(".captionText");
      if (transcript && transcript.textContent !== line)
        transcript.textContent = line;
      $("clock").textContent = time(t);
      seek.value = t;
    }
    function pauseFilm() {
      running = false;
      player.pause();
      state(false);
    }
    function state(playing) {
      running = playing;
      if (stamp !== serial) return;
      control.innerHTML = icon(running ? "pause" : "play");
      for (const el of [control, $("overlay")])
        el.setAttribute(
          "aria-label",
          running ? "Pauza" : "Animatsiyani boshlash",
        );
    }
    function jump(t, play) {
      preview = false;
      end = false;
      stop = chapters[partAt(t)].end;
      const continuePlaying = play && running && !player.paused;
      player.seek(t, { keepPlaying: continuePlaying });
      refresh(t);
      state(play);
      if (play && !continuePlaying) player.play();
    }
    function toggle() {
      if (running) pauseFilm();
      else if (preview || end || player.currentTime >= duration - 0.06)
        jump(0, true);
      else {
        state(true);
        player.play();
      }
    }
    player.addEventListener(
      "ready",
      () => {
        if (stamp !== serial) return;
        for (const b of [control, seek, $("overlay"), $("rewind"), ...parts])
          b.disabled = false;
        requestAnimationFrame(() => {
          if (stamp === serial && preview) player.seek(poster);
        });
        refresh(poster);
        $("clock").textContent = time(0);
        seek.value = 0;
      },
      { once: true },
    );
    player.addEventListener("error", () => {
      if (stamp === serial)
        $("caption").textContent =
          "Kadrlarni yuklab bo‘lmadi. Sahifani yangilang.";
    });
    player.addEventListener("play", () => state(true));
    player.addEventListener("pause", () => state(false));
    player.addEventListener("ended", () => {
      end = true;
      state(false);
      refresh(duration);
    });
    player.addEventListener("timeupdate", () => {
      if (stamp !== serial || preview || end) return;
      const t = player.currentTime;
      if (
        !player.paused &&
        $("single").checked &&
        t >= stop - 0.15 &&
        stop < duration - 0.01
      ) {
        const boundary = stop;
        stop = chapters[partAt(stop)].end;
        pauseFilm();
        player.seek(boundary - 0.5);
        refresh(boundary - 0.5);
      } else {
        if (t >= stop) stop = chapters[partAt(stop)].end;
        refresh(t);
      }
    });
    $("single").onchange = () => {
      stop = chapters[active].end;
    };
    function volume() {
      const on = !player.muted;
      const label = on ? "Ovozni o‘chirish" : "Ovozni yoqish";
      $("sound").setAttribute("aria-pressed", String(on));
      $("sound").setAttribute("aria-label", label);
      $("sound").title = label;
      $("sound").innerHTML =
        `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9h5l5-5v16l-5-5H2z ${on ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6l-6 6"}"/></svg>`;
    }
    volume();
    $("sound").onclick = () => {
      player.muted = !player.muted;
      volume();
    };
    player.addEventListener("playbackerror", () => {
      if (stamp === serial) {
        pauseFilm();
        $("caption").textContent =
          "Ovoz ijrosiga ruxsat berilmadi. Ijroni qaytadan boshlang.";
      }
    });
    $("speed").onchange = (e) => {
      player.playbackRate = Number(e.target.value);
    };
    $("overlay").onclick = control.onclick = toggle;
    $("rewind").onclick = () => jump(0, true);
    seek.oninput = () => jump(Number(seek.value), false);
    parts.forEach((b, i) => (b.onclick = () => jump(chapters[i].start, true)));
    $("expand").onclick = async () => {
      if (document.fullscreenElement === screen)
        await document.exitFullscreen();
      else
        try {
          await screen.requestFullscreen();
        } catch {
          screen.classList.toggle("wide");
        }
    };
    function pauseHidden() {
      if (document.hidden && player.ready) pauseFilm();
    }
    document.addEventListener("visibilitychange", pauseHidden);
    dispose = () => {
      document.removeEventListener("visibilitychange", pauseHidden);
      if (player.ready) player.pause();
    };
    refresh(0);
    player.setAttribute("src", "/DL-LAB/static/films/a" + unit + "/");
  } catch (err) {
    if (stamp === serial)
      $("stage-4").innerHTML =
        '<p role="alert">Animatsiyani ochib bo‘lmadi. Sahifani yangilang.</p>';
    console.error(err);
  }
}

function pythonBlock(source) {
  return (
    '<pre class="py"><code>' +
    Prism.highlight(source, Prism.languages.python, "python") +
    "</code></pre>"
  );
}

function dataTable(columns, rows, selectable) {
  const cell = (c) =>
    String(c).startsWith("data:image/png;base64,")
      ? `<img src="${esc(c)}" alt="Kiyim namunasi">`
      : esc(c);
  return `<div class="dataTable"><table><thead><tr><th>#</th>${columns.map((x) => "<th>" + esc(x) + "</th>").join("")}</tr></thead>
  <tbody>${rows.map((r, i) => `<tr ${selectable ? 'data-example="' + i + '"' : ""}><td>${selectable ? `<button aria-label="${i + 1}-qatorni tekshirish">${i + 1}</button>` : i + 1}</td>${r.map((c) => "<td>" + cell(c) + "</td>").join("")}</tr>`).join("")}</tbody></table></div>`;
}

function matrixView(m, name) {
  const peak = Math.max(0.0001, ...m.flat().map(Math.abs));
  return `<div class="traceMatrix"><small>${name}</small>${m.map((row) => "<div>" + row.map((v) => `<span title="${fmt(v, 5)}" style="background:rgba(${v < 0 ? "171,116,255" : "44,184,238"},${0.08 + (0.35 * Math.abs(v)) / peak})">${Number.isInteger(v) ? v : fmt(v, 3)}</span>`).join("") + "</div>").join("")}</div>`;
}

function outputView(s) {
  let html = "";
  if (s.chips)
    html +=
      '<div class="chips">' +
      s.chips.map((x) => "<b>" + esc(x) + "</b>").join("") +
      "</div>";
  if (s.images)
    html +=
      '<div class="traceImgs">' +
      s.images
        .map(
          (o) =>
            `<figure><img src="${o.src}" alt="${esc(o.name)}"><figcaption>${esc(o.name)}</figcaption></figure>`,
        )
        .join("") +
      "</div>";
  if (s.matrix)
    html +=
      '<div class="matrices">' +
      matrixView(
        s.matrix,
        s.second ? "Yadro" : s.matrix.length + " × " + s.matrix[0].length,
      ) +
      (s.second ? matrixView(s.second, "Ko‘paytmalar") : "") +
      "</div>";
  if (s.vector || s.heat) {
    const v = s.vector || s.heat.flat();
    const n = v.length === 784 ? 28 : v.length === 48 ? 24 : 32;
    const rows =
      s.heat ||
      Array.from({ length: Math.ceil(v.length / n) }, (_, i) =>
        v.slice(n * i, n * (i + 1)),
      );
    html += `<div class="pixels ${rows.length < 6 ? "thick" : ""}">${heat(rows)}<small>Ko‘k ≥ 0 · binafsha &lt; 0 · yorqinlik modulga bog‘liq</small>
    <details><summary>${v.length} ta qiymatni ko‘rish</summary><pre>${rows.map((row) => row.map((x) => fmt(x, 4)).join("  ")).join("\n")}</pre></details></div>`;
  }
  if (s.series) {
    const palette = s.legend.map(
      (name, i) =>
        ({
          Haqiqiy: colors[1],
          RNN: colors[0],
          LSTM: colors[2],
          GRU: colors[3],
        })[name] || colors[i],
    );
    html +=
      "<small>Gorizontal o‘q — kun · vertikal o‘q — dona</small>" +
      plot(s.series, palette) +
      '<div class="chips">' +
      s.legend
        .map((l, i) => `<span style="color:${palette[i]}">● ${esc(l)}</span>`)
        .join("") +
      "</div>";
    html +=
      "<details><summary>Kunlar kesimida</summary>" +
      dataTable(
        s.legend,
        s.series[0].map((_, j) => s.series.map((row) => fmt(row[j], 2))),
        false,
      ) +
      "</details>";
  }
  if (s.bars)
    html += s.bars
      .map(([name, v], i) =>
        bar(name, v, colors[i % 4], v > 0 && v < 0.0005 ? "&lt;0.1%" : pct(v)),
      )
      .join("");
  if (s.math) html += '<div class="mathLine">' + esc(s.math) + "</div>";
  return html;
}

async function showTrace(unit, stamp) {
  const root = $("trace");
  root.innerHTML = '<p role="status">Besh namuna hisoblanmoqda…</p>';
  try {
    const res = await localInference("/api/lab/head/" + unit);
    if (!res.ok) throw Error(res.status);
    const data = await res.json();
    if (stamp !== serial) return;
    let row = unit === 7 ? 1 : 0,
      step = 0;
    const example = row;
    const path = [
      "28 × 28 rasm → 784 son → 128 neyron → 10 ta sinf → CNN bilan qiyos",
      "Rasm → tekshiruv → 0–1 oralig‘i → CNN javobi",
      "Rasm → ANN taxmini → xato → gradient → yangilangan vaznlar",
      "Rasm → filtr → belgilar xaritasi → kichraytirish → toifa",
      "28 kun → masshtab → yashirin holat → 7 kun → xatolar",
      "Izoh → so‘zlar → vektorlar → o‘rtacha → kayfiyat",
      "Bo‘sh joyli jumla → tokenlar → joylashuv → diqqat → so‘z",
      "Toifa va tasodifiy sonlar → generator → diskriminator → CNN",
    ][unit - 1];
    const notes = [
      "pixels — jadvaldagi rasm, label — uning raqami. w va v — vaznlar, b va c — siljishlar. @ matritsalarni ko‘paytiradi.",
      "pixels — 28 × 28 butun son, label — kutilgan sinf. None yangi o‘lcham qo‘shadi.",
      "pixels — rasm, label — to‘g‘ri sinf. w, b — yashirin qatlam, v, c — chiqish qatlami vaznlari va siljishlari.",
      "net — o‘qitilgan CNN. [14:17, 12:15] 14–16-qator va 12–14-ustunni oladi. Indekslar 0 dan boshlanadi.",
      "series — ketma-ket 35 kun. Dastlabki 28 tasi kirish, qolgan 7 tasi baholash uchun. models ichida uchta o‘qitilgan model bor.",
      "text — tanlangan izoh. vocab — so‘z va ID lug‘ati. model — o‘rtacha vektorga asoslangan tasniflagich.",
      "words — so‘zlar ro‘yxati. _ yashirin tokenni bildiradi. net — so‘zni tiklashga o‘qitilgan Transformer.",
      "seed tasodifiy sonlarni takrorlashga imkon beradi. label — kiyim raqami. pixels — taqqoslash uchun asl rasm.",
    ][unit - 1];
    root.innerHTML = `<article class="pad dataset"><div class="line"><h2>${icon("grid")} Ma’lumotlar <code>head(5)</code></h2><small>${esc(data.source)}</small></div>
    <p>Hisoblash uchun qatorni tanlang. ${unit === 1 ? "Animatsiyadagi bitta neyron o‘rniga bu yerda 128 ta neyronli qatlam ishlaydi." : "Animatsiyada " + (example + 1) + "-qator ishlatilgan."}</p>
    ${dataTable(
      data.columns,
      data.rows.map((r) => r.cells),
      true,
    )}
    ${data.extra ? `<details><summary>Asl CSV fayli · head(5)</summary>${dataTable(data.extra.columns, data.extra.rows, false)}</details>` : ""}</article>
    <article class="pad flowView"><div class="line"><h2 id="stepTitle"></h2><small id="stepCount"></small></div>
    <p class="processPath">${path}</p>
    <div class="selectedInput"><select id="sampleRow" aria-label="Namunani almashtirish">${data.rows.map((r, i) => '<option value="' + i + '">' + (i + 1) + "-qator</option>").join("")}</select><div id="given"></div></div>
    <nav aria-label="Hisoblash bosqichlari" id="steps"></nav>
    <div id="work"></div><div class="line" id="stepBar"></div></article>`;
    const examples = all("[data-example]");
    $("sampleRow").onchange = (e) => {
      row = Number(e.target.value);
      update();
    };
    function update() {
      $("sampleRow").value = row;
      const c = data.rows[row].cells;
      $("given").innerHTML =
        unit === 5
          ? esc(c[0] + " → " + c[1] + " · Krossovka")
          : unit === 6 || unit === 7
            ? esc(c[unit === 6 ? 1 : 0])
            : `<img src="${esc(c[0])}" alt="">${esc(c[2])} · ${unit === 8 ? "Seed " + esc(c[5]) : esc(c[3]) + " piksel"}`;
      const steps = data.rows[row].steps,
        s = steps[step];
      examples.forEach((tr, j) =>
        tr
          .querySelector("button")
          .setAttribute("aria-pressed", String(j === row)),
      );
      $("stepTitle").textContent = row + 1 + "-qator · " + s.label;
      $("stepCount").textContent = "Qadam " + (step + 1) + " / " + steps.length;
      $("steps").innerHTML = steps
        .map(
          (a, i) =>
            `<button aria-current="${i === step}"><b>${i + 1}</b> ${esc(a.label)}</button>`,
        )
        .join("");
      all("#steps button").forEach(
        (b, j) =>
          (b.onclick = () => {
            step = j;
            update();
            $("steps").children[j].focus({ preventScroll: true });
          }),
      );
      $("work").innerHTML =
        `<div class="editor"><div class="line"><h3>Python</h3><small>lab_trace.py</small></div>
      ${pythonBlock(s.code)}<p>${esc(s.text)}</p>
      <details><summary>Koddagi belgilar</summary><p>${notes}</p><p>ctx ichida loyihaning tayyor modellari va ma’lumotlari bor. Bu parcha oldingi bosqichdagi o‘zgaruvchilardan foydalanadi.</p></details>
      <details><summary>Shu bosqichgacha bo‘lgan kod</summary>${pythonBlock(
        steps
          .slice(0, step + 1)
          .map((a) => "# " + a.label + "\n" + a.code)
          .join("\n\n"),
      )}</details>
      </div><div class="out"><div class="line"><h3>${step === steps.length - 1 ? "Yakuniy natija" : "Oraliq natija"}</h3><small>${esc(s.size)}</small></div>${outputView(s)}</div>`;
      $("stepBar").innerHTML =
        `<button id="backStep" ${!step ? "disabled" : ""}>${icon("prev")} Ortga</button><button id="nextStep" class="primary">${step + 1 === steps.length ? "Boshidan " + icon("reset") : "Keyingi qadam " + icon("next")}</button>`;
      const move = (i) => {
        step = i;
        update();
        $("steps").closest("article").scrollIntoView({ block: "start" });
      };
      $("backStep").onclick = () => move(step - 1);
      $("nextStep").onclick = () => move((step + 1) % steps.length);
    }
    examples.forEach(
      (tr, i) =>
        (tr.onclick = () => {
          row = i;
          update();
          $("stepTitle").closest("article").scrollIntoView({ block: "start" });
        }),
    );
    update();
  } catch (err) {
    if (stamp !== serial) return;
    root.innerHTML =
      '<p role="alert">Namuna hisoblanmadi. <button id="retryData">Qayta urinish</button></p>';
    $("retryData").onclick = () => showTrace(unit, stamp);
    console.error(err);
  }
}
