/* Small QR code generator (byte mode, error correction M, versions 1 to 10). No dependencies.
   QR.svg(text, {scale, margin, fg, bg}) returns an SVG string; QR.matrix(text) returns {size, get(x,y)}. */
(function (root) {
  'use strict';
  var EC = [null,
    { e: 10, b: [[1, 16]] }, { e: 16, b: [[1, 28]] }, { e: 26, b: [[1, 44]] }, { e: 18, b: [[2, 32]] }, { e: 24, b: [[2, 43]] },
    { e: 16, b: [[4, 27]] }, { e: 18, b: [[4, 31]] }, { e: 22, b: [[2, 38], [2, 39]] }, { e: 22, b: [[3, 36], [2, 37]] }, { e: 26, b: [[4, 43], [1, 44]] }];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var EXP = [], LOG = [];
  (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rs(data, n) {
    var g = [1], i, j;
    for (i = 0; i < n; i++) { var ng = new Array(g.length + 1).fill(0); for (j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; }
    var r = new Array(n).fill(0);
    data.forEach(function (d) { var f = d ^ r[0]; r.shift(); r.push(0); for (var k = 0; k < n; k++) r[k] ^= mul(g[k + 1], f); });
    return r;
  }
  function utf8(s) { return Array.prototype.slice.call(unescape(encodeURIComponent(s))).map(function (c) { return c.charCodeAt(0); }); }
  function dataCW(v) { return EC[v].b.reduce(function (a, g) { return a + g[0] * g[1]; }, 0); }
  function encode(text) {
    var data = utf8(text), v;
    for (v = 1; v <= 10; v++) { if (4 + (v < 10 ? 8 : 16) + data.length * 8 <= dataCW(v) * 8) break; }
    if (v > 10) throw new Error('Text too long for this QR code');
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(function (b) { put(b, 8); });
    var cap = dataCW(v) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var cw = [], i, j;
    for (i = 0; i < bits.length; i += 8) { var x = 0; for (j = 0; j < 8; j++) x = (x << 1) | bits[i + j]; cw.push(x); }
    var info = EC[v], blocks = [], p = 0;
    info.b.forEach(function (g) { for (var k = 0; k < g[0]; k++) { blocks.push(cw.slice(p, p + g[1])); p += g[1]; } });
    var eccs = blocks.map(function (b) { return rs(b, info.e); }), out = [], maxd = 0;
    blocks.forEach(function (b) { if (b.length > maxd) maxd = b.length; });
    for (i = 0; i < maxd; i++) blocks.forEach(function (b) { if (i < b.length) out.push(b[i]); });
    for (i = 0; i < info.e; i++) eccs.forEach(function (e) { out.push(e[i]); });
    return { v: v, cw: out };
  }
  var MASK = [
    function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x, y) { return x % 3 === 0; },
    function (x, y) { return (x + y) % 3 === 0; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
    function (x, y) { return (x * y) % 2 + (x * y) % 3 === 0; }, function (x, y) { return ((x * y) % 2 + (x * y) % 3) % 2 === 0; },
    function (x, y) { return ((x + y) % 2 + (x * y) % 3) % 2 === 0; }];
  function build(text) {
    var enc = encode(text), v = enc.v, n = 17 + 4 * v, mod = [], fn = [], x, y, i, j;
    for (y = 0; y < n; y++) { mod.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    function set(x, y, val) { if (x >= 0 && y >= 0 && x < n && y < n) { mod[y][x] = !!val; fn[y][x] = true; } }
    function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } }
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    var al = ALIGN[v];
    for (i = 0; i < al.length; i++) for (j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    for (i = 0; i < n; i++) { if (!fn[6][i]) set(i, 6, i % 2 === 0); if (!fn[i][6]) set(6, i, i % 2 === 0); }
    if (v >= 7) {
      var rem = v; for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      var vb = (v << 12) | rem;
      for (i = 0; i < 18; i++) { var bit = (vb >>> i) & 1, a = n - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, bit); set(b, a, bit); }
    }
    function format(mask) {
      var data = mask, rem = data; for (var k = 0; k < 10; k++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412;
      function g(k) { return (bits >>> k) & 1; }
      for (k = 0; k <= 5; k++) set(8, k, g(k));
      set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (k = 9; k < 15; k++) set(14 - k, 8, g(k));
      for (k = 0; k < 8; k++) set(n - 1 - k, 8, g(k));
      for (k = 8; k < 15; k++) set(8, n - 15 + k, g(k));
      set(8, n - 8, true);
    }
    format(0);
    var cw = enc.cw, idx = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (j = 0; j < 2; j++) {
        x = right - j; var up = ((right + 1) & 2) === 0; y = up ? n - 1 - vert : vert;
        if (!fn[y][x] && idx < cw.length * 8) { mod[y][x] = ((cw[idx >>> 3] >>> (7 - (idx & 7))) & 1) === 1; idx++; }
      }
    }
    var best = null, bestScore = 1e9;
    for (var m = 0; m < 8; m++) {
      var base = mod.map(function (r) { return r.slice(); });
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (!fn[y][x] && MASK[m](x, y)) mod[y][x] = !mod[y][x];
      format(m);
      var sc = penalty(mod, n);
      if (sc < bestScore) { bestScore = sc; best = mod.map(function (r) { return r.slice(); }); }
      mod = base;
    }
    return { size: n, get: function (x, y) { return best[y][x]; } };
  }
  function penalty(mod, n) {
    var s = 0, x, y, run, dark = 0;
    for (var pass = 0; pass < 2; pass++) for (y = 0; y < n; y++) {
      run = 1;
      for (x = 1; x < n; x++) {
        var a = pass ? mod[x][y] : mod[y][x], b = pass ? mod[x - 1][y] : mod[y][x - 1];
        if (a === b) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1;
      }
    }
    for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) s += 3; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (mod[y][x]) dark++;
    s += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return s;
  }
  function svg(text, o) {
    o = o || {}; var q = build(text), m = o.margin == null ? 4 : o.margin, sc = o.scale || 1, size = q.size + m * 2, d = '', x, y;
    for (y = 0; y < q.size; y++) for (x = 0; x < q.size; x++) if (q.get(x, y)) d += 'M' + (x + m) + ' ' + (y + m) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + size * sc + '" height="' + size * sc + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="' + size + '" height="' + size + '" fill="' + (o.bg || '#fff') + '"/><path d="' + d + '" fill="' + (o.fg || '#000') + '"/></svg>';
  }
  root.QR = { svg: svg, matrix: build };
})(typeof window !== 'undefined' ? window : globalThis);
