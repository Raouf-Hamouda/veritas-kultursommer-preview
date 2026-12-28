/* The things of the shop as real shapes. A shape comes from data/things: its points, and for every point nine numbers that say how much light reaches it from all around, with the shadows of the thing on itself.
   So the thing can be turned, and the light stays where it is in the room. The camera and the lamps are those of the pictures, so shape and picture lie exactly on one another.
   V.solid.open() makes ready; V.solid.view(canvas-less) draws into the one canvas it owns. Nothing is drawn while nothing moves. */
(() => {
  const V = window.VAC,
    { clamp, lerp } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI;
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in vec2 u; layout(location=3) in vec4 a; layout(location=4) in vec4 b;
uniform mat4 VP; uniform mat3 M; uniform vec3 mid, off, lo, sz; uniform vec4 um; uniform vec3 K[9], W[9]; uniform float tm; uniform vec4 bend; uniform vec4 fall;
out vec3 P, N, E, O; out vec2 U; out float ao;
void main(){ vec3 q = lo + sz * p.xyz, m = n.xyz; U = um.xy + um.zw * u; O = q; q -= mid;
  if (bend.z != 0.) { float k = bend.z * (q.x < 0. ? -1. : 1.), x = q.x, s = sin(k * x), c = cos(k * x), h = sin(k * x * .5); vec3 r = vec3(s / k, 2. * h * h / k, q.z); r.x += -s * q.y; r.y += c * q.y; q = r; m = vec3(c * m.x - s * m.y, s * m.x + c * m.y, m.z); }
  float t = bend.x * max(0., q.z - bend.y); if (t != 0.) { float s = sin(t), c = cos(t); q.xy = mat2(c, s, -s, c) * q.xy; m.xy = mat2(c, s, -s, c) * m.xy; }
  P = M * q + mid + off; N = M * m; float T[9]; T[0]=a.x; T[1]=a.y; T[2]=a.z; T[3]=a.w; T[4]=b.x; T[5]=b.y; T[6]=b.z; T[7]=b.w; T[8]=n.w; vec3 e = vec3(0.), w = vec3(0.); for (int i = 0; i < 9; i++) { e += K[i] * T[i] * tm; w += W[i] * T[i] * tm; }
  vec3 d = fall.xyz - P; float f = fall.w / dot(d, d); E = max(vec3(0.), e) * f + max(vec3(0.), w); ao = clamp(T[0] * tm / .282, 0., 1.); gl_Position = VP * vec4(P, 1.); }`;
  const FS = `#version 300 es
precision highp float;
in vec3 P, N, E, O; in vec2 U; in float ao; uniform sampler2D tx; uniform vec3 col, col2, eye, world; uniform vec4 m0, m1; uniform vec4 spin; uniform vec2 tex; uniform vec3 lp[4], lx[4], ly[4], lc[4]; uniform vec3 g0, g1, gx, gy, gz; uniform vec2 gl; uniform float seen; out vec4 o;
float h1(float x){ return fract(sin(x * 127.1) * 43758.5); } float n1(float x){ float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float edge(float u, float b){ float x = 1. + u, y = 1. - u; return .5 * (x / sqrt(x * x + b * b) + y / sqrt(y * y + b * b)); }
float cov(int i, vec3 R, float a){ vec3 c = lp[i] - P, n = cross(lx[i], ly[i]); float t = dot(c, n) / dot(R, n); if (!(t > 0.)) return 0.; vec3 h = R * t - c; float X = dot(lx[i], lx[i]), Y = dot(ly[i], ly[i]), b = 1.5 * a * t; return max(0., edge(dot(h, lx[i]) / X, b / sqrt(X))) * max(0., edge(dot(h, ly[i]) / Y, b / sqrt(Y))); }
/* what a shining place mirrors: the pale room, the lamps, and behind the thing the light in which it stands */
vec3 env(vec3 R, float a){ vec3 c = world; float back = smoothstep(-.35, .75, dot(R, gz)); c = mix(c, mix(g0, g1, smoothstep(-.55 - a, .55 + a, dot(R, gx) + .35 * dot(R, gy))), back * gl.x); for (int i = 0; i < 4; i++) c += lc[i] * (a < .02 ? cov(i, R, a) : .8 * cov(i, R, a) + .2 * cov(i, R, a * 4.)); return c; }
vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); } vec3 out3(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main(){ vec3 n = normalize(N), v = normalize(eye - P); bool back = dot(n, v) < 0.; if (back) n = -n; vec2 q = U; if (spin.w != 0.) { vec2 d = (U - spin.xy) * vec2(1., spin.z); float s = sin(spin.w), c = cos(spin.w); q = spin.xy + mat2(c, s, -s, c) * d / vec2(1., spin.z); }
  vec4 t = texture(tx, q); vec3 base = tex.x > 0. ? lin(t.rgb) * m1.y + m1.z : col; float A = tex.x > 1.5 ? t.a : 1.; if (back && col2.x >= 0.) base = col2; float rough = m0.x, coat = m0.z; int kind = int(m1.w + .5); vec3 e = E;
  if (kind == 1) { vec2 w = O.xz * vec2(1210., 1210.); float f = clamp(1.4 - max(fwidth(w.x), fwidth(w.y)) * .5, 0., 1.); base *= 1. + f * .3 * (sin(w.x * 3.1416) * sin(w.y * 3.1416)); base *= .96 + .08 * h2(floor(w * .5)); }
  if (kind == 3) { float z = O.z * 34.; base *= mix(.95, .84 + .2 * n1(z), clamp(1.6 - fwidth(z), 0., 1.)); }
  if (kind == 4) { float r = length(O.xy - vec2(-9.4, .02)); float z = n1(r * 22.) - .5; e *= 1. + .55 * z; n = normalize(n + vec3((O.xy - vec2(-9.4, .02)) / r * z * .5, 0.)); }
  if (kind == 7) { n = normalize(n + gy * .10 * sin(O.z * 42.)); }
  float nv = clamp(dot(n, v), .0, 1.), F0 = .08 * m1.x, a = rough * rough, f5 = pow(1. - nv, 5.); vec3 R = reflect(-v, n); float so = mix(ao, 1., .35);
  vec4 r4 = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(r4.x * r4.x, exp2(-9.28 * nv)) * r4.x + r4.y; vec2 ab = vec2(-1.04, 1.04) * a4 + r4.zw;
  vec3 f0 = mix(vec3(F0), base, m0.y), s = env(R, a) * (f0 * ab.x + ab.y) * so; vec3 c = base * e * (1. - m0.y) + s;
  if (m0.w > 0.) c += m0.w * e * .32 * pow(1. - nv, 2.5);
  if (coat > 0.) { float fc = coat * (.04 + .96 * f5); c = c * (1. - fc) + env(R, .006) * fc * so; }
  o = vec4(out3(c * seen), 1.) * A; }`;
  const VF = `#version 300 es
precision highp float; layout(location=0) in vec2 p; out vec2 U; void main(){ U = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  /* the shadow: the thing pressed flat onto the ground or the wall, seen from the lamp, then made soft */
  const VG = `#version 300 es
precision highp float; layout(location=0) in vec4 p; uniform mat4 VP; uniform mat3 M; uniform vec3 mid, off, lo, sz; uniform vec4 bend, wall; uniform vec3 lamp;
void main(){ vec3 q = lo + sz * p.xyz - mid; if (bend.z != 0.) { float k = bend.z * (q.x < 0. ? -1. : 1.), x = q.x, s = sin(k * x), c = cos(k * x), h = sin(k * x * .5); q = vec3(s / k - s * q.y, 2. * h * h / k + c * q.y, q.z); } float t = bend.x * max(0., q.z - bend.y); if (t != 0.) { float s = sin(t), c = cos(t); q.xy = mat2(c, s, -s, c) * q.xy; }
  vec3 P = M * q + mid + off, d = P - lamp; float k = (wall.w - dot(lamp, wall.xyz)) / dot(d, wall.xyz); vec4 c = VP * vec4(lamp + d * k, 1.); c.z = 0.; gl_Position = c; }`;
  const FG = `#version 300 es
precision mediump float; uniform vec4 ch; out vec4 o; void main(){ o = ch; }`,
    FB = `#version 300 es
precision mediump float; in vec2 U; uniform sampler2D tx; uniform vec2 d1, d2; out vec4 o; void main(){ vec2 s = vec2(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float k = exp(-float(i * i) / 18.); s += k * vec2(texture(tx, U + d1 * float(i)).r, texture(tx, U + d2 * float(i)).g); w += k; } o = vec4(s / w, 0., 1.); }`,
    FC = `#version 300 es
precision mediump float; in vec2 U; uniform sampler2D tx; uniform vec3 c; uniform vec4 k; out vec4 o; void main(){ vec2 s = texture(tx, U).rg; float a = clamp(k.x * s.r + k.y * s.g, 0., 1.); vec2 e = smoothstep(vec2(0.), vec2(k.z, k.w), U) * smoothstep(vec2(0.), vec2(k.z, k.w), 1. - U); a *= e.x * e.y; o = vec4(c * a, a); }`;

  let G = null,
    cv = null,
    PR = {},
    quad = null,
    fb = null,
    state = 0,
    stage = null,
    losses = 0;
  const things = new Map(),
    /* a thing gives its room back: its points, its prints */
    forget = t => {
      const g = G;
      things.delete(t.name);
      if (!g || g.isContextLost()) return;
      if (t.vao) {
        for (const b of t.vao.bufs) g.deleteBuffer(b);
        g.deleteVertexArray(t.vao);
      }
      if (t.tex) g.deleteTexture(t.tex);
      if (t.tx) Object.values(t.tx).forEach(x => g.deleteTexture(x));
      t.vao = t.tex = t.tx = t.print = null;
    };
  /* nobody looks, or another page has come: only the thing on the stage stays */
  V.mem.free('things', () => {
    for (const t of [...things.values()]) if (t !== stage && t.vao) forget(t);
    if (cv && (!stage || document.hidden)) cv.width = cv.height = 2;
  });
  const link = (vs, fs) => {
    const g = G,
      p = g.createProgram();
    for (const [t, s] of [
      [g.VERTEX_SHADER, vs],
      [g.FRAGMENT_SHADER, fs]
    ]) {
      const h = g.createShader(t);
      g.shaderSource(h, s);
      g.compileShader(h);
      g.attachShader(p, h);
      p[t] = h;
    }
    g.linkProgram(p);
    return p;
  };
  const locs = p => {
    const g = G,
      u = {};
    if (!g.getProgramParameter(p, g.LINK_STATUS)) {
      console.warn(
        'solid',
        g.getShaderInfoLog(p[g.VERTEX_SHADER]),
        g.getShaderInfoLog(p[g.FRAGMENT_SHADER]),
        g.getProgramInfoLog(p)
      );
      return null;
    }
    const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const q = g.getActiveUniform(p, i).name.replace('[0]', '');
      u[q] = g.getUniformLocation(p, q);
    }
    p.u = u;
    return p;
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* the card gets its programs in a quiet moment, and is not asked for them before they are ready */
  const open = () =>
    state ||
    (state = (async () => {
      cv = document.createElement('canvas');
      cv.className = 'md';
      cv.setAttribute('aria-hidden', 'true');
      G = cv.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        powerPreference: 'default',
        stencil: false
      });
      if (!G) return false;
      const g = G;
      /* the card can be taken away at any time. Then the picture comes back to its place, and the next thing begins with a new card */
      cv.addEventListener('webglcontextlost', () => {
        if (G !== g) return;
        V.solid.lost = true;
        V.solid.onlost?.();
        things.clear();
        G = cv = quad = fb = stage = null;
        PR = {};
        state = ++losses > 3 ? Promise.resolve(false) : 0;
        V.solid.lost = false;
        V.mem.shock();
      });
      PR = { main: link(VS, FS), flat: link(VG, FG), blur: link(VF, FB), lay: link(VF, FC) };
      g.flush();
      for (
        let i = 0;
        i < 900 &&
        !Object.values(PR)
          .map(p => V.isWritten(g, p))
          .every(Boolean);
        i++
      )
        await sleep(70);
      while (V.rolls?.()) await sleep(120);
      if (G !== g) return false;
      for (const k in PR) if (!locs(PR[k])) return false;
      quad = g.createVertexArray();
      g.bindVertexArray(quad);
      const b = g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.bindVertexArray(null);
      return true;
    })().catch(() => false));

  /* ---- a shape ---- */
  const parse = b => {
    const n = new DataView(b).getUint32(0, true),
      H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    let o = 4 + n;
    const at = k => {
      const q = o;
      o += k;
      return q;
    };
    return {
      H,
      p: new Uint16Array(b, at(H.n * 8), H.n * 4),
      n: new Int8Array(b, at(H.n * 4), H.n * 4),
      u: new Uint16Array(b, at(H.n * 4), H.n * 2),
      t: new Int8Array(b, at(H.n * 8), H.n * 8),
      i: new Uint16Array(b, at(H.i * 2), H.i)
    };
  };
  const mesh = d => {
    const g = G,
      a = g.createVertexArray();
    a.bufs = [];
    g.bindVertexArray(a);
    const buf = (x, l) => {
      const b = g.createBuffer();
      a.bufs.push(b);
      g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, x, g.STATIC_DRAW);
      for (const [i, n, ty, st, off] of l) {
        g.enableVertexAttribArray(i);
        g.vertexAttribPointer(i, n, ty, true, st, off);
      }
      return b;
    };
    buf(d.p, [[0, 4, g.UNSIGNED_SHORT, 8, 0]]);
    buf(d.n, [[1, 4, g.BYTE, 4, 0]]);
    buf(d.u, [[2, 2, g.UNSIGNED_SHORT, 4, 0]]);
    buf(d.t, [
      [3, 4, g.BYTE, 8, 0],
      [4, 4, g.BYTE, 8, 4]
    ]);
    const e = g.createBuffer();
    a.bufs.push(e);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e);
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, d.i, g.STATIC_DRAW);
    g.bindVertexArray(null);
    return a;
  };
  /* a sheet of paper is made here: a front, a back, and what light reaches it from all around */
  const sheet = (W, H, nx, ny, o = {}) => {
    const n = (nx + 1) * (ny + 1) * 2,
      p = new Uint16Array(n * 4),
      N = new Int8Array(n * 4),
      u = new Uint16Array(n * 2),
      t = new Int8Array(n * 8),
      I = [];
    let k = 0;
    const [fa, ba] = [
        [0, 0, 1, 1],
        [0, 0, 1, 1]
      ],
      Y = [
        0.282095, 0.325735, 0, 0, 0, 0, -0.0788, 0, -0.1366
      ]; /* the nine numbers of a free plane that looks along y */
    for (let s = 0; s < 2; s++) {
      const b = k,
        d = s ? 1 : -1;
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++, k++) {
          p.set([(i / nx) * 65535, 32768, (j / ny) * 65535, 0], k * 4);
          N.set([0, 127 * d, 0, Math.round((Y[8] / 0.33) * 127)], k * 4);
          const a = s ? ba : fa;
          u.set([(a[0] + a[2] * (s ? 1 - i / nx : i / nx)) * 65535, (a[1] + a[3] * (1 - j / ny)) * 65535], k * 2);
          t.set(
            Y.slice(0, 8).map((v, q) => Math.round(((q === 1 ? v * d : v) / 0.33) * 127)),
            k * 8
          );
        }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = b + j * (nx + 1) + i,
            q = [a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1];
          I.push(...(s ? q.reverse() : q));
        }
    }
    const m = {
      col: [1, 1, 1],
      rough: o.rough ?? 0.5,
      metal: 0,
      coat: o.coat || 0,
      sheen: 0,
      spec: o.spec ?? 0.3,
      gain: 1,
      lift: 0,
      kind: 0,
      tex: o.alpha ? 2 : 1,
      id: 'front'
    };
    const Q = {
      n,
      i: I.length,
      lo: [-W / 2, -0.0001, -H / 2],
      hi: [W / 2, 0.0001, H / 2],
      ul: [0, 0],
      uh: [1, 1],
      t: 0.33,
      hull: Array.from({ length: nx + 1 }, (_, i) => [i, ny * (nx + 1) + i]).flat(),
      parts: [
        [0, I.length / 2],
        [I.length / 2, I.length / 2]
      ],
      mats: [m, { ...m, id: 'back' }],
      cam: o.cam || front(o.w, o.h, H),
      lights: o.lights || LAMPS(H),
      world: o.world || [[1, 1, 1], 0.46]
    };
    m.two = Q.mats[1].two = 1;
    const A = lamps(Q, [0, 0, 0], v => v),
      e = Y.reduce((s, v, i) => s + (A.K[i * 3 + 1] + A.W[i * 3 + 1]) * (i === 1 ? -v : v), 0);
    m.gain = 1 / e;
    m.sharp = 1;
    Q.mats[1].gain = 0.97 / e;
    return { H: Q, p, n: N, u, t, i: new Uint16Array(I) };
  };
  /* a sheet hangs right in front of the eye, three lamps in the room */
  const front = (w, h, H) => {
      const D = H * 2.6;
      return {
        m: [
          [1, 0, 0, 0],
          [0, 0, -1, -D],
          [0, 1, 0, 0],
          [0, 0, 0, 1]
        ],
        lens: (((D / H) * h) / Math.max(w, h)) * 36,
        sensor: 36,
        shift: [0, 0],
        w,
        h,
        far: D
      };
    },
    LAMPS = H => {
      const l = (p, w, e) => {
        const d = Math.hypot(...p),
          u = p.map(v => -v / d),
          x = [u[1], -u[0], 0],
          k = Math.hypot(...x),
          X = x.map(v => v / k),
          Y = [X[1] * u[2] - X[2] * u[1], X[2] * u[0] - X[0] * u[2], X[0] * u[1] - X[1] * u[0]];
        return { p: p.map(v => v * H), x: X, y: Y, w: w * H, h: w * H, e: e * H * H, c: [1, 1, 1] };
      };
      return [l([-2.6, -3, 2.6], 2.6, 150), l([3.4, -2.2, 0.4], 1.8, 22), l([1.4, -0.8, 2.8], 1, 10)];
    };
  const texture = (src, o = {}) => {
    const g = G,
      t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.alpha);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, o.wrap ? g.REPEAT : g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    const x = g.getExtension('EXT_texture_filter_anisotropic');
    if (x)
      g.texParameterf(
        g.TEXTURE_2D,
        x.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, g.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      );
    return t;
  };
  const get = async url => {
    const r = await fetch(url);
    if (!r.ok) throw Error(url);
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  };

  /* ---- the camera of the picture, and the part of the picture that the canvas shows ---- */
  const frame = (c, r) => {
    const m = c.m,
      f = (c.lens / c.sensor) * Math.max(c.w, c.h),
      [x0, y0, x1, y1] = r,
      rw = x1 - x0,
      rh = y1 - y0,
      big = Math.max(c.w, c.h),
      cx = (2 / rw) * (c.w / 2 - c.shift[0] * big - x0) - 1,
      cy = 1 - (2 / rh) * (c.h / 2 + c.shift[1] * big - y0),
      e = [m[0][3], m[1][3], m[2][3]],
      R = [0, 1, 2].map(j => [m[0][j], m[1][j], m[2][j]]),
      T = R.map(a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2])),
      D = c.far || Math.hypot(...e),
      n = D * 0.4,
      F = D * 2.2,
      row = (k, z) =>
        [0, 1, 2]
          .map(i => k * R[z === 'x' ? 0 : 1][i] - (z === 'x' ? cx : cy) * R[2][i])
          .concat(k * T[z === 'x' ? 0 : 1] - (z === 'x' ? cx : cy) * T[2]);
    const X = row((2 * f) / rw, 'x'),
      Y = row((2 * f) / rh, 'y'),
      A = -(F + n) / (F - n),
      B = (-2 * F * n) / (F - n),
      Z = [0, 1, 2].map(i => A * R[2][i]).concat(A * T[2] + B),
      W = [0, 1, 2].map(i => -R[2][i]).concat(-T[2]),
      M = new Float32Array(16);
    [X, Y, Z, W].forEach((q, i) =>
      q.forEach((v, j) => {
        M[j * 4 + i] = v;
      })
    );
    return { VP: M, eye: e, R };
  };
  const mul = (A, B) => {
      const O = new Array(9);
      for (let c = 0; c < 3; c++)
        for (let r = 0; r < 3; r++) O[c * 3 + r] = A[r] * B[c * 3] + A[3 + r] * B[c * 3 + 1] + A[6 + r] * B[c * 3 + 2];
      return O;
    },
    axis = ([x, y, z], a) => {
      const s = sin(a),
        c = cos(a),
        t = 1 - c;
      return [
        t * x * x + c,
        t * x * y + s * z,
        t * x * z - s * y,
        t * x * y - s * z,
        t * y * y + c,
        t * y * z + s * x,
        t * x * z + s * y,
        t * y * z - s * x,
        t * z * z + c
      ];
    };
  const sh = (d, v, o, k) => {
    const [x, y, z] = d,
      B = [
        0.282095,
        0.488603 * y,
        0.488603 * z,
        0.488603 * x,
        1.092548 * x * y,
        1.092548 * y * z,
        0.315392 * (3 * z * z - 1),
        1.092548 * x * z,
        0.546274 * (x * x - y * y)
      ];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] += B[i] * v[j] * k;
  };

  /* the lamps, turned back into the room of the thing */
  const lamps = (H, mid, inv) => {
    const K = new Float32Array(27),
      W = new Float32Array(27),
      wc = H.world[0].map(v => v * H.world[1]),
      LP = new Float32Array(12),
      LX = new Float32Array(12),
      LY = new Float32Array(12),
      LC = new Float32Array(12);
    for (let j = 0; j < 3; j++) W[j] = 3.5449 * wc[j];
    let fall = [0, 0, 1e6, 1e12];
    H.lights.slice(0, 4).forEach((l, i) => {
      const d = l.p.map((v, j) => v - mid[j]),
        D2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2,
        D = Math.sqrt(D2),
        u = d.map(v => v / D),
        A = l.w * l.h,
        nn = [l.x[1] * l.y[2] - l.x[2] * l.y[1], l.x[2] * l.y[0] - l.x[0] * l.y[2], l.x[0] * l.y[1] - l.x[1] * l.y[0]],
        cl = Math.abs(nn[0] * u[0] + nn[1] * u[1] + nn[2] * u[2]),
        L = l.e / (PI * A);
      sh(inv(u), l.c, i ? W : K, (L * A * cl) / D2);
      if (!i) fall = [...l.p, D2];
      for (let j = 0; j < 3; j++) {
        LP[i * 3 + j] = l.p[j];
        LX[i * 3 + j] = (l.x[j] * l.w) / 2;
        LY[i * 3 + j] = (l.y[j] * l.h) / 2;
        LC[i * 3 + j] = l.c[j] * L;
      }
    });
    return { K, W, wc, LP, LX, LY, LC, fall };
  };

  /* ---- one drawing. o: { th, w, h, r (which part of the picture), rot (3x3), off, twist, bend, wall, spin, glow, shade } ---- */
  const draw = o => {
    const g = G,
      { th } = o,
      H = th.H,
      w = Math.round(o.w),
      h = Math.round(o.h);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const c = frame(H.cam, o.r),
      M = o.rot || [1, 0, 0, 0, 1, 0, 0, 0, 1],
      mid = o.mid || H.lo.map((v, i) => (v + H.hi[i]) / 2),
      off = o.off || [0, 0, 0],
      sz = H.lo.map((v, i) => H.hi[i] - v),
      bend = [o.twist || 0, o.from || 0, o.bend || 0, 0],
      inv = d => [0, 1, 2].map(i => d[0] * M[i * 3] + d[1] * M[i * 3 + 1] + d[2] * M[i * 3 + 2]);
    const { K, W, wc, LP, LX, LY, LC, fall } = lamps(H, mid, inv);
    for (let i = H.lights.length; i < 4; i++) {
      LP.set([0, 0, 1e4], i * 3);
      LX.set([1, 0, 0], i * 3);
      LY.set([0, 1, 0], i * 3);
    }
    g.bindVertexArray(th.vao);
    const wall = o.wall;
    if (wall) {
      const fw = Math.max(48, Math.round(w / 6)),
        fh = Math.max(48, Math.round(h / 6));
      if (!fb || fb.w !== fw || fb.h !== fh) {
        if (fb)
          fb.t.forEach((t, i) => {
            g.deleteTexture(t);
            g.deleteFramebuffer(fb.f[i]);
          });
        fb = { w: fw, h: fh, t: [], f: [] };
        for (let i = 0; i < 2; i++) {
          const t = g.createTexture();
          g.bindTexture(g.TEXTURE_2D, t);
          g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, fw, fh, 0, g.RGBA, g.UNSIGNED_BYTE, null);
          for (const [a, b] of [
            [g.TEXTURE_MIN_FILTER, g.LINEAR],
            [g.TEXTURE_MAG_FILTER, g.LINEAR],
            [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
            [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]
          ])
            g.texParameteri(g.TEXTURE_2D, a, b);
          const f = g.createFramebuffer();
          g.bindFramebuffer(g.FRAMEBUFFER, f);
          g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
          fb.t.push(t);
          fb.f.push(f);
        }
        g.bindVertexArray(th.vao);
      }
      g.bindFramebuffer(g.FRAMEBUFFER, fb.f[0]);
      g.viewport(0, 0, fw, fh);
      g.disable(g.DEPTH_TEST);
      g.clearColor(0, 0, 0, 1);
      g.clear(g.COLOR_BUFFER_BIT);
      const p = PR.flat,
        u = p.u;
      g.useProgram(p);
      g.uniformMatrix4fv(u.VP, false, c.VP);
      g.uniformMatrix3fv(u.M, false, M);
      g.uniform3fv(u.mid, mid);
      g.uniform3fv(u.off, off);
      g.uniform3fv(u.lo, H.lo);
      g.uniform3fv(u.sz, sz);
      g.uniform4fv(u.bend, bend);
      g.uniform4fv(u.wall, wall.p);
      const key = H.lights[0].p,
        up = [0, 1, 2].map(i => mid[i] + wall.p[i] * wall.high);
      for (const [lamp, ch, m] of [
        [key, [1, 0, 0, 1], [true, false]],
        [up, [0, 1, 0, 1], [false, true]]
      ]) {
        g.colorMask(m[0], m[1], false, true);
        g.uniform3fv(u.lamp, lamp);
        g.uniform4fv(u.ch, ch);
        g.drawElements(g.TRIANGLES, H.i, g.UNSIGNED_SHORT, 0);
      }
      g.colorMask(true, true, true, true);
      g.bindVertexArray(quad);
      g.useProgram(PR.blur);
      g.activeTexture(g.TEXTURE0);
      g.uniform1i(PR.blur.u.tx, 0);
      const [b1, b2] = wall.soft,
        px = o.w / (o.r[2] - o.r[0]) / 6;
      for (let k = 0; k < 2; k++) {
        g.bindFramebuffer(g.FRAMEBUFFER, fb.f[1 - k]);
        g.bindTexture(g.TEXTURE_2D, fb.t[k]);
        const s = k ? [0, 1 / fh] : [1 / fw, 0];
        g.uniform2f(PR.blur.u.d1, (s[0] * b1 * px) / 3, (s[1] * b1 * px) / 3);
        g.uniform2f(PR.blur.u.d2, (s[0] * b2 * px) / 3, (s[1] * b2 * px) / 3);
        g.drawArrays(g.TRIANGLES, 0, 3);
      }
      g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (wall) {
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.disable(g.DEPTH_TEST);
      g.useProgram(PR.lay);
      g.bindTexture(g.TEXTURE_2D, fb.t[0]);
      g.uniform1i(PR.lay.u.tx, 0);
      g.uniform3fv(PR.lay.u.c, wall.c || [0.11, 0.08, 0.22]);
      g.uniform4f(PR.lay.u.k, wall.a[0], wall.a[1], 0.07, 0.07);
      g.drawArrays(g.TRIANGLES, 0, 3);
      g.disable(g.BLEND);
    }
    const p = PR.main,
      u = p.u;
    g.bindVertexArray(th.vao);
    g.useProgram(p);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.uniformMatrix4fv(u.VP, false, c.VP);
    g.uniformMatrix3fv(u.M, false, M);
    g.uniform3fv(u.mid, mid);
    g.uniform3fv(u.off, off);
    g.uniform3fv(u.lo, H.lo);
    g.uniform3fv(u.sz, sz);
    g.uniform4f(u.um, H.ul[0], H.ul[1], H.uh[0] - H.ul[0], H.uh[1] - H.ul[1]);
    g.uniform3fv(u.K, K);
    g.uniform3fv(u.W, W);
    g.uniform1f(u.tm, H.t);
    g.uniform4fv(u.bend, bend);
    g.uniform4fv(u.fall, fall);
    g.uniform3fv(u.eye, c.eye);
    g.uniform3fv(u.world, wc);
    g.uniform3fv(u.lp, LP);
    g.uniform3fv(u.lx, LX);
    g.uniform3fv(u.ly, LY);
    g.uniform3fv(u.lc, LC);
    const L = o.glow || {};
    g.uniform3fv(u.g0, L.a || [0.27, 0.21, 1]);
    g.uniform3fv(u.g1, L.b || [1, 0.13, 0.03]);
    g.uniform3fv(u.gx, c.R[0]);
    g.uniform3fv(u.gy, c.R[1]);
    g.uniform3fv(
      u.gz,
      c.R[2].map(v => -v)
    );
    g.uniform2f(u.gl, L.k ?? 0.16, 0);
    g.uniform1f(u.seen, o.seen ?? 1);
    g.activeTexture(g.TEXTURE0);
    if (th.tex) g.bindTexture(g.TEXTURE_2D, th.tex);
    g.uniform1i(u.tx, 0);
    H.parts.forEach(([a, n], i) => {
      const m = H.mats[i];
      m.two ? g.enable(g.CULL_FACE) : g.disable(g.CULL_FACE);
      g.uniform3fv(u.col, m.col);
      g.uniform3fv(u.col2, m.under || [-1, 0, 0]);
      g.uniform4f(u.m0, m.rough, m.metal, m.coat, m.sheen);
      g.uniform4f(u.m1, m.spec, m.gain, m.lift, m.kind);
      g.uniform2f(u.tex, m.tex, 0);
      g.uniform4fv(u.spin, o.spin?.[m.id] || [0, 0, 1, 0]);
      if (th.tx) g.bindTexture(g.TEXTURE_2D, th.tx[m.id]);
      g.drawElements(g.TRIANGLES, n, g.UNSIGNED_SHORT, a * 2);
    });
    g.disable(g.CULL_FACE);
    g.disable(g.BLEND);
    g.bindVertexArray(null);
  };

  V.solid = {
    open,
    draw,
    axis,
    mul,
    frame,
    sheet,
    get cv() {
      return cv;
    },
    get gl() {
      return G;
    },
    lost: false,
    /* the shape and its print, both once. print: a picture, a canvas, or a function that draws one */
    async load(name, o) {
      if (!(await open())) return null;
      let t = things.get(name);
      if (t) {
        things.delete(name);
        things.set(name, t);
      }
      /* a phone keeps the thing on the stage and the one before it. The others are made again when they are wanted */ if (V.mem.phone) {
        const L = [...things.values()].filter(q => q !== t && q !== stage && q.vao);
        while (L.length > 1) forget(L.shift());
      }
      if (!t) {
        t = { name };
        things.set(name, t);
        t.p = (async () => {
          const d = o.shape ? o.shape() : parse(await get(o.url));
          if (o.fix) o.fix(d);
          t.H = d.H;
          {
            const H = d.H,
              c = H.lo.map((v, i) => (H.hi[i] - v) / 2),
              sz = H.lo.map((v, i) => H.hi[i] - v);
            t.hull = (H.hull || []).map(k => [0, 1, 2].map(i => (sz[i] * d.p[k * 4 + i]) / 65535 - c[i]));
          }
          t.vao = mesh(d);
          await sleep(0);
          return t;
        })();
        /* a file that did not come is asked for again the next time */ t.p.catch(() => {
          if (things.get(name) === t) things.delete(name);
        });
      }
      await t.p;
      if (o.print && t.print !== o.print) {
        let s;
        if (o.make) s = o.make();
        else {
          s = new Image();
          s.src = o.print;
          await s.decode();
        }
        while (V.rolls?.()) await sleep(100);
        const old = t.tex;
        t.tex = texture(s, o);
        t.print = o.print;
        if (old) G.deleteTexture(old);
      }
      return t;
    }
  };

  /* ==== on the stage of the shop: the thing that stands there can be taken and turned, and a press turns it round ====
   cut: which part of the picture the shop shows. up: the axis on which it turns. grow: how much air the canvas has around the thing (left, top, right, foot). wall: on what its shadow falls */
  const G0 = [0, 0, 1],
    F0 = [0, 1, 0],
    GR = high => ({ p: [0, 0, 1, 0], high, soft: [52, 10], a: [0.22, 0.32] }),
    LY = { p: [0, 0, 1, 0], high: 40, soft: [15, 7], a: [0.36, 0.2] };
  const SHOW = {
    bag: {
      cut: [63, 0, 1065, 1646],
      up: G0,
      grow: [0.42, 0, 0.42, 0.06],
      wall: { p: [0, -1, 0, -0.16], high: 3, soft: [46, 22], a: [0.34, 0.08] },
      hem: 0.426,
      long: 0.4,
      half: 0.19,
      hang: 1
    },
    poster: {
      cut: [0, 0, 1000, 1414],
      up: G0,
      grow: [0.16, 0.14, 0.16, 0.18],
      paper: 0.0052,
      wall: { p: [0, -1, 0, -7], high: 60, soft: [64, 40], a: [0.42, 0.12] },
      half: 21
    },
    books: { cut: [0, 0, 1800, 1200], up: G0, grow: [0.06, 0.06, 0.06, 0.34], wall: GR(40) },
    camera: { cut: [0, 196, 1650, 1200], up: G0, grow: [0.04, 0.16, 0.04, 0.16], wall: GR(40) },
    scarf: {
      cut: [47, 128, 1432, 1463],
      up: G0,
      grow: [0.14, 0.1, 0.14, 0.12],
      wall: { p: [0, -1, 0, -0.05], high: 2, soft: [20, 10], a: [0.36, 0.16] },
      hem: 0,
      long: 0.55,
      low: true,
      half: 0.28
    },
    pins: { cut: [80, 201, 1280, 1655], up: F0, grow: [0.14, 0.14, 0.14, 0.16], wall: LY, half: 7.4 },
    stickers: { cut: [126, 191, 1350, 1780], up: F0, grow: [0.14, 0.14, 0.14, 0.16], wall: LY, half: 7.5 },
    stamps: {
      cut: [0, 0, 1562, 1005],
      up: G0,
      grow: [0.12, 0.26, 0.12, 0.28],
      paper: 0.006,
      wall: { p: [0, -1, 0, -0.35], high: 30, soft: [22, 12], a: [0.4, 0.14] },
      roll: (4 * PI) / 180,
      half: 21.5
    },
    tape: { cut: [28, 133, 1650, 1166], up: G0, grow: [0.1, 0.12, 0.1, 0.22], wall: GR(40) },
    disc: { cut: [68.85, 178.4, 1714, 1229.2], up: F0, grow: [0.1, 0.26, 0.1, 0.26], wall: LY, half: 12 }
  };
  SHOW.card = {
    cut: [0, 0, 1050, 1480],
    up: G0,
    grow: [0.16, 0.14, 0.16, 0.18],
    paper: 0.0052,
    wall: SHOW.poster.wall,
    half: 21
  };
  const canvas = (w, h) => {
      const c = document.createElement('canvas');
      c.width = Math.round(w);
      c.height = Math.round(h);
      return c;
    },
    two = V.site.two,
    K0 = '#000000',
    W1 = '#ffffff';
  const drawn = (w, h, f, k = 1) => {
    const c = canvas(w * k, h * k),
      was = V.onto;
    V.onto = null;
    try {
      V.render(c, { w, h, dur: 1, still: 0, draw: f }, 0, {});
    } finally {
      V.onto = was;
    }
    return c;
  };
  const nameOf = d => two(window.FESTIVAL.disciplines[d].name).replace(/\u00ad/g, '');
  /* the four prints of a bag side by side: front, back, the strap with its name and the strap with the logo */
  const bagPrint = (d, k) =>
    drawn(
      2240,
      1120,
      s => {
        const S = V.S,
          L = nameOf(d)
            .toUpperCase()
            .split(/\s+/)
            .filter(x => !/^(&|AND|UND)$/.test(x));
        s.ground(K0);
        s.clip(S.rect(0, 0, 1000, 1120), () => {
          V.fig[d](s, 1000, 1120, V.pieces['poster.' + d].still || 0, d === 'dance' ? { R: 452, cy: 584 } : {});
          s.flush();
          for (const y of [60, 68]) s.line(`M0 ${y}H1000`, W1, 2.4, null, [11, 6.5]);
        });
        s.flush();
        s.group([1, 0, 0, 1, 1008, 0], () => {
          s.caps(L, 80, 930, 840, { c: W1, gap: 26 });
          V.line(s, 80, 990, 50, W1);
        });
        const cap = 62,
          z = cap / V.cap('C'),
          N = nameOf(d).toUpperCase(),
          w = V.ink ? V.ink(N, z, 'C').w : V.width(N, z, 'C'),
          q = Math.min(1, 830 / w);
        s.group([0, -1, 1, 0, 2016 + 50 + (cap * q) / 2, 975], () =>
          s.text(N, 0, 0, z * q, { f: 'C', opt: true, c: W1 })
        );
        s.group([0, -1, 1, 0, 2130 + 50 - 33, 975], () => V.line(s, 0, 0, 66, W1));
      },
      k
    );
  /* the back of a poster: white paper, the sign of its discipline and the logo */
  const posterBack = d =>
    drawn(
      594,
      841,
      s => {
        s.ground('#fbfaff');
        V.sign1(s, d, 297 - 105, 262, 210, K0);
        const l = 26;
        V.line(s, 297 - V.lineW(l) / 2, 841 - 54 - l, l, K0);
      },
      1.2
    );

  /* the back of a postcard: a stamp with the light of its hour, four lines for an address, and the word of its hour. The word is written while one looks at it */
  const stampOn = (s, x, y, w, h, hour) => {
    s.flush();
    s.raw([x - 30, y - 30, x + w + 30, y + h + 40], g => {
      const n = Math.round(w / 17),
        m = Math.round(h / 17),
        r = 5.4,
        p = new Path2D();
      p.moveTo(x, y);
      for (let i = 1; i < n; i++) p.arc(x + (w * i) / n, y, r, PI, 0, true);
      p.lineTo(x + w, y);
      for (let i = 1; i < m; i++) p.arc(x + w, y + (h * i) / m, r, -PI / 2, PI / 2, true);
      p.lineTo(x + w, y + h);
      for (let i = n - 1; i > 0; i--) p.arc(x + (w * i) / n, y + h, r, 0, PI, true);
      p.lineTo(x, y + h);
      for (let i = m - 1; i > 0; i--) p.arc(x, y + (h * i) / m, r, PI / 2, -PI / 2, true);
      p.closePath();
      g.save();
      g.shadowColor = 'rgba(42,30,96,.30)';
      g.shadowBlur = 12;
      g.shadowOffsetY = 4;
      g.fillStyle = W1;
      g.fill(p);
      g.restore();
    });
    s.flush();
    V.sub(s, 'poster.festival', x + 18, y + 18, w - 36, 41, { hour });
  };
  const wordOf = h => (V.WORDS.filter(q => q.h <= h + 0.01).pop() || V.WORDS[V.WORDS.length - 1]).w,
    CK = 0.8,
    WB = [60, 420, 930, 440];
  const cardBack = i => {
    const h = V.CARDH(i),
      M = 74,
      c = drawn(
        1050,
        1480,
        s => {
          s.ground('#fbfaff');
          const sw = 252;
          stampOn(s, 1050 - M - sw, M, sw, (sw - 36) * 1.414 + 36, h);
          s.text(V.hhmm(h), M - 4, M + V.cap('C') * 118, 118, { f: 'C', c: K0 });
          for (let q = 0; q < 4; q++) s.flat(V.S.rect(M, 936 + q * 104, 1050 - 2 * M, 3), K0);
          V.line(s, M, 1480 - M - 54, 54, K0);
        },
        CK
      );
    const [x, y, w, H] = WB,
      a = canvas(w * CK, H * CK),
      g = a.getContext('2d'),
      b = canvas(w * CK, H * CK);
    return {
      back: c,
      pen: {
        p: 0,
        long: 0.5 + 0.11 * wordOf(h).length,
        put(p) {
          const was = V.onto;
          V.onto = null;
          b.width = b.width;
          try {
            V.render(
              b,
              { w, h: H, dur: 1, still: 0, draw: s => V.wordIn(s, wordOf(h), [16, 30, w - 60, H - 60], p, { c: K0 }) },
              0,
              {}
            );
          } finally {
            V.onto = was;
          }
          g.drawImage(c, -x * CK, -y * CK);
          g.drawImage(b, 0, 0);
          return { c: a, x: Math.round(x * CK), y: Math.round(y * CK) };
        }
      }
    };
  };

  V.turner = X => {
    const T = {
        id: '',
        e: null,
        th: null,
        yaw: 0,
        vy: 0,
        to: 0,
        pit: 0,
        vp: 0,
        lag: 0,
        vl: 0,
        hx: 0,
        hy: 0,
        wheel: 0,
        vw: 0,
        wt: 0,
        grip: null,
        on: false,
        run: 0,
        last: 0,
        n: 0,
        seen: 0
      },
      base = new URL('.', document.querySelector('script[src*="js/solid.js"]').src).href.replace(/js\/$/, ''),
      stamp = (document.querySelector('script[src*="js/solid.js"]').src.match(/\?v=\w+/) || [''])[0],
      lang = two('en', 'de');
    const sheetOf = (W, H, w, h, o) => () => sheet(W, H, 28, 2, { ...o, w, h }),
      pic = f => `${base}img/things/${f}${stamp}`;
    /* what each thing is made of, and what is printed on it */
    const made = id => {
      const d = X.kind();
      if (id === 'poster') {
        const live = V.pieces && T.e?.querySelector('.hi');
        return {
          shape: sheetOf(42, 59.4, 1000, 1414, { rough: 0.42, spec: 0.35 }),
          front: live,
          live,
          back: 'poster:' + d,
          draw: () => posterBack(d)
        };
      }
      if (id === 'stamps')
        return {
          shape: () => {
            const s = sheet(42.5, 25, 28, 2, { w: 1562, h: 1005, rough: 0.5, spec: 0.3, alpha: 1 }),
              c = s.H.cam,
              k = 1005 / 25 / (1460 / 42.5);
            /* the sheet lies in its picture as large and as far to the side as it was drawn */ c.lens /= k;
            c.shift = [(781 - 769.1) / 1562, -(502.5 - 484.6) / 1562];
            return s;
          },
          front: pic(`stamps${two('', '-de')}.webp`),
          back: 'gum',
          alpha: 1,
          draw: i => {
            const c = canvas(i.naturalWidth, i.naturalHeight),
              x = c.getContext('2d');
            x.translate(c.width, 0);
            x.scale(-1, 1);
            x.drawImage(i, 0, 0);
            x.globalCompositeOperation = 'source-in';
            x.fillStyle = '#f3f0fb';
            x.fillRect(0, 0, c.width, c.height);
            return c;
          }
        };
      if (id === 'card') {
        const c = T.e?.querySelector('.hi'),
          i = +T.e.dataset.i,
          b = cardBack(i);
        return {
          shape: sheetOf(42, 59.2, 1050, 1480, { rough: 0.5, spec: 0.18 }),
          front: c,
          live: c,
          once: true,
          back: 'card',
          draw: () => b.back,
          pen: b.pen
        };
      }
      if (id === 'bag')
        return {
          url: `${base}data/things/bag.bin${stamp}`,
          print: 'bag:' + d,
          make: () => printOf('bag:' + d, () => bagPrint(d, X.small() ? 0.6 : 0.9))
        };
      return {
        url: `${base}data/things/${id}.bin${stamp}`,
        print: pic(id + '.webp'),
        wrap: id === 'tape',
        fix: s => {
          const H = s.H;
          H.mats.forEach((m, i) => {
            if (m.id === 'ptape0') m.under = [0.09, 0.08, 0.085];
            if (m.id === 'cardback' && lang === 'de') {
              /* the German names lie further down in the same picture */ const [a, n] = H.parts[i],
                up = (1056 / 2290 / (H.uh[1] - H.ul[1])) * 65535;
              for (const v of new Set(s.i.subarray(a, a + n))) s.u[v * 2 + 1] += up;
            }
          });
        }
      };
    };
    const sw = () => T.e && T.e.querySelector('.sw'),
      show = on => {
        const s = sw();
        if (s && T.on !== on) {
          T.on = on;
          s.classList.toggle('solid', on);
        }
      };
    const C0 = () => SHOW[T.id],
      /* while a thing turns on a slow card it has fewer points. As soon as it stands still it has all of them */ few = () =>
        [1, 0.9, 0.75, 0.62, 0.5][V.Q?.lv || 0] * (T.slow || 1),
      still1 = () => {
        if (T.full) return;
        T.full = true;
        if (few() < 1) {
          fit();
          paint();
        }
      };
    /* how large the canvas is, and which part of the picture it shows */
    const fit = () => {
      if (!T.e || !T.th) return;
      const C = SHOW[T.id],
        R = X.rect(T.id),
        [l, t0, r, b] = C.grow,
        /* never higher than the stage: there the shadow has to have faded away */ t = C.half
          ? Math.min(t0, Math.max(0, R.y / R.h))
          : t0,
        c = C.cut,
        cw = c[2] - c[0],
        ch = c[3] - c[1],
        q = T.full ? 1 : few(),
        D = Math.min(2, devicePixelRatio || 1) * q;
      T.r = [c[0] - l * cw, c[1] - t * ch, c[2] + r * cw, c[3] + b * ch];
      T.w = Math.min(2600, R.w * (1 + l + r) * D);
      T.h = (T.w * (T.r[3] - T.r[1])) / (T.r[2] - T.r[0]);
      Object.assign(V.solid.cv.style, {
        left: -l * 100 + '%',
        top: -t * 100 + '%',
        width: (1 + l + r) * 100 + '%',
        height: (1 + t + b) * 100 + '%'
      });
      /* how far it may reach while it turns: up to the menu, the words, the edge of the window and the shelf, and always as far as it reaches when it stands still */
      const k = R.w / cw,
        q4 = X.room();
      T.lim = [-1e9, -1e9, 1e9, 1e9];
      const s = room(mat(0, 0), [0, 0, 0], 0, 0).box,
        e = 4 / k;
      T.lim = [
        Math.min(s[0], Math.max(c[0] + (q4[0] - R.x) / k, T.r[0] + e)),
        C.hang ? -1e9 : Math.min(s[1], Math.max(c[1] + (q4[1] - R.y) / k, T.r[1] + e)),
        Math.max(s[2], Math.min(c[0] + (q4[2] - R.x) / k, T.r[2] - e)),
        Math.max(s[3], Math.min(c[1] + (q4[3] - R.y) / k, T.r[3] - e))
      ];
    };
    /* a turned thing comes nearer and takes more room. It goes back just as far as it must */
    const room = (M, off, tw, from) => {
      const t = T.th,
        H = t.H,
        c = H.cam,
        m = c.m,
        big = Math.max(c.w, c.h),
        f = (c.lens / c.sensor) * big,
        px = c.w / 2 - c.shift[0] * big,
        py = c.h / 2 + c.shift[1] * big,
        e = off.map((v, i) => (H.lo[i] + H.hi[i]) / 2 + v - m[i][3]),
        L = T.lim,
        box = [1e9, 1e9, -1e9, -1e9];
      let d = 0;
      for (const h of t.hull) {
        let [x, y, z] = h;
        const a = tw * Math.max(0, z - from);
        if (a) {
          const s = sin(a),
            k = cos(a),
            x0 = x;
          x = k * x - s * y;
          y = s * x0 + k * y;
        }
        const A = M[0] * x + M[3] * y + M[6] * z + e[0],
          B = M[1] * x + M[4] * y + M[7] * z + e[1],
          Z = M[2] * x + M[5] * y + M[8] * z + e[2],
          u = f * (m[0][0] * A + m[1][0] * B + m[2][0] * Z),
          v = f * (m[0][1] * A + m[1][1] * B + m[2][1] * Z),
          w = -(m[0][2] * A + m[1][2] * B + m[2][2] * Z);
        d = Math.max(d, u / (L[2] - px) - w, -u / (px - L[0]) - w, v / (py - L[1]) - w, -v / (L[3] - py) - w);
        box[0] = Math.min(box[0], px + u / w);
        box[2] = Math.max(box[2], px + u / w);
        box[1] = Math.min(box[1], py - v / w);
        box[3] = Math.max(box[3], py - v / w);
      }
      return { d, box };
    };
    const mat = (yaw = C0().low ? T.lag : T.yaw, pit = T.pit) => {
      const C = C0(),
        R = T.th.H.cam.m,
        side = [R[0][0], R[1][0], R[2][0]],
        M = mul(axis(side, pit), axis(C.up, yaw));
      return C.roll ? mul(M, axis([0, 1, 0], -C.roll)) : M;
    };
    const paint = () => {
      const C = SHOW[T.id],
        t = T.th;
      if (!t || !T.e || V.solid.lost) return;
      if (t.live && !t.once && T.n % 2 === 0) {
        const g = G,
          c = t.live;
        if (c.width > 1 && c.isConnected) {
          g.bindTexture(g.TEXTURE_2D, t.tx.front);
          g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
          g.generateMipmap(g.TEXTURE_2D);
        }
      }
      T.n++;
      const s = Math.abs(sin(T.yaw)),
        wall = { ...C.wall, p: [...C.wall.p] };
      const cam = t.H.cam.m,
        back = [cam[0][2], cam[1][2], cam[2][2]],
        far = C.half ? C.half * 0.95 * s : 0,
        off = back.map(v => -v * far);
      if (C.half) {
        wall.p[3] -= far + s * C.half * 0.8 + Math.abs(sin(T.pit)) * C.half;
        wall.soft = wall.soft.map(v => v * (1 + 1.3 * s));
        wall.a = wall.a.map(v => v * (1 - 0.5 * s));
      }
      if (t.live) wall.a = wall.a.map(v => v * clamp((Math.abs(sin(T.yaw / 2)) + Math.abs(T.pit)) * 9));
      const tw = C.long ? (C.low ? T.yaw - T.lag : T.lag - T.yaw) / C.long : 0,
        H = t.H,
        mid = H.lo.map((v, i) => (v + H.hi[i]) / 2),
        rot = mat(),
        from = C.low ? H.lo[2] - mid[2] : C.hem ? C.hem - mid[2] : 0,
        twist = clamp(tw, -5, 5);
      {
        const d = room(rot, off, twist, from).d;
        if (d > 0) {
          back.forEach((v, i) => {
            off[i] -= v * d;
            wall.p[3] -= wall.p[i] * v * d;
          });
        }
        T.d = d;
      }
      draw({
        th: t,
        w: T.w,
        h: T.h,
        r: T.r,
        rot,
        off,
        twist,
        from,
        bend: C.paper && Math.abs(T.vy) > 0.004 ? clamp(-T.vy * C.paper, -0.03, 0.03) : 0,
        wall,
        spin:
          T.id === 'disc'
            ? {
                wheel: [500 / 2016, 500 / 2216, 2216 / 2016, T.wheel],
                back: [500 / 2016, 1708 / 2216, 2216 / 2016, -T.wheel]
              }
            : null
      });
    };
    const spring = (x, v, g, k, z, dt) => {
      const n = Math.max(1, Math.ceil(dt / 0.006)),
        h = dt / n,
        c = 2 * Math.sqrt(k) * z;
      for (let i = 0; i < n; i++) {
        v += ((g - x) * k - v * c) * h;
        x += v * h;
      }
      return [x, v];
    };
    const go = () => {
      if (!T.run && T.e && T.th && !document.hidden) {
        if (T.full) {
          T.full = false;
          if (few() < 1) fit();
        }
        T.last = performance.now();
        T.run = requestAnimationFrame(tick);
      }
    };
    const tick = now => {
      T.run = 0;
      if (!T.e || !T.th) return;
      const gap = now - T.last,
        dt = clamp(gap / 1000, 0.001, 0.034);
      T.last = now;
      const g = T.grip,
        a = g ? g.yaw : T.to + T.hx * 0.2,
        b = g ? g.pit : T.hy * -0.1;
      if (X.still()) {
        T.yaw = a;
        T.pit = b;
        T.lag = a;
        T.vy = T.vp = 0;
        T.wheel = T.wt;
      } else {
        [T.yaw, T.vy] = spring(T.yaw, T.vy, a, g ? 520 : T.home ? 150 : 40, g ? 1 : T.home ? 1 : 0.8, dt);
        [T.pit, T.vp] = spring(T.pit, T.vp, b, g ? 420 : 60, 1, dt);
        [T.lag, T.vl] = spring(T.lag, T.vl, T.yaw, 150, 0.62, dt);
        [T.wheel, T.vw] = spring(T.wheel, T.vw, T.wt, 16, 0.92, dt);
      }
      /* the word on the back of a postcard is written as soon as one sees it */
      const pen = T.th.pen;
      if (pen && pen.p < 1 && (pen.p > 0 || cos(T.yaw) < -0.35)) {
        pen.p = X.still() ? 1 : Math.min(1, pen.p + dt / pen.long);
        const q = pen.put(pen.p),
          G1 = G;
        G1.bindTexture(G1.TEXTURE_2D, T.th.tx.back);
        G1.texSubImage2D(G1.TEXTURE_2D, 0, q.x, q.y, G1.RGBA, G1.UNSIGNED_BYTE, q.c);
        G1.generateMipmap(G1.TEXTURE_2D);
      }
      /* another print is laid on while the thing shows its narrow side or its back */
      if (T.swap && (X.still() || cos(T.yaw - T.to) < 0.12 || T.swap.now)) {
        const s = T.swap;
        T.swap = null;
        s.run();
      }
      const calm1 =
        Math.abs(T.vy) + Math.abs(T.vp) + Math.abs(T.vl) + Math.abs(T.vw) < 0.004 &&
        Math.abs(a - T.yaw) + Math.abs(b - T.pit) + Math.abs(T.lag - T.yaw) + Math.abs(T.wt - T.wheel) < 0.0016 &&
        !(pen && pen.p > 0 && pen.p < 1);
      paint();
      if (T.home && cos(T.yaw) > 0.9995 && Math.abs(T.vy) < 0.4) {
        T.home = false;
        T.vy = 0;
        show(false);
        T.left?.();
        return;
      }
      if (calm1 && !g) {
        const n = Math.round(T.to / (2 * PI)) * 2 * PI;
        T.yaw -= n;
        T.lag -= n;
        T.to -= n;
        T.vy = T.vp = T.vl = T.vw = 0;
        if (T.th.live && !T.hx && !T.hy && Math.abs(T.to) < 0.01) {
          show(false);
          return;
        }
        if (!T.th.live || T.th.once) return still1();
      }
      /* a slow card gets fewer points, never fewer pictures. Where that changes nothing the screen itself gives only thirty pictures a second, as a phone does that saves its battery: then the points come back */
      if (gap > Math.max(T.beat || 24, V.Q && V.Q.slow > 40 ? V.Q.slow : 0) && gap < 200) {
        T.sum = (T.sum || 0) + gap;
        T.many = (T.many || 0) + 1;
        if (++T.late > 9) {
          const mean = T.sum / T.many;
          T.late = T.sum = T.many = 0;
          if (T.mean && mean > 29 && mean < 38 && Math.abs(mean - T.mean) < 4) {
            T.beat = 52;
            T.slow = 1;
            fit();
          } else if ((T.slow || 1) > 0.45) {
            T.mean = mean;
            T.slow = (T.slow || 1) * 0.8;
            fit();
          }
        }
      } else T.late = Math.max(0, (T.late || 0) - 0.25);
      T.run = requestAnimationFrame(tick);
    };
    const textures = async (t, m) => {
      if (!m.front) return;
      const key = m.back + '|' + m.front;
      if (t.key === key && !m.live) return;
      const g = G,
        f =
          typeof m.front === 'string'
            ? await new Promise((ok, no) => {
                const i = new Image();
                i.onload = () => ok(i);
                i.onerror = no;
                i.src = m.front;
              })
            : m.front;
      if (t.tx) Object.values(t.tx).forEach(x => g.deleteTexture(x));
      t.tx = { front: texture(f, m), back: texture(m.draw(f), m) };
      t.key = key;
      t.live = m.live || null;
      t.once = !!m.once;
      t.pen = m.pen || null;
    };
    const prints = new Map(),
      printOf = (k, f) => {
        let p = prints.get(k);
        if (!p) {
          if (prints.size > (V.mem.phone ? 1 : 3)) {
            const k0 = prints.keys().next().value;
            V.mem.dropSoon([prints.get(k0)]);
            prints.delete(k0);
          }
          prints.set(k, (p = f()));
        }
        return p;
      };
    /* the thing that has just come up from the shelf becomes a shape */
    const take = async (id, e, quiet) => {
      if (!SHOW[id]) return;
      const n = (T.want = {});
      T.e = e;
      T.id = id;
      T.th = null;
      const m = made(id);
      try {
        const t = await V.solid.load(id, m);
        if (!t || T.want !== n) return;
        await textures(t, m);
        if (T.want !== n || !e.isConnected || !V.solid.cv) return;
        T.th = stage = t;
        T.full = true;
        T.slow = Math.min(1, (T.slow || 1) * 1.25);
        Object.assign(T, { yaw: 0, vy: 0, to: 0, pit: 0, vp: 0, lag: 0, vl: 0, home: false, late: 0, swap: null });
        sw().append(V.solid.cv);
        fit();
        paint();
        await new Promise(r => requestAnimationFrame(r));
        if (T.want !== n) return;
        e.classList.add('can3');
        X.ready?.();
        if (!t.live) {
          /* first the shape takes the place of the picture, then it stirs */ show(true);
          if (!X.still()) await sleep(270);
          if (T.want !== n || T.e !== e || T.grip || T.to) return;
        }
        if (!X.still() && !e._go && !quiet) hint();
      } catch (x) {
        console.warn('solid', x);
        T.th = null;
      }
    };
    /* it stirs once when it arrives: so one sees that it can be turned */
    const hint = () => {
      if (T.th && !T.grip) {
        if (T.th.live) show(true);
        T.vy = T.seen++ ? -2.6 : -5.2;
        go();
      }
    };
    const turn = k => {
      if (!T.th || T.home) return;
      show(true);
      T.to = Math.round(T.to / PI) * PI + k * PI;
      if (T.id === 'disc') T.wt += ((k * PI) / 6) * 5;
      go();
    };
    /* it goes back to the shelf: first it shows its face again */
    const leave = done => {
      const e = T.e;
      T.want = null;
      if (!e || !T.th || !T.on) {
        free();
        done?.();
        return;
      }
      T.grip = null;
      T.hx = T.hy = 0;
      T.to = Math.round(T.yaw / (2 * PI)) * 2 * PI;
      T.home = true;
      T.left = () => {
        T.left = null;
        done?.();
      };
      go();
    };
    const free = () => {
      if (T.run) cancelAnimationFrame(T.run);
      T.run = 0;
      show(false);
      T.on = false;
      T.e?.classList.remove('can3');
      if (V.solid.cv) {
        V.solid.cv.remove();
        if (V.mem.phone) V.solid.cv.width = V.solid.cv.height = 2;
      }
      T.e = T.th = stage = null;
      T.id = '';
      T.home = false;
      T.left = null;
    };
    /* another drawing: the thing turns once all the way round, or from its back to its front, and shows the new print */
    const change = async after => {
      const id = T.id,
        e = T.e,
        n = T.want;
      if (!T.th || (!T.on && !T.th.live) || X.still()) {
        after();
        const t = T.th;
        if (t) {
          const m = made(id);
          await V.solid.load(id, m);
          await textures(t, m);
          T.to = T.yaw = T.lag = 0;
          paint();
        }
        return;
      }
      if (id === 'bag') {
        const m = made(id);
        m.make();
        await sleep(0);
        if (T.want !== n || T.id !== id) return;
        T.swap = {
          run: () => {
            V.solid.load(id, m);
            after();
          }
        };
      } else
        T.swap = {
          run: () => {
            after();
            const m = made(id);
            textures(T.th, m);
          }
        };
      show(true);
      const behind = Math.abs(Math.round(T.to / PI)) % 2;
      if (behind || !(Math.abs(T.to - T.yaw) > 1.2)) {
        T.to = Math.round(T.to / PI) * PI + (behind ? PI : 2 * PI);
        T.vy = Math.max(T.vy, 5);
      }
      go();
    };
    /* ---- the hand ---- */
    X.hold.addEventListener('pointerdown', e => {
      const t = e.target.closest('.thing9.can3');
      if (!t || t !== T.e || e.button || T.home) return;
      const R = X.rect(T.id);
      T.grip = null;
      T.down = {
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        yaw: T.yaw,
        pit: T.pit,
        w: R.w,
        id: e.pointerId,
        side: e.clientX - t.getBoundingClientRect().left < R.w / 2 ? 1 : -1,
        trail: []
      };
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    addEventListener(
      'pointermove',
      e => {
        const q = T.down;
        if (!q || e.pointerId !== q.id) return;
        const dx = e.clientX - q.x,
          dy = e.clientY - q.y;
        if (!T.grip) {
          if (Math.hypot(dx, dy) < 6 || (e.pointerType === 'touch' && Math.abs(dx) < Math.abs(dy))) return;
          T.grip = { yaw: T.yaw, pit: T.pit };
          q.x = e.clientX;
          q.y = e.clientY;
          q.yaw = T.yaw;
          q.pit = T.pit;
          X.hold.classList.add('held');
          show(true);
          try {
            X.hold.setPointerCapture?.(q.id);
          } catch (x) {}
        }
        T.grip.yaw = q.yaw + ((e.clientX - q.x) / q.w) * 3.2;
        T.grip.pit = clamp(q.pit + ((e.clientY - q.y) / q.w) * 1.5, -0.42, 0.55);
        q.trail.push([performance.now(), T.grip.yaw]);
        if (q.trail.length > 8) q.trail.shift();
        go();
      },
      { signal: X.signal }
    );
    const up = e => {
      const q = T.down;
      if (!q || e.pointerId !== q.id) return;
      T.down = null;
      X.hold.classList.remove('held');
      if (!T.grip) {
        if (e.type === 'pointerup' && performance.now() - q.t < 600) turn(q.side);
        return;
      }
      const now = performance.now(),
        L = q.trail.filter(p => now - p[0] < 110),
        v = L.length > 1 ? ((L[L.length - 1][1] - L[0][1]) / Math.max(16, L[L.length - 1][0] - L[0][0])) * 1000 : 0;
      T.grip = null;
      const far = Math.round((T.yaw + clamp(v, -14, 14) * 0.26) / PI) * PI;
      if (T.id === 'disc') T.wt += ((Math.round((far - T.to) / PI) * PI) / 6) * 5;
      T.to = far;
      T.vy = clamp(v, -14, 14);
      go();
    };
    addEventListener('pointerup', up, { signal: X.signal });
    addEventListener('pointercancel', up, { signal: X.signal });
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!document.hidden) go();
      },
      { signal: X.signal }
    );
    V.solid.onlost = () => {
      const { id, e } = T;
      T.want = null;
      if (e) free();
      /* a little later the thing that still stands there becomes a shape again */
      if (e)
        setTimeout(() => {
          if (!T.e && e.isConnected && !e._go && !X.signal.aborted && X.now?.() === e) take(id, e);
        }, 3000);
    };
    return {
      take,
      leave,
      free,
      turn,
      change,
      hint,
      fit: () => {
        if (T.th) {
          fit();
          paint();
        }
      },
      hover: (x, y) => {
        if (X.still()) return;
        T.hx = x;
        T.hy = y;
        if (T.th && !T.home) {
          if (T.th.live && (x || y)) show(true);
          go();
        }
      },
      get id() {
        return T.id;
      },
      get T() {
        return T;
      }
    };
  };
})();
;window.VACV&&VACV('282326',document.currentScript);
