(function(){
  var pool = [], depot = null, order = [], res = [];
  var $ = function (i) { return document.getElementById(i); };

  function rng(s) {
    return function () {
      s |= 0;
      s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function sample() {
    var r = rng(7);
    depot = [12.97, 77.59];
    pool = [];
    for (var i = 0; i < 12; i++) pool.push([12.85 + r() * .25, 77.45 + r() * .3]);
    shuffle();
  }

  function shuffle() {
    var r = rng(Math.floor(Math.random() * 1e9));
    order = pool.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
  }

  function hav(a, b) {
    var R = 6371, d = Math.PI / 180,
        x = (b[0] - a[0] * d,
        Y = (B[1] - A[1] * d;
    var h = Math.sin(x / 2) * Math.sin(x / 2) +
            Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(y / 2) * Math.sin(y / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function matrix(n) {
    var p = [depot];
    for (var i = 0; i < n; i++) p.push(pool[order[i]]);
    var D = [];
    for (var i = 0; i <= n; i++) {
      D.push([]);
      for (var j = 0; j <= n; j++) D[i].push(hav(p[i], p[j]));
    }
    return D;
  }

   function fact(n) {
    var f = 1;
    for (var i = 2; i <= n; i++) f *= i;
    return f;
  } 

   function cost(D, a, n) {
    var c = D[0][a[0]];
    for (var i = 0; i < n - 1; i++) c += D[a[i]][a[i + 1]];
    return c + D[a[n - 1]][0];
  }

   function iter(D, n) {
    var a = [], c = [], i, t;
    for (i = 0; i < n; i++) {
      a.push(i + 1);
      c.push(0);
    }

    var best = cost(D, a, n), ba = a.slice();
    i = 0;
    while (i < n) {
      if (c[i] < i) {
        if (i % 2 === 0) {
          t = a[0]; a[0] = a[i]; a[i] = t;
        } else {
          t = a[c[i]]; a[c[i]] = a[i]; a[i] = t;
        }
        var v = cost(D, a, n);
        if (v < best) { best = v; ba = a.slice(); }
        c[i]++;
        i = 0;
      } else {
        c[i] = 0;
        i++;
      }
    }
    return { d: best, p: ba };
  }

  function rec(D, n) {
    var a = [], i;
    for (i = 0; i < n; i++) a.push(i + 1);
    var best = Infinity, ba = null;

  function go(k) {
      if (k === n) {
        var v = cost(D, a, n);
        if (v < best) { best = v; ba = a.slice(); }
        return;
      }
      for (var i = k; i < n; i++) {
        var t = a[k]; a[k] = a[i]; a[i] = t;
        go(k + 1);
        t = a[k]; a[k] = a[i]; a[i] = t;
      }
    }

    go(0);
    return { d: best, p: ba };
  }

  function time(fn, D, n) {
    var reps = n <= 7 ? 5 : 1, ts = [], r;
    for (var k = 0; k < reps; k++) {
      var s = performance.now();
      r = fn(D, n);
      ts.push(performance.now() - s);
    }
    ts.sort(function (a, b) { return a - b; });
    return { t: ts[Math.floor(ts.length / 2)], r: r };
  }

  function fmt(x) {
    return x < 10 ? x.toFixed(3) : x < 1000 ? x.toFixed(1) : x.toFixed(0);
  }

  function render() {
    var tb = $("tbl").querySelector("tbody");
    tb.innerHTML = "";
    res.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + r.n + "</td>" +
        "<td>" + r.f.toLocaleString("id-ID") + "</td>" +
        "<td class='it'>" + (r.ti == null ? "-" : fmt(r.ti)) + "</td>" +
        "<td class='rc'>" + (r.tr == null ? "-" : fmt(r.tr)) + "</td>" +
        "<td>" + (r.di == null ? "-" : r.di.toFixed(2)) + "</td>" +
        "<td>" + (r.dr == null ? "-" : r.dr.toFixed(2)) + "</td>";
      tb.appendChild(tr);
    });
    var l = res[res.length - 1];
    if (l) {
      var p = (l.pi || l.pr);
      $("best").textContent =
        "Rute terpendek untuk n = " + l.n + ": Depot → " +
        p.map(function (x) { return "T" + x; }).join(" → ") +
        " → Depot, total " + (l.di != null ? l.di : l.dr).toFixed(2) + " km.";
    }
    draw();
  }

  function draw() {
    var cv = $("cv"),
        dpr = window.devicePixelRatio || 1,
        w = cv.clientWidth,
        h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    var g = cv.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    var cs = getComputedStyle(document.documentElement),
        ink = cs.getPropertyValue("--mut").trim(),
        line = cs.getPropertyValue("--line").trim(),
        ci = cs.getPropertyValue("--it").trim(),
        cr = cs.getPropertyValue("--rc").trim();
    g.clearRect(0, 0, w, h);
    g.font = "12px sans-serif";
    var L = 56, R = 14, T = 12, B = 34, lg = $("log").checked;

    if (!res.length) {
      g.fillStyle = ink;
      g.fillText("Jalankan benchmark untuk melihat grafik.", L, h / 2);
      return;
    }

    var vals = [];
    res.forEach(function (r) {
      if (r.ti != null) vals.push(r.ti);
      if (r.tr != null) vals.push(r.tr);
    });
    var mx = Math.max.apply(null, vals),
        mn = Math.max(Math.min.apply(null, vals), 1e-3);

    function Y(v) {
      var f = lg
        ? (Math.log(Math.max(v, 1e-3)) - Math.log(mn)) / ((Math.log(mx) - Math.log(mn)) || 1)
        : v / (mx || 1);
      return h - B - f * (h - B - T);
    }

    var n0 = res[0].n, n1 = res[res.length - 1].n;

    function X(n) {
      return res.length === 1 ? L + (w - L - R) / 2 : L + (n - n0) / (n1 - n0) * (w - L - R);
    }

    for (var k = 0; k <= 4; k++) {
      var f = k / 4,
          y = h - B - f * (h - B - T),
          v = lg ? Math.exp(Math.log(mn) + f * (Math.log(mx) - Math.log(mn))) : f * mx;
      g.strokeStyle = line;
      g.beginPath();
      g.moveTo(L, y);
      g.lineTo(w - R, y);
      g.stroke();
      g.fillStyle = ink;
      g.textAlign = "right";
      g.fillText(fmt(v), L - 6, y + 4);
    }

    g.textAlign = "center";
    res.forEach(function (r) {
      g.fillStyle = ink;
      g.fillText(r.n, X(r.n), h - B + 16);
    });
    g.fillText("ukuran input n (titik tujuan)", (L + w - R) / 2, h - 4);

    function ln(key, col) {
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 2.5;
      g.beginPath();
      var s = false;
      res.forEach(function (r) {
        if (r[key] == null) return;
        var x = X(r.n), y = Y(r[key]);
        if (!s) { g.moveTo(x, y); s = true; }
        else g.lineTo(x, y);
      });
      g.stroke();
      res.forEach(function (r) {
        if (r[key] == null) return;
        g.beginPath();
        g.arc(X(r.n), Y(r[key]), 3.5, 0, 7);
        g.fill();
      });
    }

    ln("ti", ci);
    ln("tr", cr);
    g.lineWidth = 1;
  }

  function run() {
    var n = Math.max(4, Math.min(10, parseInt($("n").value) || 8)),
        a = $("algo").value,
        m = $("mode").value;
    $("n").value = n;

    var sizes = [];
    if (m === "single") sizes = [n];
    else for (var i = 4; i <= n; i++) sizes.push(i);

    res = [];
    render();
    var b = $("run");
    b.disabled = true;
    var idx = 0;

    (function step() {
      if (idx >= sizes.length) { b.disabled = false; return; }
      var s = sizes[idx++];
      setTimeout(function () {
        var D = matrix(s), o = { n: s, f: fact(s) };
        if (a !== "rc") {
          var x = time(iter, D, s);
          o.ti = x.t; o.di = x.r.d; o.pi = x.r.p;
        }
        if (a !== "it") {
          var y = time(rec, D, s);
          o.tr = y.t; o.dr = y.r.d; o.pr = y.r.p;
        }
        res.push(o);
        render();
        step();
      }, 30);
    })();
  }

  function parseCSV(t) {
    var ls = t.split(/\r?\n/),
        h = ls[0].split(",").map(function (s) { return s.trim(); });
    var a = h.indexOf("Drop_Latitude"),
        b = h.indexOf("Drop_Longitude"),
        c = h.indexOf("Store_Latitude"),
        d = h.indexOf("Store_Longitude");
    if (a < 0 || b < 0 || c < 0 || d < 0)
      throw new Error("Kolom Drop_Latitude/Drop_Longitude/Store_Latitude/Store_Longitude tidak ditemukan.");

    var seen = {}, out = [], st = null, bad = 0;
    for (var i = 1; i < ls.length && out.length < 500; i++) {
      var p = ls[i].split(",");
      var la = parseFloat(p[a]), lo = parseFloat(p[b]),
          sa = parseFloat(p[c]), so = parseFloat(p[d]);
      if (!la || !lo || !sa || !so || isNaN(la) || isNaN(lo)) { bad++; continue; }
      if (!st) st = [sa, so];
      var k = la.toFixed(4) + "," + lo.toFixed(4);
      if (seen[k]) continue;
      seen[k] = 1;
      if (Math.abs(la - st[0]) < 1 && Math.abs(lo - st[1]) < 1) out.push([la, lo]);
    }
    if (out.length < 10) throw new Error("Titik valid kurang dari 10.");
    return { depot: st, pts: out, bad: bad };
  }

  $("csv").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = parseCSV(r.result);
        depot = d.depot;
        pool = d.pts;
        shuffle();
        res = [];
        render();
        $("status").textContent =
          "Dataset dimuat: depot dari Store_Latitude/Longitude baris valid pertama, " +
          pool.length + " titik Drop unik dalam radius 1° dari depot (koordinat 0 dibuang).";
      } catch (err) {
        $("status").textContent = "Gagal memuat: " + err.message;
      }
    };
    r.readAsText(f);
  });

  $("shuffle").onclick = function () { shuffle(); res = []; render(); };
  $("run").onclick = run;
  $("log").onchange = draw;
  window.addEventListener("resize", draw);

  sample();
  render();
})();

    
   
