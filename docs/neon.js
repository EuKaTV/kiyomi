// Le contour lumineux de Kiyomi, avec ses propres chiffres : neuf anneaux autour du trait, des couleurs qui font le tour, et une lueur qui respire.
const MARGE = 36, TAU = Math.PI * 2;
function contour(x, y, w, h, rond) {
  rond = Math.max(.5, Math.min(rond, w / 2, h / 2)); const a = x + rond, b = y + rond, c = x + w - rond, d = y + h - rond, coins = [[c, b, -TAU / 4], [c, d, 0], [a, d, TAU / 4], [a, b, TAU / 2]], l = [];
  coins.forEach(([ox, oy, t], i) => {
    for (let k = 0; k <= 14; k++) { const e = t + k / 14 * TAU / 4, dx = Math.cos(e), dy = Math.sin(e); l.push([ox + dx * rond, oy + dy * rond, dx, dy]); }
    const e = t + TAU / 4, dx = Math.cos(e), dy = Math.sin(e), o = coins[(i + 1) % 4], x0 = ox + dx * rond, y0 = oy + dy * rond, x1 = o[0] + dx * rond, y1 = o[1] + dy * rond, n = Math.hypot(x1 - x0, y1 - y0) / 14 | 0;
    for (let k = 1; k < n; k++) l.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, dx, dy]);
  });
  const long = [0]; for (let i = 0; i < l.length; i++) { const q = l[(i + 1) % l.length]; long.push(long[i] + Math.hypot(q[0] - l[i][0], q[1] - l[i][1])); }
  const t = Math.max(1, long[l.length]), r = l.map((p, i) => [...p, long[i] / t]); r.push([...l[0], 1]); return r;
}
/// Sans carte graphique : le même contour, en plus simple.
function simple(toile) {
  const x = toile.getContext('2d');
  return {
    marge: MARGE,
    dessiner(w, h, rond, pal, halo, sombre, tourne, t, ppp) {
      const W = w + MARGE * 2, H = h + MARGE * 2; if (toile.width != Math.round(W * ppp) || toile.height != Math.round(H * ppp)) { toile.width = Math.round(W * ppp); toile.height = Math.round(H * ppp); toile.style.cssText = `position:absolute;pointer-events:none;left:${-MARGE}px;top:${-MARGE}px;width:${W}px;height:${H}px`; }
      x.setTransform(ppp, 0, 0, ppp, 0, 0); x.clearRect(0, 0, W, H); const g = x.createConicGradient(tourne ? t * .16 * TAU % TAU : 0, W / 2, H / 2); [...pal, pal[0]].forEach((c, i) => g.addColorStop(i / pal.length, `rgb(${c.map(v => v * 255 | 0)})`)); x.strokeStyle = g;
      for (const [l, a] of [[16, .07], [9, .13], [5, .22]]) { x.globalAlpha = a * halo / 60; x.lineWidth = l; x.beginPath(); x.roundRect(MARGE - l / 2, MARGE - l / 2, w + l, h + l, rond + l / 2); x.stroke(); } x.globalAlpha = 1; x.lineWidth = 2; x.beginPath(); x.roundRect(MARGE, MARGE, w, h, rond); x.stroke();
    },
    effacer() { x.clearRect(0, 0, 1e4, 1e4); }, fermer() { }
  };
}
export function neon(toile) {
  const gl = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return simple(toile);
  const s = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, s(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec4 c;uniform vec2 t;varying vec4 v;void main(){v=c;gl_Position=vec4(p.x/t.x*2.-1.,1.-p.y/t.y*2.,0,1);}')); gl.attachShader(p, s(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}')); gl.linkProgram(p); gl.useProgram(p);
  const B = gl.createBuffer(), I = gl.createBuffer(), ap = gl.getAttribLocation(p, 'p'), ac = gl.getAttribLocation(p, 'c'), ut = gl.getUniformLocation(p, 't'); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, I); gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(ac); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(ac, 4, gl.FLOAT, false, 24, 8); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let cle = '', l = [], v = null, n = 0;
  return {
    marge: MARGE,
    /// `w`, `h`, `rond` : la barre, en points. `pal` : ses couleurs. `halo` : la lueur, de 0 à 100.
    dessiner(w, h, rond, pal, halo, sombre, tourne, t, ppp) {
      const W = w + MARGE * 2, H = h + MARGE * 2, k = [w, h, rond, ppp].join();
      if (k != cle) { cle = k; toile.width = Math.round(W * ppp); toile.height = Math.round(H * ppp); toile.style.cssText = `position:absolute;pointer-events:none;left:${-MARGE}px;top:${-MARGE}px;width:${W}px;height:${H}px`; gl.viewport(0, 0, toile.width, toile.height); l = contour(MARGE, MARGE, w, h, rond); v = new Float32Array(l.length * 54); const ix = []; for (let i = 0; i < l.length - 1; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; ix.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); } n = ix.length; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.uniform2f(ut, W, H); }
      const hh = halo / 100, A = [[-10, 0], [-1.6, .2 * hh], [-1, 1], [.9, 1], [1.6, .62 * hh], [5, .34 * hh], [11, .14 * hh], [20, .04 * hh], [MARGE - 2, 0]], m = x => x - Math.floor(x), t1 = tourne ? m(t * .16) : 0, t2 = m(t * .27); let q = 0;
      for (const [x, y, dx, dy, av] of l) {
        const s = m(av - t1) * pal.length, a = pal[s | 0], b = pal[((s | 0) + 1) % pal.length], f = s % 1, w_ = tourne ? (.5 + .5 * Math.cos(TAU * (av - t2))) ** 2 : .6;
        for (let i = 0; i < 9; i++) { const d = Math.max(A[i][0], 1 - rond), co = i == 2 || i == 3, al = Math.min(1, A[i][1] * (co ? .72 + .28 * w_ : .42 + .72 * w_) * (sombre || co ? 1 : .8)); v[q++] = x + dx * d; v[q++] = y + dy * d; for (let c = 0; c < 3; c++) { let u = a[c] + (b[c] - a[c]) * f; if (co && sombre) u += (1 - u) * .22 * w_; v[q++] = u * al; } v[q++] = al; }
      }
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
    },
    effacer() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    fermer() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
