// Same trained layers as nets.py, using exported weights and local browser computation.
// Only static lesson assets are fetched. Files and student inputs stay on the device.
const localInference = (() => {
  const cache = new Map();
  async function read(name, type = "json") {
    const key = name + "." + type;
    if (!cache.has(key))
      cache.set(
        key,
        (async () => {
          const r = await fetch("/DL-LAB/learn/" + key);
          if (!r.ok) throw Error("Model yuklanmadi. Internetni tekshiring.");
          return type === "json" ? r.json() : r.arrayBuffer();
        })(),
      );
    try {
      return await cache.get(key);
    } catch (e) {
      cache.delete(key);
      throw e;
    }
  }
  const layout = () => read("layout");
  const layers = new Map();
  async function model(name) {
    if (layers.has(name)) return layers.get(name);
    const [meta, raw] = await Promise.all([layout(), read(name, "bin")]);
    let p = 0;
    const net = {};
    for (const [k, n] of Object.entries(meta.sizes[name])) {
      net[k] = new Float32Array(raw, p * 4, n);
      p += n;
    }
    if (raw.byteLength !== 4 * p) throw Error("Model to‘liq yuklanmadi.");
    layers.set(name, net);
    return net;
  }
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const sum = (x) => x.reduce((a, b) => a + b, 0),
    avg = (x) => sum(x) / x.length;
  const plus = (a, b) => a.map((v, i) => v + b[i]);
  const relu = (x) => Math.max(0, x),
    leak = (x) => Math.max(0.2 * x, x);
  const sig = (x) => 1 / (1 + Math.exp(-x));
  const ranked = (p) => range(p.length, (i) => i).sort((i, j) => p[j] - p[i]);
  function soft(x) {
    const peak = Math.max(...x),
      p = x.map((s) => Math.exp(s - peak)),
      denom = sum(p);
    return p.map((s) => s / denom);
  }
  function mul(x, w, b) {
    const n = x.length;
    return range(b.length, (i) => {
      let s = b[i];
      for (let j = 0; j < n; j++) s += x[j] * w[n * i + j];
      return s;
    });
  }
  const dense = (net, key, x) =>
    mul(x, net[key + ".weight"], net[key + ".bias"]);
  function norm(net, key, x) {
    const mean = avg(x),
      sd = Math.sqrt(avg(x.map((t) => (t - mean) ** 2)) + 1e-5);
    return x.map(
      (v, i) =>
        ((v - mean) / sd) * net[key + ".weight"][i] + net[key + ".bias"][i],
    );
  }
  const embed = (weights, id) =>
    Array.from(weights.subarray(id * 32, id * 32 + 32));
  function encode(net, ids, mask) {
    const w = net[mask ? "emb.weight" : "embed.weight"],
      pos = mask ? net.position : net.pos;
    let state = ids.map((id, i) => plus(embed(w, id), embed(pos, i)));
    const maps = [];
    for (let i = 0; i < 2; i++) {
      const k = "encoder.layers." + i + ".",
        a = k + "self_attn.";
      const qkv = state.map((x) =>
        mul(x, net[a + "in_proj_weight"], net[a + "in_proj_bias"]),
      );
      const att = range(4, (h) =>
        qkv.map((q) =>
          soft(
            qkv.map((t) => {
              let s = 0;
              for (let j = h * 8; j < h * 8 + 8; j++) s += q[j] * t[32 + j];
              return s / Math.sqrt(8);
            }),
          ),
        ),
      );
      maps.push(att);
      state = state.map((x, j) => {
        const context = range(32, (v) =>
          sum(qkv.map((t, l) => att[v >> 3][j][l] * t[v + 64])),
        );
        const middle = norm(
          net,
          k + "norm1",
          plus(x, dense(net, a + "out_proj", context)),
        );
        const ff = dense(
          net,
          k + "linear2",
          dense(net, k + "linear1", middle).map(relu),
        );
        return norm(net, k + "norm2", plus(middle, ff));
      });
    }
    return { state, maps };
  }
  const tokens = (text) =>
    (
      text
        .toLowerCase()
        .replace(/[’‘ʻʼ\x60´]/g, "'")
        .match(/[a-zа-яёқғҳў]+(?:'[a-z]+)*|[0-9]+/g) || []
    ).slice(0, 32);
  async function language(path, text) {
    const { vocab, labels, lex } = await layout();
    if (path === "word" || path === "lab/attention") {
      const parts = text.split("_");
      if (parts.length !== 2 || text.length > 300)
        throw Error("Bitta so‘z o‘rnida _ belgisini ishlating.");
      const words = [...tokens(parts[0]), "_", ...tokens(parts[1])];
      const n = path === "word" ? 32 : 12;
      if (
        words.length > n ||
        !words.some((w) => w !== "_" && Object.hasOwn(lex, w))
      )
        throw Error(
          "Lug‘atdagi so‘zlardan foydalaning. Jami " +
            n +
            " tagacha token kiriting.",
        );
      const net = await model("MLM");
      const { state, maps } = encode(
        net,
        words.map((w) => (Object.hasOwn(lex, w) ? lex[w] : 1)),
        true,
      );
      const logits = dense(net, "output", state[words.indexOf("_")]);
      logits.fill(-Infinity, 0, 3);
      const p = soft(logits);
      const top = ranked(p)
        .slice(0, 3)
        .map((i) => [Object.keys(lex).find((w) => lex[w] === i), p[i]]);
      if (path === "word") return top.map(([word, score]) => ({ word, score }));
      return {
        words,
        maps,
        top,
        unknown: words.map((w) => !Object.hasOwn(lex, w)),
      };
    }
    const [nlp, tr] = await Promise.all([model("NLP"), model("Transformer")]);
    const lines =
      path === "review"
        ? text
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [text];
    if (
      !lines.length ||
      lines.length > 100 ||
      lines.some((l) => l.length > 500)
    )
      throw Error(
        "1–100 qator kiriting. Har qatorda 500 tagacha belgi bo‘lsin.",
      );
    const results = lines.map((text) => {
      const words = tokens(text);
      if (!words.length && path === "lab/text")
        throw Error("Lotin yozuvida biror izoh kiriting.");
      const known = words.filter((w) => Object.hasOwn(vocab, w));
      const ids = words.map((w) => (Object.hasOwn(vocab, w) ? vocab[w] : 1));
      const vectors = ids.map((id) => embed(nlp["embed.weight"], id));
      const mean = (arr) =>
        range(32, (i) => (arr.length ? avg(arr.map((x) => x[i])) : 0));
      const scores = {
        NLP: soft(dense(nlp, "head", mean(vectors))),
        Transformer: soft(
          dense(tr, "head", mean(encode(tr, ids, false).state)),
        ),
      };
      if (path === "lab/text") return { labels, ids, words, vectors, scores };
      const entry = { text, words, known };
      for (const [key, p] of Object.entries(scores)) {
        const index = ranked(p)[0],
          ok =
            known.length > 0 &&
            known.length * 2 >= words.length &&
            p[index] >= 0.5;
        entry[key] = {
          score: ok ? p[index] : null,
          label: ok ? labels[index] : "Noaniq",
        };
      }
      return entry;
    });
    return path === "review" ? results : results[0];
  }

  function forecast(net, kind, past) {
    const scale = Math.max(avg(past), 1),
      xs = past.map((v) => v / scale);
    let h = Array(32).fill(0),
      c = h.slice();
    const hidden = xs.map((x) => {
      const a = mul(
        [x],
        net["sequence.weight_ih_l0"],
        net["sequence.bias_ih_l0"],
      );
      const b = mul(
        h,
        net["sequence.weight_hh_l0"],
        net["sequence.bias_hh_l0"],
      );
      const z = plus(a, b);
      h = h.map((old, j) => {
        if (kind === "RNN") return Math.tanh(z[j]);
        if (kind === "GRU") {
          const gate = sig(z[32 + j]);
          return (
            gate * old +
            (1 - gate) * Math.tanh(a[64 + j] + sig(z[j]) * b[64 + j])
          );
        }
        c[j] = sig(z[32 + j]) * c[j] + sig(z[j]) * Math.tanh(z[64 + j]);
        return sig(z[j + 96]) * Math.tanh(c[j]);
      });
      return h;
    });
    const pred = dense(net, "head", h).map(
      (v, i) => relu(v + 0.5 * xs[21 + i]) * scale,
    );
    return { hidden, pred };
  }
  async function sales(path, d) {
    const { names } = await layout(),
      text = d.file
        ? await d.file.text()
        : await (await fetch("/DL-LAB/sample.csv")).text();
    const [header, ...rows] = text.trim().split(/\r?\n/);
    const split = (line) =>
      line
        .split(header.includes(";") ? ";" : ",")
        .map((s) => s.trim().replace(/^"(.*)"$/, "$1"));
    const columns = split(header),
      column = columns.includes("sales") ? "sales" : names[d.item];
    const bad = () => {
      throw Error(
        "CSV ustunlari date,sales yoki namuna shaklida bo‘lsin. Har bir kun uchun yagona qiymat kiriting.",
      );
    };
    if (
      !columns.includes(column) ||
      !columns.includes("date") ||
      new Set(columns).size !== columns.length
    )
      bad();
    const day = 86400000,
      log = rows
        .filter(Boolean)
        .map((line) => {
          const c = split(line),
            date = c[columns.indexOf("date")],
            v = c[columns.indexOf(column)];
          const t = Date.parse(date);
          if (
            !Number.isFinite(t) ||
            new Date(t).toISOString().slice(0, 10) !== date ||
            !/^\d{1,7}$/.test(v) ||
            +v > 1000000 ||
            c.length > columns.length
          )
            bad();
          return [t, +v];
        })
        .sort((a, b) => a[0] - b[0]);
    if (
      log.length < 28 ||
      log.some(([t], i) => i > 0 && log[i - 1][0] + day !== t)
    )
      throw Error("Kamida 28 kun ketma-ket bo‘lishi kerak.");
    const values = log.map((r) => r[1]);
    if (path === "lab/series") {
      const end = log.length - d.offset * 7,
        row = values.slice(end - 35, end),
        original = row[27];
      if (d.last !== undefined) row[27] = +d.last;
      const models = {};
      await Promise.all(
        ["RNN", "LSTM", "GRU"].map(async (name) => {
          const result = forecast(await model(name), name, row.slice(0, 28));
          result.mae = avg(
            result.pred.map((v, i) => Math.abs(v - row[i + 28])),
          );
          models[name] = result;
        }),
      );
      return { models, row, original };
    }
    const net = await model(d.model),
      stock = +d.stock;
    let check = null,
      live,
      history;
    const errors = [],
      baseline = [];
    for (let n = values.length; n >= 28 && errors.length < 56; n -= 7) {
      const x = values.slice(n - 28, n);
      const out = forecast(net, d.model, x).pred;
      if (n === values.length) {
        live = out.map((v) => (sum(x) ? Math.round(v) : 0));
        history = x;
      } else
        out.forEach((v, i) => {
          errors.push(Math.abs((sum(x) ? v : 0) - values[n + i]));
          baseline.push(Math.abs(x[i + 21] - values[n + i]));
        });
    }
    if (errors.length)
      check = { days: errors.length, model: avg(errors), naive: avg(baseline) };
    return {
      forecast: live,
      history,
      dates: range(35, (i) =>
        new Date(log.at(-1)[0] + (i - 27) * day).toISOString().slice(0, 10),
      ),
      column,
      stock,
      order: relu(sum(live) - stock),
      check,
      model: d.model,
      demo: !d.file,
    };
  }

  function cnn(net, x) {
    // CHW layout, 3x3 convolution with 1px zero padding, ReLU and optional pooling.
    let side = 28,
      channels = 1;
    for (const layer of [0, 3, 6]) {
      const w = net[layer + ".weight"],
        bias = net[layer + ".bias"];
      const size = side * side,
        y = new Float32Array(size * bias.length);
      for (let o = 0; o < bias.length; o++) {
        y.fill(bias[o], size * o, size * (o + 1));
        for (let c = 0; c < channels; c++)
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const k = w[(o * channels + c) * 9 + (dy + 1) * 3 + dx + 1];
              for (let i = Math.max(-dy, 0); i < side - Math.max(dy, 0); i++) {
                const off = (c * side + i + dy) * side + dx,
                  dst = (o * side + i) * side;
                for (let j = Math.max(-dx, 0); j < side - Math.max(dx, 0); j++)
                  y[dst + j] += x[off + j] * k;
              }
            }
      }
      channels = bias.length;
      if (layer === 6) x = y.map(relu);
      else {
        x = new Float32Array(y.length / 4);
        let j = 0;
        for (let i = 0; i < y.length; i += 2 * side)
          for (let k = i; k < i + side; k += 2)
            x[j++] = Math.max(0, y[k], y[k + 1], y[k + side], y[k + side + 1]);
        side /= 2;
      }
    }
    return soft(dense(net, "10", x));
  }
  function gen(net, z, tag) {
    let v = dense(net, "layers.0", [...z, ...tag]).map(leak);
    const p = "layers.3.";
    v = dense(net, "layers.2", v).map((x, i) =>
      leak(
        ((x - net[p + "running_mean"][i]) /
          Math.sqrt(net[p + "running_var"][i] + 1e-5)) *
          net[p + "weight"][i] +
          net[p + "bias"][i],
      ),
    );
    return dense(net, "layers.5", v).map(Math.tanh);
  }
  function judge(net, x, tag) {
    const h = dense(net, "layers.0", [...x, ...tag]).map(leak);
    return sig(dense(net, "layers.6", dense(net, "layers.3", h).map(leak))[0]);
  }
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d");
  }
  function png(x) {
    const ctx = canvas(28, 28),
      img = ctx.createImageData(28, 28);
    x.forEach((v, i) => img.data.set([v, v, v, 255], i * 4));
    ctx.putImageData(img, 0, 0);
    return ctx.canvas.toDataURL();
  }
  async function imageFile(file) {
    if (!["image/jpeg", "image/webp", "image/png"].includes(file.type))
      throw Error("PNG, JPG yoki WEBP rasmini tanlang.");
    const img = await createImageBitmap(file),
      { width: w, height: h } = img;
    if (w * h > 12000000) {
      img.close();
      throw Error("12 megapikseldan kichik rasm tanlang.");
    }
    const c = canvas(w, h);
    c.fillStyle = "white";
    c.fillRect(0, 0, w, h);
    c.drawImage(img, 0, 0);
    img.close();
    const raw = c.getImageData(0, 0, w, h),
      a = raw.data;
    const border = [],
      hist = new Uint32Array(256);
    for (let i = 0; i < w * h; i++) {
      const v = Math.round(
        0.299 * a[i * 4] + 0.587 * a[i * 4 + 1] + 0.114 * a[i * 4 + 2],
      );
      a[4 * i] = v;
      hist[v]++;
      if (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1)
        border.push(v);
    }
    const flip = border.sort((a, b) => a - b)[border.length >> 1] > 127;
    let left = w,
      top = h,
      right = -1,
      bottom = -1;
    let lo = 0,
      hi = 255,
      cut = 0.002 * w * h;
    while (lo < 255 && cut >= hist[lo]) cut -= hist[lo++];
    cut = 0.002 * w * h;
    while (hi > 0 && cut >= hist[hi]) cut -= hist[hi--];
    if (hi <= lo) {
      lo = 0;
      hi = 255;
    }
    let low = 255,
      high = 0;
    for (let i = 0; i < w * h; i++) {
      const v = Math.min(255, relu(((a[4 * i] - lo) * 255) / (hi - lo))),
        f = flip ? 255 - v : v;
      low = Math.min(low, f);
      high = Math.max(high, f);
      a[4 * i] = a[4 * i + 1] = a[4 * i + 2] = f;
      if (f > 35) {
        left = Math.min(left, i % w);
        right = Math.max(right, i % w);
        top = Math.min(top, Math.floor(i / w));
        bottom = Math.max(bottom, Math.floor(i / w));
      }
    }
    if (right < 0 || high - low < 15)
      throw Error("Rasmda ajralib turgan mahsulot topilmadi.");
    c.putImageData(raw, 0, 0);
    const ctx = canvas(28, 28),
      dw = right - left + 1,
      dh = bottom - top + 1,
      ratio = 28 / Math.max(dw, dh);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      c.canvas,
      left,
      top,
      dw,
      dh,
      (28 - dw * ratio) / 2,
      (28 - dh * ratio) / 2,
      dw * ratio,
      dh * ratio,
    );
    const pixels = ctx.getImageData(0, 0, 28, 28).data;
    return range(784, (i) => pixels[4 * i]);
  }
  async function vision(path, d) {
    const id = +d.item,
      index = +(d.sample || 0);
    const { kernel, bias, names } = await layout();
    const sample = async () =>
      Array.from(
        new Uint8Array(await read("sample" + id, "bin"), index * 784, 784),
      );
    if (path === "lab/pixels") {
      const x = await sample();
      return {
        pixels: range(28, (i) => x.slice(28 * i, 28 * (i + 1))),
        kernel,
        bias,
      };
    }
    const conv = await model("vision");
    if (path === "image") {
      const net = await model("ann"),
        raw = d.file ? await imageFile(d.file) : await sample(),
        x = raw.map((v) => v / 255);
      const best = (p) =>
        ranked(p)
          .slice(0, 3)
          .map((item) => ({ item, score: p[item] }));
      return {
        CNN: best(cnn(conv, x)),
        ANN: best(soft(mul(mul(x, net.w, net.b).map(relu), net.v, net.c))),
        image: png(raw),
      };
    }
    const g = await model("gan"),
      tag = range(10, (i) => (i === id ? 3 : 0));
    const pixel = (v) => Math.trunc(255 * v);
    if (path === "design") {
      const rand = () =>
        Math.sqrt(-2 * Math.log(1 - Math.random())) *
        Math.cos(Math.random() * 2 * Math.PI);
      return range(8, () => {
        const x = gen(g, range(48, rand), tag).map((v) => (v + 1) / 2),
          p = cnn(conv, x);
        return { image: png(x.map(pixel)), score: p[id], item: ranked(p)[0] };
      });
    }
    const z = new Float32Array(
      await read("z" + Math.floor(d.seed / 250), "bin"),
      (d.seed % 250) * 96 * 4,
      96,
    );
    const a = Array.from(z.slice(0, 48)),
      b = Array.from(z.slice(48));
    const code = a.map((v, i) => v + ((b[i] - v) * d.mix) / 100),
      disc = await model("judge");
    const batch = [a, code, b].map((s) => gen(g, s, tag));
    batch.push((await sample()).map((v) => v / 127.5 - 1));
    const images = batch.map((x) => {
      const y = x.map((v) => (v + 1) / 2),
        p = cnn(conv, y);
      return {
        src: png(y.map(pixel)),
        d: judge(disc, x, tag),
        label: names[ranked(p)[0]],
        confidence: p[id],
      };
    });
    return { images, code, endpoints: [a, b] };
  }
  return async (url, options = {}) => {
    try {
      const path = url.slice(5),
        d = Object.fromEntries(options.body || []);
      if (d.file?.size > 5242880)
        throw Error("Fayl 5 MB dan kichik bo‘lishi kerak.");
      if (path === "metrics") return Response.json(await read("metrics"));
      if (/^lab\/head\/[1-8]$/.test(path))
        return Response.json(await read("head" + path.at(-1)));
      if (["plan", "lab/series"].includes(path))
        return Response.json(await sales(path, d));
      if (["review", "word", "lab/attention", "lab/text"].includes(path))
        return Response.json(await language(path, d.text));
      return Response.json(await vision(path, d));
    } catch (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
  };
})();
