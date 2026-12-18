// Progress is earned only on computed states, never by visiting a lesson.
// Related observations must use the same sample, week or latent pair.
export function taskTracker(unit) {
  const targets = [
    ["Sigmoid ≈ 0.50", "Shu kirishlarda ReLU"],
    ["Eng yorug‘ piksel", "20% validatsiya"],
    ["Qatlamsiz · 500 epoxa", "4 neyron · 500 epoxa"],
    ["Musbat javob", "Shu nuqtada ReLU = 0"],
    ["28-kun sotuvi × 2", "Asl sotuvga qaytish"],
    ["Sifati yaxshi", "Sifati yaxshi emas", "Emas yaxshi sifati"],
    ["1-qatlam · 1-bosh", "1-qatlam · 4-bosh", "2-qatlam"],
    ["A · 0%", "O‘rta · 50%", "B · 100%", "Boshqa toifa"],
  ][unit];
  const box = document.createElement("div");
  box.id = "labTasks";
  box.setAttribute("role", "status");
  $("bench").before(box);
  let previous = "",
    done = [],
    category;
  function group(id) {
    if (previous !== id) {
      previous = id;
      done = [];
    }
  }
  function check(d) {
    switch (unit) {
      case 0:
        group(JSON.stringify([d.x, d.w, d.b]));
        if (d.name === "Sigmoid" && Math.abs(d.y - 0.5) <= 0.011)
          done[0] = true;
        if (done[0] && d.name === "ReLU") done[1] = true;
        break;
      case 1:
        group($("product").value + "/" + d.idx);
        if (d.data.pixels[d.y][d.x] === Math.max(...d.data.pixels.flat()))
          done[0] = true;
        if (+$("ratio").value === 20) done[1] = true;
        break;
      case 2:
        if (d.epoch >= 500) done[Number(d.A.length > 0)] = true;
        break;
      case 3:
        group([$("product").value, d.idx, d.x, d.y].join("/"));
        done[d.z > 0 ? 0 : 1] = true;
        break;
      case 4:
        group($("product").value + "/" + $("week").value);
        if (d.row[27] === d.original * 2) done[0] = true;
        if (done[0] && d.row[27] === d.original) done[1] = true;
        break;
      case 5: {
        const i = targets.findIndex(
          (t) => t.toLowerCase() === d.out.words.join(" "),
        );
        if (i >= 0) done[i] = true;
        break;
      }
      case 6:
        group(d.out.words.join(" "));
        if (d.out.words[d.focus] !== "_") break;
        if (+$("layer").value === 1) done[2] = true;
        else if (+$("head").value === 3) done[1] = true;
        else if (+$("head").value === 0) done[0] = true;
        break;
      case 7: {
        const item = $("product").value;
        if (previous !== d.seed) category = item;
        group(d.seed);
        if (category !== item && done.filter(Boolean).length >= 3)
          done[3] = true;
        else if (category !== item) {
          category = item;
          done = [];
        }
        const pos = [0, 50, 100].indexOf(+$("mix").value);
        if (pos >= 0) done[pos] = true;
        break;
      }
    }
  }
  let rendered;
  return (data) => {
    check(data);
    const count = done.filter(Boolean).length;
    const html =
      `<strong>${count === targets.length ? "Bajarildi" : "Topshiriq"} · ${count}/${targets.length}</strong>` +
      targets
        .map(
          (t, i) =>
            `<span class="${done[i] ? "checked" : ""}">${done[i] ? icon("check") : "<i></i>"}${t}</span>`,
        )
        .join("");
    if (html !== rendered) box.innerHTML = rendered = html;
  };
}
