// Carries the hero's thread down the page as one line: through the steps, behind the care
// cards, around the photo, across the work section, and into the last appointment button.
// The route is measured from the layout, so it keeps to margins and gaps and never crosses text.
// Without this script the page still shows the hero tangle and the lines between the steps.
{
  const main = document.querySelector("main"), one = s => main.querySelector(s), all = s => [...main.querySelectorAll(s)];
  const knot = one(".knot"), knotPath = knot.querySelector("path");
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "thread");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<defs><linearGradient id="thread-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0"></linearGradient></defs><path fill="none" stroke="url(#thread-ink)" stroke-linecap="round" stroke-linejoin="round"/>';
  const ink = svg.querySelector("linearGradient"), line = svg.querySelector("path");

  // A path through the points with softly rounded corners.
  let max = 80;
  const soft = pts => {
    let d = "";
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], next = pts[i + 1];
      if (!next) { d += `L${x} ${y}`; break; }
      const [px, py] = pts[i - 1], a = Math.hypot(x - px, y - py) || 1, b = Math.hypot(next[0] - x, next[1] - y) || 1;
      const r = Math.min(max, a / 2, b / 2);
      d += `L${x + (px - x) * r / a} ${y + (py - y) * r / a}Q${x} ${y} ${x + (next[0] - x) * r / b} ${y + (next[1] - y) * r / b}`;
    }
    return d;
  };

  // A small handwritten loop that carries on in the direction (dir) it was going.
  const curl = (dir, h) => `c${70 * dir} 0 ${50 * dir} ${-h} ${20 * dir} ${-h}c${-30 * dir} 0 ${-50 * dir} ${h} ${20 * dir} ${h}`;

  const draw = () => {
    const o = main.getBoundingClientRect(), W = o.width, H = o.height;
    const box = e => { const r = e.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, w: r.width, h: r.height }; };
    const pad = e => parseFloat(getComputedStyle(e).paddingTop);

    const k = box(knot), scale = k.w / 600, at = (x, y) => [k.l + (x - 90) * scale, k.t + (y - 60) * scale];
    const gutter = box(one("#how h2")).l, L = Math.max(gutter / 2, gutter - 70), R = W - L;
    max = Math.min(80, Math.max(22, L * 2)); // tight corners where the margin is narrow, so they miss the text

    // hero to the first step
    const how = one("#how"), howTop = box(how).t, start = at(640, 520);
    const run = howTop + pad(how) * .42;
    let pts = [start, at(690, 508), [R, start[1] - 6 * scale], [R, run - 8], [W * .8, run + 10], [W * .6, run]];
    let d = `M${start}`;
    if (L > 30) { d += soft(pts) + curl(-1, 46); pts = [[W * .6 - 40, run]]; }
    pts.push([W * .3, run + 10], [L, run - 6]);

    // along the steps; where they stack, back across the gap to the next one
    const steps = all("#how li").map(box);
    steps.forEach((s, i) => {
      const y = s.t + 15, before = steps[i - 1];
      if (!before) pts.push([L, y]);
      else if (Math.abs(before.t - s.t) > 5) pts.push([R, before.t + 15], [R, s.t - 16], [L, s.t - 16], [L, y]);
    });
    pts.push([R, steps.at(-1).t + 15]);

    // behind the care cards
    const cards = all("#care li").map(box), photo = box(one(".photo"));
    const cx = photo.l + photo.w / 2, cy = photo.t + photo.h / 2, r1 = photo.w / 2 + 8, r2 = photo.w / 2 + 18;
    if (Math.abs(cards[0].t - cards.at(-1).t) < 5) {
      const mid = cards[0].t + cards[0].h * .5;
      pts.push([R, mid - 30]);
      for (let i = cards.length - 1; i > 0; i--) pts.push([(cards[i].l + cards[i - 1].r) / 2, mid + (i % 2 ? -34 : 34)]);
      pts.push([L, mid + 24]);
    } else {
      pts.push([R, cards[0].t - 20], [W * .64, cards[0].t - 20]);
      cards.slice(1).forEach((c, i) => pts.push([W * (i % 2 ? .7 : .3), c.t - 10]));
    }
    const under = cards.at(-1).b + pad(one("#care")) * .5;
    if (pts.at(-1)[0] !== L) pts.push([W * .4, under]);
    pts.push([cx - r1, under + 30], [cx - r1, cy]);
    d += soft(pts);

    // once around the photo
    d += `A${r1} ${r1} 0 0 0 ${cx} ${cy + r1}A${r1} ${r1} 0 0 0 ${cx + r1} ${cy}A${r1} ${r1} 0 0 0 ${cx} ${cy - r1}A${r2} ${r1} 0 0 0 ${cx - r2} ${cy}A${r2} ${r2} 0 0 0 ${cx} ${cy + r2}`;

    // under the introduction, then across the work section
    const text = box(one(".about > div:last-child")), beside = text.l > photo.r;
    const out = beside ? Math.max(cy + r2, text.b + 26) : cy + r2;
    const list = box(one("#work ul")), gap = list.t - 20, book = one("#book"), bookTop = box(book).t;
    pts = [[cx, cy + r2], [cx + r2 * .45, cy + r2], [cx + r2 * .9, out], [R, out], [R, gap], [W * .5, gap + 3], [L, gap]];

    // to the last button
    const btn = box(one("#book .btn")), words = box(one("#book .wrap > div:first-child"));
    if (btn.l > words.r) {
      const y = bookTop + pad(book) * .55, x = W * .5, h = Math.min(50, y - bookTop - 8), bx = btn.l + btn.w / 2;
      d += soft([...pts, [L, y], [x, y]]);
      d += curl(1, h) + soft([[x + 40, y], [bx, y], [bx, btn.t + 4]]);
    } else {
      const x = Math.min(btn.r + 34, R), y = btn.t + btn.h / 2;
      d += soft([...pts, [L, btn.t - 16], [x, btn.t - 16], [x, y], [btn.r - 4, y]]);
    }

    // dark thread everywhere, pale thread on the dark band
    const w = box(one("#work")), a = w.t / H, b = w.b / H, dark = "#2f464a", pale = "#bdc6c4";
    ink.setAttribute("y2", H);
    ink.innerHTML = [[0, dark], [a, dark], [a, pale], [b, pale], [b, dark], [1, dark]].map(([s, c]) => `<stop offset="${s}" stop-color="${c}"/>`).join("");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    line.setAttribute("d", d);
    line.setAttribute("stroke-width", 4.5 * scale);
  };

  // the hero drawing hands over where its loose end begins
  knotPath.setAttribute("d", knotPath.getAttribute("d").replace(/S900 470 1000 520$/, ""));
  main.prepend(svg);
  main.classList.add("threaded");
  const watch = new ResizeObserver(draw);
  watch.observe(main);
}
