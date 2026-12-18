import { chart, download, indices } from "./lab_chart.js";

// Load the local interpreter only when the student runs a cell. The parent
// supplies the two assets, the opaque frame only allows blob resources.
let assets;
async function runtime() {
  const get = async (name) => {
    const response = await fetch(
      new URL("./vendor/micropython." + name, import.meta.url),
    );
    if (!response.ok) throw Error(response.status);
    return name === "wasm" ? response.arrayBuffer() : response.text();
  };
  return { js: await get("js"), wasm: await get("wasm") };
}

// This function is serialized into a fresh worker, alongside MicroPython.
function workerMain() {
  self.onmessage = async ({ data }) => {
    const url = URL.createObjectURL(
      new Blob([data.wasm], { type: "application/wasm" }),
    );
    let output = "";
    const write = (line) => {
      if (output.length < 12000) output += line.slice(0, 12000) + "\n";
    };
    try {
      const py = await self.loadMicroPython({
        url,
        stdout: write,
        stderr: write,
        heapsize: 2097152,
      });
      py.runPython(data.inputs);
      py.runPython(data.source);
      py.runPython(
        'import json\n_result = json.dumps(qator) if isinstance(globals().get("qator"), (tuple,list)) and 2 <= len(qator) <= 500 else "[]"\n',
      );
      self.postMessage({ output, points: py.globals.get("_result") });
    } catch (e) {
      self.postMessage({ output, error: String(e.message || e) });
    }
  };
}

function frameMain() {
  window.onmessage = (e) => {
    if (e.source !== parent || !e.ports[0]) return;
    window.onmessage = null;
    const { js, ...job } = e.data,
      port = e.ports[0];
    const worker = new Worker(
      URL.createObjectURL(new Blob([js], { type: "text/javascript" })),
    );
    worker.onmessage = (m) => {
      worker.terminate();
      port.postMessage(m.data);
    };
    worker.onerror = () =>
      port.postMessage({ error: "Python ishga tushmadi. Sahifani yangilang." });
    worker.postMessage(job);
  };
}

function execute(inputs, source, finish) {
  const box = document.createElement("iframe");
  box.hidden = true;
  box.sandbox = "allow-scripts";
  box.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:"><script>(${frameMain})();<\/script>`;
  const channel = new MessageChannel();
  const stop = () => {
    clearTimeout(timeout);
    channel.port1.close();
    box.remove();
  };
  const done = (data) => {
    stop();
    finish(data);
  };
  const timeout = setTimeout(
    () =>
      done({
        error: "5 soniya tugadi. Sikl shartini yoki hisob hajmini tekshiring.",
      }),
    5000,
  );
  channel.port1.onmessage = (e) => done(e.data);
  box.onload = async () => {
    try {
      assets ??= runtime();
      const { js, wasm } = await assets;
      box.contentWindow?.postMessage(
        { js: js + "\n;(" + workerMain + ")();", wasm, inputs, source },
        "*",
        [channel.port2],
      );
    } catch {
      assets = null;
      if (box.isConnected)
        done({
          error: "MicroPython fayllari yuklanmadi. Qayta urinib ko‘ring.",
        });
    }
  };
  document.body.append(box);
  return stop;
}

export function notebook(el) {
  el.innerHTML = `<div class="lc-heading"><h3>${icon("code")} Python</h3><div class="row">
      <button id="labRestore" title="Joriy tajriba kodini tiklash">Tiklash</button>
      <button id="labDownload" title="Ma’lumot bilan Python faylini yuklash">.py ↓</button>
      <button class="primary" id="labRun">${icon("play")} Ishga tushirish</button></div></div>
    <p id="labHint"></p>
    <details id="labInput"><summary></summary><pre class="py"></pre></details>
    <div class="lc-editor"><div id="lineNumbers" aria-hidden="true"></div><pre class="py" aria-hidden="true"></pre><textarea id="labScript" maxlength="16000" aria-label="Tahrirlanadigan Python kodi" spellcheck="false" autocorrect="off" autocapitalize="off" wrap="off"></textarea></div>
    <div class="lc-foot"><span id="labState"></span><small>MicroPython · Ctrl + Enter</small></div>
    <pre id="labConsole" role="status"></pre><div id="labOutput" hidden></div>
    <small>Kod brauzerda 5 soniyagacha ishlaydi. <code>qator</code> ro‘yxatidagi 2–500 ta son grafikda chiqadi. TensorFlow va PyTorch uchun loyiha muhitidan foydalaning.</small>`;
  const results = [
    "Kirishlarning hissasi · oxirida b",
    "Yorqinlik bo‘yicha piksel soni",
    "1-sinf ehtimoli · 00, 01, 10, 11",
    "Filtrlar bo‘yicha z",
    "Prognoz − asl sotuv · dona",
    "Token − jumla o‘rtachasi",
    "Kalitlar bo‘yicha diqqat ulushi",
    "Aralash vektor",
  ];
  const editor = $("labScript"),
    mirror = editor.previousElementSibling,
    run = $("labRun"),
    out = $("labConsole");
  let sample,
    attached,
    cancel,
    dirty = false;
  const sync = () => {
    $("lineNumbers").scrollTop = editor.scrollTop;
    mirror.scrollTop = editor.scrollTop;
    mirror.scrollLeft = editor.scrollLeft;
  };
  function paint() {
    $("lineNumbers").textContent =
      indices(editor.value.split("\n").length).join("\n") + "\n ";
    mirror.innerHTML = Prism.highlight(
      editor.value + "\n",
      Prism.languages.python,
      "python",
    );
    sync();
  }
  function clear() {
    cancel?.();
    cancel = null;
    run.innerHTML = icon("play") + " Ishga tushirish";
    out.classList.remove("warn");
    out.textContent = "Natijani ko‘rish uchun kodni ishga tushiring.";
    $("labOutput").hidden = true;
  }
  function reset() {
    clear();
    dirty = false;
    attached = sample;
    editor.value = sample.code;
    $("labHint").textContent = sample.hint;
    $("labState").textContent = "Tajriba bilan bog‘langan";
    const d = $("labInput");
    d.hidden = !sample.inputs;
    d.querySelector("summary").textContent =
      "Kirish ma’lumotlari · " + Object.keys(sample.inputs || {}).join(", ");
    d.querySelector("pre").textContent = inputCode();
    paint();
  }
  function inputCode() {
    return Object.entries(attached.inputs || {})
      .map(([k, v]) => k + " = " + JSON.stringify(v))
      .join("\n");
  }
  editor.onscroll = sync;
  editor.oninput = () => {
    dirty = true;
    clear();
    $("labState").textContent = "Tahrirlangan · kirishlar saqlandi";
    paint();
  };
  editor.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      run.click();
    } else if (e.key === "Enter" && !e.isComposing) {
      const line = editor.value
        .slice(0, editor.selectionStart)
        .split("\n")
        .at(-1);
      const indent =
        line.match(/^\s*/)[0] + (line.trimEnd().endsWith(":") ? "    " : "");
      if (indent) {
        e.preventDefault();
        editor.setRangeText(
          "\n" + indent,
          editor.selectionStart,
          editor.selectionEnd,
          "end",
        );
        editor.oninput();
        const lineHeight = parseFloat(getComputedStyle(editor).lineHeight);
        const bottom =
          editor.value.slice(0, editor.selectionStart).split("\n").length *
            lineHeight +
          28;
        editor.scrollTop = Math.max(
          editor.scrollTop,
          bottom - editor.clientHeight,
        );
      }
    }
  };
  $("labRestore").onclick = reset;
  $("labDownload").onclick = () =>
    download(
      "DL-LAB-A" + (page + 1) + ".py",
      inputCode() + "\n\n" + editor.value + "\n",
    );
  run.onclick = () => {
    if (cancel) {
      clear();
      out.textContent = "Hisob to‘xtatildi.";
      return;
    }
    clear();
    out.textContent = "Hisoblanmoqda…";
    run.innerHTML = icon("pause") + " To‘xtatish";
    cancel = execute(inputCode(), editor.value, (result) => {
      clear();
      const error = String(result?.error || "");
      out.classList.toggle("warn", !!error);
      out.textContent =
        (String(result?.output || "") + error).trim().slice(0, 12000) ||
        "Bajarildi. Qiymatni chiqarish uchun print() yozing.";
      if (!error && result?.points) {
        try {
          const pts = JSON.parse(result.points);
          if (
            Array.isArray(pts) &&
            pts.length >= 2 &&
            pts.length <= 500 &&
            pts.every(Number.isFinite)
          ) {
            $("labOutput").hidden = false;
            chart($("labOutput"), {
              title: dirty ? "Python natijasi" : results[page],
              axis: "Indeks",
              x: indices(pts.length, 0),
              series: { qator: pts },
            });
          }
        } catch {
          /* The console still shows the program output. */
        }
      }
    });
  };
  return {
    update(s) {
      if (
        sample?.code === s.code &&
        JSON.stringify(sample.inputs) === JSON.stringify(s.inputs)
      )
        return;
      sample = s;
      if (!dirty) reset();
      else
        $("labState").textContent =
          "Avvalgi kirishlar · yangilash uchun Tiklash";
    },
    close() {
      cancel?.();
    },
  };
}
