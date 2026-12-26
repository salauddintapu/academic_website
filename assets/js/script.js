(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Dark / light theme ---------- */
  document.getElementById("themeBtn").addEventListener("click", function () {
    var cur = root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- Mobile menu ---------- */
  var nav = document.getElementById("nav");
  var menuBtn = document.getElementById("menuBtn");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  document.querySelectorAll("#navLinks a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- Active section highlight in nav ---------- */
  var navMap = {};
  document.querySelectorAll('#navLinks a[href^="#"]').forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
  var sections = Object.keys(navMap).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function updateActive() {
    var y = window.scrollY + 120, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
    Object.keys(navMap).forEach(function (id) { navMap[id].classList.toggle("active", id === current); });
  }

  /* ---------- Back-to-top button ---------- */
  var toTop = document.getElementById("toTop");
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });
  /* ---------- Scroll progress bar (under the menu) ---------- */
  var progress = document.getElementById("progress");
  function updateProgress() {
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = "scaleX(" + p + ")";
  }
  // the page length changes when news or abstracts open, a filter is used or the window resizes
  window.addEventListener("resize", updateProgress);
  if ("ResizeObserver" in window) new ResizeObserver(updateProgress).observe(document.body);

  function onScroll() {
    updateActive();
    toTop.classList.toggle("show", window.scrollY > 600);
    updateProgress();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Email button ----------
     The address is not in the page source. It is stored base64-encoded and
     reversed, and is only put together when someone clicks the button.
     To change it: base64-encode the new address, reverse the text, paste it here. */
  var emailBtn = document.getElementById("emailBtn");
  emailBtn.addEventListener("click", function () {
    var address = atob("t92YuwWah12ZAVHchRnLulGZkVXYsF2c".split("").reverse().join(""));
    var link = document.createElement("a");
    link.className = emailBtn.className;
    link.href = "mail" + "to:" + address;
    link.appendChild(emailBtn.querySelector("i"));
    link.appendChild(document.createTextNode(address));
    emailBtn.replaceWith(link);
    link.focus();
    link.click();
  });

  /* ---------- News: show older ---------- */
  var newsList = document.getElementById("newsList");
  var newsMore = document.getElementById("newsMore");
  if (!newsList.querySelector(".extra")) newsMore.hidden = true;
  newsMore.addEventListener("click", function () {
    var open = newsList.classList.toggle("open");
    newsMore.setAttribute("aria-expanded", open ? "true" : "false");
    newsMore.firstChild.nodeValue = open ? "Show less " : "Show older news ";
  });

  /* ---------- Publication filter ---------- */
  var filterBtns = document.querySelectorAll(".filter button");
  var pubs = document.querySelectorAll(".pub");
  var empty = document.getElementById("pubsEmpty");
  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      filterBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var f = b.dataset.filter, shown = 0;
      pubs.forEach(function (p) {
        var tags = (p.dataset.tags || "").split(/\s+/);
        var show = f === "all" || tags.indexOf(f) !== -1;
        p.classList.toggle("hidden", !show);
        if (show) { shown++; p.classList.add("in"); }
      });
      empty.classList.toggle("show", shown === 0);
    });
  });

  /* ---------- Abstract toggle ---------- */
  document.querySelectorAll(".abs-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var abs = b.closest(".pub").querySelector(".abstract");
      var open = abs.hidden;
      abs.hidden = !open;
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Copy BibTeX ---------- */
  document.querySelectorAll(".bib").forEach(function (b) {
    var label = b.innerHTML;
    b.addEventListener("click", function () {
      var text = b.dataset.bib;
      var done = function () {
        b.classList.add("copied");
        b.innerHTML = '<i class="fa-solid fa-check"></i>Copied';
        setTimeout(function () { b.classList.remove("copied"); b.innerHTML = label; }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Drone-swarm background (hero) ----------
     Small top-down quadcopters (with fading trails) fly a repeating
     "formation mission", like a drone light show:
       1. free flight  – every drone wanders on its own random path,
                         keeping a little space from its neighbours
       2. assemble     – each drone takes a slot and flies to it
       3. hold         – the shape hovers for a moment
       4. break        – the shape dissolves from the outside in: each drone
                         turns to face outward, lifts off and scatters; its
                         shape colour and glow fade out as it leaves
     Shapes, picked at random (never the same twice in a row): a straw hat
     (straw-yellow with a red band), nested hexagons, the flag of Bangladesh
     (which waves), a quadcopter (its rotor rings spin), a gear (which turns)
     and a neural network (links between layers, with a pulse running
     through them).
     Shapes are drawn in the open space beside the text and photo (above the
     photo, or right of it on wide screens). The number of drones is the most
     that fits every shape with no overlaps, and it is re-measured whenever
     the layout settles or the window changes size.
     The cursor is an obstacle: drones flow around it, and moving it
     through a formation scatters that part until the drones regroup. */
  var canvas = document.getElementById("swarmBg");
  var hero = document.getElementById("top");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1, colors = {}, boids = [], running = false, visible = true;
    var pointer = null, t = 0;
    var TRAIL = 10;

    // timings in frames (~60 per second)
    var FREE = 360, ASSEMBLE_MAX = 480, HOLD = 170, BREAK = 130;
    var SHAPES = ["hat", "honeycomb", "flag", "quad", "gear", "net"];
    var HOLD_X = { flag: 2.2, quad: 1.8, gear: 1.6, net: 1.6 };   // these move while holding, so they stay up longer; the flag longest
    var phase = "free", phaseT = 0, shapeIdx = Math.floor(Math.random() * SHAPES.length);

    function readColors() {
      var cs = getComputedStyle(root);
      colors.drone = cs.getPropertyValue("--graph").trim() || "#0f4c5c";
      colors.pop = cs.getPropertyValue("--pop").trim() || "#f2994a";
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureBox();
    }
    // the open areas a shape may use, measured from the live layout:
    //  - above the photo, right of the text column
    //  - right of the photo, full height (only on wide screens, where it's big)
    // each shape is drawn in whichever area lets it be largest
    var regions = [];
    function measureBox() {
      var c = canvas.getBoundingClientRect();
      var right = 0;
      hero.querySelectorAll(".eyebrow, h1, p, .chips, .links").forEach(function (el) {
        right = Math.max(right, el.getBoundingClientRect().right - c.left);
      });
      var photo = hero.querySelector(".portrait"), pr = photo ? photo.getBoundingClientRect() : null;
      var pTop = pr && pr.height ? pr.top - c.top : H * 0.3;
      var pRight = pr && pr.width ? pr.right - c.left : W;
      regions = [
        { x0: right + 30, x1: W - 30, y0: 24, y1: Math.max(140, pTop - 24) },
        { x0: pRight + 40, x1: W - 40, y0: 40, y1: H - 40 }
      ].filter(function (r) { return r.x1 - r.x0 >= 220 && r.y1 - r.y0 >= 120; });
      if (!regions.length) regions = [{ x0: W * 0.55, x1: W - 20, y0: 24, y1: Math.max(140, pTop - 24) }];   // narrow screens
    }
    // how many drones: as many as every shape can hold with at least GAP px
    // between neighbours (so no two drones overlap), within 24-60
    var GAP = 17, MAX_DRONES = 60, MIN_DRONES = 24;
    function pickCount() {
      for (var n = MAX_DRONES; n > MIN_DRONES; n--) {
        var ok = SHAPES.every(function (name) {
          var slots = layout(name, n);
          return slots.length === n && minSpacing(slots) >= GAP;   // the flag needs an exact grid
        });
        if (ok) return n;
      }
      return MIN_DRONES;
    }
    function minSpacing(slots) {
      var m = Infinity;
      for (var i = 0; i < slots.length; i++) for (var j = i + 1; j < slots.length; j++)
        m = Math.min(m, Math.hypot(slots[i].x - slots[j].x, slots[i].y - slots[j].y));
      return m;
    }
    function newDrone(x, y) {
      var a = Math.random() * Math.PI * 2;
      var b = { x: x, y: y, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5, ang: a, spd: 1.5, turn: 0, dx: 0, dy: 0, wob: 0, cruise: 1.6 + Math.random() * 1.2, trail: [], slot: null, hover: 0, glow: 0, cw: 0, tint: null };
      for (var k = 0; k < TRAIL; k++) b.trail.push({ x: x, y: y });
      return b;
    }
    function spawn() {
      var n = pickCount();
      boids = [];
      for (var i = 0; i < n; i++) boids.push(newDrone(W * (0.1 + Math.random() * 0.8), H * (0.15 + Math.random() * 0.7)));
      phase = "free"; phaseT = 0;
    }
    // the layout can settle after start-up (web fonts, the photo loading) or
    // change later (window resize, zoom): re-measure the open space, then add
    // or retire drones to match, instead of keeping the count from start-up
    var fitKey = "";
    function refit() {
      if (canvas.offsetParent === null) return;   // hidden on small screens
      resize();
      var key = [Math.round(W), Math.round(H)].concat(regions.map(function (r) {
        return [r.x0, r.x1, r.y0, r.y1].map(Math.round).join(",");
      })).join("|");
      if (key === fitKey) return;
      fitKey = key;
      var n = pickCount();
      while (boids.length < n) {
        var side = Math.random() < 0.5;   // newcomers fly in from just outside the left or right edge
        boids.push(newDrone(side ? -12 : W + 12, H * (0.2 + Math.random() * 0.6)));
      }
      if (boids.length > n) boids.length = n;
      if (phase === "assemble" || phase === "hold") assignShape(SHAPES[shapeIdx]);
      if (reduceMotion) placeStill();
      else if (!running) draw();
    }

    /* ---- shapes: each returns n points {x, y, color} in its own units;
       color is null (theme colour), "pop" (theme orange) or a fixed colour ---- */
    var STRAW = "#d9a521", BAND = "#e0303a", BD_GREEN = "#0a8f5a", BD_RED = "#f42a41";
    // spread n points evenly along a set of strokes (open or closed polylines)
    function alongStrokes(strokes, n) {
      var lens = strokes.map(function (s) {
        var pts = s.closed ? s.pts.concat([s.pts[0]]) : s.pts, L = 0;
        for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        return L;
      });
      var total = lens.reduce(function (a, b) { return a + b; }, 0), out = [], given = 0;
      strokes.forEach(function (s, si) {
        var k = si === strokes.length - 1 ? n - given : Math.max(2, Math.round(n * lens[si] / total));
        given += k;
        var pts = s.closed ? s.pts.concat([s.pts[0]]) : s.pts;
        var step = lens[si] / (s.closed ? k : Math.max(1, k - 1)), next = 0, acc = 0, made = 0;
        for (var i = 1; i < pts.length && made < k; i++) {
          var a = pts[i - 1], b = pts[i], seg = Math.hypot(b.x - a.x, b.y - a.y);
          while (next <= acc + seg + 1e-6 && made < k) {
            var f = seg ? (next - acc) / seg : 0;
            out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, color: s.color || null });
            made++; next += step;
          }
          acc += seg;
        }
        while (made < k) { var e = pts[pts.length - 1]; out.push({ x: e.x, y: e.y, color: s.color || null }); made++; }
      });
      return out;
    }
    function arc(cx, cy, rx, ry, a0, a1, steps) {
      var pts = [];
      for (var i = 0; i <= steps; i++) {
        var a = (a0 + (a1 - a0) * i / steps) * Math.PI / 180;
        pts.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
      }
      return pts;
    }
    function polygon(sides, r, rot) {
      var pts = [];
      for (var i = 0; i < sides; i++) {
        var a = rot + i * 2 * Math.PI / sides;
        pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
      }
      return pts;
    }
    function shapePoints(name, n, opt) {
      if (name === "hat") {
        // straw hat, side view: straw-yellow brim and domed crown, red band
        return alongStrokes([
          { pts: arc(0, 0, 1, 0.2, 0, 359, 90), closed: true, color: STRAW },
          { pts: arc(0, -0.2, 0.5, 0.62, 196, 344, 50), color: STRAW },
          { pts: [{ x: -0.36, y: -0.36 }, { x: 0.36, y: -0.36 }], color: BAND }
        ], n);
      }
      if (name === "honeycomb") {
        // two nested hexagons with a glowing drone in the middle
        var rest = alongStrokes([
          { pts: polygon(6, 1, 0), closed: true },
          { pts: polygon(6, 0.5, Math.PI / 6), closed: true }
        ], n - 1);
        return [{ x: 0, y: 0, color: "pop" }].concat(rest);
      }
      if (name === "flag") {
        // flag of Bangladesh (10:6, red disc of radius 2 centred 9/20 from the
        // hoist). The green field is a grid with a round hole cut out; the red
        // disc is drawn as circles (a centre drone, an inner ring, an outer
        // ring), so it reads as round rather than as a block of grid cells.
        // Search grid sizes and ring sizes for a layout that uses exactly n
        // drones with nothing too close (otherwise pickCount skips this n).
        var best = null, DX = 4.5, DY = 3;
        for (var rows = 3; rows <= 7; rows++) {
          for (var cols = Math.floor(rows * 5 / 3) - 1; cols <= Math.ceil(rows * 5 / 3) + 1; cols++) {
            var ratio = cols / rows;
            if (ratio < 1.3 || ratio > 2.1) continue;
            var fx = 10 / cols, fy = 6 / rows;
            [1.35, 1.5, 1.65].forEach(function (rOut) {
              var green = [];
              for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
                var x = (c + 0.5) * fx, y = (r + 0.5) * fy;
                if (Math.hypot(x - DX, y - DY) >= rOut + 0.55) green.push({ x: x, y: y, color: BD_GREEN });
              }
              var nRed = n - green.length;
              if (nRed < 7 || nRed > 18) return;
              [1, 0].forEach(function (centre) {
                [0, 3, 4, 5, 6].forEach(function (k1) {
                  var k2 = nRed - centre - k1;
                  if (k2 < 6) return;
                  var red = [], rIn = rOut * 0.5;
                  if (centre) red.push({ x: DX, y: DY, color: BD_RED });
                  for (var a = 0; a < k1; a++) {
                    var t1 = a * 2 * Math.PI / k1 + Math.PI / 2;
                    red.push({ x: DX + rIn * Math.cos(t1), y: DY + rIn * Math.sin(t1), color: BD_RED });
                  }
                  for (var b = 0; b < k2; b++) {
                    var t2 = b * 2 * Math.PI / k2 + Math.PI / k2;
                    red.push({ x: DX + rOut * Math.cos(t2), y: DY + rOut * Math.sin(t2), color: BD_RED });
                  }
                  var all = green.concat(red), close = Infinity;
                  for (var i = 0; i < all.length; i++) for (var j = i + 1; j < all.length; j++)
                    close = Math.min(close, Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y));
                  if (close < 0.6) return;
                  // prefer a 10:6 grid, an evenly filled disc, and about a third of the drones red
                  var score = Math.abs(ratio - 5 / 3) * 2 + Math.abs(2 * Math.PI * rOut / k2 - 0.95)
                    + (centre ? 0 : 0.6) + (k1 ? 0 : 0.4) + Math.abs(nRed / n - 0.33) * 4;
                  if (!best || score < best.score) best = { score: score, pts: all, fx: fx };
                });
              });
            });
          }
        }
        if (!best) return [];
        // u: 0 at the hoist, 1 at the fly end (the free end waves the most)
        return best.pts.map(function (p) {
          return { x: p.x, y: p.y, color: p.color, u: (p.x - best.fx / 2) / (10 - best.fx) };
        });
      }
      if (name === "quad") {
        // a quadcopter seen from above: a glowing centre drone, one drone on
        // each arm, and four rotor rings. While the shape holds, each ring's
        // drones circle their rotor (diagonal pairs spin the same way, as on
        // a real quadcopter), spinning up and down smoothly.
        var RC = 1.05, RR = 0.6, quad = [{ x: 0, y: 0, color: "pop", hub: true }];
        var rotors = [[1, 1, 1], [-1, 1, -1], [-1, -1, 1], [1, -1, -1]];   // [x sign, y sign, spin direction]
        // arm drones sit halfway between the centre and the inner edge of each rotor ring
        var armAt = (RC * Math.SQRT2 - RR) / 2 / Math.SQRT2;
        rotors.forEach(function (r) { quad.push({ x: r[0] * armAt, y: r[1] * armAt, color: null, arm: true }); });
        var ringN = n - quad.length;
        rotors.forEach(function (r, ri) {
          var k = Math.floor(ringN / 4) + (ri < ringN % 4 ? 1 : 0), rcx = r[0] * RC, rcy = r[1] * RC;
          for (var q = 0; q < k; q++) {
            var a = q * 2 * Math.PI / k + ri * 0.4;
            quad.push({ x: rcx + RR * Math.cos(a), y: rcy + RR * Math.sin(a), color: null, rot: { cx: rcx, cy: rcy, dir: r[2], spd: 0.035 } });
          }
        });
        return quad;
      }
      if (name === "gear") {
        // a gear (cog), turning slowly while it holds: an outline with rounded
        // teeth (rounded so drones spread evenly round the corners), a glowing
        // hub ring, and one drone on each spoke between hub and rim
        var TEETH = 6, SPOKES = 6, outline = [];
        for (var k = 0; k < 360; k++) {
          var th = k / 360 * 2 * Math.PI;
          var rr = 0.88 + 0.12 * Math.tanh(2.5 * Math.cos(TEETH * th)) / Math.tanh(2.5);   // 0.76 between teeth, 1 on a tooth
          outline.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
        }
        var spin = { cx: 0, cy: 0, dir: 1, spd: 0.008 }, gear = [];
        for (var sk = 0; sk < SPOKES; sk++) {
          var sa = (sk + 0.5) * 2 * Math.PI / SPOKES;
          gear.push({ x: 0.51 * Math.cos(sa), y: 0.51 * Math.sin(sa), color: null });
        }
        return gear.concat(alongStrokes([
          { pts: outline, closed: true },
          { pts: polygon(24, 0.26, 0), closed: true, color: "pop" }
        ], n - SPOKES)).map(function (p) { p.rot = spin; return p; });
      }
      if (name === "net") {
        // a neural network: columns of nodes (layers), widest in the middle,
        // with links between neighbouring layers drawn while it holds and a
        // pulse running from the input layer to the output layer
        // 4-6 layers; the hidden (middle) layers hold more nodes than the
        // input and output layers, sharing the drones out by weight
        var cols = opt || clamp(Math.round(n / 9), 4, 6), sizes = [], wsum = 0, wts = [];
        for (var c = 0; c < cols; c++) { wts.push(0.55 + 0.45 * Math.sin(Math.PI * (c + 0.5) / cols)); wsum += wts[c]; }
        var given = 0, rem = [];
        wts.forEach(function (w, ci) { var f = n * w / wsum; sizes[ci] = Math.floor(f); given += sizes[ci]; rem.push([f - sizes[ci], ci]); });
        rem.sort(function (a, b) { return b[0] - a[0]; });
        for (var e = 0; given < n; e++, given++) sizes[rem[e][1]]++;
        var net = [];
        sizes.forEach(function (sz, ci) {
          for (var r = 0; r < sz; r++) {
            net.push({ x: ci * 2.4, y: r - (sz - 1) / 2, color: ci === cols - 1 ? "pop" : null, net: ci });
          }
        });
        return net;
      }
      return [];
    }
    // scale a shape to fit the open area where it can be largest, centred there
    function layout(name, n, opt) {
      if (name === "net" && opt === undefined) {
        // the network picks how many layers to use (4-8) to suit the space:
        // more, shorter layers in a wide strip; fewer, taller ones in a tall area
        var bestL = null, bestGap = -1;
        for (var lc = 4; lc <= 8; lc++) {
          var cand = layout(name, n, lc), g = minSpacing(cand);
          if (g > bestGap) { bestGap = g; bestL = cand; }
        }
        return bestL;
      }
      var pts = shapePoints(name, n, opt);
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      pts.forEach(function (p) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
      var sc = 0, area = regions[0];
      regions.forEach(function (r) {
        var s = Math.min((r.x1 - r.x0) / ((maxX - minX) || 1), (r.y1 - r.y0) / ((maxY - minY) || 1)) * 0.92;
        if (s > sc) { sc = s; area = r; }
      });
      // keep big screens from blowing a shape up past a comfortable size
      sc = Math.min(sc, 420 / ((maxX - minX) || 1), 300 / ((maxY - minY) || 1));
      var cx = (area.x0 + area.x1) / 2, cy = (area.y0 + area.y1) / 2;
      var mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
      return pts.map(function (p) {
        var s = { x: cx + (p.x - mx) * sc, y: cy + (p.y - my) * sc, color: p.color, u: p.u, net: p.net, hub: p.hub, arm: p.arm };
        if (p.rot) {
          // spinning slots remember their centre, radius and starting angle on screen
          var rx = cx + (p.rot.cx - mx) * sc, ry = cy + (p.rot.cy - my) * sc;
          s.rot = { cx: rx, cy: ry, r: Math.hypot(s.x - rx, s.y - ry), a0: Math.atan2(s.y - ry, s.x - rx), dir: p.rot.dir, spd: p.rot.spd };
        }
        return s;
      });
    }
    // hand each drone a slot: closest drone-slot pairs first, so paths stay short
    function assignShape(name) {
      var slots = layout(name, boids.length), pairs = [];
      boids.forEach(function (b, bi) {
        slots.forEach(function (s, si) { pairs.push([(s.x - b.x) * (s.x - b.x) + (s.y - b.y) * (s.y - b.y), bi, si]); });
      });
      pairs.sort(function (a, b) { return a[0] - b[0]; });
      var usedB = [], usedS = [];
      boids.forEach(function (b) { b.slot = null; });
      pairs.forEach(function (p) {
        if (usedB[p[1]] || usedS[p[2]]) return;
        usedB[p[1]] = usedS[p[2]] = true;
        boids[p[1]].slot = slots[p[2]];
      });
    }

    /* ---- mission state machine ---- */
    function advancePhase() {
      phaseT++;
      if (phase === "free" && phaseT > FREE) {
        assignShape(SHAPES[shapeIdx]); phase = "assemble"; phaseT = 0; spinPhase = 0;
      } else if (phase === "assemble") {
        var arrived = 0;
        boids.forEach(function (b, i) { if (b.slot) { var g = slotTarget(b.slot, i); if (Math.hypot(g.x - b.x, g.y - b.y) < 6) arrived++; } });
        if (arrived >= boids.length || phaseT > ASSEMBLE_MAX) { phase = "hold"; phaseT = 0; }
      } else if (phase === "hold" && phaseT > HOLD * (HOLD_X[SHAPES[shapeIdx]] || 1)) {   // moving shapes hold longer
        // break: the shape dissolves from the outside in. Each drone picks an
        // outward heading (from the shape's centre), first turns on the spot
        // to face it, then lifts off; outer drones go first, inner ones follow
        var cx = 0, cy = 0, far = 1;
        boids.forEach(function (b) { cx += b.x / boids.length; cy += b.y / boids.length; });
        boids.forEach(function (b) { far = Math.max(far, Math.hypot(b.x - cx, b.y - cy)); });
        boids.forEach(function (b) {
          var d = Math.hypot(b.x - cx, b.y - cy) / far;
          b.breakDir = Math.atan2(b.y - cy, b.x - cx) + (Math.random() - 0.5) * 1.4;
          b.wob = (Math.random() - 0.5) * 1.2;
          b.leaveAt = 20 + Math.round((1 - d) * 45 + Math.random() * 10);   // frames
        });
        // next shape: a random one, never the same twice in a row
        var next = Math.floor(Math.random() * (SHAPES.length - 1));
        shapeIdx = next >= shapeIdx ? next + 1 : next;
        phase = "break"; phaseT = 0;
      } else if (phase === "break" && phaseT > BREAK) {
        boids.forEach(function (b) { b.slot = null; });
        phase = "free"; phaseT = 0;
      }
    }
    function wrapAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    // where a drone should be right now: its slot, plus a gentle hover wobble
    // while holding; flag slots instead ride a wave that runs from the hoist
    // to the free end, growing toward the free end like cloth in the wind
    var WAVE = 10;
    function slotTarget(s, i) {
      if (s.u !== undefined) {
        var w = t * 10 - s.u * Math.PI * 2.2, a = WAVE * (0.15 + 0.85 * s.u);   // one ripple every ~3 s
        return { x: s.x + a * 0.3 * Math.cos(w), y: s.y + a * Math.sin(w) };
      }
      if (s.rot) {
        // rotor rings and the gear: the slot circles its centre
        var ra = s.rot.a0 + s.rot.dir * s.rot.spd * spinPhase;
        return { x: s.rot.cx + s.rot.r * Math.cos(ra), y: s.rot.cy + s.rot.r * Math.sin(ra) };
      }
      if (wobAmp < 0.01) return s;
      return { x: s.x + Math.sin(t * 40 + i) * 1.2 * wobAmp, y: s.y + Math.cos(t * 33 + i * 1.7) * 1.2 * wobAmp };
    }
    var wobAmp = 0;   // hover wobble, eased in while holding and out afterwards
    var spinAmp = 0, spinPhase = 0;   // rotor / gear spin: spins up while holding, down afterwards

    /* Flight model: a drone flies along its heading. Each frame it picks a
       wanted direction and speed, then turns toward that direction with a
       limited, smoothly changing turn rate (so it banks round in an arc
       instead of snapping) and speeds up or slows down gradually. Slower
       drones turn tighter, so they ease off to make sharp turns. Close to
       its slot a drone switches to hovering: it drifts in and yaws gently
       to line up with the rest of the formation. Pushes from neighbours and
       from the cursor are sideways drift, so the heading stays smooth. */
    function step() {
      advancePhase();
      var formation = phase === "assemble" || phase === "hold";
      wobAmp += ((phase === "hold" ? 1 : 0) - wobAmp) * 0.03;
      spinAmp += ((phase === "hold" ? 1 : 0) - spinAmp) * 0.02;
      spinPhase += spinAmp;
      for (var i = 0; i < boids.length; i++) {
        var b = boids[i];
        // during a break each drone keeps its slot until its turn to leave
        if (phase === "break" && b.slot && phaseT >= b.leaveAt) b.slot = null;
        var docked = !!b.slot && (formation || phase === "break");
        // keep a little personal space from neighbours
        var sepX = 0, sepY = 0;
        var sepR = docked ? 100 : 1000;          // tighter spacing allowed while in formation
        for (var j = 0; j < boids.length; j++) {
          if (i === j) continue;
          var o = boids[j], dx = b.x - o.x, dy = b.y - o.y, d2 = dx * dx + dy * dy;
          if (d2 < sepR && d2 > 0) { sepX += dx / d2; sepY += dy / d2; }
        }

        // 1. what direction and speed does this drone want?
        var wantAng = b.ang, wantSpd = 2.6, hover = 0, hx = 0, hy = 0;
        if (docked) {
          var g = slotTarget(b.slot, i); hx = g.x; hy = g.y;
          var sx = hx - b.x, sy = hy - b.y, sd = Math.hypot(sx, sy);
          wantAng = Math.atan2(sy, sx);
          // arrive: slow down near the slot, and slow down to turn tightly when the slot is off to the side
          var off = Math.abs(wrapAngle(wantAng - b.ang));
          wantSpd = Math.min(3.4, sd * 0.045) * Math.max(0.2, (1 + Math.cos(off)) / 2);
          hover = clamp(1 - (sd - 4) / 30, 0, 1);  // 0 = flying, 1 = hovering on the slot (no orbiting it)
        } else {
          // free flight (and the scatter after a break): every drone flies on
          // its own. Its wanted heading drifts randomly left and right; near
          // the edge of the hero it slows down and banks back inward, early
          // enough that its turning circle keeps it inside.
          var scatter = phase === "break" && b.breakDir !== undefined;
          b.wob = clamp(b.wob + (Math.random() - 0.5) * 0.12, -0.9, 0.9);
          var base = scatter ? b.breakDir : b.ang + b.wob;
          var fx = Math.cos(base), fy = Math.sin(base), m = 130, wall = 0;
          if (b.x < m) { wall = Math.max(wall, (m - b.x) / m); fx += wall * 3; }
          else if (b.x > W - m) { wall = Math.max(wall, (b.x - (W - m)) / m); fx -= wall * 3; }
          if (b.y < m) { var wy = (m - b.y) / m; wall = Math.max(wall, wy); fy += wy * 3; }
          else if (b.y > H - m) { var wy2 = (b.y - (H - m)) / m; wall = Math.max(wall, wy2); fy -= wy2 * 3; }
          wantAng = Math.atan2(fy, fx);
          wantSpd = (scatter ? b.cruise + 0.8 : b.cruise) * (1 - 0.55 * clamp(wall, 0, 1));
          if (wall > 0.3) b.wob *= 0.9;     // stop wandering while turning away from an edge
        }
        // while hovering, yaw slowly to face right with the rest of the formation;
        // when the shape is breaking, yaw toward the way out before lifting off
        if (hover > 0.5) wantAng = phase === "break" ? b.breakDir : 0;
        b.hover = hover;

        // 2. turn toward it with a limited turn rate that itself changes smoothly
        var radius = 22 + 16 * b.spd;                          // px; slower = tighter turns
        var maxTurn = Math.min(0.09, Math.max(b.spd, 0.6) / radius);
        if (hover > 0.5) maxTurn = phase === "break" ? 0.06 : 0.03;
        var wantTurn = clamp(wrapAngle(wantAng - b.ang) * 0.12, -maxTurn, maxTurn);
        b.turn += clamp(wantTurn - b.turn, -0.006, 0.006);   // ease in and out of the bank
        b.ang = wrapAngle(b.ang + b.turn);

        // 3. speed up or slow down gradually
        var minSpd = docked ? 0 : 1.2;
        b.spd += clamp(Math.max(minSpd, wantSpd) - b.spd, -0.07, 0.045);

        // 4. sideways drift: spacing from neighbours and dodging the cursor
        // (the push builds up a little each frame, never in one jump)
        // (slots are spaced apart, so a drone settling on its slot ignores its neighbours)
        var pushX = sepX * 1.2 * (1 - hover), pushY = sepY * 1.2 * (1 - hover), cap = 1.4;
        if (pointer) {
          var px = b.x - pointer.x, py = b.y - pointer.y, pd = Math.hypot(px, py);
          if (pd < 110 && pd > 0) {
            var k = (110 - pd) / 110;
            pushX += (px / pd * 0.55 - py / pd * 0.15) * k; pushY += (py / pd * 0.55 + px / pd * 0.15) * k;
            cap = 3;
          }
        }
        var pm = Math.hypot(pushX, pushY);
        if (pm > 0.12) { pushX = pushX / pm * 0.12; pushY = pushY / pm * 0.12; }
        b.dx = b.dx * 0.92 + pushX; b.dy = b.dy * 0.92 + pushY;
        var dm = Math.hypot(b.dx, b.dy);
        if (dm > cap) { b.dx = b.dx / dm * cap; b.dy = b.dy / dm * cap; }

        // 5. move: fly along the heading, blending into a gentle settle on the slot when hovering
        var fvx = Math.cos(b.ang) * b.spd * (1 - hover), fvy = Math.sin(b.ang) * b.spd * (1 - hover);
        // (spinning slots move, so drones hold on to them a little tighter)
        var grip = b.slot && b.slot.rot ? 0.18 : 0.08;
        if (hover > 0) { fvx += (hx - b.x) * grip * hover; fvy += (hy - b.y) * grip * hover; }
        b.vx = fvx + b.dx; b.vy = fvy + b.dy;
        b.x += b.vx * introEase; b.y += b.vy * introEase;   // eased in at start-up
        b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > TRAIL) b.trail.shift();
      }
    }
    // colours as [r, g, b], so a drone can fade smoothly from one to another
    var probe = document.createElement("canvas").getContext("2d"), rgbCache = {};
    function toRGB(c) {
      if (rgbCache[c]) return rgbCache[c];
      probe.fillStyle = "#000"; probe.fillStyle = c;
      var s = probe.fillStyle, out;
      if (s.charAt(0) === "#") out = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
      else { var m = s.match(/[\d.]+/g) || [0, 0, 0]; out = [+m[0], +m[1], +m[2]]; }
      return (rgbCache[c] = out);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      // per-drone easing: tint (the shape's colour) fades in while a drone has
      // a slot and fades out after it leaves; glow (brighter body, bigger LED,
      // no trail) fades in as it settles on its slot and out as it lifts off
      var base = toRGB(colors.drone);
      boids.forEach(function (b) {
        var sc = b.slot ? b.slot.color : null;
        if (sc) b.tint = toRGB(sc === "pop" ? colors.pop : sc);
        b.cw += ((sc ? 1 : 0) - b.cw) * 0.04;
        b.glow += ((b.slot && b.hover > 0.5 ? 1 : 0) - b.glow) * 0.05;
      });
      // neural-network links: drawn between drones in neighbouring layers once
      // they have settled (so they fade in and out with the glow), with a
      // brightness pulse that travels from the input layer to the output
      var nodes = boids.filter(function (b) { return b.slot && b.slot.net !== undefined && b.glow > 0.05; });
      if (nodes.length) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = colors.drone;
        nodes.forEach(function (a) {
          var pulse = 0.55 + 0.45 * Math.sin(t * 25 - a.slot.net * 1.3);
          nodes.forEach(function (c) {
            if (c.slot.net !== a.slot.net + 1) return;
            ctx.globalAlpha = 0.22 * a.glow * c.glow * pulse;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
          });
        });
      }
      // quadcopter frame: faint arms from the body drone, through each arm
      // drone, to the edge of its rotor ring (fades in and out with the glow)
      var hubD = null, armD = [];
      boids.forEach(function (b) { if (b.slot && b.slot.hub) hubD = b; else if (b.slot && b.slot.arm) armD.push(b); });
      if (hubD && hubD.glow > 0.05) {
        ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.strokeStyle = colors.drone;
        armD.forEach(function (a) {
          ctx.globalAlpha = 0.3 * hubD.glow * a.glow;
          ctx.beginPath(); ctx.moveTo(hubD.x, hubD.y); ctx.lineTo(2 * a.x - hubD.x, 2 * a.y - hubD.y); ctx.stroke();
        });
      }
      // trails (fade out while hovering in formation)
      ctx.lineCap = "round";
      ctx.strokeStyle = colors.drone;
      for (var i = 0; i < boids.length; i++) {
        var tr = boids[i].trail;
        for (var k = 1; k < tr.length; k++) {
          ctx.globalAlpha = 0.18 * k / tr.length * (1 - boids[i].glow);
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(tr[k - 1].x, tr[k - 1].y); ctx.lineTo(tr[k].x, tr[k].y); ctx.stroke();
        }
      }
      // drones: top-down quadcopters (X-frame, four spinning rotors, front LED)
      var spin = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 45;
      for (var m = 0; m < boids.length; m++) {
        var b = boids[m];
        var tint = b.tint || base, w = b.tint ? b.cw : 0;
        var col = "rgb(" + Math.round(base[0] + (tint[0] - base[0]) * w) + "," +
          Math.round(base[1] + (tint[1] - base[1]) * w) + "," + Math.round(base[2] + (tint[2] - base[2]) * w) + ")";
        var s = 1;                                  // every drone is the same size
        var arm = 6 * s, rr = 3.1 * s;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
        ctx.globalAlpha = 0.7 + 0.25 * Math.max(b.glow, w);
        ctx.strokeStyle = col; ctx.fillStyle = col;
        ctx.lineWidth = 1.4 * s;
        ctx.beginPath();
        ctx.moveTo(-arm * 0.707, -arm * 0.707); ctx.lineTo(arm * 0.707, arm * 0.707);
        ctx.moveTo(-arm * 0.707, arm * 0.707); ctx.lineTo(arm * 0.707, -arm * 0.707);
        ctx.stroke();
        for (var q = 0; q < 4; q++) {
          var qa = Math.PI / 4 + q * Math.PI / 2;
          var rx = Math.cos(qa) * arm, ry = Math.sin(qa) * arm;
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
          var ba = (q % 2 ? spin : -spin) + m;
          var bx = Math.cos(ba) * rr * 0.85, by = Math.sin(ba) * rr * 0.85;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(rx - bx, ry - by); ctx.lineTo(rx + bx, ry + by); ctx.stroke();
        }
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-2.6 * s, -2.6 * s, 5.2 * s, 5.2 * s, 1.4 * s);
        else ctx.rect(-2.6 * s, -2.6 * s, 5.2 * s, 5.2 * s);
        ctx.fill();
        // front LED, brighter and larger while holding a formation
        ctx.globalAlpha = 0.95; ctx.fillStyle = colors.pop;
        ctx.beginPath(); ctx.arc(3.6 * s, 0, (1.1 + 0.5 * b.glow) * s, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    // exactly one animation loop at a time: the queued frame is remembered
    // and cancelled on pause. (A hidden tab freezes queued frames, so without
    // the cancel an old frame would wake up next to the new one on return and
    // run a second loop, doubling the drones' speed.)
    var rafId = 0;
    // start-up: over the first ~2.5 s the swarm fades in and the drones pick
    // up speed from a hover, on an ease-in-out curve, so nothing pops or jolts
    var intro = 0, introEase = 0, INTRO_FRAMES = 150;
    canvas.style.opacity = "0";
    function frame() {
      rafId = 0;
      if (!running) return;
      if (intro < 1) {
        intro = Math.min(1, intro + 1 / INTRO_FRAMES);
        introEase = intro * intro * (3 - 2 * intro);
        canvas.style.opacity = String(introEase);
      }
      t += 0.0035;
      step(); draw();
      rafId = requestAnimationFrame(frame);
    }
    function setRunning(on) {
      var want = on && !reduceMotion && canvas.offsetParent !== null;
      if (want && !running) { running = true; if (!rafId) rafId = requestAnimationFrame(frame); }
      else if (!want) { running = false; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
    }

    readColors(); resize(); spawn();
    // no motion: show the drones already holding a formation
    function placeStill() {
      assignShape(SHAPES[shapeIdx]); phase = "hold"; phaseT = 60;
      boids.forEach(function (b) { b.x = b.slot.x; b.y = b.slot.y; b.ang = 0; b.hover = b.glow = b.cw = 1; b.trail = [{ x: b.x, y: b.y }]; });
      intro = introEase = 1; canvas.style.opacity = "1";   // no start-up fade without motion
      draw();
    }
    if (reduceMotion) placeStill();
    setRunning(true);

    // re-fit whenever the layout settles or changes (debounced)
    var rt;
    function refitSoon() {
      clearTimeout(rt);
      rt = setTimeout(function () { refit(); setRunning(visible && !document.hidden); }, 150);
    }
    window.addEventListener("load", refitSoon);
    window.addEventListener("resize", refitSoon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refitSoon);
    if ("ResizeObserver" in window) new ResizeObserver(refitSoon).observe(hero);

    // the cursor acts as an obstacle while it is over the hero
    hero.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    hero.addEventListener("pointerleave", function () { pointer = null; });

    // keep colours in step with the theme
    new MutationObserver(function () { readColors(); if (!running) draw(); })
      .observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { readColors(); });

    // pause when the hero is off-screen or the tab is hidden
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRunning(visible && !document.hidden); })
        .observe(hero);
    }
    document.addEventListener("visibilitychange", function () { setRunning(visible && !document.hidden); });
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
