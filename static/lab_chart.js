// Inspect the same numeric arrays on screen, with the keyboard and in CSV.
export function download(name, content, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: type + ";charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function csv(name, rows) {
  function field(v) {
    let s = String(v);
    if (typeof v === "string" && /^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  download(
    name + ".csv",
    "\ufeff" + rows.map((r) => r.map(field).join(",")).join("\r\n"),
    "text/csv",
  );
}

export const indices = (n, start = 1) =>
  Array.from({ length: n }, (_, i) => i + start);
const palette = [
  "var(--inkBlue)",
  "var(--violet)",
  "var(--amber)",
  "var(--jade)",
];
const compact = (v) => Number(v.toFixed(4)).toString();
export function chart(root, spec) {
  const {
    x,
    axis,
    series,
    title,
    bars,
    focus = x.length - 1,
    unit = "",
    onPick,
    onMove,
  } = spec;
  const names = Object.keys(series),
    lines = Object.values(series);
  const n = x.length,
    values = lines.flat();
  let lo = Math.min(...values, 0),
    hi = Math.max(...values, spec.ceiling || 0);
  if (spec.zoom && Math.min(...values) > 0) {
    const min = Math.min(...values);
    const gap = Math.max((hi - min) * 0.12, 0.01);
    lo = Math.max(0, min - gap);
    hi += gap;
  }
  if (lo === hi) hi++;
  const W = root.clientWidth < 380 ? 334 : 520,
    H = W < 380 ? 203 : 240;
  const pad = 50,
    right = W - 18,
    floor = H - 29;
  const step = (right - pad) / Math.max(1, bars ? n : n - 1);
  const X = (i) => pad + (i + (bars ? 0.5 : 0)) * step;
  const Y = (v) => floor - ((v - lo) / (hi - lo)) * (floor - 16);
  const dot = (i, j) => {
    const dx = bars ? 0.82 * step * ((j + 0.5) / lines.length - 0.5) : 0;
    return `<circle cx="${X(i) + dx}" cy="${Y(lines[j][i])}" r="4.4" fill="${palette[j]}" stroke="var(--surface)" stroke-width="2"/>`;
  };
  let svg = "";
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4;
    svg += `<path d="M${pad} ${Y(v)}H${right}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${pad - 7}" y="${Y(v) + 4}" text-anchor="end">${Number(v.toPrecision(3))}</text>`;
  }
  svg += `<path d="M${pad} ${Y(Math.max(0, lo))}H${right}" stroke="var(--track)" stroke-width="1.5"/>`;
  const ticks = Math.min(n - 1, W < 380 ? 4 : 7);
  for (let t = 0; t <= ticks; t++) {
    const i = Math.round((t * (n - 1)) / (ticks || 1));
    svg += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle">${esc(spec.ticks?.[i] ?? x[i])}</text>`;
  }
  lines.forEach((line, j) => {
    const color = palette[j];
    if (bars) {
      const width = (0.82 * step) / lines.length;
      svg += line
        .map(
          (v, i) =>
            `<rect x="${X(i) - 0.41 * step + j * width}" y="${Math.min(Y(v), Y(0))}" width="${width * 0.91}" height="${Math.abs(Y(v) - Y(0))}" rx="1" fill="${color}" opacity=".86"/>`,
        )
        .join("");
    } else {
      const points = line.map((v, i) => X(i) + "," + Y(v)).join(" ");
      if (lines.length === 1 && !spec.zoom)
        svg += `<polygon points="${X(0)},${Y(0)} ${points} ${X(n - 1)},${Y(0)}" fill="${color}" opacity=".1"/>`;
      svg += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${["none", "7 4", "2 4", "10 3 2 3"][j]}"/>`;
      if (n <= 12) svg += line.map((_, i) => dot(i, j)).join("");
    }
  });
  const restoreFocus = root.querySelector("input") === document.activeElement;
  root.innerHTML = `<div class="lc-heading"><h3>${esc(title)}</h3><button class="lc-file" aria-label="${esc(title)} · CSV yuklash">CSV ↓</button></div>
    <div class="lc-key">${names.map((k, j) => `<span><i style="border-color:${palette[j]};border-style:${["solid", "dashed", "dotted", "double"][j]}"></i>${esc(k)}</span>`).join("")}</div>
    <svg class="lc-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title + " · " + axis)}">${svg}<g class="lc-cursor"></g></svg>
    <input class="lc-slider" type="range" min="0" max="${n - 1}" aria-label="${esc(title + " · " + axis)}">
    <div class="lc-reading"></div>`;
  const graph = root.querySelector("svg"),
    slider = root.querySelector("input"),
    readout = root.querySelector(".lc-reading");
  root.querySelector("button").onclick = () =>
    csv("DL-LAB-A" + (page + 1) + "-" + title, [
      [axis, ...names],
      ...x.map((v, i) => [v, ...lines.map((line) => line[i])]),
    ]);
  function move(i, notify = true) {
    slider.value = i;
    const label = axis + " " + x[i];
    const details = lines.map((l, j) => names[j] + " " + compact(l[i]) + unit);
    slider.setAttribute("aria-valuetext", [label, ...details].join(", "));
    graph.querySelector(".lc-cursor").innerHTML =
      `<path d="M${X(i)} 8V${floor}" stroke="var(--ink)" opacity=".65" stroke-dasharray="4 3"/>` +
      lines.map((_, j) => dot(i, j)).join("");
    readout.innerHTML =
      "<b>" +
      esc(label) +
      "</b>" +
      details
        .map((s, j) => `<span style="color:${palette[j]}">${esc(s)}</span>`)
        .join("");
    if (notify) onMove?.(i);
  }
  const index = (e) => {
    const r = graph.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(
        n - 1,
        Math.round((((e.clientX - r.left) * W) / r.width - X(0)) / step),
      ),
    );
  };
  graph.onpointermove = (e) => {
    if (e.pointerType === "mouse" || e.buttons) move(index(e));
  };
  graph.onclick = (e) => {
    const i = index(e);
    move(i);
    onPick?.(i);
  };
  slider.oninput = () => move(+slider.value);
  slider.onchange = () => onPick?.(+slider.value);
  move(focus, false);
  if (restoreFocus) slider.focus({ preventScroll: true });
  return move;
}
