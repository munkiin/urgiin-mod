// All observers and animation work belong to the homepage mount.
export function mountHome(root) {
  const $ = (selector) => root.querySelector(selector);
  const all = (selector) => Array.from(root.querySelectorAll(selector));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x) => Math.max(0, Math.min(x, 1));
  let build;
  function stops() {
    const end = Math.max(
      0,
      document.documentElement.scrollHeight - innerHeight,
    );
    const points = [0];
    for (const selector of ["#album", "#years", "#ask", "#tree", "#end"]) {
      const el = $(selector),
        y = el.getBoundingClientRect().top + scrollY - 62;
      points.push(y);
      if (el.offsetHeight > innerHeight + 30)
        points.push(y + el.offsetHeight - innerHeight + 100);
    }
    return [...points.filter((y) => y < end - 40), end];
  }
  const [up, down] = all("#steps button");
  up.onclick = () =>
    scrollTo(
      0,
      stops()
        .reverse()
        .find((y) => y < scrollY - 22) ?? 0,
    );
  down.onclick = () =>
    scrollTo(
      0,
      stops().find((y) => y > scrollY + 22) ??
        document.documentElement.scrollHeight,
    );
  const horizon = $("#horizon"),
    finish = $("#end");
  function scrollScene() {
    const edge = horizon.getBoundingClientRect().top;
    $("header").classList.toggle(
      "light",
      edge + horizon.offsetHeight * 0.65 < 65,
    );
    if (!reduced && edge < innerHeight && edge > -horizon.offsetHeight) {
      const travel = clamp((innerHeight - edge) / (innerHeight * 0.83));
      horizon.style.setProperty("--drift", (1 - travel) * 68 + "px");
    }

    up.hidden = scrollY < 10;
    down.hidden =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 5;
    $("header").classList.toggle("on", scrollY > 20);
  }
  if (!reduced) {
    finish.classList.add("unbuilt");
    build = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          finish.classList.add("joined");
          build.disconnect();
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.45 },
    );
    build.observe($(".knot"));
  }
  let observer = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.remove("wait");
    }),
  );
  if (!reduced)
    all(".reveal").forEach((el) => {
      el.classList.add("wait");
      observer.observe(el);
    });

  window.addEventListener("resize", scrollScene);
  window.addEventListener("scroll", scrollScene, { passive: true });
  scrollScene();
  const W = 1080,
    V = $("#living canvas"),
    c = V.getContext("2d"),
    { sin: S, cos: C, PI: P, abs: A, pow } = Math,
    T = P * 2;
  const gold = "#ecbe73",
    iv = "#fff1c2",
    mint = "#9bcaba",
    red = "#ec885d",
    dark = "#14392c",
    jade = "#4e9480",
    brass = "#b18a50";
  let seed, t, u;
  function R() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function dot(x, y, r, col, a = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, T);
    fill(col, a);
  }
  function fill(col, a = 1) {
    c.globalAlpha = a;
    c.fillStyle = col;
    c.fill();
    c.globalAlpha = 1;
  }
  function stroke(col, w, a = 1) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.globalAlpha = a;
    c.stroke();
    c.globalAlpha = 1;
  }
  function ring(x, y, r, col, w, a = 1, s = 0, e = T) {
    c.beginPath();
    c.arc(x, y, r, s, e);
    stroke(col, w, a);
  }
  function glow(x, y, r, col, a) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(0.35, col + "60");
    g.addColorStop(1, col + "00");
    dot(x, y, r, g, a);
  }
  function star(x, y, r, col = iv, a = 1) {
    glow(x, y, 3 * r, gold, a * 0.31);
    c.beginPath();
    c.moveTo(x, y - r);
    for (let i = 0; i < 4; i++) {
      let q = (i * P) / 2;
      c.quadraticCurveTo(
        x + r * 0.12 * (C(q) + S(q)),
        y + r * 0.12 * (S(q) - C(q)),
        x + r * C(q),
        y + r * S(q),
      );
    }
    fill(col, a);
  }
  function line(x, y, X, Y, w, col, a) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    stroke(col, w, a);
  }
  function pulse(x, n = 12) {
    return pow((1 + C(x)) / 2, n);
  }
  function polar(r, a) {
    return [r * C(a), r * S(a)];
  }
  function leaf(x, y, a, r, col, opacity) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(0.44 * r, -0.42 * r, r, 0);
    c.quadraticCurveTo(0.45 * r, 0.43 * r, 0, 0);
    fill(col, opacity);
    line(0, 0, r * 0.8, 0, 0.75, dark, opacity * 0.65);
    c.restore();
  }
  function base(n) {
    c.clearRect(-540, -540, 1080, 1080);
    glow(0, 0, 520, "#40836a", 0.38);
    seed = 123;
    for (let i = 0; i < 178; i++) {
      let r = R() * 445,
        q = R() * T,
        x = r * C(q) + 12 * S(t + q),
        y = r * S(q) + 14 * C(t + r);
      let b = pulse(t + i, 3);
      if (i % 17 == 0) star(x, y, 2 + 5 * b, gold, 0.8);
      else dot(x, y, R() * 1.8 + 0.4, i % 3 ? iv : mint, 0.1 + 0.52 * b);
    }
    seed = 33;
  }
  function tree() {
    c.save();
    c.translate(0, 50);
    for (let i = 0; i < 3; i++)
      ring(0, -65, 353 + i * 9, gold, i === 1 ? 1.3 : 0.7, 0.3, 2.55, 6.88);
    for (let i = 0; i < 90; i++) {
      let a = 2.55 + i * 0.048;
      dot(
        ...polar(361, a).map((z, j) => z - 65 * j),
        i % 5 ? 1 : 2,
        gold,
        0.48,
      );
    }
    function branch(x, y, a, L, w, d, root) {
      let id = R() * T,
        angle = a + (root ? 0.01 : 0.046) * S(t + id),
        X = x + C(angle) * L,
        Y = y + S(angle) * L,
        mx = x + C(angle + 0.22 * S(id)) * L * 0.55,
        my = y + S(angle + 0.22 * S(id)) * L * 0.55;
      let b = pulse(t - (7 - d) * 0.61, 7);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(mx, my, X, Y);
      stroke(root ? brass : gold, w, root ? 0.82 : 0.92);
      c.beginPath();
      c.moveTo(x - w * 0.24, y);
      c.quadraticCurveTo(mx - w * 0.24, my, X - w * 0.24, Y);
      stroke(iv, w * 0.18 + 0.25, 0.35 + b * 0.55);
      let h = (u * 2 + d * 0.18) % 1;
      if (d > 1)
        dot(
          (1 - h) ** 2 * x + 2 * h * (1 - h) * mx + h * h * X,
          (1 - h) ** 2 * y + 2 * h * (1 - h) * my + h * h * Y,
          w * 0.21 + 1,
          iv,
          0.9,
        );
      if (!root && d <= 2) {
        for (let j = -1; j <= 1; j++) {
          let l = (18 + R() * 27) * (0.84 + 0.22 * S(t * 2 + id + j));
          leaf(
            X,
            Y,
            angle + j * 0.91 + 0.22 * S(t + id),
            l,
            [mint, gold, jade, iv][Math.floor(R() * 4)],
            0.74 + 0.25 * b,
          );
        }
        if (id > 4.85) {
          glow(X, Y, 18, gold, 0.19 + b * 0.42);
          dot(X, Y, 5 + 3 * b, iv);
          ring(X, Y, 10 + b * 4, gold, 1, 0.8);
        }
      }
      if (d > 0) {
        for (let side of [-1, 1]) {
          let newA =
            angle * 0.78 +
            (root ? P / 2 : -P / 2) * 0.22 +
            side * (0.32 + 0.46 * R());
          branch(X, Y, newA, L * (0.7 + R() * 0.17), w * 0.69, d - 1, root);
        }
      }
    }
    for (let side of [-1, 1]) {
      branch(0, 172, -P / 2 + side * 0.36, 130, 13, 6, false);
      branch(0, 177, P / 2 + side * 0.87, 83, 10, 4, true);
    }
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.moveTo(i * 42, 295 - A(i) * 15);
      c.bezierCurveTo(-i * 20, 230, i * 17, 103, i * 26, 33);
      stroke(gold, 2, 0.78);
    }
    dot(0, 171, 27, dark);
    ring(0, 171, 27, gold, 2);
    ring(0, 171, 21, brass, 1);
    star(0, 171, 18 + 4 * C(t));
    c.restore();
  }

  const pause = $("#living");
  let visible = true,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    elapsed = 0,
    last = 0,
    frame = 0;
  function render() {
    u = (elapsed / 8000) % 1;
    t = u * T;
    c.save();
    c.setTransform(V.width / W, 0, 0, V.height / W, V.width / 2, V.height / 2);
    c.lineCap = "round";
    c.lineJoin = "round";
    base();
    tree();
    c.restore();
  }
  function tick(now) {
    if (now - last >= 32) {
      if (last) elapsed += Math.min(100, now - last);
      last = now;
      render();
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !paused && !document.hidden)
      frame = requestAnimationFrame(tick);
    pause.title = paused ? "Үргэлжлүүлэх / Play" : "Түр зогсоох / Pause";
    pause.setAttribute("aria-label", pause.title);
  }
  pause.onclick = () => {
    paused = !paused;
    run();
  };
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  visibility.observe(V);
  document.addEventListener("visibilitychange", run);
  function fitTree() {
    const pixels = Math.min(
      3072,
      Math.max(
        1080,
        Math.ceil(
          V.getBoundingClientRect().width * (window.devicePixelRatio || 1),
        ),
      ),
    );
    if (V.width !== pixels) {
      V.width = V.height = pixels;
    }
    render();
  }
  const resize = new ResizeObserver(fitTree);
  resize.observe(V);
  window.addEventListener("resize", fitTree);
  fitTree();
  run();

  return () => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    resize.disconnect();
    observer.disconnect();
    build?.disconnect();
    window.removeEventListener("resize", fitTree);
    window.removeEventListener("scroll", scrollScene);
    window.removeEventListener("resize", scrollScene);
    document.removeEventListener("visibilitychange", run);
    pause.onclick = up.onclick = down.onclick = null;
  };
}
