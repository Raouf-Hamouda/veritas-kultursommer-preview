/* VERITAS Arts & Culture: the drawing engine.
   One drawing function per piece. The same function gives the screen, the animation, the SVG and the large PNG.
   Light = a ramp of colours mixed in OKLab. Grain = one fine monochrome noise, computed at the size it is shown or printed. */
/* ==== older phones ==== What they do not know yet is put in its place here, before anything else runs. A phone that knows everything passes by at once */
(() => {
  const V = (window.VAC = window.VAC || {}),
    D = document;
  for (const C of [Array, String, Object.getPrototypeOf(Int8Array)])
    if (!C.prototype.at)
      Object.defineProperty(C.prototype, 'at', {
        configurable: true,
        writable: true,
        value(i) {
          i = Math.trunc(i) || 0;
          return this[i < 0 ? this.length + i : i];
        }
      });
  /* the narrowest screens, a folded phone with 280 points: the page is laid out for 320 and shown a little smaller, so nothing runs over the edge. Unfolded, it is as wide as the screen again */
  const vp = D.querySelector('meta[name="viewport"]'),
    /* on Android the keys lie over the page instead of making it lower. Other phones do so anyway and would only complain about the word */
    keys = /Android/.test(navigator.userAgent) ? ',interactive-widget=resizes-visual' : '',
    vp0 = vp && vp.content + keys,
    fold = () => {
      const w = screen.width,
        q = w < 320 ? `width=320,initial-scale=${(w / 320).toFixed(4)},viewport-fit=cover${keys}` : vp0;
      if (vp.content !== q) vp.content = q;
    };
  if (vp) {
    fold();
    addEventListener('resize', fold);
  }
  if (!Element.prototype.replaceChildren)
    Element.prototype.replaceChildren = function (...L) {
      this.textContent = '';
      this.append(...L);
    };
  if (!String.prototype.replaceAll)
    String.prototype.replaceAll = function (a, b) {
      return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(b);
    };
  /* a window over the page: the menu, the search, the tickets, the basket */
  const d0 = D.createElement('dialog');
  if (!d0.showModal) {
    const P = Object.getPrototypeOf(d0),
      up = [];
    if (!window.HTMLDialogElement) {
      window.HTMLDialogElement = function () {};
      window.HTMLDialogElement.prototype = P;
    }
    Object.defineProperty(P, 'open', {
      configurable: true,
      get() {
        return this.hasAttribute('open');
      }
    });
    P.showModal = function () {
      if (this.open) return;
      this._b0 = D.activeElement;
      this.setAttribute('open', '');
      up.push(this);
      const e = this.querySelector('[autofocus]');
      if (e) e.focus({ preventScroll: true });
    };
    P.close = function () {
      if (!this.open) return;
      this.removeAttribute('open');
      up.splice(up.indexOf(this), 1);
      if (this._b0 && this._b0.focus) this._b0.focus({ preventScroll: true });
      this.dispatchEvent(new Event('close'));
    };
    addEventListener('keydown', e => {
      const d = up[up.length - 1];
      if (e.key === 'Escape' && d && d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close();
    });
    const s = D.createElement('style');
    s.textContent =
      'dialog:not([open]){display:none!important}dialog[open]{display:block;position:fixed!important;left:0;right:0;top:0;z-index:2147480000}dialog.finder[open]{box-shadow:0 0 0 200vmax rgba(12,6,32,.62)}';
    D.head.append(s);
  }
  /* the height of the window as a measure (svh) came later than these phones: their styles are read once more and get it in points. V.oldCss is asked by stay.js as well */
  if (!(window.CSS && CSS.supports && CSS.supports('height: 1svh'))) {
    const root = D.documentElement,
      s = D.createElement('style');
    let w0 = 0;
    const say = () => {
      if (innerWidth === w0) return;
      w0 = innerWidth;
      s.textContent = `:root{--vh1:${(innerHeight / 100).toFixed(3)}px}`;
    };
    say();
    D.head.append(s);
    addEventListener('resize', say);
    V.oldCss = async u => {
      const r = await fetch(u);
      if (!r.ok) throw new Error(u);
      const t = (await r.text())
        .replace(/(\d*\.?\d+)[sdl]vh\b/g, 'calc(var(--vh1)*$1)')
        .replace(/url\((['"]?)(?!data:|https?:|\/)/g, (_, q) => `url(${q}${new URL('.', u).href}`);
      return URL.createObjectURL(new Blob([t], { type: 'text/css' }));
    };
    root.classList.add('old9');
    for (const l of D.querySelectorAll('link[rel=stylesheet]')) {
      const u = (l._u = l.href);
      V.oldCss(u).then(
        b => {
          const n = l.cloneNode();
          n._u = u;
          n.href = b;
          n.onload = () => l.remove();
          l.after(n);
        },
        () => {}
      );
    }
  }
})();
(() => {
  const V = (window.VAC = window.VAC || {});
  const TAU = Math.PI * 2,
    RAD = Math.PI / 180;
  V.TAU = TAU;
  V.RAD = RAD;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    lerp = (a, b, k) => a + (b - a) * k;
  const smooth = x => ((x = clamp(x)), x * x * (3 - 2 * x));
  V.clamp = clamp;
  V.lerp = lerp;
  V.smooth = smooth;
  V.seg = (t, a, b) => clamp((t - a) / (b - a));
  /* Goes after a goal the way a heavy thing does: it starts softly, is never quicker than top, and lands softly. The goal may move at any time. S[k] is where it stands, S[k + 'V'] how fast it goes, time about how long it stays behind. True while it is on its way */
  V.glide = (S, k, to, dt, time, top = 1e9, eps = 0.0005) => {
    const K = k + 'V',
      at = S[k],
      v = S[K] || 0;
    if (at === to && !v) return false;
    const w = 2 / time,
      x = w * dt,
      e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x),
      d = clamp(at - to, -top * time, top * time),
      t = (v + w * d) * dt;
    S[k] = at - d + (d + t) * e;
    S[K] = (v - w * t) * e;
    if (Math.abs(S[k] - to) > eps || Math.abs(S[K]) > eps * 20) return true;
    S[k] = to;
    S[K] = 0;
    return false;
  };
  V.ease = {
    out: x => 1 - Math.pow(1 - clamp(x), 4),
    io: x => ((x = clamp(x)), x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2),
    in: x => clamp(x) ** 3,
    back: x => {
      x = clamp(x);
      const c = 1.45;
      return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
    },
    spring: x => {
      x = clamp(x);
      return x === 0 ? 0 : x === 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x);
    }
  };
  V.wrap = (x, m) => ((x % m) + m) % m;
  V.rnd = s => {
    let a = s >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---- colour: the Park's nine hues, four shades each ---- */
  V.HUES = [
    ['orange', 'Brown / Orange', '4B2113', 'B46348', 'FF6633', 'FFE9E1'],
    ['red', 'Red', '421616', '9A6464', 'FF4646', 'FDE8E8'],
    ['pink', 'Violet', '3D213D', '9A6C9A', 'FF80FF', 'FCECFC'],
    ['purple', 'Purple', '333048', '817CA4', '8E7FFD', 'E4E2F6'],
    ['blue', 'Blue', '1F2A51', '546399', '426AF8', 'E6EAF7'],
    ['turquoise', 'Turquoise', '213E42', '668589', '5FD1E1', 'DBECEE'],
    ['green', 'Deep green', '2A362B', '769F79', '58B560', 'E1E9E2'],
    ['soft', 'Soft green', '434B32', '889A61', 'BEE272', 'EAEEE1'],
    ['yellow', 'Ocher', '4D4D3D', 'B4B487', 'FFFF80', 'F7F7E1']
  ];
  const s2l = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)),
    l2s = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  const hex2lab = h => {
    h = h.replace('#', '');
    const [r, g, b] = [0, 2, 4].map(i => s2l(parseInt(h.substr(i, 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  };
  const lab2rgb = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
      m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ].map(c => clamp(l2s(clamp(c))));
  };
  const lab2hex = L =>
    '#' +
    lab2rgb(L)
      .map(c =>
        Math.round(c * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('');
  const mix = (A, B, k) => {
    const a = typeof A === 'string' ? hex2lab(A) : A,
      b = typeof B === 'string' ? hex2lab(B) : B;
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
  V.mixHex = (a, b, k) => lab2hex(mix(a, b, k));
  V.hex2lab = hex2lab;
  V.lab2hex = lab2hex;
  const N = 96; // samples in a ramp
  const ramp = stops => {
    const S = stops.map(([x, c]) => [x, typeof c === 'string' ? hex2lab(c) : c]),
      out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const x = i / (N - 1);
      let j = 0;
      while (j < S.length - 2 && x > S[j + 1][0]) j++;
      const [a, A] = S[j],
        [b, B] = S[j + 1],
        k = smooth((x - a) / Math.max(1e-6, b - a));
      for (let q = 0; q < 3; q++) out[i * 3 + q] = lerp(A[q], B[q], k);
    }
    return out;
  };
  V.ramp = ramp;
  /* an edition = one hue for the sun, the hue three steps on for the shade */
  V.pair = k => {
    const w = V.HUES[k % 9],
      c = V.HUES[(k + 3) % 9];
    return {
      k,
      w: { d: '#' + w[2], m: '#' + w[3], b: '#' + w[4], p: '#' + w[5] },
      c: { d: '#' + c[2], m: '#' + c[3], b: '#' + c[4], p: '#' + c[5] }
    };
  };
  /* the day is one light. Six colours, always in the same order: black, dark purple, purple, pale purple, pale orange, orange. The hour only moves their places on the sheet (0 = top, 1 = foot, beyond = not to be seen),
   so two colours that are not neighbours never mix */
  const DAY = [
    // hour, black, dark purple, purple, pale purple, pale orange, orange
    [0, 0.33, 0.72, 1.13, 1.3, 1.4, 1.6],
    [3, 0.25, 0.6, 0.95, 1.12, 1.2, 1.36],
    [4.2, 0.1, 0.42, 0.74, 0.95, 1.02, 1.17],
    [4.9, 0, 0.25, 0.46, 0.8, 0.93, 1.07],
    [5.5, -0.12, 0.18, 0.47, 0.7, 0.82, 1],
    [7, -0.8, -0.4, 0, 0.4, 0.6, 0.88],
    [9, -1.4, -0.95, -0.42, 0.1, 0.38, 0.8],
    [10.5, -1.9, -1.4, -0.9, -0.22, 0.14, 0.68],
    [12.5, -2.2, -1.7, -1.2, -0.5, -0.04, 0.6],
    [14.5, -1.9, -1.4, -0.9, -0.25, 0.08, 0.64],
    [16, -1.4, -0.95, -0.45, 0.02, 0.3, 0.74],
    [18, -0.8, -0.4, 0, 0.38, 0.54, 0.8],
    [19.5, -0.34, 0, 0.32, 0.54, 0.66, 0.86],
    [21, 0.02, 0.3, 0.55, 0.73, 0.82, 0.97],
    [22.5, 0.22, 0.5, 0.77, 0.93, 1, 1.13],
    [24, 0.33, 0.72, 1.13, 1.3, 1.4, 1.6]
  ];
  const places = (() => {
    const n = DAY.length - 1,
      m = i => ((i % n) + n) % n,
      g = (i, q) => DAY[m(i)][q],
      T = i => DAY[m(i)][0] + 24 * Math.floor(i / n),
      SL = DAY.map((_, j) =>
        DAY[0].map((_, q) => {
          if (!q) return 0;
          const a = (g(j, q) - g(j - 1, q)) / (T(j) - T(j - 1)),
            b = (g(j + 1, q) - g(j, q)) / (T(j + 1) - T(j));
          return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
        })
      );
    return h => {
      h = V.wrap(h, 24);
      let j = 0;
      while (j < n - 1 && h >= DAY[j + 1][0]) j++;
      const A = DAY[j],
        B = DAY[j + 1],
        d = B[0] - A[0],
        x = (h - A[0]) / d,
        x2 = x * x,
        x3 = x2 * x;
      return [1, 2, 3, 4, 5, 6].map(
        q =>
          (2 * x3 - 3 * x2 + 1) * A[q] +
          (x3 - 2 * x2 + x) * d * SL[j][q] +
          (3 * x2 - 2 * x3) * B[q] +
          (x3 - x2) * d * SL[j + 1][q]
      );
    };
  })();
  V.places = places;
  const K = '#000000',
    bank = {};
  V.light = (k = 0) =>
    bank[k] ||
    (bank[k] = (() => {
      const { w, c } = V.pair(k),
        M = mix;
      const R = {
        // light inside a form, always from its warm end to its cool end
        beam: ramp([
          [0, w.b],
          [0.3, w.b],
          [0.47, M(w.b, w.p, 0.75)],
          [0.53, w.p],
          [0.6, c.p],
          [0.8, c.b],
          [1, c.b]
        ]),
        long: ramp([
          [0, w.b],
          [0.22, w.b],
          [0.38, w.p],
          [0.45, c.p],
          [0.62, c.b],
          [0.8, c.d],
          [1, K]
        ]),
        warm: ramp([
          [0, w.p],
          [0.22, w.p],
          [0.5, M(w.p, w.b, 0.6)],
          [0.72, w.b],
          [1, w.b]
        ]),
        ember: ramp([
          [0, w.p],
          [0.2, M(w.p, w.b, 0.5)],
          [0.42, w.b],
          [0.72, w.d],
          [1, K]
        ]),
        cool: ramp([
          [0, c.p],
          [0.2, c.p],
          [0.55, c.b],
          [0.82, c.d],
          [1, K]
        ]),
        dusk: ramp([
          [0, c.b],
          [0.45, c.d],
          [1, K]
        ])
      };
      const C0 = [K, c.d, c.b, c.p, w.p, w.b].map(hex2lab),
        mem = new Map(),
        /* first light: the sun is still under the horizon, so every colour is lower, and pink stands where purple and orange meet */ C1 =
          ['#0a0912', '#282547', '#564f95', '#bcb2d7', '#cca2c2', '#e59b93'].map(hex2lab),
        low = h => {
          const x = 1 - Math.abs(h - 4.9) / 1.2;
          return x > 0 ? smooth(x) : 0;
        };
      const skyAt = h => {
        const key = Math.round(V.wrap(h, 24) * 240);
        if (mem.has(key)) return mem.get(key);
        const T = places(key / 240),
          v = k ? 0 : low(key / 240),
          C = v ? C0.map((a, i) => a.map((x, q) => lerp(x, C1[i][q], v))) : C0,
          o = new Float32Array(N * 3),
          put = (i, A, B, f) => {
            for (let q = 0; q < 3; q++) o[i * 3 + q] = lerp(A[q], B[q], f);
          },
          m = smooth((T[1] - T[0]) / (T[2] - T[0]));
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1);
          if (t <= T[0]) put(i, C[0], C[0], 0);
          else if (t >= T[5]) put(i, C[5], C[5], 0);
          else if (t < T[2]) {
            /* from night to purple in one breath: the dark purple is passed, not stopped at */ const f = smooth(
              (t - T[0]) / (T[2] - T[0])
            );
            f < m ? put(i, C[0], C[1], f / m) : put(i, C[1], C[2], (f - m) / (1 - m));
          } else {
            let j = 2;
            while (j < 4 && t > T[j + 1]) j++;
            put(i, C[j], C[j + 1], smooth((t - T[j]) / (T[j + 1] - T[j])));
          }
        }
        if (mem.size > 1200) mem.clear();
        mem.set(key, o);
        return o;
      };
      return { w, c, R, skyAt };
    })());
  const sample = (r, t) => {
    t = clamp(t) * (N - 1);
    const i = Math.min(N - 2, t | 0),
      f = t - i;
    return [0, 1, 2].map(q => lerp(r[i * 3 + q], r[i * 3 + 3 + q], f));
  };
  V.sample = (r, t) => lab2hex(sample(r, t));
  V.skyHex = (h, t, k = 0) => lab2hex(sample(V.light(k).skyAt(h), t));
  V.css = (r, dir = 'to bottom', n = 20) =>
    `linear-gradient(${dir},${Array.from({ length: n + 1 }, (_, i) => lab2hex(sample(r, i / n)) + ' ' + ((i / n) * 100).toFixed(1) + '%').join(',')})`;

  /* ==== the room a phone gives ====
   A phone stops a page that takes too much of its graphics memory: the page goes white and is loaded again. So on a phone nothing is kept that nobody sees, and what goes, goes at once.
   phone = a small screen that is touched. drop = a sheet is given back now, not when the browser finds the time. free = a file says what else it can give back. trim = all of that is given back */
  const TOUCH = matchMedia('(pointer: coarse)').matches,
    PHONE = TOUCH && Math.min(screen.width, screen.height) <= 600,
    FREE = new Map(),
    AGAIN = new Map(),
    TIDY = new Map(),
    drop = c => {
      if (c && c.width) c.width = c.height = 0;
    },
    /* for sheets that may still be in use for the drawing that is being made */ dropSoon = L => {
      L = [...L];
      if (L.length) setTimeout(() => L.forEach(drop), 0);
    },
    trim = () => {
      for (const f of [...FREE.values()])
        try {
          f();
        } catch (e) {}
    };
  /* a photograph that fills the width of a phone is there with exactly as many points as the common phones have. It is shown point for point then: sharper than the large file, which a phone has to shrink, and half as heavy once it is unpacked. A width in between would be softer than the large file, so the large one stands in the list again just before each of them: every other screen takes that. They are said to be one point wider than they are, because Safari reckons 430 by 3 as a little more than 1290 */
  V.widths = (f, small = 800, large = 1600) =>
    `${f}-${small}.webp ${small}w,${[960, 1080, 1125, 1170, 1179, 1206, 1290, 1320]
      .map(w => (w - 2 > small ? `${f}.webp ${w - 2}w,` : '') + `${f}-${w}.webp ${w + 1}w`)
      .join()},${f}.webp ${large}w`;
  /* one that has a margin on a phone, or grows while the page moves: the small file or the large one */
  V.files = f => `${f}-800.webp 800w,${f}.webp 1600w`;
  V.mem = {
    phone: PHONE,
    touch: TOUCH,
    drop,
    dropSoon,
    trim,
    top: 8192,
    free: (name, f) => FREE.set(name, f),
    again: (name, f) => AGAIN.set(name, f),
    tidy: (name, f) => TIDY.set(name, f)
  };
  /* every few seconds what was not used for a while is given back, on a phone soon, on a computer later. As long as somebody scrolls, only the large things: pictures whose drawings are far away, and what was worked out from them */
  const LARGE = ['pictures', 'trays'],
    AFTER = PHONE ? [4000, 8000] : [7000, 20000];
  setInterval(() => {
    if (document.hidden) return;
    const on = V.rolls && V.rolls();
    for (const [k, f] of [...TIDY])
      if (!on || LARGE.includes(k))
        try {
          f(AFTER[LARGE.includes(k) ? 0 : 1]);
        } catch (e) {}
  }, 2000);
  /* Safari says that letters are there a little before it writes with them, and a title measured in that moment came out too small. So a word is measured twice, each time with other letters behind the ones it asks for: as long as the two widths differ, they are not there */
  const inkpen = document.createElement('canvas').getContext('2d');
  V.wrote = ([font, text = 'KULTRSOMEÄÖÜ']) => {
    const [a, b] = ['monospace', 'serif'].map(k => {
      inkpen.font = font + ', ' + k;
      return inkpen.measureText(text).width;
    });
    return Math.abs(a - b) < 0.5;
  };
  /* letters that do not come, or come late, never hold the page up: after a few seconds it goes on without them */
  V.fontsIn = (L, ms = 3000) => {
    const till = performance.now() + ms,
      all = L || [['400 40px VAC'], ['400 40px Sans']];
    return Promise.race([
      (L ? Promise.all(L.map(f => document.fonts.load(...f))) : document.fonts.ready).catch(() => {}),
      new Promise(ok => setTimeout(ok, ms))
    ]).then(
      () =>
        new Promise(ok => {
          const look = () => (performance.now() > till || all.every(V.wrote) ? ok() : setTimeout(look, 24));
          look();
        })
    );
  };
  /* The phone has taken the card away. It does that when there is too little room, so everything is given back first, and a new card is only asked for after a moment, each time a longer one. What stands on the page stays there meanwhile */
  let shock0 = -1e9,
    shocks = 0,
    restTill = 0;
  V.mem.shock = () => {
    const n = performance.now();
    if (n - shock0 < 600) return;
    shocks = n - shock0 > 60000 ? 1 : shocks + 1;
    shock0 = n;
    const wait = shocks < 2 ? 160 : shocks < 3 ? 1200 : 4000;
    restTill = n + wait;
    if (shocks > 4) goSoft('card lost');
    setTimeout(() => {
      trim();
      if (V.lost) V.lost();
    }, 0);
    setTimeout(() => {
      for (const f of [...AGAIN.values()])
        try {
          f();
        } catch (e) {}
      V.redrawAll();
    }, wait);
  };
  /* ---- the light on the graphics card ---- */
  /* three boards, small, middle and large: a small drawing never pays for the size of a large one. A phone has two of them */
  const boards = [];
  /* What comes back from the card is always a whole sheet, so a sheet follows the size of what is drawn on it: it grows at once, and when for a while nothing large was asked for, it becomes smaller again */
  V.fitSheet = (C, w, h) => {
    /* in Safari and Firefox every row of the sheet costs time and another size costs none, in Chrome it is the other way round */ const cv =
        C.cv,
      n = performance.now(),
      step = V.aside ? 96 : 448,
      up = v => Math.ceil(v / step) * step;
    if (!(n - C.ft < 600)) {
      const w1 = Math.max(C.fw, w),
        h1 = up(Math.max(C.fh, h));
      if (C.fw && w1 * h1 < cv.width * cv.height * (V.aside ? 0.84 : 0.62)) {
        cv.width = w1;
        cv.height = h1;
      }
      C.ft = n;
      C.fw = w;
      C.fh = h;
    } else {
      if (w > C.fw) C.fw = w;
      if (h > C.fh) C.fh = h;
    }
    if (cv.width < w || cv.height < h) {
      cv.width = Math.max(cv.width, w);
      cv.height = Math.max(cv.height, h > cv.height ? up(h) : h);
    }
  };
  /* a computer without a usable graphics card draws the same light itself: every ramp is mixed beforehand, in twelve strengths of grain */
  const TN = 384,
    GN = 12,
    NZ = 512;
  let nA = null,
    nB = null,
    buf = null,
    outA = null;
  const luts = new WeakMap(),
    sst = (a, b, x) => smooth((x - a) / (b - a)),
    PLACE8 = Uint16Array.from({ length: 256 }, (_, i) => Math.round((i / 255) * (TN - 1)));
  const lutOf = (r, amp) => {
    const m = luts.get(r);
    if (m && m.amp === amp) return m.d;
    const d = new Uint32Array(TN * GN);
    for (let i = 0; i < TN; i++) {
      const t = (i / (TN - 1)) * (N - 1),
        j = Math.min(N - 2, t | 0),
        f = t - j,
        l = lerp(r[j * 3], r[j * 3 + 3], f),
        a = lerp(r[j * 3 + 1], r[j * 3 + 4], f),
        b = lerp(r[j * 3 + 2], r[j * 3 + 5], f),
        k = sst(0.02, 0.34, l) * (1 - 0.62 * sst(0.72, 1, l)) * amp * 1.25;
      for (let g = 0; g < GN; g++) {
        const q = lab2rgb([l + (((g + 0.5) / GN) * 2 - 1) * k, a, b]);
        d[i * GN + g] = (Math.round(q[2] * 255) << 16) | (Math.round(q[1] * 255) << 8) | Math.round(q[0] * 255);
      }
    }
    luts.set(r, { amp, d });
    return d;
  };
  const SOFT = {
    soft: true,
    cv: null,
    run(mask, w, h, rows, o) {
      let c = this.cv;
      if (!c) {
        c = this.cv = document.createElement('canvas');
        c.width = c.height = 64;
        this.x = c.getContext('2d', { willReadFrequently: true });
      }
      if (c.width < w || c.height < h) {
        c.width = Math.max(c.width, w);
        c.height = Math.max(c.height, h);
      }
      if (!nA) {
        const R = V.rnd(27);
        nA = new Int8Array(NZ * NZ);
        nB = new Uint8Array(NZ * NZ);
        for (let i = 0; i < NZ * NZ; i++) {
          nA[i] = Math.round((R() + R() - 1) * 1.25 * 0.02 * (TN - 1));
          nB[i] = Math.min(GN - 1, (((R() + R()) / 2) * GN) | 0);
        }
      }
      const I = new Uint32Array(mask.getContext('2d').getImageData(0, 0, w, h).data.buffer),
        n = w * h;
      if (!buf || buf.byteLength < n * 4) {
        buf = new ArrayBuffer(n * 4);
        outA = new Uint32Array(buf);
      }
      const O = outA,
        L = rows.map(r => lutOf(r, o.amp)),
        NR = L.length - 1,
        G2 = Math.max(1, Math.round(o.gs || 1)),
        sx = ((o.seed * 197) | 0) + (o.ox | 0),
        sy = ((o.seed * 89) | 0) + (o.oy | 0),
        jk = o.jit === 0.02 ? 0 : o.jit / 0.02;
      for (let y = 0, i = 0; y < h; y++) {
        const ny = (((G2 > 1 ? (y / G2) | 0 : y) + sy) & (NZ - 1)) * NZ;
        for (let x = 0; x < w; x++, i++) {
          const v = I[i],
            a = v >>> 24;
          if (a === 0) {
            O[i] = 0;
            continue;
          }
          let g = (v >>> 8) & 255;
          if (a < 153) {
            let A = a,
              u;
            if (x < w - 1 && (u = I[i + 1]) >>> 24 > A) {
              A = u >>> 24;
              g = (u >>> 8) & 255;
            }
            if (x && (u = I[i - 1]) >>> 24 > A) {
              A = u >>> 24;
              g = (u >>> 8) & 255;
            }
            if (y < h - 1 && (u = I[i + w]) >>> 24 > A) {
              A = u >>> 24;
              g = (u >>> 8) & 255;
            }
            if (y && (u = I[i - w]) >>> 24 > A) g = (u >>> 8) & 255;
          }
          g >>= 2;
          if (g > NR) g = NR;
          const k = ny + (((G2 > 1 ? (x / G2) | 0 : x) + sx) & (NZ - 1));
          let t = PLACE8[v & 255] + (jk ? (nA[k] * jk) | 0 : nA[k]);
          t = t < 0 ? 0 : t > TN - 1 ? TN - 1 : t;
          let c1 = L[g][t * GN + nB[k]];
          const s = (v >>> 16) & 255;
          if (s < 125) {
            const f = Math.pow(s / 127.5, 1.25);
            c1 = ((((c1 >>> 16) * f) | 0) << 16) | (((((c1 >>> 8) & 255) * f) | 0) << 8) | ((c1 & 255) * f) | 0;
          }
          O[i] = (a << 24) | c1;
        }
      }
      this.x.putImageData(new ImageData(new Uint8ClampedArray(buf, 0, n * 4), w, h), 0, c.height - h);
      return c;
    }
  };
  /* then the second engine is fetched (soft.js), which works out the great lights as well */
  const ME1 = document.currentScript.src,
    fetch2 = () => {
      if (!document.querySelector('script[src*="js/soft.js"]')) {
        const e = document.createElement('script');
        e.src = ME1.replace('js/light.js', 'js/soft.js');
        document.head.append(e);
      }
    },
    /* Without a card every sheet lies in the memory of the page. Safari otherwise takes a sheet over a moment too late, when the next piece already stands on it, and the pieces of a picture end up in the wrong places. A sheet that was begun with a card is asked for one point after each piece: then the piece is really there.
   While the card is only being woken ('starting') the sheets stay the card's own: it takes over in a moment, and a sheet in the memory of the page would be slow for ever after */
    here = () => {
      const P = HTMLCanvasElement.prototype,
        g = P.getContext;
      document.querySelectorAll('canvas').forEach(c => (c._card9 = true));
      if (P._here9) return;
      P._here9 = true;
      P.getContext = function (k, o) {
        if (k === '2d' && V.soft) {
          if (V.soft === 'starting') this._card9 = true;
          else o = { willReadFrequently: true, ...o };
        }
        return g.call(this, k, o);
      };
    },
    goSoft = why => {
      if (!V.soft) {
        V.soft = why || true;
        here();
        noPool();
        fetch2();
      }
      return SOFT;
    };
  V.goSoft = goSoft;
  V.softFile = fetch2;
  V.landed = x => {
    if (V.soft && x.canvas._card9) x.getImageData(0, 0, 1, 1);
  };
  /* a card that is only a program on the processor is no card */
  const noCard = gl => {
    try {
      const e = gl.getExtension('WEBGL_debug_renderer_info'),
        n = String((e && gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER));
      return (
        !/[?&]card=any/.test(location.search) && /swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(n)
      );
    } catch (e) {
      return false;
    }
  };
  if (/[?&]soft=1/.test(location.search))
    addEventListener('DOMContentLoaded', () => goSoft('asked for'), { once: true });
  /* has the card written this program? Asked without waiting for the answer. Where a browser cannot be asked, a flag set behind the work tells it */
  V.isWritten = (gl, p) => {
    if (p._w || gl.isContextLost()) return true;
    if (gl._par === undefined) gl._par = !!gl.getExtension('KHR_parallel_shader_compile');
    if (gl._par) return (p._w = !!gl.getProgramParameter(p, 0x91b1));
    if (!p._f) {
      p._f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      p._t = performance.now();
      gl.flush();
      return false;
    }
    return (p._w = gl.getSyncParameter(p._f, gl.SYNC_STATUS) === gl.SIGNALED || performance.now() - p._t > 8000);
  };
  /* a board is begun, and taken when its program is written. Until then another board draws, or the processor */
  const begun = [],
    GLR = (w = 1e9, h = 1e9, forms = 0) => {
      if (V.soft) return SOFT;
      const n = w <= 720 && h <= 1300 ? 0 : PHONE || (w <= 1420 && h <= 2400) ? 1 : 2,
        ok = k =>
          boards[k] &&
          !boards[k].gl.isContextLost() &&
          (!(forms & 1) || !!boards[k].forms) &&
          (!(forms & 2) || !!boards[k].plain);
      /* forms that the card draws itself need a board that can do it already: 1 = the hall, 2 = plain forms */ if (
        forms
      )
        return boards[[n, 1, 2, 0].find(ok)] || SOFT;
      if (ok(n)) return boards[n];
      if (performance.now() < restTill) return ok(1) ? boards[1] : ok(0) ? boards[0] : ok(2) ? boards[2] : SOFT;
      const b = begun[n] || (begun[n] = board(n));
      if (V.soft) return SOFT;
      if (b.written()) {
        begun[n] = null;
        return b.end() || goSoft('card refuses');
      }
      return ok(1) ? boards[1] : ok(0) ? boards[0] : ok(2) ? boards[2] : SOFT;
    };
  /* ---- Plain forms: strips with four corners, discs, discs cut by a line, parts of a ring, and the soft fields of light. Most drawings are made of nothing else. The card draws them from a few numbers,
   as many as one likes in one go, so nothing has to be painted on the page and carried over. Each form is one row of 52 numbers: the four corners in which it lies, up to four straight edges, a circle it lies in,
   a circle it lies around, how the light runs through it, the window it is seen through, and a round window ---- */
  V.plainOn = (gl, sh) => {
    const v = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c2; layout(location=3) in vec4 c3; layout(location=4) in vec4 c4; layout(location=5) in vec4 c5; layout(location=6) in vec4 c6; layout(location=7) in vec4 c7; layout(location=8) in vec4 c8; layout(location=9) in vec4 c9; layout(location=10) in vec4 c10; layout(location=11) in vec4 c11; layout(location=12) in vec4 c12;
uniform vec2 Z; flat out vec4 X,Y,C,I,O,G,H,V,A,B,D; void main(){ X=c2; Y=c3; C=c4; I=c5; O=c6; G=c7; H=c8; V=c9; A=c10; B=c11; D=c12; vec2 p=gl_VertexID==0?a.xy:gl_VertexID==1?a.zw:gl_VertexID==2?b.xy:b.zw; gl_Position=vec4(p/Z*2.-1.,0,1); }`,
      f = `#version 300 es
precision highp float; flat in vec4 X,Y,C,I,O,G,H,V,A,B,D; uniform sampler2D S,N; out vec4 o;
float off(vec4 c,vec2 p){ vec2 s=(p-c.xy)*c.zw; float l=max(length(s),1e-6); return (1.-l)*l/max(length(s*c.zw),1e-9); }
vec4 grow(float t){ vec4 x=vec4(1.+t,t,1.-t,2.-t),a=(7.*x*x*x-12.*x*x+16./3.)/6.,b=(-7./3.*x*x*x+12.*x*x-20.*x+32./3.)/6.; return vec4(b.x,a.y,a.z,b.w); }
void main(){ vec2 p=gl_FragCoord.xy; float k=1.-dot(clamp(.5-(X*p.x+Y*p.y+C),0.,1.),vec4(1)); if(I.z>0.) k-=clamp(.5-off(I,p),0.,1.); if(O.z>0.) k-=clamp(.5+off(O,p),0.,1.);
 vec4 w=clamp(vec4(p-B.xy,B.zw-p)+.5,0.,1.); k=clamp(k,0.,1.)*max(0.,w.x+w.z-1.)*max(0.,w.y+w.w-1.)*A.x; if(D.z>0.) k*=clamp(.5+off(D,p),0.,1.); if(k<=0.) discard;
 vec2 q=vec2(dot(G.xyz,vec3(p,1)),dot(H.xyz,vec3(p,1))); float u=q.x, v;
 if(G.w>2.5){ /* a field: its points grow into each other as softly as the browser enlarges a picture */ vec2 c=floor(q); vec4 a=grow(q.x-c.x),b=grow(q.y-c.y); ivec2 e=ivec2(c),n=ivec2(V.xy)-1,at=ivec2(A.zw); v=0.; for(int y=0;y<4;y++){ float r=0.; for(int x=0;x<4;x++) r+=a[x]*texelFetch(N,at+clamp(e+ivec2(x-1,y-1),ivec2(0),n),0).x; v+=b[y]*r; } }
 else { if(G.w>1.5){ float t=fract(atan(q.y,q.x)*.15915494309+1.); u=t*H.w; if(u>1.) u=t<.5+.5/H.w?1.:0.; } else if(G.w>.5) u=(length(q)-H.w)/(1.-H.w); u=clamp(u,0.,1.);
  if(A.y<0.) v=mix(V.x,V.y,u); else { float t=u*255.; int i=int(min(t,254.)), r=int(A.y); v=mix(texelFetch(S,ivec2(i,r),0).x,texelFetch(S,ivec2(i+1,r),0).x,t-float(i)); } }
 o=vec4(clamp(v,0.,1.),V.z,V.w,1.)*k; }`,
      p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    return {
      written: () => V.isWritten(gl, p),
      end: () => {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          if (!gl.isContextLost()) console.log(gl.getProgramInfoLog(p));
          return null;
        }
        const was = gl.getParameter(gl.VERTEX_ARRAY_BINDING),
          va = gl.createVertexArray(),
          vb = gl.createBuffer(),
          Z = gl.getUniformLocation(p, 'Z'),
          sheet = u => {
            const t = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + u);
            gl.bindTexture(gl.TEXTURE_2D, t);
            for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
              gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
            for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
              gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
            return { t, u, h: 0 };
          },
          via = sheet(5),
          net = sheet(6);
        gl.bindVertexArray(va);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        for (let i = 0; i < 13; i++) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 208, i * 16);
          gl.vertexAttribDivisor(i, 1);
        }
        gl.useProgram(p);
        gl.uniform1i(gl.getUniformLocation(p, 'S'), 5);
        gl.uniform1i(gl.getUniformLocation(p, 'N'), 6);
        gl.bindVertexArray(was);
        let R = new Float32Array(52 * 512),
          S = new Float32Array(256 * 64),
          n = 0,
          r = 0,
          nets = [];
        return {
          /* room for one more form: gives back where its numbers begin */ row() {
            if ((n + 1) * 52 > R.length) {
              const q = new Float32Array(R.length * 2);
              q.set(R);
              R = q;
            }
            return n++ * 52;
          },
          get R() {
            return R;
          },
          /* the light changes several times on its way: L = [[how far, place on the ramp], ...] */
          steps(L) {
            if ((r + 1) * 256 > S.length) {
              const q = new Float32Array(S.length * 2);
              q.set(S);
              S = q;
            }
            const at = r * 256;
            let i = 0,
              u = L[0][0] * 255,
              v = Math.round(clamp(L[0][1]) * 255) / 255;
            while (i <= u && i < 256) S[at + i++] = v;
            for (let j = 1; j < L.length; j++) {
              const b = L[j][0] * 255,
                w = Math.round(clamp(L[j][1]) * 255) / 255,
                k = b > u ? (w - v) / (b - u) : 0,
                m = Math.min(255, b);
              while (i <= m) {
                S[at + i] = v + (i - u) * k;
                i++;
              }
              u = b;
              v = w;
            }
            while (i < 256) S[at + i++] = v;
            return r++;
          },
          /* a field worked out point by point: numbers go over as numbers */
          field(d, w, h) {
            for (const q of nets) if (q.d === d) return q;
            const l = nets[nets.length - 1],
              q = { d, w, h, x: 0, y: 0, low: 0 };
            if (l) {
              if (l.x + l.w + w <= 1024) {
                q.x = l.x + l.w;
                q.y = l.y;
                q.low = Math.max(l.low, l.y + h);
              } else {
                q.y = l.low;
                q.low = l.low + h;
              }
            } else q.low = h;
            nets.push(q);
            return q;
          },
          paint(W, H) {
            if (!n) return;
            gl.useProgram(p);
            gl.uniform2f(Z, W, H);
            if (r) {
              gl.activeTexture(gl.TEXTURE5);
              gl.bindTexture(gl.TEXTURE_2D, via.t);
              if (via.h < r) {
                via.h = Math.max(64, (r * 1.5) | 0);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 256, via.h, 0, gl.RED, gl.FLOAT, null);
              }
              gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, r, gl.RED, gl.FLOAT, S, 0);
            }
            if (nets.length) {
              const h = nets[nets.length - 1].low;
              gl.activeTexture(gl.TEXTURE6);
              gl.bindTexture(gl.TEXTURE_2D, net.t);
              if (net.h < h) {
                net.h = Math.max(128, (h * 1.5) | 0);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, net.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
              }
              for (const q of nets)
                gl.texSubImage2D(gl.TEXTURE_2D, 0, q.x, q.y, q.w, q.h, gl.RGBA, gl.UNSIGNED_BYTE, q.d);
            }
            gl.bindVertexArray(va);
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, R.subarray(0, n * 52), gl.STREAM_DRAW);
            gl.enable(gl.BLEND);
            gl.blendEquation(gl.FUNC_ADD);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
            gl.disable(gl.BLEND);
            n = r = 0;
            nets = [];
          }
        };
      }
    };
  };
  /* ---- What the card draws by itself. A form goes over as its corners, with the distance to each of its edges, so every edge is as fine as one painted on the page. Where several forms of one layer
   lie over one another they count once. D.poly collects forms, D.shades writes them as shadows in four layers, D.paint lays them down as light, D.room is the hall with its five sides ---- */
  V.formsOf = (gl, sh) => {
    const V1 = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; uniform vec2 Z; out vec4 A,B,C; void main(){ A=a; B=b; C=c; gl_Position=vec4(p/Z*2.-1.,0,1); }`,
      F1 = `#version 300 es
precision highp float; in vec4 A,B,C; out vec4 o; void main(){ vec4 u=clamp(.5-A,0.,1.),v=clamp(.5-B,0.,1.); o=C*clamp(1.-dot(u,vec4(1))-dot(v,vec4(1)),0.,1.); }`,
      /* the light of the five sides of the hall is worked out on a coarse net, 44 steps at most, and grows softly from there: that softness is part of the picture. For every point the light, and how it looks in the shadow */
      F2 = `#version 300 es
precision highp float; uniform vec4 G,C,D,Q,X[5]; uniform vec3 N; uniform vec2 J[5]; out vec4 o;
float lamp(float h,vec3 p){ vec3 d=(N-p)/G.x; float q=dot(d,d); return Q.x+Q.y*log(h/G.x/(q*sqrt(q)+.10)); }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy); int i=c.x/46; vec2 at=vec2(c.x-i*46,c.y); if(i>4||at.x>=J[i].x||at.y>=J[i].y){o=vec4(0);return;} vec2 p=X[i].xy+(at+.5)/J[i]*X[i].zw; float v; if(i==4){ float x=clamp((distance(p,D.xy)/D.z-1.)/2.2,0.,1.); v=Q.z-.20*x*x*(3.-2.*x); } else {
 float u=i==0?C.y/max(.5,C.y-p.y):i==1?C.x/max(.5,C.x-p.x):i==2?(C.z-C.x)/max(.5,p.x-C.x):(C.w-C.y)/max(.5,p.y-C.y), z=clamp(G.y*(u-1.),0.,G.z*1.2); vec2 w=C.xy+(p-C.xy)*(G.y+z)/G.y;
 v=i==0?min(.74,lamp(N.y*.30,vec3(w.x,0,z))):i==1?min(.74,lamp(max(N.x,C.z*.16)*.5,vec3(0,w.y,z))):i==2?min(.74,lamp(max(C.z-N.x,C.z*.16)*.5,vec3(C.z,w.y,z))):min(.97,lamp(C.w-N.y,vec3(w.x,C.w,z))); }
 o=vec4(clamp(v,0.,1.),clamp(v*.60-.015,.10,.50),0,1); }`,
      F3 = `#version 300 es
precision highp float; uniform sampler2D S,L; uniform vec4 T,G,C,D,Q,X[5]; uniform vec2 J[5]; out vec4 o;
vec4 grow(float t){ vec4 x=vec4(1.+t,t,1.-t,2.-t),a=(7.*x*x*x-12.*x*x+16./3.)/6.,b=(-7./3.*x*x*x+12.*x*x-20.*x+32./3.)/6.; return vec4(b.x,a.y,a.z,b.w); }
float side(int i,vec2 p,float deep){ vec2 s=(X[i].zw+1.)/(J[i]-1.), c=(p-X[i].xy+.5)/s, f=floor(c); vec4 u=grow(c.x-f.x),v=grow(c.y-f.y); ivec2 b=ivec2(f),n=ivec2(J[i])-1; vec2 r=vec2(0); for(int y=0;y<4;y++){ vec2 q=vec2(0); for(int x=0;x<4;x++) q+=u[x]*texelFetch(L,clamp(b+ivec2(x-1,y-1),ivec2(0),n)+ivec2(i*46,0),0).xy; r+=v[y]*q; } return i==4?r.x:mix(r.x,r.y,deep); }
void main(){ vec2 p=(gl_FragCoord.xy-T.zw)/T.xy; float g[5]; vec2 d[5]; g[0]=(C.y-p.y)/C.y; g[1]=(C.x-p.x)/C.x; g[2]=(p.x-C.x)/(C.z-C.x); g[3]=(p.y-C.y)/(C.w-C.y); g[4]=G.w;
 d[0]=vec2(0,-1./C.y/T.y); d[1]=vec2(-1./C.x/T.x,0); d[2]=vec2(1./(C.z-C.x)/T.x,0); d[3]=vec2(0,1./(C.w-C.y)/T.y); d[4]=vec2(0);
 /* the side that is nearest, and the next one behind it: where they meet, the edge is shared between them */ int a=4,b=4; float x=-1e9,y=-1e9; for(int i=0;i<5;i++){ if(g[i]>x){b=a;y=x;a=i;x=g[i];} else if(g[i]>y){b=i;y=g[i];} }
 float k=clamp(.5-(x-y)/max(1e-9,length(d[a]-d[b])),0.,.5), deep=dot(texelFetch(S,ivec2(gl_FragCoord.xy),0),vec4(.25)), v=side(a,p,deep); if(k>0.) v=mix(v,side(b,p,deep),k);
 float s=0.; if(D.w>0.){ s=clamp(.5-(length((p-D.xy)*T.xy)-D.z*T.x),0.,1.); float t=clamp((D.y+D.z-p.y)/(2.*D.z),0.,1.); v=mix(v,t<.30?mix(.86,.865,t/.30):t<.62?mix(.865,.95,(t-.30)/.32):mix(.95,1.,(t-.62)/.38),s); }
 o=vec4(v,Q.w,(127.+s)/255.,1.); }`,
      V2 = '#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0,1);}';
    const mk = (v, f) => {
        const p = gl.createProgram();
        gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
        gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
        gl.linkProgram(p);
        return p;
      },
      P1 = mk(V1, F1),
      P2 = mk(V2, F2),
      P3 = mk(V2, F3);
    return {
      written: () => {
        const L = [P1, P2, P3].map(p => V.isWritten(gl, p));
        return L.every(Boolean);
      },
      end: light0 => {
        for (const p of [P1, P2, P3])
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            if (!gl.isContextLost()) console.log(gl.getProgramInfoLog(p));
            return null;
          }
        const light = { f: null, w: 0, h: 0 },
          sheet = u => {
            const t = gl.createTexture(),
              f = gl.createFramebuffer();
            gl.activeTexture(gl.TEXTURE0 + u);
            gl.bindTexture(gl.TEXTURE_2D, t);
            for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
              gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
            for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
              gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
            return { t, f, u, w: 0, h: 0 };
          },
          deep = sheet(3),
          net = sheet(4),
          U = (p, L) => Object.fromEntries(L.map(n => [n, gl.getUniformLocation(p, n)])),
          u1 = U(P1, ['Z']),
          u2 = U(P2, ['G', 'C', 'D', 'Q', 'N', 'X', 'J']),
          u3 = U(P3, ['S', 'L', 'T', 'G', 'C', 'D', 'Q', 'X', 'J']);
        const grow = (q, w, h) => {
          if (q.w >= w && q.h >= h) return;
          q.w = Math.max(q.w, w);
          q.h = Math.max(q.h, h);
          gl.activeTexture(gl.TEXTURE0 + q.u);
          gl.bindTexture(gl.TEXTURE_2D, q.t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, q.w, q.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0);
        };
        const va = gl.createVertexArray(),
          vb = gl.createBuffer(),
          ib = gl.createBuffer();
        gl.bindVertexArray(va);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        [
          [2, 0],
          [4, 2],
          [4, 6],
          [4, 10]
        ].forEach(([n, at], i) => {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, n, gl.FLOAT, false, 56, at * 4);
        });
        const vq = gl.createVertexArray();
        gl.bindVertexArray(vq);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        let F = new Float32Array(14 * 4096),
          I = new Uint16Array(24576),
          nv = 0,
          ni = 0;
        const need = (v, i) => {
          if ((nv + v) * 14 > F.length) {
            const q = new Float32Array(F.length * 2);
            q.set(F);
            F = q;
          }
          if (ni + i > I.length) {
            const q = new Uint16Array(I.length * 2);
            q.set(I);
            I = q;
          }
        };
        const draw = (q, box, how) => {
            gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
            gl.viewport(0, 0, q.w, q.h);
            gl.scissor(...box);
            if (!ni) return;
            gl.useProgram(P1);
            gl.uniform2f(u1.Z, q.w, q.h);
            gl.bindVertexArray(va);
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, F.subarray(0, nv * 14), gl.STREAM_DRAW);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.STREAM_DRAW);
            gl.enable(gl.BLEND);
            how();
            gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
            gl.disable(gl.BLEND);
            nv = ni = 0;
          },
          wipe = (q, box) => {
            gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
            gl.scissor(...box);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          };
        return {
          open() {
            nv = ni = 0;
            const q = light0(1, 1);
            light.f = q.f;
            light.w = q.w;
            light.h = q.h;
          },
          /* P: the corners in points of the sheet, at most eight, bulging outwards everywhere; c: place on the ramp, ramp, strength, 1 (or which layer); out[i]: the edge from corner i on lies on another form and reaches a point further */
          poly(P, c, out) {
            const Q = [],
              o = [];
            P.forEach((p, i) => {
              const l = Q[Q.length - 1];
              if (l && Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 0.02) {
                o[o.length - 1] = out ? out[i] : 0;
                return;
              }
              Q.push(p);
              o.push(out ? out[i] : 0);
            });
            while (
              Q.length > 2 &&
              Math.abs(Q[0][0] - Q[Q.length - 1][0]) + Math.abs(Q[0][1] - Q[Q.length - 1][1]) < 0.02
            ) {
              Q.pop();
              o.pop();
            }
            const n = Q.length;
            if (n < 3 || n > 8 || nv > 65000) return;
            let area = 0;
            for (let i = 0; i < n; i++) {
              const a = Q[i],
                b = Q[(i + 1) % n];
              area += a[0] * b[1] - b[0] * a[1];
            }
            if (Math.abs(area) < 0.02) return;
            const s = area > 0 ? 1 : -1,
              E = [];
            for (let i = 0; i < n; i++) {
              const a = Q[i],
                b = Q[(i + 1) % n],
                l = Math.hypot(b[0] - a[0], b[1] - a[1]),
                x = (-(b[1] - a[1]) / l) * s,
                y = ((b[0] - a[0]) / l) * s,
                k = o[i] ? 1.5 : 0;
              E.push([x, y, k - x * a[0] - y * a[1], 1 + k]);
            }
            need(n * 2, (2 * n - 2) * 3);
            const v0 = nv;
            for (let i = 0; i < n; i++) {
              const p = Q[i];
              for (const e of [E[(i + n - 1) % n], E[i]]) {
                const x = p[0] - e[0] * e[3],
                  y = p[1] - e[1] * e[3];
                let q = nv++ * 14;
                F[q++] = x;
                F[q++] = y;
                for (let j = 0; j < 8; j++) F[q++] = j < n ? E[j][0] * x + E[j][1] * y + E[j][2] : 9;
                F[q++] = c[0];
                F[q++] = c[1];
                F[q++] = c[2];
                F[q] = c[3];
              }
            }
            for (let i = 1; i < 2 * n - 1; i++) {
              I[ni++] = v0;
              I[ni++] = v0 + i;
              I[ni++] = v0 + i + 1;
            }
          },
          /* light that changes from top to bottom between two upright edges: L = [[y, place on the ramp], ...] */
          fall(P, L, c) {
            const v0 = nv,
              n = P.length,
              xs = P.map(p => p[0]),
              ys = P.map(p => p[1]),
              x0 = Math.min(...xs) - 1,
              x1 = Math.max(...xs) + 1,
              y0 = Math.min(...ys) - 1,
              y1 = Math.max(...ys) + 1;
            let area = 0;
            for (let i = 0; i < n; i++) {
              const a = P[i],
                b = P[(i + 1) % n];
              area += a[0] * b[1] - b[0] * a[1];
            }
            if (Math.abs(area) < 0.02 || nv > 65000) return;
            const s = area > 0 ? 1 : -1,
              E = P.map((a, i) => {
                const b = P[(i + 1) % n],
                  l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
                  x = (-(b[1] - a[1]) / l) * s,
                  y = ((b[0] - a[0]) / l) * s;
                return [x, y, -x * a[0] - y * a[1]];
              });
            const S = [[Math.min(y0, L[0][0]), L[0][1]], ...L, [Math.max(y1, L[L.length - 1][0]), L[L.length - 1][1]]];
            need(S.length * 2, S.length * 6);
            S.forEach(([y, v], i) => {
              for (const x of [x0, x1]) {
                let q = nv++ * 14;
                F[q++] = x;
                F[q++] = y;
                for (let j = 0; j < 8; j++) F[q++] = j < n ? E[j][0] * x + E[j][1] * y + E[j][2] : 9;
                F[q++] = v;
                F[q++] = c[1];
                F[q++] = c[2];
                F[q] = c[3];
              }
              if (i) {
                const a = v0 + i * 2 - 2;
                I[ni++] = a;
                I[ni++] = a + 1;
                I[ni++] = a + 2;
                I[ni++] = a + 1;
                I[ni++] = a + 3;
                I[ni++] = a + 2;
              }
            });
          },
          shades(box) {
            grow(deep, light.w, light.h);
            wipe(deep, box);
            draw(deep, box, () => gl.blendEquation(gl.MAX));
            gl.blendEquation(gl.FUNC_ADD);
          },
          room(p, q) {
            grow(net, 230, 44);
            gl.bindVertexArray(vq);
            for (const [P, u, f, box] of [
              [P2, u2, net, [0, 0, 230, 44]],
              [P3, u3, light, p.box]
            ]) {
              gl.useProgram(P);
              gl.bindFramebuffer(gl.FRAMEBUFFER, f.f);
              gl.viewport(0, 0, f.w, f.h);
              gl.scissor(...box);
              gl.uniform4f(u.G, ...q.G);
              gl.uniform4f(u.C, ...q.C);
              gl.uniform4f(u.D, ...q.D);
              gl.uniform4f(u.Q, ...q.Q, (p.row * 4 + 2) / 255);
              gl.uniform4fv(u.X, q.X);
              gl.uniform2fv(u.J, q.J);
              if (P === P2) gl.uniform3f(u.N, ...q.N);
              else {
                gl.uniform1i(u.S, 3);
                gl.uniform1i(u.L, 4);
                gl.uniform4f(u.T, p.a, p.d, p.e, p.f);
              }
              gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
          },
          empty(box) {
            wipe(light, box);
          },
          paint(box) {
            draw(light, box, () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA));
          }
        };
      }
    };
  };
  /* can a picture count on that at this moment? */
  /* Their programs are only written when a drawing asks for them, so no page opens later because of them. Until they are ready the form is painted on the page as before */
  const canForm = b => {
    if (!b || b.gl.isContextLost()) return false;
    if (b.forms === undefined) {
      if (!b.more) {
        b.more = V.formsOf(b.gl, b.sh);
        b.gl.flush();
      }
      if (b.more.written()) {
        b.forms = b.more.end(b.light);
        b.back();
      }
    }
    return !!b.forms;
  };
  /* the same for the plain forms. They are asked for a moment after the page has opened */
  const canPlain = hall => {
    if (V.soft || V.noPlain || !(performance.now() > plainAt)) return false;
    let one = false;
    for (const b of boards) {
      if (!b || b.gl.isContextLost()) continue;
      if (b.plain === undefined) {
        if (!b.more2) {
          b.more2 = V.plainOn(b.gl, b.sh);
          b.gl.flush();
        }
        if (b.more2.written()) {
          b.plain = b.more2.end();
          b.back();
        }
      }
      if (b.plain && (!hall || b.forms)) one = true;
    }
    return one;
  };
  let plainAt = 1e12;
  V.formsHere = s => {
    if (V.soft || !s.fast || s.M[1] || s.M[2]) return false;
    let one = false;
    for (const b of boards) if (canForm(b)) one = true;
    return one;
  };
  const board = n => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    let gl = null;
    try {
      gl = cv.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: true
      });
    } catch (e) {}
    if (!gl || noCard(gl)) {
      goSoft('no card');
      return null;
    }
    /* the card can go away for a moment: another program, sleep, a second screen. Then a new one is asked for. The old one is not asked back, or both would be there */
    let mine = null;
    cv.addEventListener('webglcontextlost', () => {
      if (boards[n] && boards[n].cv === cv) boards[n] = null;
      if (begun[n] && begun[n] === mine) begun[n] = null;
      V.mem.shock();
    });
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const p = gl.createProgram();
    gl.attachShader(
      p,
      sh(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0,1);}')
    );
    gl.attachShader(
      p,
      sh(
        gl.FRAGMENT_SHADER,
        `#version 300 es
precision highp float; precision highp int; uniform sampler2D M,L; uniform ivec2 off; uniform int H,NR,R0,own; uniform float seed,amp,jit,gs; out vec4 o;
uint hs(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v.x^v.z;}
float w1(ivec2 p,uint s){uint a=hs(uvec3(uint(p.x+40000),uint(p.y+40000),s));return (float(a&0xffffu)+float(a>>16u))/65535.-1.;}
float grain(vec2 p,uint s){ if(gs<1.3) return w1(ivec2(p),s)*1.25; vec2 q=p/gs; ivec2 b=ivec2(floor(q)); float n=0.,e=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 d=q-(vec2(b+ivec2(x,y))+.5);float w=exp(-dot(d,d)*1.9);n+=w1(b+ivec2(x,y),s)*w;e+=w*w;} return n/sqrt(e)*1.25; }
vec3 rgb(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.291485548*c.z;l*=l*l;m*=m*m;s*=s*s;
 vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);r=clamp(r,0.,1.);return mix(12.92*r,1.055*pow(r,vec3(1./2.4))-.055,step(.0031308,r));}
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); px.y=H-1-px.y; vec4 m=texelFetch(M,px,0); if(m.a<.002){o=vec4(0);return;} if(own>0) m.rgb/=m.a;
 vec2 q=vec2(px+off)+.5; uint s=uint(seed); float a=grain(q,s),b=grain(q+911.,s+7u); float G=m.g; if(m.a<.6){float A=m.a; for(int j=0;j<4;j++){vec4 n=texelFetch(M,px+ivec2(j==0?1:j==1?-1:0,j==2?1:j==3?-1:0),0); if(n.a>A){A=n.a;G=own>0?n.g/n.a:n.g;}}} int row=min(int(floor(G*255./4.+.001)),NR-1)+R0; float t=clamp(m.r+a*jit,0.,1.)*float(${N - 1}); int i=int(min(t,float(${N - 2})));
 vec3 c=mix(texelFetch(L,ivec2(i,row),0).xyz,texelFetch(L,ivec2(i+1,row),0).xyz,t-float(i)); float k=smoothstep(.02,.34,c.x)*(1.-.62*smoothstep(.72,1.,c.x)); c.x+=b*amp*k; c*=clamp(m.b*2.,0.,1.); o=vec4(rgb(c)*m.a,m.a); }`
      )
    );
    gl.linkProgram(p);
    gl.flush();
    V.isWritten(gl, p);
    return (mine = {
      written: () => V.isWritten(gl, p),
      end: () => {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
          console.log(gl.getProgramInfoLog(p));
          return null;
        }
        V.mem.top = Math.max(2048, Math.min(V.mem.top, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096));
        gl.useProgram(p);
        gl.bindVertexArray(gl.createVertexArray());
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const U = n => gl.getUniformLocation(p, n);
        const tex = u => {
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + u);
          gl.bindTexture(gl.TEXTURE_2D, t);
          for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
          for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
          return t;
        };
        const tm = tex(0),
          tl = tex(1);
        gl.uniform1i(U('M'), 0);
        gl.uniform1i(U('L'), 1);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.disable(gl.BLEND);
        gl.enable(gl.SCISSOR_TEST);
        const u = Object.fromEntries(
          ['M', 'own', 'off', 'H', 'NR', 'R0', 'seed', 'amp', 'jit', 'gs'].map(n => [n, U(n)])
        );
        let had = '',
          lut = new Float32Array(N * 4 * 8);
        /* load: the masks of a whole picture and all their ramps go to the card, once. shine: one part of the sheet is lit. run: both, for a single mask */
        const all = gl.getParameter(gl.VERTEX_ARRAY_BINDING),
          back = B => {
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.disable(gl.BLEND);
            gl.useProgram(p);
            gl.bindVertexArray(all);
            gl.viewport(0, 0, B.W, B.H);
          };
        /* the sheet on which the card draws forms */ const light = (() => {
          const t = gl.createTexture(),
            f = gl.createFramebuffer(),
            q = {
              f,
              w: 0,
              h: 0,
              on() {
                gl.bindFramebuffer(gl.FRAMEBUFFER, f);
                gl.viewport(0, 0, q.w, q.h);
              },
              wipe(box) {
                q.on();
                gl.scissor(...box);
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);
              }
            };
          return (w, h, less) => {
            if (less && !q.w) return q;
            if (less || q.w < w || q.h < h) {
              q.w = less ? 1 : Math.max(q.w, w);
              q.h = less ? 1 : Math.max(q.h, h);
              gl.activeTexture(gl.TEXTURE2);
              gl.bindTexture(gl.TEXTURE_2D, t);
              if (!q.on1) {
                q.on1 = 1;
                for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
                  gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
                for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
                  gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
              }
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, q.w, q.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
              gl.bindFramebuffer(gl.FRAMEBUFFER, f);
              gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
            }
            return q;
          };
        })();
        return (boards[n] = {
          cv,
          gl,
          sh,
          light,
          gen: 0,
          forms: undefined,
          more: null,
          plain: undefined,
          more2: null,
          back() {
            back(this);
          },
          load(mask, w, h, rows) {
            V.fitSheet(this, w, h);
            this.gen++;
            this.W = w;
            this.H = h;
            gl.viewport(0, 0, w, h);
            if (mask) {
              gl.activeTexture(gl.TEXTURE0);
              gl.bindTexture(gl.TEXTURE_2D, tm);
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
            }
            gl.uniform1i(u.H, h);
            const key = rows.map(rampId).join();
            if (key === had) return;
            had = key;
            if (lut.length < N * 4 * rows.length) lut = new Float32Array(N * 4 * rows.length);
            rows.forEach((r, j) => {
              for (let i = 0; i < N; i++) {
                const q = (j * N + i) * 4;
                lut[q] = r[i * 3];
                lut[q + 1] = r[i * 3 + 1];
                lut[q + 2] = r[i * 3 + 2];
              }
            });
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, tl);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA32F,
              N,
              rows.length,
              0,
              gl.RGBA,
              gl.FLOAT,
              lut.subarray(0, N * 4 * rows.length)
            );
          },
          shine(x, y, w, h, o, r0, nr, own) {
            gl.scissor(x, this.H - y - h, w, h);
            gl.uniform1i(u.M, own ? 2 : 0);
            gl.uniform1i(u.own, own ? 1 : 0);
            gl.uniform2i(u.off, (o.ox | 0) - x, (o.oy | 0) - y);
            gl.uniform1i(u.R0, r0);
            gl.uniform1i(u.NR, nr);
            gl.uniform1f(u.seed, o.seed | 0);
            gl.uniform1f(u.amp, o.amp);
            gl.uniform1f(u.jit, o.jit);
            gl.uniform1f(u.gs, o.gs);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          },
          run(mask, w, h, rows, o) {
            this.load(mask, w, h, rows);
            this.shine(0, 0, w, h, o, 0, rows.length);
            return cv;
          },
          /* nobody looks: the sheet, the mask and the sheet of the forms become as small as they can be, the programs stay */
          rest() {
            if (gl.isContextLost()) return;
            cv.width = cv.height = 64;
            this.ft = undefined;
            this.fw = this.fh = 0;
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, tm);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            light(0, 0, true);
            gl.flush();
          }
        });
      }
    });
  };
  V.pics = 0;
  V.glr = GLR;
  const lightOn = (mask, w, h, rows, o) => {
    if (V.cold) V.wants = true;
    const B = GLR(w, h),
      cv = B.run(mask, w, h, rows, o);
    return B.gl && B.gl.isContextLost() ? SOFT.run(mask, w, h, rows, o) : cv;
  };
  V.boards = boards;

  /* ---- letters as shapes ---- */
  const pcache = new Map();
  const P2 = d => {
    let p = pcache.get(d);
    if (!p) {
      if (pcache.size > 6000) pcache.clear();
      pcache.set(d, (p = new Path2D(d)));
    }
    return p;
  };
  V.P2 = P2;
  const F = { C: 'C', c: 'c', s: 's', m: 'm', b: 'b', h: 'h' };
  /* two languages. Every word a drawing writes passes here; names of events, places and disciplines carry both */
  V.LANG = V.LANG || 'en';
  const DE = (V.DE = {
    'Summer Culture Festival': 'VERITAS Kultursommer',
    'Summer Culture Festival 2027': 'VERITAS Kultursommer 2027',
    'May 2027, VERITAS Park, Wittenberge': 'Mai 2027, VERITAS Park, Wittenberge',
    'May 2027': 'Mai 2027',
    May: 'Mai',
    'From May 2027': 'Ab Mai 2027',
    TODAY: 'HEUTE',
    Today: 'Heute',
    BUILDING: 'GEBÄUDE',
    SATURDAY: 'SAMSTAG',
    Name: 'Name',
    'Admit one': 'Für eine Person',
    'Row 4, seat 12': 'Reihe 4, Platz 12',
    Monday: 'Montag',
    Tuesday: 'Dienstag',
    Wednesday: 'Mittwoch',
    Thursday: 'Donnerstag',
    Friday: 'Freitag',
    Saturday: 'Samstag',
    Sunday: 'Sonntag',
    'Every mark is an event.': 'Jeder Strich ist ein Termin.',
    'It stands at its own hour.': 'Er steht an seiner Uhrzeit.',
    'The sky is the time it is now.': 'Der Himmel zeigt, wie spät es ist.',
    Toilets: 'Toiletten',
    TOILETS: 'TOILETTEN',
    'Exhibitions, film, dance': 'Ausstellungen, Film, Tanz',
    Programme: 'Programm',
    Visit: 'Besuch',
    Spaces: 'Räume',
    'Take part': 'Mitmachen',
    'to rent': 'zu mieten',
    'Open all year': 'Das ganze Jahr',
    'Thirteen pins, 2027': 'Dreizehn Pins, 2027',
    'PHOTOGRAPHY': 'FOTOGRAFIE',
    'FINE ARTS': 'BILDENDE KUNST',
    'ART INSTALLATIONS': 'INSTALLATIONEN',
    'MUSIC': 'MUSIK',
    'DANCE': 'TANZ',
    'FASHION': 'MODE',
    'LITERATURE': 'LITERATUR',
    'CULINARY ARTS': 'KULINARIK',
    'THEATRE': 'THEATER',
    'CREATIVE WORKSHOPS': 'WORKSHOPS',
    'SPORTS': 'SPORT',
    'HEALTH & WELLNESS': 'GESUNDHEIT',
    'ART STUDIOS': 'ATELIERS',
    'EXHIBITION SPACES': 'AUSSTELLUNGEN',
    'EVENT VENUES': 'EVENTRÄUME',
    'FILM & PHOTO SPACES': 'FILM & FOTO',
    'WORKSHOP SPACES': 'WERKSTÄTTEN',
    'INDOOR FESTIVALS': 'FESTIVALHALLEN',
    'OPEN-AIR FESTIVALS': 'OPEN AIR',
    'Gallery opens': 'Galerie öffnet',
    'Darkroom workshop': 'Dunkelkammer',
    'Portfolio table': 'Mappentisch',
    'Exhibition opening': 'Vernissage',
    'Film night': 'Filmnacht',
    'Pictures on the wall': 'Bilder an der Wand',
    'Guided tour': 'Führung',
    'Clock tower': 'Uhrenturm',
    'Courtyard': 'Hof',
    'COURTYARD': 'HOF',
    'Riverside': 'Am Fluss',
    'Crew': 'Crew',
    'Artist': 'Kunst',
    'The first summer belongs to photography. Pictures hang in the halls, on the walls and outside, from morning until dark.':
      'Der erste Sommer gehört der Fotografie. Die Bilder hängen in den Hallen, an den Wänden und draußen, vom Morgen bis zur Dunkelheit.',
    'Dancers use the whole hall: the floor, the columns, the windows. You stand close.':
      'Getanzt wird in der ganzen Halle: auf dem Boden, um die Säulen, an den Fenstern. Das Publikum steht nah.',
    'From one voice in the courtyard to a full stage in the hall.':
      'Von einer Stimme im Hof bis zur vollen Bühne in der Halle.',
    'Press': 'Presse',
    'Guest': 'Gast',
    'COME': 'NEU',
    'CURIOUS': 'GIERIG',
    'The light of this hour': 'Das Licht dieser Stunde',
    'One day': 'Ein Tag',
    'One light': 'Ein Licht',
    'Margin, 4 % of the width': 'Rand, 4 % der Breite',
    'Dial, as wide as the title': 'Zifferblatt, breit wie der Titel',
    'Round window, on the hour': 'Rundes Fenster auf der Stunde',
    'Black foot, it grows with the title': 'Schwarzer Fuß, wächst mit dem Titel',
    'Title, cut to both margins': 'Titel, von Rand zu Rand',
    'Logo, always the same size': 'Logo, immer gleich groß',
    'Black foot for the words': 'Schwarzer Fuß für die Worte',
    'Logo, the same on every sheet': 'Logo, auf jedem Blatt gleich',
    'Day and place': 'Tag und Ort',
    'power house': 'Kraftwerk'
  });
  for (const d of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    DE[d.toUpperCase()] = DE[d].toUpperCase();
  const LINES = {
    'SUMMER|CULTURE|FESTIVAL': ['KULTUR', 'SOMMER', 'FESTIVAL'],
    'NOON TO|MIDNIGHT': ['MITTAG BIS', 'MITTERNACHT'],
    'PROGRAMME|SUMMER|2027': ['PROGRAMM', 'SOMMER', '2027'],
    'OPEN|CALL': ['OPEN', 'CALL']
  };
  /* the drawings were made for a festival in May 2027. When data/festival.js has other days, they write those */
  const MONTHS = {
    en: 'January February March April May June July August September October November December'.split(' '),
    de: 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ')
  };
  const dated = s => {
    const days = window.FESTIVAL && window.FESTIVAL.days;
    if (typeof s !== 'string' || !days || !days[0] || days[0].startsWith('2027-05')) return s;
    const day = days[5] || days[days.length - 1],
      year = days[0].slice(0, 4),
      name = (d, l) => MONTHS[l][+d.slice(5, 7) - 1],
      week = (d, l) => new Date(d + 'T12:00:00Z').toLocaleDateString(l, { weekday: 'long', timeZone: 'UTC' });
    return s
      .replace(/Saturday(,?) (?=22 May)/, (_, c) => week(day, 'en') + c + ' ')
      .replace(/Samstag(,?) (?=22\. Mai)/, (_, c) => week(day, 'de') + c + ' ')
      .replace(/\b22 May\b/, `${+day.slice(8)} ${name(day, 'en')}`)
      .replace(/\b22\. Mai\b/, `${+day.slice(8)}. ${name(day, 'de')}`)
      .replace(/\bMay(?= 2027|$)/, name(days[0], 'en'))
      .replace(/\bMai(?= 2027|$)/, name(days[0], 'de'))
      .replace(/\b2027\b/, year);
  };
  const tr = (V.tr = s => dated(inLang(s)));
  const inLang = s => {
    if (V.LANG !== 'de') return s;
    const d = DE[s];
    if (d !== undefined) return d;
    return typeof s === 'string' && s.length > 8
      ? s
          .replace(/^Saturday,? 22 May 2027/, 'Samstag, 22. Mai 2027')
          .replace(/^Saturday,? 22 May/, 'Samstag, 22. Mai')
          .replace(/^May 2027/, 'Mai 2027')
          .replace(/^22 May/, '22. Mai')
          .replace(/^Building /, 'Gebäude ')
          .replace(/^BUILDING /, 'GEBÄUDE ')
          .replace(/, now$/, ', jetzt')
      : typeof s === 'string'
        ? s
            .replace(/^Gate (\d)/, 'Tor $1')
            .replace(/^(\d+) days$/, '$1 Tage')
            .replace(/^Hof, now$/, 'Hof, jetzt')
        : s;
  };
  V.inLang = (l, fn) => {
    if (!l || l === V.LANG) return fn();
    const k = V.LANG;
    V.LANG = l;
    try {
      return fn();
    } finally {
      V.LANG = k;
    }
  };
  V.lines = L => (V.LANG === 'de' && LINES[L.join('|')]) || L.map(tr);
  /* a letter that is not among the usual ones. What a keyboard writes in another way is the same sign. The other European letters stand in accents.js,
     and it is fetched only when a name needs one: until it is there one sees the plain letter, then everything is painted once more */
  const SAME = { "'": '’', '‘': '’', '´': '’', '`': '’', '"': '”', '—': '–', '‑': '-', '−': '–' },
    MARKS = /[\u0300-\u036f]/;
  let asked = false;
  const fetchRare = () => {
    asked = true;
    const e = document.createElement('script');
    e.src = ME1.replace('light.js', 'accents.js');
    e.onload = () => {
      V.PAIR = {};
      for (const A of Object.values(V.accents || {})) for (const c in A.l) if (A.l[c][0]) V.PAIR[c] = A.l[c][0];
      for (const M of [runs, seats, TITLES]) M.clear();
      for (const M of [UPS, LOWS]) for (const c in M) delete M[c];
      V.redrawAll();
    };
    document.head.append(e);
  };
  const rare = (o, c) => {
    if (/\s/.test(c)) return o.g[' '];
    if (o.g[SAME[c]]) return o.g[SAME[c]];
    if (!V.accents) {
      if (!asked) fetchRare();
      return o.g[c.normalize('NFD')[0]] || o.g[' '];
    }
    o.id ??= Object.keys(V.fonts).find(k => V.fonts[k] === o);
    const A = V.accents[o.id],
      q = A?.l[c];
    if (!q) return MARKS.test(c) ? [0, 0, 0, ''] : o.g[c.normalize('NFD')[0]] || o.g['?'];
    const [b, w, l, r, m, x, y] = q;
    let path = typeof m === 'string' ? unfold(m, 0, 0) : o.g[b][3];
    if (typeof m === 'number') {
      /* i and j lose their dot under a mark */
      if (/[ij]/.test(b) && !/[įĮ]/.test(c))
        path = path
          .split('Z')
          .filter(Boolean)
          .map(d => d + 'Z')
          .sort((a, b) => boxOf(b)[3] - boxOf(a)[3])[0];
      path += unfold(A.a[m], x, y);
    }
    return (o.g[c] = [w, l, r, path]);
  };
  /* an outline that is written in steps */
  const unfold = (d, x, y) =>
    d.replace(/([MLCQ])([^MLCQZ]+)/g, (_, c, a) => {
      const n = a.match(/-?\d+/g).map(Number);
      for (let i = 0; i < n.length; i += 2) {
        n[i] = x += n[i];
        n[i + 1] = y += n[i + 1];
      }
      return c + n.join(' ');
    });
  /* an accent keeps the spacing of the letter it stands on */
  const gl = (o, c) => o.g[c] || rare(o, c),
    kr = (o, a, b) => {
      const P = V.PAIR;
      return (b && P && (P[a] || P[b]) ? o.k[(P[a] || a) + (P[b] || b)] : o.k[a + b]) || 0;
    };
  /* a text as it is drawn: in the language of the page, every accent one with its letter */
  const said = s => {
    s = tr(String(s));
    return MARKS.test(s) ? s.normalize('NFC') : s;
  };
  /* a script that no face has (Cyrillic, Greek, Arabic, Chinese …, also small pictures): the browser sets the whole text in the type of the page */
  const OTHER = /[^\u0000-\u024f\u0300-\u036f\u1e80-\u1eff\u2000-\u206f\u20ac\u2190-\u2193\u2212]/,
    asType = (f, size) => `${{ s: 400, m: 500 }[f] || 600} ${size}px Sans,sans-serif`;
  let rule = null;
  const setBy = (str, f) => {
    rule ||= document.createElement('canvas').getContext('2d');
    rule.font = asType(f, 1000);
    return rule.measureText(str);
  };
  /* a typed text: one space between two words, and none at the ends */
  V.spell = str => String(str).normalize('NFC').trim().replace(/\s+/g, ' ');
  V.width = (str, size, f = 's', ls = 0) => {
    str = said(str);
    if (OTHER.test(str)) return (setBy(str, f).width * size) / 1000;
    const o = V.fonts[f];
    let x = 0;
    for (let i = 0; i < str.length; i++) {
      const g = gl(o, str[i]);
      x += g[0] + (i < str.length - 1 ? kr(o, str[i], str[i + 1]) + ls * 1000 : 0);
    }
    return (x * size) / 1000;
  };
  V.ink = (str, size, f = 's', ls = 0) => {
    str = said(str);
    if (OTHER.test(str)) {
      const m = setBy(str, f),
        [l, r] = [-m.actualBoundingBoxLeft, m.actualBoundingBoxRight].map(v => (v * size) / 1000);
      return { l, r, w: r - l };
    }
    const o = V.fonts[f],
      a = str ? gl(o, str[0]) : o.g[' '],
      z = str ? gl(o, str[str.length - 1]) : o.g[' '],
      w = V.width(str, 1000, f, ls);
    return {
      l: (a[1] * size) / 1000,
      r: ((w - z[0] + z[2]) * size) / 1000,
      w: ((w - z[0] + z[2] - a[1]) * size) / 1000
    };
  };
  V.fitSize = (str, w, f = 'C', ls = 0) => w / V.ink(str, 1, f, ls).w;
  V.cap = (f = 'C') => V.fonts[f].cap / 1000;
  /* a title in as few lines as its letters allow; among equal counts, the break that leaves the smallest line largest */
  /* how far a letter rises over the capitals (the dots of A, O and U) and how far it hangs under the line (comma, J, Q), in thousandths */
  const UPS = {},
    LOWS = {},
    upOf = c =>
      (UPS[c] ??= (() => {
        const g = gl(V.fonts.C, c);
        return g[3] ? Math.max(0, -boxOf(g[3])[1] - V.fonts.C.cap) : 0;
      })()),
    lowOf = c =>
      (LOWS[c] ??= (() => {
        const g = gl(V.fonts.C, c);
        return g[3] ? Math.max(0, boxOf(g[3])[3]) : 0;
      })());
  const ticks = (l, f) => {
    const out = [];
    let x = 0;
    for (const c of l) {
      const g = gl(V.fonts.C, c),
        v = f(c);
      if (v > 40) out.push([x + g[1], x + g[2], v]);
      x += g[0];
    }
    return out;
  };
  /* the space between the lines of a title, the same everywhere in it: no dot and no comma touches the next line */
  V.capsGap = (L, w, max = 1e9, gap = 18) => {
    let g = gap;
    if (L.length < 2) return g;
    const C = V.cap('C'),
      Z = L.map(l => Math.min(V.fitSize(l, w), max / C) / 1000),
      air = Math.max(4, gap * 0.45);
    for (let i = 1; i < L.length; i++) {
      const a = ticks(L[i], upOf),
        b = ticks(L[i - 1], lowOf);
      for (const q of b) g = Math.max(g, q[2] * Z[i - 1] + air);
      for (const p of a) {
        g = Math.max(g, p[2] * Z[i] + air);
        for (const q of b)
          if (p[0] * Z[i] < q[1] * Z[i - 1] + air && q[0] * Z[i - 1] < p[1] * Z[i] + air)
            g = Math.max(g, p[2] * Z[i] + q[2] * Z[i - 1] + air);
      }
    }
    return g;
  };
  /* what stands over the first line and hangs under the last one */
  V.capsEnds = (L, w, max = 1e9) => {
    const C = V.cap('C'),
      z = l => Math.min(V.fitSize(l, w), max / C) / 1000,
      a = L[0],
      b = L[L.length - 1],
      m = (l, f) => Math.max(0, ...ticks(l, f).map(q => q[2]));
    return { rise: m(a, upOf) * z(a), low: m(b, lowOf) * z(b) };
  };
  /* a title in lines, each cut to the width: the fewest lines whose letters are large enough. Every word stays, however many there are */
  const TITLES = new Map();
  V.breakTitle = (str, w, room = 600, max = 360, gap = 18) => {
    const U = tr(String(str)).trim().toUpperCase().split(/\s+/),
      key = [V.LANG, U.join(' '), w, room, max, gap].join('|');
    if (TITLES.has(key)) return TITLES.get(key);
    if (TITLES.size > 300) TITLES.clear();
    const n = U.length,
      C = V.cap('C'),
      by = {},
      SZ = {},
      capOf = l => (SZ[l] ??= Math.min(V.fitSize(l, w) * C, max)),
      span = (a, b) => U.slice(a, b + 1).join(' ');
    if (n <= 9)
      for (let m = 0; m < 1 << (n - 1); m++) {
        const L = [U[0]];
        for (let i = 1; i < n; i++)
          if ((m >> (i - 1)) & 1) L.push(U[i]);
          else L[L.length - 1] += ' ' + U[i];
        if (L.length > 5) continue;
        const lo = Math.min(...L.map(capOf)),
          k = L.length;
        if (!by[k] || lo > by[k].lo) by[k] = { lo, L };
      }
    else {
      let best = U.map((_, i) => ({ lo: capOf(span(0, i)), L: [span(0, i)] }));
      by[1] = best[n - 1];
      for (let k = 2; k <= 7; k++) {
        const prev = best;
        best = U.map((_, i) => {
          let b = null;
          for (let j = k - 1; j <= i; j++) {
            const p = prev[j - 1];
            if (!p) continue;
            const l = span(j, i),
              lo = Math.min(p.lo, capOf(l));
            if (!b || lo > b.lo) b = { lo, L: [...p.L, l] };
          }
          return b;
        });
        if (best[n - 1]) by[k] = best[n - 1];
      }
    }
    const all = Object.values(by).map(({ L, lo }) => {
        const cap = L.map(capOf),
          g = V.capsGap(L, w, max, gap),
          z = L.length - 1;
        return {
          T: L,
          cap,
          gap: g,
          lo,
          h: cap.reduce((a, v) => a + v + g, -g),
          low: ((Math.max(0, ...[...L[z]].map(lowOf)) / 1000) * cap[z]) / C,
          rise: ((Math.max(0, ...[...L[0]].map(c => (upOf(c) > 40 ? upOf(c) : 0))) / 1000) * cap[0]) / C
        };
      }),
      fit = all.filter(q => q.h <= room),
      r = fit.find(q => q.lo >= 92) || fit.sort((a, b) => b.lo - a.lo)[0] || all.sort((a, b) => a.h - b.h)[0];
    TITLES.set(key, r);
    return r;
  };
  V.wrapText = (str, size, w, f = 's', ls = 0) => {
    str = tr(str);
    const out = [];
    for (const para of str.split('\n')) {
      let line = '';
      for (const wd of para.split(' ')) {
        const n = line ? line + ' ' + wd : wd;
        if (line && V.width(n, size, f, ls) > w) {
          out.push(line);
          line = wd;
        } else line = n;
      }
      out.push(line);
    }
    return out;
  };
  const tf = (d, a, b, c, e, x, y, dp = 2) =>
    d.replace(/([MLCQ])([^MLCQZ]*)/g, (_, k, s) => {
      const n = s
          .trim()
          .split(/[\s,]+/)
          .map(Number),
        o = [];
      for (let i = 0; i < n.length; i += 2)
        o.push(+(a * n[i] + c * n[i + 1] + x).toFixed(dp), +(b * n[i] + e * n[i + 1] + y).toFixed(dp));
      return k + o.join(' ');
    });
  V.tf = tf;

  /* the box around a form, a little too large where it bends */
  const NUM = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi,
    boxes = new Map(),
    ARGS = { 77: 2, 76: 2, 84: 2, 72: 1, 86: 1, 67: 6, 83: 4, 81: 4, 65: 7 };
  const boxOf = d => {
    let b = d.length > 200 ? boxes.get(d) : null;
    if (b) return b;
    let a = 1e9,
      c = 1e9,
      e = -1e9,
      f = -1e9,
      x = 0,
      y = 0,
      i = 0,
      K = 0,
      rel = false;
    const n = d.length,
      N = [0, 0, 0, 0, 0, 0, 0],
      put = (u, v) => {
        if (u < a) a = u;
        if (v < c) c = v;
        if (u > e) e = u;
        if (v > f) f = v;
      };
    while (i < n) {
      let q = d.charCodeAt(i);
      if (q === 32 || q === 44 || q === 10 || q === 13 || q === 9) {
        i++;
        continue;
      }
      if (q > 64) {
        rel = q > 96;
        K = rel ? q - 32 : q;
        i++;
        if (K === 90) K = 0;
        continue;
      }
      const m = ARGS[K];
      if (!m) {
        i++;
        continue;
      }
      for (let j = 0; j < m; j++) {
        while (q === 32 || q === 44 || q === 10 || q === 13 || q === 9) q = d.charCodeAt(++i);
        let neg = false,
          v = 0;
        if (q === 45) {
          neg = true;
          q = d.charCodeAt(++i);
        } else if (q === 43) q = d.charCodeAt(++i);
        const i0 = i;
        while (q > 47 && q < 58) {
          v = v * 10 + q - 48;
          q = d.charCodeAt(++i);
        }
        if (q === 46) {
          let g = 0.1;
          q = d.charCodeAt(++i);
          while (q > 47 && q < 58) {
            v += (q - 48) * g;
            g *= 0.1;
            q = d.charCodeAt(++i);
          }
        }
        if (q === 101 || q === 69) {
          q = d.charCodeAt(++i);
          let s = 1,
            p = 0;
          if (q === 45) {
            s = -1;
            q = d.charCodeAt(++i);
          } else if (q === 43) q = d.charCodeAt(++i);
          while (q > 47 && q < 58) {
            p = p * 10 + q - 48;
            q = d.charCodeAt(++i);
          }
          v *= Math.pow(10, s * p);
        }
        if (i === i0) {
          i++;
          q = d.charCodeAt(i);
        }
        N[j] = neg ? -v : v;
      }
      const ox = rel ? x : 0,
        oy = rel ? y : 0;
      if (K === 77 || K === 76 || K === 84) {
        x = ox + N[0];
        y = oy + N[1];
        put(x, y);
        if (K === 77) K = 76;
      } else if (K === 72) {
        x = ox + N[0];
        put(x, y);
      } else if (K === 86) {
        y = oy + N[0];
        put(x, y);
      } else if (K === 65) {
        const R1 = N[0],
          R2 = N[1],
          X = x,
          Y = y;
        x = ox + N[5];
        y = oy + N[6];
        put(X, Y);
        put(x, y);
        if (Math.abs(R1 - R2) > 1e-3 * R1) {
          const r = 2 * Math.max(R1, R2);
          put(X - r, Y - r);
          put(X + r, Y + r);
          put(x - r, y - r);
          put(x + r, y + r);
          continue;
        }
        /* a round arc: its ends, and the outermost points it runs through */ const dx = x - X,
          dy = y - Y,
          d2 = dx * dx + dy * dy;
        if (d2 < 1e-12) continue;
        const r = Math.max(R1, Math.sqrt(d2) / 2),
          g = Math.sqrt(Math.max(0, (r * r) / d2 - 0.25)) * (N[3] === N[4] ? -1 : 1),
          cx = (X + x) / 2 - dy * g,
          cy = (Y + y) / 2 + dx * g;
        /* which of the four outermost points lie on the way? */ const u0 = X - cx,
          v0 = Y - cy,
          u1 = x - cx,
          v1 = y - cy,
          s = N[4] ? 1 : -1,
          cr = (u0 * v1 - v0 * u1) * s,
          far = cr < 0 || (cr === 0 && N[3]),
          on = (p, q) => {
            const k0 = (u0 * q - v0 * p) * s >= 0,
              k1 = (p * v1 - q * u1) * s >= 0;
            return far ? k0 || k1 : k0 && k1;
          };
        if (on(1, 0)) put(cx + r, cy);
        if (on(-1, 0)) put(cx - r, cy);
        if (on(0, 1)) put(cx, cy + r);
        if (on(0, -1)) put(cx, cy - r);
      } else {
        for (let j = 0; j < m; j += 2) put(ox + N[j], oy + N[j + 1]);
        x = ox + N[m - 2];
        y = oy + N[m - 1];
      }
    }
    b = [a, c, e, f];
    if (d.length > 200) {
      if (boxes.size > 3000) boxes.clear();
      boxes.set(d, b);
    }
    return b;
  };
  V.boxOf = boxOf;

  /* ---- a scene: the same calls draw on screen or write an SVG ----
   On screen nothing is painted at once. Every call is written down first; what does not lie on top of something else goes into one and the same pass of light.
   A picture with thirty lit forms needs two or three passes in place of thirty; what stands still is kept, and a picture in which nothing has changed is not painted at all */
  let pid = 0;
  const idOf = p => p._id || (p._id = ++pid),
    fb = new Float32Array(1),
    ib = new Int32Array(fb.buffer);
  class Sig {
    constructor() {
      this.a = 0x2545f491;
      this.b = 0x1b873593;
    }
    n(v) {
      fb[0] = v;
      const i = ib[0];
      let a = Math.imul(this.a ^ i, 0x9e3779b1);
      this.a = a ^ (a >>> 15);
      let b = Math.imul((this.b + i) | 0, 0x85ebca6b);
      this.b = b ^ (b >>> 13);
      return this;
    }
    i(v) {
      let a = Math.imul(this.a ^ v, 0x9e3779b1);
      this.a = a ^ (a >>> 15);
      let b = Math.imul((this.b + v) | 0, 0x85ebca6b);
      this.b = b ^ (b >>> 13);
      return this;
    }
    l(L) {
      for (let i = 0; i < L.length; i++) this.n(L[i]);
      return this;
    }
    s(t) {
      for (let i = 0; i < t.length; i++) this.i(t.charCodeAt(i));
      return this;
    }
    get v() {
      return (this.a >>> 0) * 1048576 + (this.b >>> 12);
    }
  }
  V.sig = (...L) => new Sig().l(L).v;
  V.sigOf = str => new Sig().s(str).v;
  const wide2 = (g, v) => g.i(v | 0).i((v / 4294967296) | 0);
  const rampId = r => {
    if (r._id) return r._id;
    const g = new Sig();
    for (let i = 0; i < r.length; i++) g.n(r[i]);
    return (r._id = g.v);
  };
  const mul = (M, m) => [
    M[0] * m[0] + M[2] * m[1],
    M[1] * m[0] + M[3] * m[1],
    M[0] * m[2] + M[2] * m[3],
    M[1] * m[2] + M[3] * m[3],
    M[0] * m[4] + M[2] * m[5] + M[4],
    M[1] * m[4] + M[3] * m[5] + M[5]
  ];
  const devBox = (b, T, e = 0) => {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = i & 1 ? b[2] + e : b[0] - e,
        v = i & 2 ? b[3] + e : b[1] - e,
        X = T[0] * u + T[2] * v + T[4],
        Y = T[1] * u + T[3] * v + T[5];
      if (X < x0) x0 = X;
      if (X > x1) x1 = X;
      if (Y < y0) y0 = Y;
      if (Y > y1) y1 = Y;
    }
    return [x0, y0, x1, y1];
  };
  const over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3],
    cutB = (a, b) => {
      const x0 = Math.max(a[0], b[0]),
        y0 = Math.max(a[1], b[1]),
        x1 = Math.min(a[2], b[2]),
        y1 = Math.min(a[3], b[3]);
      return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
    },
    growB = (u, b) => {
      if (b[0] < u[0]) u[0] = b[0];
      if (b[1] < u[1]) u[1] = b[1];
      if (b[2] > u[2]) u[2] = b[2];
      if (b[3] > u[3]) u[3] = b[3];
      return u;
    },
    voidB = () => [1e9, 1e9, -1e9, -1e9];
  /* the box of a form, kept with the form */
  const boxP = (d, p) => (typeof d === 'string' ? p._b || (p._b = boxOf(d)) : d.bb || null);
  /* is the form a plain upright rectangle? Then nothing has to be cut where it holds the whole */
  const isRect = (d, p) => {
    if (p._q !== undefined) return p._q;
    let q = false;
    if (typeof d === 'string' && d.length < 120) {
      const n = (d.match(NUM) || []).map(Number);
      if (
        /^M[^MLHVCSQTAZmlhvcsqtaz]*L[^MLHVCSQTAZmlhvcsqtaz]*L[^MLHVCSQTAZmlhvcsqtaz]*L[^MLHVCSQTAZmlhvcsqtaz]*Z$/.test(
          d
        ) &&
        n.length === 8
      )
        q = n[1] === n[3] && n[2] === n[4] && n[5] === n[7] && n[6] === n[0];
      else if (/^M[^A-Za-z]*h[^A-Za-z]*v[^A-Za-z]*h[^A-Za-z]*Z$/.test(d) && n.length === 5)
        q = Math.abs(n[2] + n[4]) < 1e-6;
    }
    return (p._q = q);
  };
  /* What kind of form is it? Read once from its line: q = four corners that bulge outwards, o = a disc, g = a disc cut by a line, w = a part of a disc, b = a part of a ring. Everything else is painted on the page (null) */
  const forms = new Map(),
    formOf = d => {
      let p = forms.get(d);
      if (!p) {
        if (forms.size > 6000) forms.clear();
        forms.set(d, (p = { d, _g: undefined }));
      }
      return p;
    };
  const nums = new Float64Array(24),
    COUNT = { MLLLZ: 8, MhvhZ: 5, MHVHZ: 5, MLLZ: 6, MAAZ: 16, MAZ: 9, MLAZ: 11, MALZ: 11, MALAZ: 18 };
  const arcOf = (X, Y, i) => {
    const N = nums,
      r0 = N[i],
      x = N[i + 5],
      y = N[i + 6],
      dx = x - X,
      dy = y - Y,
      d2 = dx * dx + dy * dy;
    if (d2 < 1e-9 || Math.abs(r0 - N[i + 1]) > 1e-3 * r0) return null;
    const r = Math.max(r0, Math.sqrt(d2) / 2),
      g = Math.sqrt(Math.max(0, (r * r) / d2 - 0.25)) * (N[i + 3] === N[i + 4] ? -1 : 1),
      cx = (X + x) / 2 - dy * g,
      cy = (Y + y) / 2 + dx * g;
    /* the way from the chord to the middle of the arc */ const s = N[i + 4] ? 1 : -1,
      l = Math.sqrt(d2);
    return { cx, cy, r, X, Y, x, y, s, big: !!N[i + 3], nx: (dy / l) * s, ny: (-dx / l) * s };
  };
  /* An outline of many corners. m = a strip that runs from one end to the other (a wave, a fold): it is cut across at its corners, each piece has two edges. f = an outline that bulges outwards everywhere: it is dealt out from its middle, each part has one edge or one bend */
  const manyOf = d => {
    if (d.length > 9000) return null;
    const P = [];
    let K = 0,
      i = 0,
      bent = false,
      x = 0,
      y = 0;
    const z = d.length,
      A = [];
    const take = () => {
      if (K === 65 ? A.length < 7 : K === 81 ? A.length < 4 : A.length < 2) return;
      if (K === 65) {
        P.push({ a: A.slice(0, 5), x: A[5], y: A[6] });
        bent = true;
      } else if (K === 81) {
        P.push({ q: [A[0], A[1]], x: A[2], y: A[3] });
        bent = true;
      } else P.push({ x: A[0], y: A[1] });
      A.length = 0;
    };
    while (i < z) {
      let q = d.charCodeAt(i);
      if (q > 64) {
        if (q === 90) {
          if (i < z - 1) return null;
          i++;
          continue;
        }
        if (q !== 76 && q !== 81 && q !== 65 && !(q === 77 && !i)) return null;
        K = q;
        i++;
        continue;
      }
      if (q === 32 || q === 44) {
        i++;
        continue;
      }
      let neg = false,
        v = 0;
      if (q === 45) {
        neg = true;
        q = d.charCodeAt(++i);
      }
      const i0 = i;
      while (q > 47 && q < 58) {
        v = v * 10 + q - 48;
        q = d.charCodeAt(++i);
      }
      if (q === 46) {
        let g = 0,
          e = 1;
        q = d.charCodeAt(++i);
        while (q > 47 && q < 58) {
          g = g * 10 + q - 48;
          e *= 10;
          q = d.charCodeAt(++i);
        }
        v += g / e;
      }
      if (i === i0 || q === 101 || q === 69) return null;
      A.push(neg ? -v : v);
      take();
    }
    if (
      P.length > 2 &&
      Math.abs(P[0].x - P[P.length - 1].x) + Math.abs(P[0].y - P[P.length - 1].y) < 1e-6 &&
      !P[P.length - 1].a &&
      !P[P.length - 1].q
    )
      P.pop();
    const n = P.length;
    if (n < 3 || (!bent && n < 5)) return null;
    if (bent) {
      let s = 0,
        cx = 0,
        cy = 0,
        w = 0;
      const Q = [];
      P.forEach((p, j) => {
        if (p.q) Q.push([p.q[0], p.q[1]]);
        else if (p.a) {
          const o = P[(j + n - 1) % n];
          nums[0] = p.a[0];
          nums[1] = p.a[1];
          nums[2] = p.a[2];
          nums[3] = p.a[3];
          nums[4] = p.a[4];
          nums[5] = p.x;
          nums[6] = p.y;
          const c = arcOf(o.x, o.y, 0);
          if (!c || c.big) {
            s = 9;
            return;
          }
          p.c = c;
          Q.push([c.cx + c.nx * c.r, c.cy + c.ny * c.r]);
        }
        Q.push([p.x, p.y]);
      });
      if (s) return null;
      for (let j = 0; j < Q.length; j++) {
        const a = Q[j],
          b = Q[(j + 1) % Q.length],
          e = Q[(j + 2) % Q.length],
          v = (b[0] - a[0]) * (e[1] - b[1]) - (b[1] - a[1]) * (e[0] - b[0]),
          t = a[0] * b[1] - b[0] * a[1];
        w += t;
        cx += (a[0] + b[0]) * t;
        cy += (a[1] + b[1]) * t;
        if (Math.abs(v) <= 0.01 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(e[0] - b[0], e[1] - b[1])) continue;
        if (s && Math.sign(v) !== s) return null;
        s = Math.sign(v);
      }
      return Math.abs(w) < 1e-9 ? null : { k: 'f', P, x: cx / w / 3, y: cy / w / 3 };
    }
    for (const ax of ['y', 'x']) {
      const bx = ax === 'y' ? 'x' : 'y';
      let lo = 1e18,
        hi = -1e18;
      for (const p of P) {
        if (p[ax] < lo) lo = p[ax];
        if (p[ax] > hi) hi = p[ax];
      }
      const tol = (hi - lo) * 1e-6;
      let s = -1;
      for (let j = 0; j < n; j++)
        if (P[j][ax] <= lo + tol && P[(j + 1) % n][ax] > lo + tol) {
          if (s >= 0) {
            s = -2;
            break;
          }
          s = j;
        }
      if (s < 0) continue;
      const up = [],
        dn = [];
      let j = 0,
        ok = true;
      for (; j < n; j++) {
        const p = P[(s + j) % n];
        if (up.length && p[ax] < up[up.length - 1][0] - tol) break;
        up.push([p[ax], p[bx]]);
      }
      while (up.length > 1 && up[up.length - 2][0] >= hi - tol) dn.push(up.pop());
      /* a flat end belongs to both sides */ for (; j < n; j++) {
        const p = P[(s + j) % n];
        if (dn.length && p[ax] > dn[dn.length - 1][0] + tol) {
          ok = false;
          break;
        }
        dn.push([p[ax], p[bx]]);
      }
      if (!ok || up[up.length - 1][0] < hi - tol) continue;
      if (!dn.length || dn[0][0] < hi - tol) dn.unshift(up[up.length - 1]);
      if (dn[dn.length - 1][0] > lo + tol) dn.push(up[0]);
      dn.reverse();
      return { k: 'm', up, dn, x: ax === 'x', lo, hi };
    }
    return null;
  };
  const geoOf = p => {
    if (p._g !== undefined) return p._g;
    const d = p.d,
      z = d.length,
      N = nums;
    p._g = null;
    if (z > 230) return (p._g = manyOf(d));
    let c = '',
      n = 0,
      i = 0;
    while (i < z) {
      let q = d.charCodeAt(i);
      if (q > 64) {
        c += d[i++];
        if (c.length > 5 && /[LQZ]/.test(c[5])) return (p._g = manyOf(d));
        if (c.length > 6) return null;
        continue;
      }
      if (q === 32 || q === 44) {
        i++;
        continue;
      }
      let neg = false,
        v = 0;
      if (q === 45) {
        neg = true;
        q = d.charCodeAt(++i);
      }
      const i0 = i;
      while (q > 47 && q < 58) {
        v = v * 10 + q - 48;
        q = d.charCodeAt(++i);
      }
      if (q === 46) {
        let g = 0,
          e = 1;
        q = d.charCodeAt(++i);
        while (q > 47 && q < 58) {
          g = g * 10 + q - 48;
          e *= 10;
          q = d.charCodeAt(++i);
        }
        v += g / e;
      }
      if (i === i0 || q === 101 || q === 69 || n > 22) return null;
      N[n++] = neg ? -v : v;
    }
    if (c === 'MLQAQL' || c === 'MLLLLZ' || c === 'MLLLLL') return (p._g = manyOf(d));
    if (COUNT[c] !== n) return null;
    const four = P => {
      let s = 0;
      for (let j = 0; j < 4; j++) {
        const a = j * 2,
          b = ((j + 1) % 4) * 2,
          e = ((j + 2) % 4) * 2,
          v = (P[b] - P[a]) * (P[e + 1] - P[b + 1]) - (P[b + 1] - P[a + 1]) * (P[e] - P[b]);
        if (Math.abs(v) < 1e-9) continue;
        if (s && Math.sign(v) !== s) return null;
        s = Math.sign(v);
      }
      return { k: 'q', P };
    };
    if (c === 'MLLLZ') return (p._g = four(Array.from(N.subarray(0, 8))));
    if (c === 'MhvhZ')
      return (p._g =
        Math.abs(N[2] + N[4]) > 1e-6
          ? null
          : four([N[0], N[1], N[0] + N[2], N[1], N[0] + N[2], N[1] + N[3], N[0], N[1] + N[3]]));
    if (c === 'MHVHZ') return (p._g = four([N[0], N[1], N[2], N[1], N[2], N[3], N[4], N[3]]));
    if (c === 'MLLZ') return (p._g = four([N[0], N[1], N[2], N[3], N[4], N[5], N[4], N[5]]));
    if (c === 'MAAZ') {
      const a = arcOf(N[0], N[1], 2);
      if (
        !a ||
        Math.abs(Math.hypot(a.x - a.X, a.y - a.Y) - 2 * a.r) > 0.03 * a.r + 0.02 ||
        Math.abs(N[14] - N[0]) + Math.abs(N[15] - N[1]) > 0.03 ||
        Math.abs(N[9] - N[2]) > 0.011
      )
        return null;
      return (p._g = { k: 'o', cx: (a.X + a.x) / 2, cy: (a.Y + a.y) / 2, r: a.r });
    }
    if (c === 'MAZ') {
      const a = arcOf(N[0], N[1], 2);
      return (p._g = a && { k: 'g', a });
    }
    if (c === 'MLAZ' || c === 'MALZ') {
      const m = c === 'MLAZ',
        a = m ? arcOf(N[2], N[3], 4) : arcOf(N[0], N[1], 2),
        x = m ? N[0] : N[9],
        y = m ? N[1] : N[10];
      return (p._g = a && !a.big && Math.hypot(a.cx - x, a.cy - y) < 0.05 * a.r + 0.03 ? { k: 'w', a, x, y } : null);
    }
    const a = arcOf(N[0], N[1], 2),
      b = arcOf(N[9], N[10], 11);
    if (!a || !b || a.big !== b.big || Math.hypot(a.cx - b.cx, a.cy - b.cy) > 0.06 * a.r + 0.05 || b.r >= a.r)
      return null;
    return (p._g = { k: 'b', a, b });
  };
  /* a round window, where it lies on the picture: its middle, and one over its two radii */
  const discOf = (d, T) => {
    const g = geoOf(formOf(d));
    if (!g || g.k !== 'o') return null;
    const a = Math.hypot(T[0], T[2]),
      b = Math.hypot(T[1], T[3]);
    return Math.abs(T[0] * T[1] + T[2] * T[3]) > 1e-3 * a * b || !a || !b
      ? null
      : [T[0] * g.cx + T[2] * g.cy + T[4], T[1] * g.cx + T[3] * g.cy + T[5], 1 / (g.r * a), 1 / (g.r * b)];
  };
  /* can the card draw this form? It has to be plain, seen through nothing but upright windows and at most one round one, and evenly enlarged where it is round */
  const plain = e => {
    if (e.pl !== undefined) return e.pl;
    const T = e.T;
    if (e.w || e.card || !(e.net || (e.d && e.p))) return (e.pl = false);
    let ow = false;
    for (let n = e.cs; n; n = n.up)
      if (!n.r) {
        if (!n.o || ow) return (e.pl = false);
        ow = true;
      }
    if (e.net) return (e.pl = !T[1] && !T[2] && T[0] > 0 && T[3] > 0);
    const g = geoOf(e.rec);
    if (!g) return (e.pl = false);
    if (g.k !== 'q' && g.k !== 'm') {
      /* a circle may become an upright oval, never a slanted one; the parts of a ring only a hair, as when a drawing is a little wider than high */ const a =
          Math.hypot(T[0], T[2]),
        b = Math.hypot(T[1], T[3]);
      if (Math.abs(T[0] * T[1] + T[2] * T[3]) > 1e-3 * a * b || (g.k === 'b' && Math.abs(a - b) > 0.02 * a))
        return (e.pl = false);
      if (g.k === 'b' && g.a.big && !(e.p.k && e.p.k[3] > e.p.k[2])) return (e.pl = false);
    }
    return (e.pl = true);
  };
  /* the form as its numbers. (dx, dy): how the picture lies on the sheet, box: its part of the sheet, row: which ramp */
  const rowOf = (D, e, dx, dy, box, row) => {
    const T = e.T,
      a = T[0],
      b = T[1],
      c = T[2],
      d = T[3],
      tx = T[4] + dx,
      ty = T[5] + dy,
      det = a * d - b * c;
    if (Math.abs(det) < 1e-12) return;
    const i0 = d / det,
      i1 = -b / det,
      i2 = -c / det,
      i3 = a / det,
      i4 = (c * ty - d * tx) / det,
      i5 = (b * tx - a * ty) / det;
    /* the window */ let x0 = box[0],
      y0 = box[1],
      x1 = box[2],
      y1 = box[3];
    let ow = null;
    for (let n = e.cs; n; n = n.up) {
      const r = n.r;
      if (!r) {
        ow = n.o;
        continue;
      }
      if (r[0] + dx > x0) x0 = r[0] + dx;
      if (r[1] + dy > y0) y0 = r[1] + dy;
      if (r[2] + dx < x1) x1 = r[2] + dx;
      if (r[3] + dy < y1) y1 = r[3] + dy;
    }
    if (x1 <= x0 || y1 <= y0) return;
    /* the light */ let g0 = 0,
      g1 = 0,
      g2 = 0,
      g3 = 0,
      h0 = 0,
      h1 = 0,
      h2 = 0,
      h3 = 0,
      v0 = 0,
      v1 = 0,
      v3 = e.s / 255,
      al = e.a,
      ro = -1,
      nx = 0,
      ny = 0;
    const w = e.net;
    if (w) {
      const q = D.field(w.d, w.nx, w.ny),
        kx = (w.nx - 1) / (w.w + 1),
        ky = (w.ny - 1) / (w.h + 1);
      g0 = i0 * kx;
      g2 = (i4 - w.x + 0.5) * kx;
      g3 = 3;
      h1 = i3 * ky;
      h2 = (i5 - w.y + 0.5) * ky;
      v0 = w.nx;
      v1 = w.ny;
      v3 = 127 / 255;
      al *= w.a ?? 1;
      nx = q.x;
      ny = q.y;
    } else {
      const p = e.p,
        t = e.t;
      if (p.a !== undefined) al *= clamp(p.a);
      if (t[0] === t[1]) v0 = v1 = Math.round(clamp(t[0]) * 255) / 255;
      else {
        const V1 = p.via;
        if (!V1) {
          v0 = Math.round(clamp(t[0]) * 255) / 255;
          v1 = Math.round(clamp(t[1]) * 255) / 255;
        } else ro = D.steps(V1);
        if (p.k) {
          const A = p.k[2],
            co = Math.cos(A),
            si = Math.sin(A),
            X = i4 - p.k[0],
            Y = i5 - p.k[1];
          g0 = co * i0 + si * i1;
          g1 = co * i2 + si * i3;
          g2 = co * X + si * Y;
          g3 = 2;
          h0 = co * i1 - si * i0;
          h1 = co * i3 - si * i2;
          h2 = co * Y - si * X;
          h3 = 1 / Math.min(0.9999, Math.abs(p.k[3] - A) / TAU);
        } else if (p.c) {
          const r = p.c[3];
          if (!(r > 0) || r === p.c[2]) return;
          g0 = i0 / r;
          g1 = i2 / r;
          g2 = (i4 - p.c[0]) / r;
          g3 = 1;
          h0 = i1 / r;
          h1 = i3 / r;
          h2 = (i5 - p.c[1]) / r;
          h3 = p.c[2] / r;
        } else {
          const l = p.l,
            X = l[2] - l[0],
            Y = l[3] - l[1],
            q = X * X + Y * Y;
          if (!q) return;
          g0 = (i0 * X + i1 * Y) / q;
          g1 = (i2 * X + i3 * Y) / q;
          g2 = ((i4 - l[0]) * X + (i5 - l[1]) * Y) / q;
        }
      }
    }
    /* its edges and its circles, then the corners it lies in */
    const at = () => {
        const o = D.row(),
          R = D.R;
        for (let j = 0; j < 4; j++) {
          R[o + 8 + j] = 0;
          R[o + 12 + j] = 0;
          R[o + 16 + j] = 9;
        }
        for (let j = 20; j < 28; j++) R[o + j] = 0;
        R[o + 28] = g0;
        R[o + 29] = g1;
        R[o + 30] = g2;
        R[o + 31] = g3;
        R[o + 32] = h0;
        R[o + 33] = h1;
        R[o + 34] = h2;
        R[o + 35] = h3;
        R[o + 36] = v0;
        R[o + 37] = v1;
        R[o + 38] = (row * 4 + 2) / 255;
        R[o + 39] = v3;
        R[o + 40] = al;
        R[o + 41] = ro;
        R[o + 42] = nx;
        R[o + 43] = ny;
        R[o + 44] = x0;
        R[o + 45] = y0;
        R[o + 46] = x1;
        R[o + 47] = y1;
        if (ow) {
          R[o + 48] = ow[0] + dx;
          R[o + 49] = ow[1] + dy;
          R[o + 50] = ow[2];
          R[o + 51] = ow[3];
        } else R[o + 48] = R[o + 49] = R[o + 50] = R[o + 51] = 0;
        return o;
      },
      edge = (o, j, x, y, px, py) => {
        const R = D.R;
        R[o + 8 + j] = x;
        R[o + 12 + j] = y;
        R[o + 16 + j] = -x * px - y * py;
      },
      corners = (o, ax, ay, bx, by, cx, cy, ex, ey) => {
        const R = D.R;
        R[o] = ax;
        R[o + 1] = ay;
        R[o + 2] = bx;
        R[o + 3] = by;
        R[o + 4] = ex;
        R[o + 5] = ey;
        R[o + 6] = cx;
        R[o + 7] = cy;
      },
      upright = (o, l, t, r, u) => {
        l = Math.max(l, x0 - 1);
        t = Math.max(t, y0 - 1);
        r = Math.min(r, x1 + 1);
        u = Math.min(u, y1 + 1);
        corners(o, l, t, r, t, r, u, l, u);
      },
      X = (x, y) => a * x + c * y + tx,
      Y = (x, y) => b * x + d * y + ty;
    const G = w ? { k: 'q', P: [w.x, w.y, w.x + w.w, w.y, w.x + w.w, w.y + w.h, w.x, w.y + w.h] } : e.rec._g;
    if (G.k === 'q') {
      const P = G.P,
        ax = X(P[0], P[1]),
        ay = Y(P[0], P[1]),
        bx = X(P[2], P[3]),
        by = Y(P[2], P[3]),
        cx = X(P[4], P[5]),
        cy = Y(P[4], P[5]),
        ex = X(P[6], P[7]),
        ey = Y(P[6], P[7]),
        area = (ax - cx) * (by - ey) - (bx - ex) * (ay - cy);
      if (Math.abs(area) < 1e-6) return;
      const s = area > 0 ? 1 : -1,
        o = at(),
        Q = [ax, ay, bx, by, cx, cy, ex, ey],
        N = [0, 0, 0, 0, 0, 0, 0, 0];
      let full = true;
      for (let j = 0; j < 4; j++) {
        const p = j * 2,
          q = (p + 2) & 7,
          X1 = Q[q] - Q[p],
          Y1 = Q[q + 1] - Q[p + 1],
          l = Math.hypot(X1, Y1);
        if (l < 1e-4) {
          full = false;
          continue;
        }
        N[p] = (-Y1 / l) * s;
        N[p + 1] = (X1 / l) * s;
        edge(o, j, N[p], N[p + 1], Q[p], Q[p + 1]);
      }
      const l = Math.min(ax, bx, cx, ex) - 1,
        t = Math.min(ay, by, cy, ey) - 1,
        r = Math.max(ax, bx, cx, ex) + 1,
        u = Math.max(ay, by, cy, ey) + 1;
      if (!full || Math.abs(area) > 0.9 * (r - l) * (u - t) || (r - l) * (u - t) < 900) return upright(o, l, t, r, u);
      /* a slanted strip lies in its own corners, one point further out */ const Z = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let j = 0; j < 4; j++) {
        const p = j * 2,
          q = (p + 6) & 7,
          k = 1 + N[p] * N[q] + N[p + 1] * N[q + 1];
        if (k < 0.3) return upright(o, l, t, r, u);
        Z[p] = Q[p] - (N[p] + N[q]) / k;
        Z[p + 1] = Q[p + 1] - (N[p + 1] + N[q + 1]) / k;
      }
      return corners(o, ...Z);
    }
    const k = Math.sqrt(Math.abs(det)),
      kx = Math.hypot(a, c),
      ky = Math.hypot(b, d),
      round = (o, z, q) => {
        const R = D.R;
        R[o + z] = X(q.cx, q.cy);
        R[o + z + 1] = Y(q.cx, q.cy);
        R[o + z + 2] = 1 / (q.r * kx);
        R[o + z + 3] = 1 / (q.r * ky);
      };
    if (G.k === 'o') {
      const o = at(),
        rx = G.r * kx,
        ry = G.r * ky,
        x = X(G.cx, G.cy),
        y = Y(G.cx, G.cy);
      round(o, 20, G);
      return upright(o, x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1);
    }
    if (G.k === 'm') {
      /* cut across at every corner of its two sides, but never closer than a point */ const f = G.x
          ? (u, v) => [X(u, v), Y(u, v)]
          : (u, v) => [X(v, u), Y(v, u)],
        U = [],
        near = 0.8 / Math.max(1e-9, G.x ? Math.hypot(a, b) : Math.hypot(c, d));
      let i = 0,
        j = 0;
      while (i < G.up.length || j < G.dn.length) {
        const u = i < G.up.length && (j >= G.dn.length || G.up[i][0] <= G.dn[j][0]) ? G.up[i++][0] : G.dn[j++][0];
        if (!U.length || u - U[U.length - 1] > near) U.push(u);
      }
      if (U[U.length - 1] < G.hi) {
        if (U.length > 1 && G.hi - U[U.length - 1] < near) U[U.length - 1] = G.hi;
        else U.push(G.hi);
      }
      const m = U.length - 1;
      if (m < 1) return;
      const L = [],
        at1 = (S, q, u, w) => {
          while (S[q.i + 1] && q.i < S.length - 2 && S[q.i + 1][0] <= w) q.i++;
          const p = S[q.i],
            n = S[q.i + 1] || p,
            z = n[0] - p[0];
          return z > 1e-9 ? p[1] + (n[1] - p[1]) * clamp((u - p[0]) / z) : n[1];
        },
        qa = { i: 0 },
        qb = { i: 0 };
      for (let i = 0; i < m; i++) {
        const u = U[i],
          w = U[i + 1],
          h = (u + w) / 2;
        let a0 = at1(G.up, qa, u, h),
          b0 = at1(G.dn, qb, u, h),
          a1 = at1(G.up, qa, w, h),
          b1 = at1(G.dn, qb, w, h);
        if (a0 > b0) [a0, b0] = [b0, a0];
        if (a1 > b1) [a1, b1] = [b1, a1];
        L.push([f(u, a0), f(u, b0), f(w, b1), f(w, a1)]);
      }
      const p0 = f(0, 0),
        p1 = f(0, 1),
        p2 = f(1, 0),
        vl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]),
        vx = (p1[0] - p0[0]) / vl,
        vy = (p1[1] - p0[1]) / vl,
        ul = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]),
        ux = (p2[0] - p0[0]) / ul,
        uy = (p2[1] - p0[1]) / ul,
        side = (p, q, s) => {
          /* the edge from p to q, its inner side in the direction s of the strip's width */ const X1 = q[0] - p[0],
            Y1 = q[1] - p[1],
            l = Math.hypot(X1, Y1);
          if (l < 1e-6) return null;
          let nx = -Y1 / l,
            ny = X1 / l,
            g = (nx * vx + ny * vy) * s;
          if (g < 0) {
            nx = -nx;
            ny = -ny;
            g = -g;
          }
          return { nx, ny, out: Math.min(60, 1.5 / Math.max(g, 0.02)) };
        },
        E = L.map(q => [side(q[0], q[3], 1), side(q[1], q[2], -1)]);
      const far = (i, s) =>
        Math.max(1.5, i > 0 && E[i - 1][s] ? E[i - 1][s].out : 0, i < m && E[i][s] ? E[i][s].out : 0);
      for (let i = 0; i < m; i++) {
        const [p, q, r1, s1] = L[i],
          o = at(),
          [e0, e1] = E[i],
          l0 = far(i, 0),
          h0 = far(i, 1),
          l1 = far(i + 1, 0),
          h1 = far(i + 1, 1),
          b0 = i ? 0 : 1.5,
          b1 = i < m - 1 ? 0 : 1.5;
        if (e0) edge(o, 0, e0.nx, e0.ny, p[0], p[1]);
        if (e1) edge(o, 1, e1.nx, e1.ny, q[0], q[1]);
        const nx = -vy,
          ny = vx,
          sg = nx * ux + ny * uy > 0 ? 1 : -1;
        if (!i) edge(o, 2, nx * sg, ny * sg, p[0], p[1]);
        if (i === m - 1) edge(o, 3, -nx * sg, -ny * sg, s1[0], s1[1]);
        corners(
          o,
          p[0] - vx * l0 - ux * b0,
          p[1] - vy * l0 - uy * b0,
          q[0] + vx * h0 - ux * b0,
          q[1] + vy * h0 - uy * b0,
          r1[0] + vx * h1 + ux * b1,
          r1[1] + vy * h1 + uy * b1,
          s1[0] - vx * l1 + ux * b1,
          s1[1] - vy * l1 + uy * b1
        );
      }
      return;
    }
    if (G.k === 'f') {
      /* dealt out from its middle */ const S = [],
        cx = X(G.x, G.y),
        cy = Y(G.x, G.y);
      let o0 = G.P[G.P.length - 1],
        px = X(o0.x, o0.y),
        py = Y(o0.x, o0.y);
      for (const p of G.P) {
        const x = X(p.x, p.y),
          y = Y(p.x, p.y);
        if (p.q) {
          const qx = X(p.q[0], p.q[1]),
            qy = Y(p.q[0], p.q[1]),
            n = Math.max(2, Math.min(16, Math.ceil(Math.sqrt(Math.hypot(px - 2 * qx + x, py - 2 * qy + y) * 3))));
          let lx = px,
            ly = py;
          for (let i = 1; i <= n; i++) {
            const t = i / n,
              u = 1 - t,
              nx = u * u * px + 2 * u * t * qx + t * t * x,
              ny = u * u * py + 2 * u * t * qy + t * t * y;
            S.push([lx, ly, nx, ny, null]);
            lx = nx;
            ly = ny;
          }
        } else if (Math.hypot(x - px, y - py) > 0.01) S.push([px, py, x, y, p.c || null]);
        px = x;
        py = y;
      }
      const n = S.length,
        T1 = S.map(([x0, y0, x1, y1, q]) => {
          const X1 = x1 - x0,
            Y1 = y1 - y0,
            l = Math.hypot(X1, Y1) || 1;
          let nx = -Y1 / l,
            ny = X1 / l;
          if ((cx - x0) * nx + (cy - y0) * ny < 0) {
            nx = -nx;
            ny = -ny;
          }
          const h = q
            ? q.r * Math.max(Math.hypot(a, c), Math.hypot(b, d)) -
              Math.sqrt(Math.max(0, (q.r * Math.min(Math.hypot(a, c), Math.hypot(b, d))) ** 2 - (l * l) / 4))
            : 0;
          return { nx, ny, h: h + 1.5 };
        }),
        ray = (x, y) => {
          const X1 = x - cx,
            Y1 = y - cy,
            l = Math.hypot(X1, Y1) || 1;
          return [X1 / l, Y1 / l];
        },
        need = (t, r) => t.h / Math.max(0.15, -(r[0] * t.nx + r[1] * t.ny));
      for (let i = 0; i < n; i++) {
        const [x0, y0, x1, y1, q] = S[i],
          t = T1[i],
          r0 = ray(x0, y0),
          r1 = ray(x1, y1),
          e0 = Math.max(need(t, r0), need(T1[(i + n - 1) % n], r0)),
          e1 = Math.max(need(t, r1), need(T1[(i + 1) % n], r1)),
          o = at();
        if (q) {
          const R = D.R;
          R[o + 20] = X(q.cx, q.cy);
          R[o + 21] = Y(q.cx, q.cy);
          R[o + 22] = 1 / (q.r * Math.hypot(a, c));
          R[o + 23] = 1 / (q.r * Math.hypot(b, d));
        } else edge(o, 0, t.nx, t.ny, x0, y0);
        corners(o, cx, cy, x0 + r0[0] * e0, y0 + r0[1] * e0, x1 + r1[0] * e1, y1 + r1[1] * e1, cx, cy);
      }
      return;
    }
    const A = G.a,
      r = A.r * k,
      cx = X(A.cx, A.cy),
      cy = Y(A.cx, A.cy),
      way = (o, j, px, py, qx, qy, mx, my) => {
        /* the straight edge from p to q, with m on its inner side */ const X1 = X(px, py),
          Y1 = Y(px, py),
          ux = X(qx, qy) - X1,
          uy = Y(qx, qy) - Y1,
          l = Math.hypot(ux, uy);
        if (l < 1e-4) return;
        let nx = -uy / l,
          ny = ux / l;
        if ((X(mx, my) - X1) * nx + (Y(mx, my) - Y1) * ny < 0) {
          nx = -nx;
          ny = -ny;
        }
        edge(o, j, nx, ny, X1, Y1);
      },
      hull = o => {
        const u = e.u;
        return upright(o, u[0] + dx - 1, u[1] + dy - 1, u[2] + dx + 1, u[3] + dy + 1);
      };
    const mx = (A.X + A.x) / 2,
      my = (A.Y + A.y) / 2;
    if (G.k === 'g') {
      const o = at();
      round(o, 20, A);
      way(o, 0, A.X, A.Y, A.x, A.y, mx + A.nx * A.r, my + A.ny * A.r);
      return hull(o);
    }
    if (G.k === 'w') {
      const o = at();
      round(o, 20, A);
      way(o, 0, G.x, G.y, A.X, A.Y, mx, my);
      way(o, 1, G.x, G.y, A.x, A.y, mx, my);
      return hull(o);
    }
    const B = G.b,
      ux = A.X - A.cx,
      uy = A.Y - A.cy,
      vx = A.x - A.cx,
      vy = A.y - A.cy,
      turn = (Math.atan2((ux * vy - uy * vx) * A.s, ux * vx + uy * vy) + TAU) % TAU;
    if (turn < 1) {
      const o = at();
      round(o, 20, A);
      round(o, 24, B);
      way(o, 0, B.x, B.y, A.X, A.Y, mx, my);
      way(o, 1, A.x, A.y, B.X, B.Y, mx, my);
      return hull(o);
    }
    /* a long part of a ring lies in several pieces side by side. Only its two ends have an edge */
    const n = Math.ceil(turn / 0.8),
      s = det < 0 ? -A.s : A.s,
      a0 = Math.atan2(b * ux + d * uy, a * ux + c * uy),
      st = (s * turn) / n,
      r0 = Math.max(0, B.r * Math.min(kx, ky) - 1.5),
      r1 = (A.r * Math.max(kx, ky) + 1.5) / Math.cos(st / 2);
    for (let j = 0; j < n; j++) {
      const o = at(),
        p = a0 + st * j,
        q = a0 + st * (j + 1),
        c0 = Math.cos(p),
        s0 = Math.sin(p),
        c1 = Math.cos(q),
        s1 = Math.sin(q);
      let px = 0,
        py = 0,
        qx = 0,
        qy = 0;
      round(o, 20, A);
      round(o, 24, B);
      if (!j) {
        px = s0 * s * 1.5;
        py = -c0 * s * 1.5;
        edge(o, 0, -s0 * s, c0 * s, cx, cy);
      }
      if (j === n - 1) {
        qx = -s1 * s * 1.5;
        qy = c1 * s * 1.5;
        edge(o, 1, s1 * s, -c1 * s, cx, cy);
      }
      corners(
        o,
        cx + r0 * c0 + px,
        cy + r0 * s0 + py,
        cx + r1 * c0 + px,
        cy + r1 * s0 + py,
        cx + r1 * c1 + qx,
        cy + r1 * s1 + qy,
        cx + r0 * c1 + qx,
        cy + r0 * s1 + qy
      );
    }
  };
  /* a line of type as one form, in units of the font; and the same standing in its place, for light */
  const runs = new Map(),
    runOf = (f, str, ls) => {
      const key = f + ls + '|' + str;
      let r = runs.get(key);
      if (r) return r;
      const F0 = V.fonts[f],
        p = new Path2D(),
        b = voidB();
      let q = 0;
      for (let i = 0; i < str.length; i++) {
        const g = gl(F0, str[i]);
        if (g[3]) {
          const u = P2(g[3]),
            v = boxP(g[3], u);
          p.addPath(u, new DOMMatrix([1, 0, 0, 1, q, 0]));
          growB(b, [v[0] + q, v[1], v[2] + q, v[3]]);
        }
        q += g[0] + kr(F0, str[i], str[i + 1]) + ls * 1000;
      }
      p.bb = b;
      if (runs.size > 2500) runs.clear();
      runs.set(key, (r = p));
      return r;
    };
  const seats = new Map(),
    seatOf = (f, str, ls, k, X, y) => {
      const key = f + ls + '|' + k + '|' + X + '|' + y + '|' + str;
      let p = seats.get(key);
      if (p) return p;
      const r = runOf(f, str, ls),
        b = r.bb;
      p = new Path2D();
      p.addPath(r, new DOMMatrix([k, 0, 0, k, X, y]));
      p.bb = b[0] > b[2] ? voidB() : [b[0] * k + X, b[1] * k + y, b[2] * k + X, b[3] * k + y];
      if (seats.size > 1500) seats.clear();
      seats.set(key, p);
      return p;
    };
  /* a picture worked out point by point is made once and kept for a while. A sheet is only used again when the drawing that took it is done */
  const trays = new Map(),
    noTray = (but = 0) => {
      const n = performance.now();
      for (const [k, q] of trays) {
        if (q._s && !q._s.done) continue;
        /* what belongs to a drawing near the screen stays twice as long, on a computer as long as it is near */
        if (but && n - q._u < (q._on && q._on.isConnected && V.nears(q._on) ? (PHONE ? 2 * but : 1e12) : but)) continue;
        trays.delete(k);
        drop(q);
      }
    };
  FREE.set('trays', () => noTray());
  TIDY.set('trays', noTray);
  V.hasTray = key => trays.has(key);
  V.tray = (s, key, w, h, make, kin) => {
    let c = trays.get(key);
    if (c) {
      trays.delete(key);
      trays.set(key, c);
      c._s = s;
      c._on = V.onto;
      c._u = performance.now();
      return c;
    }
    let old = null;
    /* on a phone a large picture that was not needed for some seconds makes room for the next one */
    if (PHONE && w * h > 6e5) noTray(4000);
    /* and of the same photograph in other hours only the last one stays beside the new one */
    if (PHONE && kin) {
      const L = [...trays].filter(([, q]) => q._kin === kin && (!q._s || q._s.done));
      if (L.length > 1) {
        old = L[0][1];
        trays.delete(L[0][0]);
      }
    }
    if (!old && trays.size >= 7)
      for (const [k, q] of trays)
        if (!q._s || q._s.done) {
          old = q;
          trays.delete(k);
          break;
        }
    c = old || document.createElement('canvas');
    c.width = w;
    c.height = h;
    c._n = ++V.pics;
    c._s = s;
    c._on = V.onto;
    c._kin = kin;
    c._u = performance.now();
    make(c.getContext('2d'), c);
    trays.set(key, c);
    return c;
  };
  /* what is kept of the drawings in view, and how much room it may take */
  const KEPT = { b: 0, max: PHONE ? 20e6 : TOUCH ? 28e6 : 96e6 },
    dropImg = K => {
      if (K && K.img) {
        KEPT.b -= K.img.cv.width * K.img.cv.height * 4;
        K.img.cv.width = K.img.cv.height = 0;
        K.img = null;
      }
    };
  V.KEPT = KEPT;
  const letGo = c => {
    if (c._k) {
      c._k.forEach(dropImg);
      c._k = null;
    }
    c._sig = 0;
  };
  const SMALL = 26e4,
    BIG = [-1e9, -1e9, 1e9, 1e9],
    room = n => (n <= 320 ? Math.ceil(n / 80) * 80 : n <= 1280 ? Math.ceil(n / 160) * 160 : Math.ceil(n / 320) * 320);
  /* the clips a form really needs, from the outside to the inside. An upright rectangle that holds the whole form is left out */
  const NONE = { k: 0, L: null },
    needs = e => {
      let L = null,
        k = 0;
      for (let n = e.cs; n; n = n.up)
        if (
          !n.r ||
          e.u[0] < n.r[0] - 0.01 ||
          e.u[1] < n.r[1] - 0.01 ||
          e.u[2] > n.r[2] + 0.01 ||
          e.u[3] > n.r[3] + 0.01
        ) {
          (L || (L = [])).push(n);
          k = k * 1.37 + n.id;
        }
      return L ? { k, L } : NONE;
    };
  const applyClips = (x, L, dx, dy, but) => {
    for (let i = L.length - 1; i >= 0; i--) {
      const n = L[i],
        T = n.T;
      if (n === but) continue;
      x.setTransform(T[0], T[1], T[2], T[3], T[4] - dx, T[5] - dy);
      x.clip(n.q);
    }
  };
  /* Lights of the card that can be drawn on one sheet and carried over in one go (V.together in glow.js): they are laid down whole, and every edge lies on a whole point of the picture.
   What stands between two of them in the list may stay behind, as long as it does not lie on the later one */
  const DONE = [],
    near0 = v => Math.abs(v - Math.round(v)) < 0.012,
    spot = e => {
      if (!e.join || e.a < 1 || e.T[1] || e.T[2] || !e.b.every(near0)) return null;
      const n = needs(e);
      return n.L && !n.L.every(q => q.r) ? null : e.b.map(Math.round);
    };
  const runsOf = F => {
    let run = null,
      rest = [];
    for (const e of F) {
      const R = spot(e);
      if (!R) {
        if (run) rest.push(e);
        continue;
      }
      if (run && !rest.some(q => over(q.b, e.b))) {
        e.R = R;
        e.run = DONE;
        run.push(e);
        continue;
      }
      if (run && run.length < 2) run[0].run = null;
      e.R = R;
      run = e.run = [e];
      rest = [];
    }
    if (run && run.length < 2) run[0].run = null;
  };
  /* forms that stand near one another, in at most `most` heaps. A form joins the heap that grows least by it. The heaps are painted one after the other: with `order` a form never joins a heap that is painted before something it lies on */
  const heaps = (E, k, plus, most, order) => {
    const G = [];
    for (const e of E) {
      let best = null,
        cost = 1e18,
        from = 0;
      if (order)
        for (let i = G.length - 1; i > 0 && !from; i--) if (over(G[i].b, e.b) && G[i].e.some(q => over(q.b, e.b))) from = i;
      for (let i = from; i < G.length; i++) {
        const g = G[i],
          u = growB([...g.b], e.b),
          d = (u[2] - u[0]) * (u[3] - u[1]) - (g.b[2] - g.b[0]) * (g.b[3] - g.b[1]);
        if (d < cost) {
          cost = d;
          best = g;
        }
      }
      if (best && (cost < (e.b[2] - e.b[0]) * (e.b[3] - e.b[1]) * k + plus || G.length >= most)) {
        best.e.push(e);
        growB(best.b, e.b);
      } else G.push({ e: [e], b: [...e.b] });
    }
    return G.map(g => g.e);
  };
  /* the same for the card, but only heaps that do not touch, so that the picture stays the same to the point, and only where it saves a good part of the sheet */
  const apart = E => {
    if (E.length < 2) return [E];
    const box = L => {
        const b = voidB();
        for (const e of L) growB(b, e.b);
        return b;
      },
      size = b => (b[2] - b[0]) * (b[3] - b[1]),
      all = size(box(E));
    if (all < 160000) return [E];
    let G = heaps(E, 1.2, 30000, 6).map(e => ({ e, b: box(e) }));
    if (G.length < 2) return [E];
    for (let on = true; on;) {
      on = false;
      for (let i = 0; i < G.length && !on; i++)
        for (let j = i + 1; j < G.length; j++) {
          const a = G[i].b,
            b = G[j].b;
          if (a[0] < b[2] + 3 && b[0] < a[2] + 3 && a[1] < b[3] + 3 && b[1] < a[3] + 3) {
            G[i] = { e: [...G[i].e, ...G[j].e], b: growB(a, b), mix: true };
            G.splice(j, 1);
            on = true;
            break;
          }
        }
    }
    if (G.length < 2 || G.reduce((a, g) => a + size(g.b), 0) > all * 0.72) return [E];
    const at = new Map(E.map((e, i) => [e, i]));
    return G.map(g => (g.mix ? g.e.sort((a, b) => at.get(a) - at.get(b)) : g.e));
  };
  /* the forms of one pass, sorted into what the card draws from its numbers and what has to be painted on the page. A plain form that lies on or under a painted one is painted with it, so the order stays */
  const sorted = (E, one) => {
    let P = E.filter(plain);
    if (P.length === E.length) return (one ? [E] : apart(E)).map(e => [e, 1]);
    if (!P.length || one) return (one ? [E] : apart(E)).map(e => [e, 0]);
    const N = E.filter(e => !e.pl);
    for (let i = 0; i < N.length && P.length; i++) {
      const b = N[i].b;
      for (let j = P.length - 1; j >= 0; j--) if (over(P[j].b, b)) N.push(...P.splice(j, 1));
    }
    if (!P.length) return apart(E).map(e => [e, 0]);
    const at = new Map(E.map((e, i) => [e, i]));
    N.sort((a, b) => at.get(a) - at.get(b));
    return [...apart(N).map(e => [e, 0]), ...apart(P).map(e => [e, 1])];
  };
  const GECKO = !!(window.CSS && CSS.supports && CSS.supports('-moz-appearance', 'none'));
  V.apple = 'GestureEvent' in window;
  V.aside = V.apple || GECKO;
  /* a small picture stretched over a box, seen through one form: the form is filled with the picture, which costs far less than cutting it out */
  /* a small picture grows in two steps: finely to a middle size, then simply to the full size. It looks the same and takes a fraction of the time */
  const MID = new Map();
  const noMid = (but = 0) => {
    const n = performance.now();
    for (const [k, q] of MID)
      if (!(but && n - q.u < but)) {
        MID.delete(k);
        drop(q.c);
      }
  };
  FREE.set('middle sheets', () => noMid());
  TIDY.set('middle sheets', noMid);
  V.grown = (c, kx, ky) => {
    const fx = Math.max(1, Math.min(16, Math.ceil(kx / 4))),
      fy = Math.max(1, Math.min(16, Math.ceil(ky / 4)));
    if (kx < 6 && ky < 6) return { c, fx: 1, fy: 1, q: 'high' };
    const w = c.width * fx,
      h = c.height * fy,
      id = w + 'x' + h;
    let p = MID.get(id);
    if (p) MID.delete(id);
    else {
      if (MID.size > (PHONE ? 5 : 11)) {
        const old = MID.keys().next().value,
          o = MID.get(old);
        o.c.width = o.c.height = 0;
        MID.delete(old);
      }
      const k = document.createElement('canvas');
      k.width = w;
      k.height = h;
      p = { c: k, g: k.getContext('2d') };
    }
    MID.set(id, p);
    p.u = performance.now();
    p.g.globalCompositeOperation = 'copy';
    p.g.imageSmoothingEnabled = true;
    p.g.imageSmoothingQuality = 'high';
    p.g.drawImage(c, 0, 0, w, h);
    return { c: p.c, fx, fy, q: 'low' };
  };
  const fillWith = (m, e, n, dx, dy) => {
    const p = e.pat,
      T = n.T,
      U = e.T,
      z = p.grow
        ? V.grown(p.c, p.sx * Math.hypot(U[0], U[1]), p.sy * Math.hypot(U[2], U[3]))
        : { c: p.c, fx: 1, fy: 1, q: 'high' },
      q = m.createPattern(z.c, 'no-repeat');
    q.setTransform(
      new DOMMatrix(T)
        .inverse()
        .multiply(new DOMMatrix(U))
        .multiply(new DOMMatrix([p.sx / z.fx, 0, 0, p.sy / z.fy, p.x, p.y]))
    );
    m.setTransform(T[0], T[1], T[2], T[3], T[4] - dx, T[5] - dy);
    m.globalAlpha = e.a * (p.a ?? 1);
    m.imageSmoothingEnabled = true;
    m.imageSmoothingQuality = z.q;
    m.fillStyle = q;
    m.fill(n.q);
  };
  /* a browser from before 2022 cannot run a colour around a point. It gets the same light from a small sheet that is painted in narrow sectors */
  const roundOf = (x, p, L, f, i, s) => {
    const c = document.createElement('canvas'),
      q = c.getContext('2d'),
      Z = 256,
      N = 144,
      R = 1600,
      at = u => {
        for (let j = 1; j < L.length; j++)
          if (u <= L[j][0]) return lerp(L[j - 1][1], L[j][1], clamp((u - L[j - 1][0]) / Math.max(1e-6, L[j][0] - L[j - 1][0])));
        return L[L.length - 1][1];
      };
    c.width = c.height = Z;
    q.translate(Z / 2, Z / 2);
    for (let j = 0; j < N; j++) {
      const u = (j + 0.5) / N,
        v = u <= f ? at(u / f) : u < (1 + f) / 2 ? L[L.length - 1][1] : L[0][1],
        a = p.k[2] + (j / N) * TAU;
      q.fillStyle = `rgb(${Math.round(clamp(v) * 255)},${i * 4 + 2},${s})`;
      q.beginPath();
      q.moveTo(0, 0);
      q.arc(0, 0, Z, a, a + (TAU / N) * (j < N - 1 ? 1.5 : 1));
      q.fill();
    }
    if (p.a !== undefined && p.a < 1) {
      q.globalCompositeOperation = 'destination-in';
      q.fillStyle = `rgba(0,0,0,${p.a})`;
      q.fillRect(-Z, -Z, 2 * Z, 2 * Z);
    }
    const P = x.createPattern(c, 'no-repeat'),
      k = (2 * R) / Z;
    if (P.setTransform) P.setTransform(new DOMMatrix([k, 0, 0, k, p.k[0] - R, p.k[1] - R]));
    return P;
  };
  class Scene {
    constructor(o) {
      const { cx, base, keep, ...q } = o;
      Object.assign(this, { w: 1000, h: 1000, k: 0, amp: 0.05, jit: 0.022, seed: 1, gs: 1 }, q);
      this._c = cx;
      this._m = null;
      /* the rows of the sheet that are painted: all of them, or only those one sees */ this.ra = this.part
        ? this.part[0]
        : 0;
      this.rb = this.part ? this.part[1] : this.ch;
      this.base = base || [1, 0, 0, 1, 0, 0];
      this.keep = keep;
      this.L = V.light(this.k);
      this.reset();
      this.fast = this.mode === 'cv' && !V.plainWay;
      this.M = this.base;
      this.A = 1;
      this.cs = null;
      this.cb = [0, 0, this.cw, this.ch];
      this.st = [];
      this.lays = [];
      this.grp = 0;
      this.li = 0;
      this.runs = 0;
      this.all = new Sig();
      this.sure = true;
      this.n = 0;
      if (this.mode === 'cv' && !this.fast) {
        this.wipe();
        this.hands();
      }
    }
    /* a drawing may reach for the sheet itself: from there on everything is painted at once, in its order */
    get cx() {
      if (this.mode === 'cv') this.open();
      return this._c;
    }
    get mx() {
      if (this.mode === 'cv') this.open();
      return this._m;
    }
    open() {
      if (!this.fast) return;
      this.go();
      this.fast = false;
      this.hands();
    }
    hands() {
      if (this.host) this.host._sig = 0;
      const q = (this._mk = maskFor(this.cw, this.ch));
      busy.add(q.key);
      this._m = q.x;
      this.mask = q.c;
      q.x.setTransform(1, 0, 0, 1, 0, 0);
      q.x.clearRect(0, 0, this.cw, this.ch);
      for (const x of [this._c, q.x]) {
        x.setTransform(...this.base);
        x.globalAlpha = 1;
      }
      for (const l of this.st) this.enter(l);
    }
    enter(l) {
      for (const x of l.only ? [this._m] : [this._c, this._m]) {
        x.save();
        if (l.q) x.clip(l.q);
        else {
          if (l.m) x.transform(...l.m);
          if (l.a !== undefined) x.globalAlpha *= l.a;
        }
      }
    }
    leave(l) {
      if (!l.only) this._c.restore();
      this._m.restore();
    }
    wipe() {
      if (this.clean) return;
      this.clean = true;
      const c = this._c,
        h = this.rb - this.ra;
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (h < this.ch) {
        c.save();
        this.cut = true;
        c.beginPath();
        c.rect(0, this.ra, this.cw, h);
        c.clip();
      }
      c.clearRect(0, this.ra, this.cw, h);
    }
    end() {
      this.done = true;
      if (this.fast) this.go(true);
      else this.flush();
      if (this._mk) busy.delete(this._mk.key);
      if (this.lent) {
        V.padsBack(this.lent);
        this.lent = null;
      }
      this.wipe();
      const c = this._c;
      if (this.cut) {
        c.restore();
        this.cut = false;
      }
      if (this.host && !this.same) this.host._got = [this.ra, this.rb];
      c.setTransform(...this.base);
      c.globalAlpha = 1;
      if (this.keep) for (let i = this.li; i < this.keep.length; i++) dropImg(this.keep[i]);
      if (this.keep && this.keep.length > this.li) this.keep.length = this.li;
    }
    T() {
      return this.M;
    }
    get G() {
      return this._c;
    } /* only for making gradients */
    get dirty() {
      return this._on;
    }
    set dirty(v) {
      this._on = v;
      this._all = !!v;
      this._bb = null;
    }
    touch(d, x) {
      if (this._all) return;
      const b = typeof d === 'string' ? boxOf(d) : d.bb;
      if (!b || b[0] > b[2]) {
        if (typeof d !== 'string') this.dirty = true;
        else this._on = true;
        return;
      }
      const t = x.getTransform(),
        B = this._bb || (this._bb = [1e9, 1e9, -1e9, -1e9]);
      for (const [u, v] of [
        [b[0], b[1]],
        [b[2], b[1]],
        [b[0], b[3]],
        [b[2], b[3]]
      ]) {
        const X = t.a * u + t.c * v + t.e,
          Y = t.b * u + t.d * v + t.f;
        if (X < B[0]) B[0] = X;
        if (Y < B[1]) B[1] = Y;
        if (X > B[2]) B[2] = X;
        if (Y > B[3]) B[3] = Y;
      }
      this._on = true;
    }
    reset() {
      this.rows = [];
      this.rk = new Map();
      this.dirty = false;
      this.svg = [];
      this.defs = [];
      this.gid = 0;
    }
    keyOf(r) {
      return typeof r === 'number' ? 'h' + this.k + ':' + r : typeof r === 'string' ? this.L.R[r] : r;
    }
    row(r) {
      const num = typeof r === 'number',
        key = this.keyOf(r);
      let i = this.rk.get(key);
      if (i !== undefined) return i;
      if (this.rows.length > 61) this.flush();
      i = this.rows.length;
      this.rows.push(num ? this.L.skyAt(r) : key);
      this.rk.set(key, i);
      return i;
    }
    /* the pass a form belongs to: above everything it covers. Forms of one breath share a pass, a flush in between parts them. Forms lie in small heaps: first the heap is looked at, then what is in it */
    level(b, lit) {
      for (let L = this.lays.length - 1; L >= 0; L--) {
        const q = this.lays[L];
        if (over(q.fb, b))
          for (let j = q.fh.length - 1; j >= 0; j--) {
            const H = q.fh[j];
            if (over(H.b, b)) for (let i = H.e.length - 1; i >= 0; i--) if (over(H.e[i].b, b)) return lit ? L + 1 : L;
          }
        if (over(q.lb, b)) {
          let same = false;
          for (let j = q.lh.length - 1; j >= 0; j--) {
            const H = q.lh[j];
            if (!over(H.b, b) || (same && H.n === this.grp)) continue;
            for (let i = H.e.length - 1; i >= 0; i--)
              if (over(H.e[i].b, b)) {
                if (!lit) return L;
                if (H.n !== this.grp) return L + 1;
                same = true;
                break;
              }
          }
          if (same) return L;
        }
      }
      return 0;
    }
    heap(L, e) {
      let H = L[L.length - 1];
      if (!H || H.n !== e.n || H.cs !== e.cs || H.e.length > 15) L.push((H = { b: voidB(), e: [], n: e.n, cs: e.cs }));
      H.e.push(e);
      growB(H.b, e.b);
    }
    lay(L) {
      while (this.lays.length <= L)
        this.lays.push({ lit: [], flat: [], lh: [], fh: [], rows: [], rk: new Map(), lb: voidB(), fb: voidB() });
      return this.lays[L];
    }
    put1(e) {
      this.grp++;
      const q = this.lay(this.level(e.b, false));
      q.flat.push(e);
      e.n = 0;
      this.heap(q.fh, e);
      growB(q.fb, e.b);
      this.n++;
      if (this.sure) {
        if (e.sg === undefined) this.sure = false;
        else {
          const g = this.all;
          wide2(g, e.sg).l(e.T).n(e.a);
          if (e.cs) wide2(g, e.cs.id);
        }
      }
    }
    gradOf(p, t, i, s) {
      const col = v => `rgba(${Math.round(clamp(v) * 255)},${i * 4 + 2},${s},${p.a === undefined ? 1 : p.a})`,
        x = this._c;
      let g;
      if (t[0] === t[1]) return col(t[0]);
      if (p.k) {
        /* light that runs along an arc: k = [cx, cy, from, to] */ const f = Math.min(
            0.9999,
            Math.abs(p.k[3] - p.k[2]) / TAU
          ),
          V1 = p.via || [
            [0, t[0]],
            [1, t[1]]
          ];
        if (!x.createConicGradient) return roundOf(x, p, V1, f, i, s);
        g = x.createConicGradient(p.k[2], p.k[0], p.k[1]);
        V1.forEach(([o, v]) => g.addColorStop(clamp(o * f), col(v)));
        if (f < 0.99) {
          const m = (1 + f) / 2;
          g.addColorStop(m, col(V1[V1.length - 1][1]));
          g.addColorStop(Math.min(1, m + 0.0001), col(V1[0][1]));
          g.addColorStop(1, col(V1[0][1]));
        }
        return g;
      }
      g = p.c ? x.createRadialGradient(p.c[0], p.c[1], p.c[2], p.c[0], p.c[1], p.c[3]) : x.createLinearGradient(...p.l);
      if (p.via) p.via.forEach(([o, v]) => g.addColorStop(o, col(v)));
      else {
        g.addColorStop(0, col(t[0]));
        g.addColorStop(1, col(t[1]));
      }
      return g;
    }
    /* a place in a pass for light of the ramp r; first = it has to be the first ramp of its pass */
    seat(b, r, first) {
      let L = this.level(b, true),
        q,
        i;
      const key = this.keyOf(r);
      for (; ; L++) {
        q = this.lay(L);
        i = q.rk.get(key);
        if (first ? i === 0 || !q.rows.length : i !== undefined || q.rows.length <= 61) break;
      }
      if (i === undefined) {
        i = q.rows.length;
        q.rows.push(typeof r === 'number' ? this.L.skyAt(r) : key);
        q.rk.set(key, i);
      }
      growB(q.lb, b);
      this.n++;
      return [q, i];
    }
    /* paint: {r: ramp name | hour | ramp, t:[from,to], l:[x0,y0,x1,y1]} along a line, or {.., c:[cx,cy,r0,r1]} from a centre. s = shade 0..1. st = {cap, join, dash} for a line */
    lit(d, p, m, w, st) {
      const t = p.t || [0, 1],
        s = Math.round((p.s === undefined ? 1 : p.s) * 127.5),
        r0 = p.r === undefined ? 'beam' : p.r;
      if (this.fast) {
        const line = typeof d === 'string',
          path = line ? formOf(d) : d,
          bb = boxP(d, path);
        if ((line && (!bb || bb[0] > bb[2])) || p.a === 0 || this.A <= 0) return;
        const T = m ? mul(this.M, m) : this.M,
          u = bb && bb[0] <= bb[2] ? devBox(bb, T, w ? w * (st ? 0.5 : 1) : 0) : BIG,
          b = cutB(u, this.cb);
        if (!b) return;
        const [q, i] = this.seat(b, r0),
          g = new Sig()
            .i(idOf(path))
            .l(T)
            .n(w || 0)
            .n(this.A)
            .i(s)
            .n(p.a === undefined ? 1 : p.a)
            .i(p.rule === 'evenodd' ? 1 : 0);
        wide2(g, rampId(q.rows[i]));
        if (this.cs) wide2(g, this.cs.id);
        g.l(t);
        if (t[0] !== t[1]) {
          if (p.k) g.i(3).l(p.k);
          else if (p.c) g.i(2).l(p.c);
          else g.i(1).l(p.l);
          if (p.via) for (const v of p.via) g.l(v);
        }
        if (st) g.s(st.cap || '').l(st.dash || []);
        const sg = g.v;
        wide2(this.all, sg);
        const e = {
          path: line ? null : path,
          g: line ? null : this.gradOf(p, t, i, s),
          rec: path,
          d: line ? d : null,
          p: line ? { k: p.k, c: p.c, l: p.l, via: p.via, a: p.a } : null,
          t,
          i,
          s,
          T,
          w,
          st,
          rule: p.rule || 'nonzero',
          a: this.A,
          thin: this.A < 1 || p.a < 1,
          cs: this.cs,
          b,
          u,
          n: this.grp,
          sg
        };
        q.lit.push(e);
        this.heap(q.lh, e);
        return;
      }
      const i = this.row(r0);
      if (this.mode === 'svg') return this._svgLit(d, p, m, t, i, w);
      const x = this._m,
        g = this.gradOf(p, t, i, s);
      x.save();
      if (m) x.transform(...m);
      if (w) {
        x.strokeStyle = g;
        x.lineWidth = w;
        if (st) {
          x.lineCap = st.cap || 'butt';
          x.lineJoin = st.join || 'miter';
          if (st.dash) x.setLineDash(st.dash);
        }
        x.stroke(typeof d === 'string' ? P2(d) : d);
        const b = typeof d === 'string' ? boxOf(d) : d.bb;
        if (b) this.touch({ bb: [b[0] - w, b[1] - w, b[2] + w, b[3] + w] }, x);
        else this.dirty = true;
      } else {
        x.fillStyle = g;
        x.fill(typeof d === 'string' ? P2(d) : d, p.rule || 'nonzero');
        this.touch(d, x);
      }
      x.restore();
    }
    /* light a drawing lays down itself, inside a box: make(row) gives back { fn(mask), sg: which picture it is, first: it is made for the first ramp, whole: it needs what lies under it } */
    own(box, r, make, first) {
      if (this.fast) {
        const u = devBox(box, this.M),
          b = cutB(u, this.cb);
        if (!b || this.A <= 0) return;
        const [q, i] = this.seat(b, r, first),
          e = make(i),
          g = new Sig().i(7).l(this.M).n(this.A);
        wide2(g, rampId(q.rows[i]));
        if (this.cs) wide2(g, this.cs.id);
        if (e.sg === undefined) this.sure = false;
        const sg = e.sg === undefined ? -++pid : wide2(g, e.sg).v;
        wide2(this.all, sg);
        const v = {
          fn: e.fn,
          pat: e.pat,
          net: e.net,
          i,
          s: 127,
          T: this.M,
          a: this.A,
          thin: true,
          whole: e.whole,
          cs: this.cs,
          b,
          u,
          n: this.grp,
          sg
        };
        q.lit.push(v);
        this.heap(q.lh, v);
        return;
      }
      if (first) this.flush();
      const i = this.row(r),
        e = make(i),
        x = this._m;
      x.save();
      e.fn(x);
      x.restore();
      this.touch(V.S.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]), x);
      if (first) this.flush();
    }
    /* a light the card draws by itself from its corners, inside a box: nothing is painted on the page and carried over. paint(D, place) writes it, sg says which picture it is. It shares its pass with nothing that lies over or under it */
    form(box, r, sg, paint) {
      this.grp++;
      const u = devBox(box, this.M),
        b = cutB(u, this.cb);
      if (b && this.A > 0) {
        const [q, i] = this.seat(b, r),
          g = new Sig().i(9).l(this.M).n(this.A);
        wide2(g, rampId(q.rows[i]));
        if (this.cs) wide2(g, this.cs.id);
        wide2(g, sg);
        wide2(this.all, g.v);
        const v = { card: paint, row: i, T: this.M, a: this.A, cs: this.cs, b, u, n: this.grp, sg: g.v };
        q.lit.push(v);
        this.heap(q.lh, v);
      }
      this.grp++;
    }
    flat(d, col, m, rule, a) {
      if (this.mode === 'svg') {
        this.svg.push(
          `<path d="${this._d(d)}" fill="${col}"${rule ? ` fill-rule="${rule}"` : ''}${a !== undefined && a < 1 ? ` opacity="${+a.toFixed(3)}"` : ''}${m ? ` transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})"` : ''}/>`
        );
        return;
      }
      const path = typeof d === 'string' ? P2(d) : d;
      if (this.fast) {
        const al = this.A * (a === undefined ? 1 : clamp(a));
        if (al <= 0) return;
        const bb = boxP(d, path);
        if (typeof d === 'string' && (!bb || bb[0] > bb[2])) return;
        const T = m ? mul(this.M, m) : this.M,
          u = bb && bb[0] <= bb[2] ? devBox(bb, T) : BIG,
          b = cutB(u, this.cb);
        if (!b) return;
        this.put1({
          path,
          col,
          T,
          rule: rule || 'nonzero',
          a: al,
          cs: this.cs,
          b,
          u,
          sg:
            typeof col === 'string'
              ? new Sig()
                  .i(idOf(path))
                  .s(col)
                  .i(rule === 'evenodd' ? 1 : 0).v
              : undefined
        });
        return;
      }
      this.flush();
      const x = this._c;
      x.save();
      if (m) x.transform(...m);
      if (a !== undefined) x.globalAlpha *= clamp(a);
      x.fillStyle = col;
      x.fill(path, rule || 'nonzero');
      x.restore();
    }
    line(d, col, w, m, dash, st) {
      if (this.mode === 'svg') {
        this.svg.push(
          `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}${m ? ` transform="matrix(${m.join(' ')})"` : ''}/>`
        );
        return;
      }
      const path = typeof d === 'string' ? P2(d) : d;
      if (this.fast) {
        if (this.A <= 0) return;
        const bb = boxP(d, path),
          T = m ? mul(this.M, m) : this.M,
          u = bb && bb[0] <= bb[2] ? devBox(bb, T, w) : BIG,
          b = cutB(u, this.cb);
        if (!b) return;
        this.put1({
          path,
          col,
          w,
          dash,
          st,
          T,
          a: this.A,
          cs: this.cs,
          b,
          u,
          sg: new Sig()
            .i(idOf(path))
            .i(5)
            .s(String(col))
            .n(w)
            .l(dash || [])
            .s(st ? st.cap || '' : '').v
        });
        return;
      }
      this.flush();
      const x = this._c;
      x.save();
      if (m) x.transform(...m);
      x.strokeStyle = col;
      x.lineWidth = w;
      if (dash) x.setLineDash(dash);
      if (st) {
        x.lineCap = st.cap || 'butt';
        x.lineJoin = st.join || 'miter';
      }
      x.stroke(path);
      x.restore();
    }
    /* anything else that is painted on the sheet: fn gets the sheet. sg says which picture it is, so that the same one is not painted twice. join: it is a light of the card, which can be drawn together with others (glow.js) */
    raw(box, fn, sg, join) {
      if (this.fast) {
        if (this.A <= 0) return;
        const u = box ? devBox(box, this.M) : BIG,
          b = cutB(u, this.cb);
        if (b) this.put1({ fn, T: this.M, a: this.A, cs: this.cs, b, u, sg, join });
        return;
      }
      this.flush();
      const x = this._c;
      x.save();
      fn(x);
      x.restore();
    }
    /* a finished picture in its place */
    put(cv, x, y, w, h, a, sg) {
      this.raw(
        [x, y, x + w, y + h],
        c => {
          if (a !== undefined) c.globalAlpha *= clamp(a);
          const I = V.pic(cv),
            T = V.soft ? c.getTransform() : null;
          /* without a card: a picture that is already in its size is laid down point for point */ if (
            T &&
            !T.b &&
            !T.c &&
            Math.abs(w * T.a - I.width) < 1.5 &&
            Math.abs(h * T.d - I.height) < 1.5
          ) {
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(I, Math.round(x * T.a + T.e), Math.round(y * T.d + T.f));
          } else c.drawImage(I, x, y, w, h);
        },
        sg === undefined ? undefined : V.sig(sg, x, y, w, h, a === undefined ? 1 : a)
      );
    }
    ground(c) {
      this.rect(0, 0, this.w, this.h, c);
    }
    rect(x, y, w, h, c) {
      this.flat(`M${x} ${y}h${w}v${h}h${-w}Z`, c);
    }
    sky(h, o = {}) {
      const r = o.box || [0, 0, this.w, this.h],
        l = o.l || [0, r[1], 0, r[1] + r[3]];
      this.sk = { h, y0: l[1], y1: l[3] };
      this.lit(`M${r[0]} ${r[1]}h${r[2]}v${r[3]}h${-r[2]}Z`, {
        r: h,
        t: o.t || [0, 1],
        l: o.l || [0, r[1], 0, r[1] + r[3]],
        s: o.s
      });
      this.flush();
    }
    clip(d, fn, m, only) {
      if (this.mode === 'svg') {
        const id = 'c' + this.uid + ++this.gid;
        this.defs.push(
          `<clipPath id="${id}"><path d="${this._d(d)}"${m ? ` transform="matrix(${m.join(' ')})"` : ''}/></clipPath>`
        );
        this.svg.push(`<g clip-path="url(#${id})">`);
        fn();
        this.svg.push('</g>');
        return;
      }
      if (!this.fast && !only) this.flush();
      const p0 = typeof d === 'string' ? P2(d) : d,
        T = m ? mul(this.M, m) : this.M,
        bb = boxP(d, p0),
        dv = bb && bb[0] <= bb[2] ? devBox(bb, T) : null,
        was = this.cs,
        cb = this.cb,
        g = new Sig().i(idOf(p0)).l(T);
      if (was) wide2(g, was.id);
      let p = p0;
      if (m) {
        p = new Path2D();
        p.addPath(p0, new DOMMatrix(m));
      }
      const lv = { q: p, only };
      if (!this.fast) this.enter(lv);
      this.st.push(lv);
      const rw = dv && T[1] === 0 && T[2] === 0 && isRect(d, p0) ? dv : null;
      this.cs = {
        up: was,
        q: p,
        T: this.M,
        r: rw,
        o: !rw && this.fast && typeof d === 'string' ? discOf(d, T) : null,
        id: g.v
      };
      this.cb = dv ? cutB(cb, dv) || [-9, -9, -9, -9] : typeof d === 'string' ? [-9, -9, -9, -9] : cb;
      if (this.fast && !only) this.grp++;
      fn();
      if (this.fast) {
        if (!only) this.grp++;
      } else {
        if (!only) this.flush(true);
        this.leave(lv);
      }
      this.st.pop();
      this.cs = was;
      this.cb = cb;
    }
    group(m, fn, a) {
      if (this.mode === 'svg') {
        this.svg.push(
          `<g${m ? ` transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})"` : ''}${a !== undefined ? ` opacity="${+a.toFixed(3)}"` : ''}>`
        );
        fn();
        this.svg.push('</g>');
        return;
      }
      if (!this.fast) this.flush();
      const lv = { m, a: a === undefined ? undefined : clamp(a) },
        M = this.M,
        A = this.A;
      if (!this.fast) this.enter(lv);
      this.st.push(lv);
      if (m) this.M = mul(M, m);
      if (a !== undefined) this.A = A * clamp(a);
      if (this.fast) this.grp++;
      fn();
      if (this.fast) this.grp++;
      else {
        this.flush(true);
        this.leave(lv);
      }
      this.st.pop();
      this.M = M;
      this.A = A;
    }
    image(img, x, y, w, h, o = {}) {
      if (this.mode === 'svg') {
        this.svg.push(
          `<image href="${img.src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
        );
        return;
      }
      if (!img || !img.width) {
        this.flush();
        return;
      }
      const iw = img.naturalWidth || img.width,
        ih = img.naturalHeight || img.height,
        s = Math.max(w / iw, h / ih) * (o.zoom || 1),
        sw = w / s,
        sh = h / s;
      this.raw(
        [x, y, x + w, y + h],
        c => {
          if (o.a !== undefined) c.globalAlpha *= o.a;
          if (o.op) c.globalCompositeOperation = o.op;
          if (o.filter) c.filter = o.filter;
          /* never a hair more than the picture has: Safari would draw nothing at all */ const sx = Math.max(
              0,
              (iw - sw) * (o.x ?? 0.5)
            ),
            sy = Math.max(0, (ih - sh) * (o.y ?? 0.5));
          /* the copy that is kept on a phone can be smaller than the file */
          const I = V.pic(img),
            k = I !== img && I.width ? I.width / iw : 1;
          c.drawImage(I, sx * k, sy * k, Math.min(sw, iw - sx) * k, Math.min(sh, ih - sy) * k, x, y, w, h);
        },
        img.src
          ? new Sig()
              .s(img.src)
              .l([x, y, w, h, o.a ?? 1, o.zoom || 1, o.x ?? 0.5, o.y ?? 0.5])
              .s((o.op || '') + (o.filter || '')).v
          : undefined
      );
    }
    /* type. o: f font, al l|c|r, ls tracking, paint {r,t,l} for lit letters, opt = true hangs the ink on the margin */
    text(str, x, y, size, o = {}) {
      str = said(str);
      const f = o.f || 's',
        ls = o.ls || 0,
        F0 = V.fonts[f],
        k = size / 1000;
      let w = V.width(str, size, f, ls),
        X = x;
      const ink = V.ink(str || ' ', size, f, ls);
      if (o.opt) {
        X -= o.al === 'r' ? 0 : ink.l;
        if (o.al === 'r') X = x - ink.r;
        else if (o.al === 'c') X = x - (ink.l + ink.r) / 2;
      } else if (o.al === 'r') X -= w;
      else if (o.al === 'c') X -= w / 2;
      if (OTHER.test(str)) {
        if (this.mode !== 'svg')
          this.raw(
            [X - size * 0.2, y - size * 1.1, X + w + size * 0.2, y + size * 0.4],
            c => {
              c.font = asType(f, size);
              c.fillStyle = o.c || '#fff';
              c.globalAlpha *= o.a ?? 1;
              c.fillText(str, X, y);
            },
            V.sig(V.sigOf(str + f + (o.c || '')), X, y, size, o.a ?? 1)
          );
        return w;
      }
      if (this.mode !== 'svg' && o.paint) {
        const p = seatOf(f, str, ls, k, X, y);
        if (p.bb[0] <= p.bb[2]) this.lit(p, o.paint);
        return w;
      }
      if (this.fast && !o.each) {
        const p = runOf(f, str, ls);
        if (p.bb[0] <= p.bb[2]) this.flat(p, o.c || '#fff', [k, 0, 0, k, X, y], null, o.a);
        return w;
      }
      const place = [];
      let q = 0;
      for (let i = 0; i < str.length; i++) {
        const g = gl(F0, str[i]);
        if (g[3]) place.push([g[3], X + q * k, y, i]);
        q += g[0] + kr(F0, str[i], str[i + 1]) + ls * 1000;
      }
      if (this.mode === 'svg') {
        const d = place.map(([d, gx, gy]) => tf(d, k, 0, 0, k, gx, gy)).join('');
        if (d) {
          if (o.paint) this.lit(d, o.paint);
          else this.flat(d, o.c || '#fff', null, null, o.a);
        }
        return w;
      }
      if (this.fast) {
        for (const [d, gx, gy, i] of place) {
          const e = o.each(i);
          if (e === 0) continue;
          this.flat(
            d,
            o.c || '#fff',
            [k, 0, 0, k, gx + (e.x || 0), gy + (e.y || 0)],
            null,
            clamp(e.a ?? 1) * (o.a === undefined ? 1 : clamp(o.a))
          );
        }
        return w;
      }
      this.flush();
      const c = this._c;
      c.fillStyle = o.c || '#fff';
      if (o.a !== undefined) {
        c.save();
        c.globalAlpha *= clamp(o.a);
      }
      for (const [d, gx, gy, i] of place) {
        if (o.each) {
          const e = o.each(i);
          if (e === 0) continue;
          c.save();
          c.globalAlpha *= clamp(e.a ?? 1);
          c.transform(k, 0, 0, k, gx + (e.x || 0), gy + (e.y || 0));
          c.fill(P2(d));
          c.restore();
          continue;
        }
        c.save();
        c.transform(k, 0, 0, k, gx, gy);
        c.fill(P2(d));
        c.restore();
      }
      if (o.a !== undefined) c.restore();
      return w;
    }
    para(str, x, y, size, w, o = {}) {
      const lh = (o.lh || 1.3) * size;
      const L = Array.isArray(str) ? str : V.wrapText(str, size, w, o.f || 's', o.ls || 0);
      L.forEach((l, i) => this.text(l, x, y + i * lh, size, o));
      return y + (L.length - 1) * lh;
    }
    /* capitals cut to the width: every line touches both margins. Returns the top of the block. foot = baseline of the last line */
    caps(lines, x, foot, w, o = {}) {
      lines = V.lines(lines);
      const f = o.f || 'C',
        gap = o.gap === undefined ? 18 : o.gap,
        cap = V.cap(f),
        S = lines.map(l => Math.min(V.fitSize(l, w, f, o.ls || 0), (o.max || 1e9) / cap));
      let y = foot;
      for (let i = lines.length - 1; i >= 0; i--) {
        const s = S[i];
        this.text(lines[i], x, y, s, {
          ...o,
          f,
          opt: true,
          paint: o.paint ? (typeof o.paint === 'function' ? o.paint(i, y - s * cap, y) : o.paint) : undefined
        });
        y -= s * cap + gap;
      }
      return y + gap;
    }
    /* ---- everything written down so far is painted, pass by pass. The light of all passes is got ready beforehand */
    go(last) {
      const Ls = this.lays;
      if (last && this.keep && this.sure && !this.clean && this.host) {
        const v = this.all.i(this.n).v,
          G = this.host._got;
        if (v === this.host._sig) {
          if (!G || (G[0] <= this.ra && G[1] >= this.rb)) {
            this.same = true;
            this.clean = true;
            this.li = this.keep.length;
            this.lays = [];
            return;
          }
          /* it stands still: now it is painted to the end, and then there is nothing more to do */ this.ra = 0;
          this.rb = this.ch;
        }
        this.host._sig = v;
      } else if (last && this.host) this.host._sig = 0;
      this.wipe();
      const c = this._c,
        W1 = Ls.map(q => (q.lit.length ? this.light(q) : null)),
        all = V.soft ? null : this.ahead(W1);
      Ls.forEach((q, at) => {
        const own = !all && !V.soft && W1[at] ? this.ahead([W1[at]]) : all;
        if (W1[at])
          for (const j of W1[at]) {
            if (!j.E) j.put();
            else if (j.parts && own && own.B.gen === own.gen)
              for (const [x0, y0, w, h, sx, sy] of j.parts) j.sink(own.cv, x0, y0, w, h, sx, sy + own.dy);
            else if (!j.card) this.run(j.E, j.rows, j.sink, j.one, j.all);
          }
        if (own && own !== all) for (const k of own.keys) busy.delete(k);
        let cur = 0;
        if (!V.soft) runsOf(q.flat);
        for (const e of q.flat) {
          if (e.run) {
            if (e.run === DONE) continue;
            if (cur) c.restore();
            cur = 0;
            if (V.together(c, e.run, this.ra, this.rb, this.lo)) continue;
            for (const v of e.run) v.run = null;
          }
          const n = needs(e);
          if (n.k !== cur) {
            if (cur) c.restore();
            cur = n.k;
            if (cur) {
              c.save();
              applyClips(c, n.L, 0, 0);
            }
          }
          const T = e.T;
          c.setTransform(T[0], T[1], T[2], T[3], T[4], T[5]);
          c.globalAlpha = e.a;
          if (e.fn) {
            c.save();
            e.fn(c);
            c.restore();
          } else if (e.w) {
            c.save();
            c.strokeStyle = e.col;
            c.lineWidth = e.w;
            if (e.dash) c.setLineDash(e.dash);
            if (e.st) {
              c.lineCap = e.st.cap || 'butt';
              c.lineJoin = e.st.join || 'miter';
            }
            c.stroke(e.path);
            c.restore();
          } else {
            c.fillStyle = e.col;
            c.fill(e.path, e.rule);
          }
        }
        if (cur) c.restore();
      });
      if (all) for (const k of all.keys) busy.delete(k);
      c.setTransform(...this.base);
      c.globalAlpha = 1;
      this.lays = [];
      this.grp++;
    }
    /* one pass of light: what has stood still for a while is taken from its kept picture, the rest is lit anew. It says what there is to do, in its order: put = lay down a kept picture, E = these forms have to be lit, and sink takes what came of it */
    light(q) {
      const c = this._c,
        lay = (cv, x, y) => {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalAlpha = 1;
          c.drawImage(cv, x, y);
        },
        sink = (cv, x0, y0, w, h, sx = 0, sy = cv.height - h, a = 1) => {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalAlpha = a;
          c.drawImage(cv, sx, sy, w, h, x0, y0, w, h);
          V.landed(c);
        },
        out = [];
      let E = q.lit;
      const at = this.li++,
        own = E.filter(e => e.card);
      if (own.length) {
        E = E.filter(e => !e.card);
        for (const e of own)
          out.push({
            E: [e],
            rows: q.rows,
            card: true,
            sink: (cv, x0, y0, w, h, sx, sy) => {
              const n = needs(e);
              c.save();
              if (n.L) applyClips(c, n.L, 0, 0);
              sink(cv, x0, y0, w, h, sx, sy, e.a);
              c.restore();
            }
          });
      }
      if (this.keep && E.length) {
        const K = this.keep[at] || (this.keep[at] = { age: new Map(), img: null, next: 0 }),
          age = new Map(),
          still = [],
          move = [],
          mb = voidB(),
          sb = voidB(),
          g = new Sig();
        let glue = false;
        for (const e of E) {
          const n = K.age.has(e.sg) ? K.age.get(e.sg) + 1 : 0;
          age.set(e.sg, n);
          if (n >= 3 && !(over(mb, e.b) && move.some(v => over(v.b, e.b)))) {
            still.push(e);
            growB(sb, e.b);
            wide2(g, e.sg);
          } else {
            move.push(e);
            growB(mb, e.b);
            if ((e.thin || e.whole) && over(sb, e.b)) glue = true;
          }
        }
        K.age = age;
        if (still.length && !glue) {
          const v = g.i(still.length).v;
          if (K.img && K.img.v === v) {
            const I = K.img;
            out.push({ put: () => lay(I.cv, I.x0, I.y0) });
            E = move;
          } else if (K.next === v) {
            dropImg(K);
            const B = this.region(still, true),
              sz = B ? B[2] * B[3] * 4 : 0;
            if (sz && KEPT.b + sz <= KEPT.max) {
              KEPT.b += sz;
              const k = document.createElement('canvas');
              k.width = B[2];
              k.height = B[3];
              K.img = { cv: k, x0: B[0], y0: B[1], v };
              out.push({
                E: still,
                rows: q.rows,
                one: true,
                all: true,
                sink: (cv, x0, y0, w, h, sx = 0, sy = cv.height - h) => {
                  k.getContext('2d').drawImage(cv, sx, sy, w, h, 0, 0, w, h);
                  lay(k, x0, y0);
                }
              });
              E = move;
            }
          }
          K.next = v;
        } else {
          K.next = 0;
          if (K.img && !still.length) dropImg(K);
        }
      }
      if (E.length) out.push({ E, rows: q.rows, sink });
      return out;
    }
    /* All passes of one picture are got ready together: their masks lie beside one another on one sheet. It goes to the card once and comes back once, however many passes there are. Each of these ways costs, in Safari more than all the light */
    ahead(W1) {
      const A = [],
        keys = [],
        rows = [],
        from = new Map(),
        hall = W1.some(J => J && J.some(j => j.card)),
        able = canPlain(hall);
      let W = 0;
      for (const J of W1)
        if (J)
          for (const j of J)
            if (j.E)
              for (const [E, plain] of j.card
                ? [[j.E, 0]]
                : able
                  ? sorted(j.E, j.one)
                  : (j.one ? [j.E] : apart(j.E)).map(E => [E, 0])) {
                const B = this.region(E, j.all);
                if (!B) continue;
                if (!from.has(j.rows)) {
                  from.set(j.rows, rows.length);
                  rows.push(...j.rows);
                }
                A.push({ j, E, B, plain, card: !!(j.card || plain) });
                W = Math.max(W, B[2]);
              }
      if (!A.length) return null;
      /* what is painted on the page first, then what the card draws itself; the highest first, side by side, two points apart */ let x = 0,
        y = 0,
        hh = 0,
        was = 0,
        H0 = 0;
      for (const p of A.slice().sort((a, b) => a.card - b.card || b.B[3] - a.B[3])) {
        if (p.card && !was) {
          was = 1;
          H0 = y + hh;
          if (x) {
            x = 0;
            y += hh + 2;
            hh = 0;
          }
        }
        if (x && x + p.B[2] > W) {
          x = 0;
          y += hh + 2;
          hh = 0;
        }
        p.x = x;
        p.y = y;
        x += p.B[2] + 2;
        hh = Math.max(hh, p.B[3]);
      }
      const H = y + hh;
      if (!was) H0 = H;
      if (H > 4000 || W > 4000) return null;
      const lines = A.some(p => p.plain),
        B = GLR(W, H, (hall ? 1 : 0) + (lines ? 2 : 0));
      if (!B.gl) return null;
      if (V.cold) V.wants = true;
      const q = H0 ? maskFor(room(W), room(H0), true, true) : null,
        m = q && q.x;
      if (q) {
        busy.add(q.key);
        try {
          m.setTransform(1, 0, 0, 1, 0, 0);
          m.globalAlpha = 1;
          m.clearRect(0, 0, q.c.width, q.c.height);
          for (const p of A) {
            if (p.card) continue;
            m.save();
            if (A.length > 1) {
              m.setTransform(1, 0, 0, 1, 0, 0);
              m.beginPath();
              m.rect(p.x, p.y, p.B[2], p.B[3]);
              m.clip();
            }
            this.masks(m, p.E, p.B[0] - p.x, p.B[1] - p.y);
            m.restore();
          }
        } finally {
          busy.delete(q.key);
        }
      }
      B.load(q && q.c, W, H, rows);
      if (was) {
        const L = B.light(W, H);
        if (lines) {
          L.wipe([0, H0, W, H - H0]);
          for (const p of A)
            if (p.plain) {
              const dx = p.x - p.B[0],
                dy = p.y - p.B[1],
                box = [p.x, p.y, p.x + p.B[2], p.y + p.B[3]];
              for (const e of p.E) rowOf(B.plain, e, dx, dy, box, e.i);
            }
          B.plain.paint(L.w, L.h);
        }
        if (hall) B.forms.open();
        for (const p of A)
          if (p.j.card) {
            const e = p.E[0],
              T = e.T,
              dx = p.x - p.B[0],
              dy = p.y - p.B[1];
            e.card(B.forms, {
              a: T[0],
              d: T[3],
              e: T[4] + dx,
              f: T[5] + dy,
              box: [p.x, p.y, p.B[2], p.B[3]],
              row: e.row
            });
          }
        B.back();
      }
      for (const p of A) {
        const [x0, y0, w, h] = p.B;
        B.shine(
          p.x,
          p.y,
          w,
          h,
          {
            ox: (this.ox | 0) + x0,
            oy: (this.oy | 0) + y0,
            seed: this.seed,
            amp: this.amp,
            jit: this.jit,
            gs: this.gs
          },
          from.get(p.j.rows),
          p.j.rows.length,
          p.card
        );
        this.runs++;
        this.area = (this.area || 0) + w * h;
      }
      if (B.gl.isContextLost()) return null;
      let cv = B.cv,
        dy = cv.height - H;
      /* Firefox fetches the whole sheet anew for every part of it: there it is fetched once and dealt out from a sheet of the page */ if (
        GECKO &&
        A.length > 1
      ) {
        const k = maskFor(room(W), room(H));
        busy.add(k.key);
        keys.push(k.key);
        k.x.setTransform(1, 0, 0, 1, 0, 0);
        k.x.globalAlpha = 1;
        k.x.globalCompositeOperation = 'copy';
        k.x.drawImage(cv, 0, dy, W, H, 0, 0, W, H);
        k.x.globalCompositeOperation = 'source-over';
        cv = k.c;
        dy = 0;
      }
      for (const p of A) (p.j.parts || (p.j.parts = [])).push([...p.B, p.x, p.y]);
      return { B, gen: B.gen, cv, dy, keys };
    }
    region(E, all) {
      const u = voidB();
      for (const e of E) growB(u, e.b);
      const x0 = Math.max(0, Math.floor(u[0]) - 1),
        y0 = Math.max(all ? 0 : this.ra, Math.floor(u[1]) - 1),
        w = Math.min(this.cw, Math.ceil(u[2]) + 1) - x0,
        h = Math.min(all ? this.ch : this.rb, Math.ceil(u[3]) + 1) - y0;
      return w > 0 && h > 0 ? [x0, y0, w, h] : null;
    }
    /* the forms as a mask: where on its ramp the light stands, which ramp it is, how strong. (dx, dy) of the picture lies in the corner of the sheet */
    masks(m, E, dx, dy) {
      let cur = 0;
      for (const e of E) {
        if (e.d && !e.path) {
          e.path = P2(e.d);
          e.g = this.gradOf(e.p, e.t, e.i, e.s);
        }
        const n = needs(e);
        if (e.pat && n.L) {
          let one = null,
            many = 0;
          for (const v of n.L)
            if (!v.r) {
              one = v;
              many++;
            }
          if (many === 1) {
            if (cur) m.restore();
            cur = 0;
            m.save();
            if (n.L.length > 1) applyClips(m, n.L, dx, dy, one);
            fillWith(m, e, one, dx, dy);
            m.restore();
            continue;
          }
        }
        if (n.k !== cur) {
          if (cur) m.restore();
          cur = n.k;
          if (cur) {
            m.save();
            applyClips(m, n.L, dx, dy);
          }
        }
        const T = e.T;
        m.setTransform(T[0], T[1], T[2], T[3], T[4] - dx, T[5] - dy);
        m.globalAlpha = e.a;
        if (e.fn) {
          m.save();
          e.fn(m);
          m.restore();
        } else if (e.w) {
          m.strokeStyle = e.g;
          m.lineWidth = e.w;
          if (e.st) {
            m.save();
            m.lineCap = e.st.cap || 'butt';
            m.lineJoin = e.st.join || 'miter';
            if (e.st.dash) m.setLineDash(e.st.dash);
            m.stroke(e.path);
            m.restore();
          } else m.stroke(e.path);
        } else {
          m.fillStyle = e.g;
          m.fill(e.path, e.rule);
        }
      }
      if (cur) m.restore();
    }
    /* one pass by itself: without a card, where every point costs, forms that stand far apart are lit apart */
    run(E, rows, sink, one, all) {
      if (V.soft && !one && E.length > 1) {
        const G = heaps(E, 1.4, 9000, 10, true);
        if (G.length > 1) {
          for (const g of G) this.run(g, rows, sink, true);
          return;
        }
      }
      const B = this.region(E, all);
      if (!B) return;
      const [x0, y0, w, h] = B,
        q = maskFor(room(w), room(h)),
        m = q.x;
      busy.add(q.key);
      try {
        m.setTransform(1, 0, 0, 1, 0, 0);
        m.globalAlpha = 1;
        m.clearRect(0, 0, q.c.width, q.c.height);
        this.masks(m, E, x0, y0);
      } finally {
        busy.delete(q.key);
      }
      sink(
        lightOn(q.c, w, h, rows, {
          ox: (this.ox | 0) + x0,
          oy: (this.oy | 0) + y0,
          seed: this.seed,
          amp: this.amp,
          jit: this.jit,
          gs: this.gs
        }),
        x0,
        y0,
        w,
        h
      );
      this.runs++;
      this.area = (this.area || 0) + w * h;
    }
    flush(soft) {
      if (this.mode === 'svg') return;
      if (this.fast) {
        this.grp++;
        return;
      }
      if (!this.dirty) return;
      const { cw, ch } = this,
        c = this._c,
        m = this._m,
        B = this._bb;
      let x0 = 0,
        y0 = 0,
        w = cw,
        h = ch,
        mask = this.mask;
      if (!this._all && B) {
        x0 = Math.max(0, Math.floor(B[0]) - 2);
        y0 = Math.max(0, Math.floor(B[1]) - 2);
        w = Math.min(cw, Math.ceil(B[2]) + 2) - x0;
        h = Math.min(ch, Math.ceil(B[3]) + 2) - y0;
      }
      const was = [x0, y0, w, h];
      if (this.rb - this.ra < ch) {
        const z = Math.min(y0 + h, this.rb);
        y0 = Math.max(y0, this.ra);
        h = z - y0;
      }
      if (w > 0 && h > 0) {
        if (w * h < cw * ch * 0.7) {
          const q = maskFor(room(w), room(h));
          q.x.setTransform(1, 0, 0, 1, 0, 0);
          q.x.globalAlpha = 1;
          q.x.globalCompositeOperation = 'copy';
          q.x.drawImage(mask, x0, y0, w, h, 0, 0, w, h);
          q.x.globalCompositeOperation = 'source-over';
          mask = q.c;
        } else {
          x0 = y0 = 0;
          w = cw;
          h = ch;
        }
        const cv = lightOn(mask, w, h, this.rows, {
          ox: (this.ox | 0) + x0,
          oy: (this.oy | 0) + y0,
          seed: this.seed,
          amp: this.amp,
          jit: this.jit,
          gs: this.gs
        });
        this.runs++;
        this.area = (this.area || 0) + w * h;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = 1;
        c.drawImage(cv, 0, cv.height - h, w, h, x0, y0, w, h);
        c.restore();
        V.landed(c);
      }
      m.save();
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(...(w * h < cw * ch * 0.7 || h <= 0 ? was : [0, 0, cw, ch]));
      m.restore();
      this.dirty = false;
      this.rows = [];
      this.rk = new Map();
    }
    _d(d) {
      return typeof d === 'string' ? d.replace(/-?\d+\.\d{3,}/g, v => (+v).toFixed(2)) : '';
    }
    _svgLit(d, p, m, t, i, w) {
      const id = 'g' + this.uid + ++this.gid,
        r = this.rows[i],
        n = p.r && typeof p.r === 'object' ? 36 : 18,
        sh = p.s === undefined ? 1 : p.s,
        at = o => {
          if (!p.via) return lerp(t[0], t[1], o);
          let a = p.via[0],
            b = p.via[p.via.length - 1];
          for (let j = 0; j < p.via.length - 1; j++)
            if (o >= p.via[j][0] && o <= p.via[j + 1][0]) {
              a = p.via[j];
              b = p.via[j + 1];
            }
          return b[0] === a[0] ? a[1] : lerp(a[1], b[1], (o - a[0]) / (b[0] - a[0]));
        };
      const st = [];
      const hx = v => {
        const c = sample(r, v);
        return lab2hex(sh === 1 ? c : c.map(q => q * sh));
      };
      const ink = c => (w ? `fill="none" stroke="${c}" stroke-width="${w}"` : `fill="${c}"`);
      if (t[0] === t[1] && !p.via) {
        this.svg.push(
          `<path d="${this._d(d)}" ${ink(hx(t[0]))}${m ? ` transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})"` : ''}${p.rule ? ` fill-rule="${p.rule}"` : ''}${p.a !== undefined ? ` opacity="${p.a}"` : ''}/>`
        );
        return;
      }
      const tm = m ? ` transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})"` : '',
        op = p.a !== undefined ? ` opacity="${p.a}"` : '',
        q = v => +v.toFixed(2);
      /* light that turns: SVG has no such gradient, so it is laid out in narrow wedges, each a little under the next, inside the shape */
      if (p.k) {
        const [cx, cy, a0, a1] = p.k,
          turn = a1 - a0,
          z = Math.sign(turn) || 1,
          N = clamp(Math.ceil(Math.abs(turn) / 0.0218), 8, 288),
          rest = Math.max(0, TAU - Math.abs(turn)) / 2,
          b = boxOf(this._d(d)),
          far =
            1.03 *
              Math.max(
                ...[
                  [b[0], b[1]],
                  [b[2], b[1]],
                  [b[0], b[3]],
                  [b[2], b[3]]
                ].map(([x, y]) => Math.hypot(x - cx, y - cy))
              ) +
            (w || 0),
          P = a => `${q(cx + far * Math.cos(a))} ${q(cy + far * Math.sin(a))}`,
          wedge = (u, v, c) => {
            const k = Math.max(1, Math.ceil(Math.abs(v - u) / 0.5));
            let o = `M${q(cx)} ${q(cy)}`;
            for (let j = 0; j <= k; j++) o += 'L' + P(lerp(u, v, j / k));
            return `<path d="${o}Z" fill="${c}"/>`;
          },
          over = 0.006 * z,
          L = [];
        if (rest > 0.02) L.push(wedge(a0 - rest * z, a0 + over, hx(at(0))));
        for (let j = 0; j < N; j++)
          L.push(
            wedge(a0 + (turn * j) / N, j === N - 1 ? a1 : a0 + (turn * (j + 1)) / N + over, hx(at((j + 0.5) / N)))
          );
        if (rest > 0.02) L.push(wedge(a1, a1 + rest * z, hx(at(1))));
        this.defs.push(
          w
            ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="${q(cx - far)}" y="${q(cy - far)}" width="${q(2 * far)}" height="${q(2 * far)}"><path d="${this._d(d)}" fill="none" stroke="#fff" stroke-width="${w}"/></mask>`
            : `<clipPath id="${id}"><path d="${this._d(d)}"${p.rule ? ` clip-rule="${p.rule}"` : ''}/></clipPath>`
        );
        this.svg.push(`<g${tm} ${w ? 'mask' : 'clip-path'}="url(#${id})"${op}>${L.join('')}</g>`);
        return;
      }
      const steps = new Set(Array.from({ length: n + 1 }, (_, j) => j / n));
      if (p.via && p.via.length > 7) {
        steps.clear();
        p.via.forEach(([o], j) => {
          steps.add(clamp(o));
          if (j) steps.add(clamp((o + p.via[j - 1][0]) / 2));
        });
        steps.add(0);
        steps.add(1);
      }
      const r1 = p.c && p.c[2] > 0 ? p.c[2] / p.c[3] : 0;
      for (const o of [...steps].sort((a, b) => a - b))
        st.push(`<stop offset="${+(r1 + (1 - r1) * o).toFixed(4)}" stop-color="${hx(at(o))}"/>`);
      this.defs.push(
        p.c
          ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${q(p.c[0])}" cy="${q(p.c[1])}" r="${q(p.c[3])}">${st.join('')}</radialGradient>`
          : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${q(p.l[0])}" y1="${q(p.l[1])}" x2="${q(p.l[2])}" y2="${q(p.l[3])}">${st.join('')}</linearGradient>`
      );
      this.svg.push(
        `<path d="${this._d(d)}" ${ink(`url(#${id})`)}${m ? ` transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})"` : ''}${p.rule ? ` fill-rule="${p.rule}"` : ''}${p.a !== undefined ? ` opacity="${p.a}"` : ''}/>`
      );
    }
  }
  V.Scene = Scene;
  /* a soft glow behind a form, made from its shadow: every browser draws it the same way. px in points of the screen */
  V.glowOf = (c, path, px, col, a = 1, times = 1) => {
    const T = c.getTransform(),
      W = c.canvas.width + 4 * px + 40;
    c.save();
    c.globalAlpha *= a;
    c.setTransform(T.a, T.b, T.c, T.d, T.e - W, T.f);
    c.shadowColor = col;
    c.shadowBlur = 2 * px;
    c.shadowOffsetX = W;
    c.shadowOffsetY = 0;
    c.fillStyle = col;
    for (let i = 0; i < times; i++) c.fill(path);
    c.restore();
  };

  /* ---- shapes as path strings ---- */
  const n2 = v => Math.round(v * 1000) / 1000;
  V.S = {
    rect: (x, y, w, h) => `M${n2(x)} ${n2(y)}L${n2(x + w)} ${n2(y)}L${n2(x + w)} ${n2(y + h)}L${n2(x)} ${n2(y + h)}Z`,
    poly: p => 'M' + p.map(q => n2(q[0]) + ' ' + n2(q[1])).join('L') + 'Z',
    disc: (x, y, r) =>
      `M${n2(x - r)} ${n2(y)}A${n2(r)} ${n2(r)} 0 1 1 ${n2(x + r)} ${n2(y)}A${n2(r)} ${n2(r)} 0 1 1 ${n2(x - r)} ${n2(y)}Z`,
    /* a bar from (x0,y0) to (x1,y1), th thick, square ends */
    bar: (x0, y0, x1, y1, th) => {
      const L = Math.hypot(x1 - x0, y1 - y0) || 1,
        nx = ((-(y1 - y0) / L) * th) / 2,
        ny = (((x1 - x0) / L) * th) / 2;
      return V.S.poly([
        [x0 + nx, y0 + ny],
        [x1 + nx, y1 + ny],
        [x1 - nx, y1 - ny],
        [x0 - nx, y0 - ny]
      ]);
    },
    band: (cx, cy, r0, r1, a0, a1) => {
      const p = (r, a) => n2(cx + r * Math.cos(a)) + ' ' + n2(cy + r * Math.sin(a)),
        big = Math.abs(a1 - a0) > Math.PI ? 1 : 0,
        s = a1 > a0 ? 1 : 0;
      return (
        `M${p(r1, a0)}A${n2(r1)} ${n2(r1)} 0 ${big} ${s} ${p(r1, a1)}L${p(r0, a1)}` +
        (r0 > 0.01 ? `A${n2(r0)} ${n2(r0)} 0 ${big} ${1 - s} ${p(r0, a0)}` : '') +
        'Z'
      );
    },
    wedge: (cx, cy, r, a0, a1) => {
      const p = a => n2(cx + r * Math.cos(a)) + ' ' + n2(cy + r * Math.sin(a));
      return `M${n2(cx)} ${n2(cy)}L${p(a0)}A${n2(r)} ${n2(r)} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} 1 ${p(a1)}Z`;
    }
  };

  /* ---- pieces ---- */
  V.pieces = {};
  V.piece = (id, o) => {
    V.pieces[id] = Object.assign({ id, w: 1000, h: 1414, dur: 12, still: 0 }, o);
  };
  const pool = new Map(),
    busy = new Set(),
    ROOM = PHONE ? 24e6 : TOUCH ? 36e6 : 96e6;
  let held = 0;
  const noPool = (but = 0) => {
    const L = [],
      n = performance.now();
    for (const [k, q] of pool)
      if (!busy.has(k) && !(but && n - q.u < but)) {
        pool.delete(k);
        held -= q.b;
        L.push(q.c);
      }
    dropSoon(L);
  };
  FREE.set('masks', () => noPool());
  TIDY.set('masks', noPool);
  /* near = a small sheet that is only painted on and then goes to the card: Safari hands it over at once when it lies in the memory of the page, and waits for the card otherwise */
  const maskFor = (w, h, near, any) => {
    near = near && V.apple && !V.soft && w * h < SMALL;
    /* any = it only has to be large enough. On a phone one or two are kept then, and not one for every size a drawing needs while it moves */
    any = any && PHONE;
    if (any) {
      let b = null;
      for (const q of pool.values())
        if (!q.near === !near && q.c.width >= w && q.c.height >= h && q.b <= w * h * 6.6 && !busy.has(q.key))
          if (!b || q.b < b.b) b = q;
      if (b) {
        pool.delete(b.key);
        pool.set(b.key, b);
        b.u = performance.now();
        return b;
      }
    }
    let key = w + 'x' + h + (near ? 'n' : '');
    while (busy.has(key)) key += '+';
    let m = pool.get(key);
    if (m) {
      pool.delete(key);
      pool.set(key, m);
      m.u = performance.now();
      return m;
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    m = {
      c,
      u: performance.now(),
      x: c.getContext('2d', V.soft || near ? { willReadFrequently: true } : undefined),
      key,
      near,
      b: w * h * 4
    };
    pool.set(key, m);
    held += m.b;
    if (any)
      for (const [k, q] of pool)
        if (q !== m && !q.near === !near && q.c.width <= w && q.c.height <= h && !busy.has(k)) {
          pool.delete(k);
          held -= q.b;
          q.c.width = q.c.height = 0;
        }
    if (held > ROOM)
      for (const [k, q] of pool) {
        if (held <= ROOM) break;
        if (q === m || busy.has(k)) continue;
        pool.delete(k);
        held -= q.b;
        q.c.width = q.c.height = 0;
      }
    return m;
  };
  /* a second sheet of the same kind, for a moment */
  V.aux = (w, h, fn) => {
    const q = maskFor(room(w), room(h));
    busy.add(q.key);
    q.x.save();
    q.x.setTransform(1, 0, 0, 1, 0, 0);
    q.x.globalAlpha = 1;
    q.x.clearRect(0, 0, q.c.width, q.c.height);
    try {
      fn(q.c, q.x);
    } finally {
      q.x.restore();
      busy.delete(q.key);
    }
  };
  let uid = 0;
  V.render = (cv, piece, t, o = {}) => {
    const p = typeof piece === 'string' ? V.pieces[piece] : piece;
    if (!p) return;
    const w = cv.width,
      h = cv.height,
      cx = cv.getContext('2d');
    if (!cx) return;
    const s = w / p.w,
      own = V.onto === cv && !V.plainWay,
      S = new Scene({
        w: p.w,
        h: p.h,
        k: o.k || 0,
        cx,
        cw: w,
        ch: h,
        mode: 'cv',
        seed: o.seed === undefined ? 1 + ((t * 11) | 0) : o.seed,
        gs: o.gs || Math.max(1, w / 2200),
        amp: o.amp ?? 0.05,
        jit: o.jit ?? 0.02,
        px: s,
        py: h / p.h,
        lo: own && cv._fine > 2 ? 2 / cv._fine : 1,
        base: [s, 0, 0, h / p.h, 0, 0],
        keep: own ? cv._k || (cv._k = []) : null,
        host: own ? cv : null,
        part: (own && cv._part) || null
      });
    let well = false;
    try {
      V.inLang(o.lang, () => p.draw(S, t, { ...p.o, ...o }));
      well = true;
    } finally {
      S.end();
      if (!well && S.part) {
        /* nothing of a drawing that broke off stays behind */ cv.width = w;
        cv._whole = false;
        cv._got = null;
      }
    }
    return S;
  };
  /* a very large sheet, window by window: total width TW in pixels, this window starts at (ox, oy). The grain runs on across the joins */
  V.renderTile = (cv, piece, t, o) => {
    const p = typeof piece === 'string' ? V.pieces[piece] : piece,
      w = cv.width,
      h = cv.height,
      cx = cv.getContext('2d'),
      s = o.TW / p.w,
      S = new Scene({
        w: p.w,
        h: p.h,
        k: o.k || 0,
        cx,
        cw: w,
        ch: h,
        mode: 'cv',
        seed: o.seed ?? 3,
        gs: o.gs || Math.max(1, o.TW / 2200),
        amp: o.amp ?? 0.05,
        jit: o.jit ?? 0.02,
        px: s,
        ox: o.ox,
        oy: o.oy,
        base: [s, 0, 0, s, -o.ox, -o.oy]
      });
    try {
      V.inLang(o.lang, () => p.draw(S, t, { ...p.o, ...o }));
    } finally {
      S.end();
    }
    return S;
  };
  /* does this drawing hold a photograph, so that it cannot be written as lines alone? It stops at the first one */
  const PHOTO = new Error('a photograph');
  V.seesPhoto = () => {
    if (V.looking) throw PHOTO;
  };
  V.asLines = (piece, t, o = {}) => {
    const p = typeof piece === 'string' ? V.pieces[piece] : piece;
    if (p.scene) return false;
    const S = new Scene({ w: p.w, h: p.h, k: o.k || 0, mode: 'svg', uid: 'q_' }),
      add = Array.prototype.push;
    S.svg.push = function (x) {
      if (x.startsWith('<image')) throw PHOTO;
      return add.call(this, x);
    };
    V.looking = true;
    try {
      V.inLang(o.lang, () => p.draw(S, t === undefined ? p.still : t, { ...p.o, ...o, svg: true }));
      return true;
    } catch (e) {
      return false;
    } finally {
      V.looking = false;
    }
  };
  V.toSVG = (piece, t, o = {}) => {
    const p = typeof piece === 'string' ? V.pieces[piece] : piece,
      S = new Scene({ w: p.w, h: p.h, k: o.k || 0, mode: 'svg', uid: 'v' + ++uid + '_' });
    V.inLang(o.lang, () => p.draw(S, t === undefined ? p.still : t, { ...p.o, ...o, svg: true }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.w} ${p.h}"${o.size ? ` width="${o.size[0]}" height="${o.size[1]}"` : ''}><defs><clipPath id="${S.uid}sheet"><rect width="${p.w}" height="${p.h}"/></clipPath>${S.defs.join('')}</defs><g clip-path="url(#${S.uid}sheet)">${S.svg.join('')}</g></svg>`;
  };

  /* ---- the page: only what is on screen moves ---- */
  /* when somebody last did something. Without a card the light goes on very slowly while nobody is there */ let touched =
    performance.now();
  for (const n of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'])
    addEventListener(
      n,
      () => {
        touched = performance.now();
      },
      { passive: true, capture: true }
    );
  /* everybody sees the same festival, whatever the computer is set to. ?calm=1 shows the page without movement */
  const live = new Set();
  let calm = /[?&]calm=1/.test(location.search),
    raf = 0;
  V.live = live;
  V.calm = calm;
  V.setCalm = v => {
    calm = V.calm = !!v;
    V.redrawAll();
  };
  /* ---- how strong is this computer? It is measured once before the first drawing and watched while the page runs. A weaker one draws what moves with fewer points and less often; what stands still is always drawn in full */
  const Q = (V.Q = { lv: 0, slow: 27, ms: 0 }),
    ENTER = {
      'site.fest': 2.6,
      'site.signs': 1.7,
      'site.hall': 2,
      'site.power': 2,
      'site.hand': 2,
      'site.card': 2.3,
      'site.sign': 3.1,
      'site.free': 1.4,
      'site.wheel': 3,
      'site.event': 1.4
    },
    /* what arrives does so while the page still moves: nobody has to stop first to see it */ enters = c => {
      const e = ENTER[c.dataset.piece];
      if (!e || !c._vis || calm || V.soft) return false;
      const s = c._cm || c._s0;
      return !s || performance.now() / 1000 - s < e;
    },
    led = c => c._go > performance.now() || enters(c),
    moves = c => led(c) || (!((c._still || calm) && !c._hover) && (c._p.dur > 1 || c._p.live)),
    GRAND = 1.2e6,
    /* how many points of it are really drawn */ areaOf = c =>
      c.width * (c._whole && c._got ? c._got[1] - c._got[0] : c.height),
    fpsOf = c => {
      /* what follows the hand comes first */ if (led(c)) return V.soft ? 30 : [60, 60, 60, 40, 30][Q.lv];
      if (V.soft)
        return Math.min(
          performance.now() - touched > 8000 ? 4 : c._few ? 6 : c._calm || c._fps < 60 ? 12 : 30,
          c._fps,
          [30, 24, 18, 12, 8][Q.lv]
        );
      const big = areaOf(c) > GRAND;
      return Math.min(
        c._few && Q.lv ? 24 : c._calm ? 30 : 60,
        c._fps,
        [60, big ? 24 : 40, big ? 15 : 24, big ? 10 : 15, big ? 6 : 10][Q.lv]
      );
    };
  /* somebody moves it by hand: for the next moment it is drawn, whatever the computer is set to and however weak it is */
  V.mouse = null;
  addEventListener(
    'pointermove',
    e => {
      V.mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null;
    },
    { passive: true, capture: true }
  );
  addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType !== 'mouse') V.mouse = null;
    },
    { passive: true, capture: true }
  );
  V.byHand = (c, ms = 700) => {
    if (c) c._go = performance.now() + ms;
  };
  const level = n => {
    /* a phone that had to give way once keeps to two points to one: going back and forth would be seen */
    if (n > Q.lv) Q.weary = true;
    Q.lv = n;
    for (const c of live) c._rs = true;
  };
  /* a moment in which nobody scrolls and the page has opened: what is measured there is the computer, not the opening of the page */
  const calmly = (f, n = 0) =>
    setTimeout(() => {
      if (
        n < 12 &&
        (V.rolls() || document.hidden || document.documentElement.classList.contains('opening') || line.size)
      )
        calmly(f, n + 1);
      else f();
    }, 280);
  /* one slow moment is no weak computer: before the drawings get fewer points there are up to four more looks, each in a calm moment, and the quickest one counts */
  const surely = (best, look, want, n = 0) =>
    calmly(() => {
      if (V.soft) return;
      let m;
      try {
        m = look();
      } catch (e) {
        return;
      }
      best = Math.min(best, m);
      const w = want(best);
      if (w <= Q.lv) return;
      if (n < 3) surely(best, look, want, n + 1);
      else level(w);
    });
  /* the card has been timed with the great light itself: ms = how long a million points take it. again = how it is timed once more */
  V.timed = (ms, again) => {
    V.CARD = ms;
    if (calm || V.soft) return;
    /* a real card is never given up because it is slow or busy: it draws fewer pictures */ const D = Math.min(
        devicePixelRatio || 1,
        2
      ),
      W = Math.min(1800, innerWidth * D),
      want = ms => {
        const all = (ms * W * W * innerHeight * 1.3) / innerWidth / 1e6;
        return all < 6 ? 0 : all < 10 ? 1 : all < 17 ? 2 : all < 30 ? 3 : 4;
      },
      n = want(ms);
    if (n <= Q.lv) return;
    if (!again) return level(n);
    surely(ms, () => (V.CARD = Math.min(V.CARD, again())), want);
  };
  const probe = () => {
    Q.known = true;
    if (calm) return;
    try {
      const w = 640,
        h = 400,
        sheet = o => {
          const m = document.createElement('canvas');
          m.width = w;
          m.height = h;
          const x = m.getContext('2d', o),
            g = x.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, 'rgba(0,2,127,1)');
          g.addColorStop(1, 'rgba(255,2,127,1)');
          x.fillStyle = g;
          x.fillRect(0, 0, w, h);
          return m;
        },
        R = [V.light(0).skyAt(20)],
        o = { ox: 0, oy: 0, seed: 1, amp: 0.05, jit: 0.02, gs: 1 },
        px = new Uint8Array(4);
      let m = sheet(),
        b = GLR(w, h);
      const one = () => {
          const t = performance.now();
          b.run(m, w, h, R, o);
          if (b.gl) b.gl.readPixels(0, 0, 1, 1, b.gl.RGBA, b.gl.UNSIGNED_BYTE, px);
          return performance.now() - t;
        },
        some = () => {
          one();
          one();
          return [one(), one(), one(), one()].sort((a, c) => a - c)[1];
        };
      let t = some();
      if (b.gl) {
        const c = sample(R[0], 1),
          k = lab2rgb(c).map(v => v * 255);
        if (k.some((v, i) => Math.abs(v - px[i]) > 60)) {
          goSoft('card draws other colours');
          b = SOFT;
          m = sheet({ willReadFrequently: true });
          t = some();
        }
      }
      Q.ms = t;
      const want = t => (t < 5 ? 0 : t < 8 ? 1 : t < 14 ? 2 : t < 26 ? 3 : 4),
        n = want(t);
      if (!b.gl || !n) Q.lv = n;
      else {
        Q.lv = 0;
        surely(t, () => (Q.ms = Math.min(Q.ms, some())), want);
      }
    } catch (e) {
      goSoft('probe: ' + e.message);
      Q.lv = 3;
    }
  };
  let before = 0,
    seen = 0,
    late = 0,
    sum = 0,
    bad = 0,
    good = 0,
    need = 5,
    from = null;
  const watch = now => {
    const dt = now - before;
    before = now;
    if (dt > 400 || now - START.t0 < 1500) {
      /* what the opening of the page itself costs is not counted */ seen = late = sum = 0;
      return;
    }
    seen++;
    sum += dt;
    if (dt > Q.slow) late++;
    if (seen < 40 && sum < 1000) return;
    const f = late / seen,
      mean = sum / seen;
    seen = late = sum = 0;
    if (f > 0.34) {
      good = 0;
      if (++bad < 2 && mean < 60) return;
      bad = 0;
      if (from && Q.lv - from.lv >= 2 && Math.abs(mean - from.mean) < from.mean * 0.15 && mean > 29 && mean < 38) {
        /* the screen itself gives only thirty pictures a second: nothing is won by drawing less */ Q.slow = 52;
        level(from.lv);
        from = null;
        return;
      }
      if (Q.lv < 4) {
        if (!from) from = { lv: Q.lv, mean };
        need = Math.min(40, need * 2);
        level(Q.lv + 1);
      }
    } else {
      bad = 0;
      if (f < 0.06) {
        if (++good >= need && Q.lv) {
          good = 0;
          from = null;
          level(Q.lv - 1);
        }
      } else good = 0;
    }
  };
  /* after a long piece of work the browser gets its time back first, so the page always answers */
  let free = 0,
    rolled = -1e9;
  V.rolls = () => performance.now() - rolled < 300;
  const spent = (t0, now) => {
    const w = performance.now() - t0;
    if (w > 14) free = now + w * 1.6;
  };
  /* how fast the page moves, in points a millisecond, downwards more than 0 */ let speed = 0,
    stood = 0;
  /* how many windows go by in a second */
  V.pace = () => (performance.now() - rolled < 140 ? (Math.abs(speed) * 1000) / innerHeight : 0);
  let mute1 = 0,
    was9 = scrollY;
  addEventListener(
    'scroll',
    () => {
      const n = performance.now(),
        d = n - rolled,
        y = scrollY;
      if (n < mute1) {
        stood = was9 = y;
        return;
      }
      /* a jump over more than a window: what one lands on is drawn before it is shown, not one picture later */
      if (Math.abs(y - was9) > innerHeight) land();
      was9 = y;
      if (d > 3) {
        speed = d < 150 ? (y - stood) / d : 0;
        stood = y;
      }
      rolled = n;
      if (PHONE && cold.length && !warming) later(500);
    },
    { passive: true, capture: true }
  );
  /* ==== how the page starts ====
   A quick card has its programs written before the first picture: that long everybody waits, never more than half a second. An ordinary computer needs seconds for them.
   There the second engine draws the same pictures at once, and the card takes over in a quiet moment, when everything is written */
  const START = { t0: performance.now(), on: true, then: [], asked: false },
    written = () => {
      if (!V.soft && !boards[0]) GLR(1, 1);
      return !V.soft && !!boards[0] && (!V.glowWritten || V.glowWritten());
    };
  const began = () => {
    START.on = false;
    Q.known = true;
    probe();
    if (V.soft) return;
    plainAt = performance.now() + 120;
    wakeCard();
    for (const f of START.then.splice(0)) f();
  };
  /* what only a card can do begins when there is one */
  V.whenCard = f => {
    if (START.on || V.soft === 'starting') START.then.push(f);
    else if (!V.soft) f();
  };
  V.holds = () => {
    if (!START.on) return false;
    if (V.soft || written()) {
      began();
      return false;
    }
    const w = performance.now() - START.t0;
    if (w > 160 && !START.asked) {
      START.asked = true;
      fetch2();
    }
    if (w < 450) return true;
    START.on = false;
    goSoft('starting');
    probe();
    setTimeout(change, 150);
    return false;
  };
  const change = () => {
    if (V.soft !== 'starting') return;
    const quiet = !V.rolls() && performance.now() - touched > 350 && !document.hidden;
    if (quiet) {
      V.soft = 0;
      if (written()) {
        noPool();
        Q.lv = 0;
        Q.slow = 27;
        from = null;
        began();
        V.redrawAll();
        return;
      }
      if (V.soft) return;
      V.soft = 'starting';
    }
    if (performance.now() - START.t0 < 180000) setTimeout(change, 150);
  };
  /* the card is woken while the page stands still: the programs of the light and of the glass, in the sizes this window needs */
  const wakeCard = () => {
    setTimeout(() => {
      if (V.readyLight) V.readyLight();
    }, 200);
    if (innerWidth <= 990 || document.querySelector('[data-glass]'))
      setTimeout(
        () =>
          idle(() => {
            if (V.readyGlass) V.readyGlass();
          }),
        700
      );
    const W1 = Math.min(1800, innerWidth * Math.min(devicePixelRatio || 1, 2));
    [
      [Math.min(W1, 1300), 500],
      [W1, 750]
    ].forEach(([w, ms]) =>
      setTimeout(
        () =>
          idle(() => {
            if (!V.rolls()) V.glr(w, 900);
          }),
        ms
      )
    );
  };
  /* On a phone a drawing that moves lies on a sheet of its own for as long as one sees it. Otherwise it is a part of the ground of the page, and Safari paints that anew in whole tiles, 512 points high, for every one of its steps */
  V.lift = (c, on = true) => {
    if (TOUCH && !calm) c.classList.toggle('mv', on);
  };
  const lift1 = c => {
    const n = performance.now();
    c._mn = n - (c._ml || 0) < 640 ? (c._mn || 0) + 1 : 0;
    c._ml = n;
    if (!c._mv && c._mn > 1 && c._vis) V.lift(c, (c._mv = true));
  };
  const make = c => {
    if (V.holds()) return ask(c);
    const t0 = performance.now();
    size(c);
    c._part = null;
    draw(c);
    c._ver = V.ver;
    /* how long this phone needs for it */ c._took = performance.now() - t0;
    c._n9 = 0;
  };
  V.ver = 1;
  const step = es => {
    const t0 = performance.now();
    es.forEach(e => {
      const c = e.target,
        z = e.intersectionRect.height;
      c._vis = e.isIntersecting;
      c._few = e.intersectionRatio < 0.3 && z < 110 && z < e.boundingClientRect.height - 2;
      if (e.isIntersecting) {
        live.add(c);
        if (c._ver !== V.ver) {
          if (performance.now() - t0 < 40) make(c);
          else ask(c);
        }
      } else {
        live.delete(c);
        if (c._k) letGo(c);
        if (c._mv) V.lift(c, (c._mv = false));
        c._left = performance.now();
        if (c._n9 > 2) pass();
      }
    });
    wake();
  };
  /* the first image of a drawing is made before it comes into view, the nearest one first, so that scrolling never waits */
  const line = new Set(),
    close = new Set();
  let queued = 0,
    /* since when the line waits for the card */ kept = 0,
    lid = null;
  const ask = c => {
    /* under an open sheet only what one sees is drawn (V.cover) */ if (lid && !c._vis && !lid.contains(c)) return;
    line.add(c);
    if (!queued) queued = requestAnimationFrame(first);
  };
  const first = now => {
    queued = 0;
    if (now >= free && now >= restTill && !behind()) {
      const t0 = performance.now(),
        mid = innerHeight / 2;
      while (line.size) {
        let best = null,
          d0 = 1e9;
        for (const c of line) {
          if (line.size === 1 || c._vis) {
            best = c;
            break;
          }
          const b = c.getBoundingClientRect(),
            d = Math.abs((b.top + b.bottom) / 2 - mid);
          if (d < d0) {
            d0 = d;
            best = c;
          }
        }
        line.delete(best);
        if (best.isConnected && best._ver !== V.ver) make(best);
        if (performance.now() - t0 > 4) break;
      }
      kept = 0;
      handed();
      spent(t0, now);
    } else kept ||= now;
    if (!line.size) kept = 0;
    else if (!queued) queued = requestAnimationFrame(first);
  };
  const near = new IntersectionObserver(
    es => {
      for (const e of es) {
        const c = e.target;
        c._far = !e.isIntersecting;
        if (e.isIntersecting) {
          close.add(c);
          if (c._ver !== V.ver) ask(c);
        } else close.delete(c);
      }
    },
    { rootMargin: '1100px 0px' }
  );
  V.nears = c => !!c._vis || live.has(c) || close.has(c);
  /* a drawing gives its memory back, and is drawn again when it is needed */
  const layDown = (c, soon) => {
    c._gone = !!soon;
    c._ver = c._up = 0;
    c._rest = false;
    line.delete(c);
    letGo(c);
    c.width = c.height = 1;
    /* and what this drawing alone keeps ready beside itself, unless another one of its kind is near */
    if (!soon && c._p.free && ![...close, ...live].some(q => q !== c && q._p.free === c._p.free)) c._p.free(c);
  };
  /* Chrome keeps up to four sheets for a drawing that has moved, also when nobody sees it any more. So a drawing that has left the window gives all of them back, and is drawn once more, on a single sheet, as soon as the page rests or turns round */
  let passing = 0;
  const pass = () => {
      if (!V.aside && !passing) passing = setTimeout(passed, 260);
    },
    passed = () => {
      passing = 0;
      const n = performance.now(),
        on = V.rolls(),
        back = on && speed < -0.1;
      let more = false;
      for (const c of close) {
        if (c._vis || lid || !c.isConnected) continue;
        if (c._ver && c._n9 > 2) {
          const r = c.getBoundingClientRect();
          more = true;
          if (n - c._left > 240 && !back && (r.top > innerHeight + 240 || r.bottom < -240)) layDown(c, true);
        } else if (!c._ver && c._gone) {
          if (!on || back) ask(c);
          else more = true;
        }
      }
      if (more) pass();
    };
  /* what lies far away gives its memory back, and is drawn again when one comes near */
  const away = new IntersectionObserver(
    es => {
      for (const e of es) {
        const c = e.target;
        if (!e.isIntersecting && !c._vis && (c._ver || c._gone)) layDown(c);
      }
    },
    { rootMargin: (PHONE ? 1450 : Math.max(1450, Math.round(innerHeight * 1.6))) + 'px 0px' }
  );
  /* A sheet lies over the page and the page stands still under it: the menu, a ticket, the basket. What is outside the window cannot come into view as long as it is open, so on a phone it gives its memory back. When the sheet has gone it is drawn again, the nearest first.
   all = the sheet hides the whole window: then what is behind it goes as well, as long as this phone draws all of it again in the time of one step. Asked once more without it, what one sees is drawn again before the sheet goes */
  let bare = false;
  V.cover = (sheet, all) => {
    if (!TOUCH || V.soft) return;
    const back = bare && !all;
    bare = !!(sheet && all);
    lid = sheet || null;
    let room = all ? 14 : 0;
    const quick = c => c._took < room && ((room -= c._took), true);
    if (lid)
      for (const c of document.querySelectorAll('canvas[data-on]'))
        if (c._ver && !lid.contains(c) && (!c._vis || quick(c))) layDown(c);
    if (back) for (const c of live) if (c._ver !== V.ver) make(c);
    if (!lid) for (const c of close) if (c._ver !== V.ver) ask(c);
    wake();
  };
  /* when the page is open and nobody scrolls, what lies further down is drawn once on a small sheet of its own. Its letters, lines and photographs are ready then, and the first real drawing is as quick as the second */
  const cold = [],
    idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 90);
  let warming = 0,
    sheet0 = null;
  const later = (ms = 60) => {
    if (!warming && cold.length) {
      warming = 1;
      setTimeout(() => idle(warm), ms);
    }
  };
  const warm = () => {
    warming = 0;
    if (document.hidden || lid || V.rolls() || line.size || document.documentElement.classList.contains('opening'))
      return later(350);
    let c = cold[0];
    /* a phone only makes ready what comes next: the nearest one, not further away than three windows. The others follow when one has scrolled on */
    if (PHONE) {
      let d0 = 1e9;
      for (const q of cold) {
        const b = q.isConnected ? q.getBoundingClientRect() : { top: 0, bottom: 0 },
          d = b.top > innerHeight ? b.top - innerHeight : b.bottom < 0 ? -b.bottom * 2 : 0;
        if (d < d0) {
          d0 = d;
          c = q;
        }
      }
      if (d0 > innerHeight * 3) return;
    }
    cold.splice(cold.indexOf(c), 1);
    if (c && c.isConnected && c._ver !== V.ver && c.clientWidth) {
      const p = { ...c._p },
        g = document.createElement('canvas'),
        was = V.onto;
      if (p.fluid) {
        p.w = Math.max(40, Math.round(wideOf(c)));
        p.h = Math.max(40, Math.round(highOf(c)));
      }
      g._vis = true;
      g._s0 = performance.now() / 1000 - 99;
      g._warm = c;
      sheet0 ||= document.createElement('canvas');
      sheet0.width = 480;
      sheet0.height = Math.max(2, Math.round((480 * p.h) / p.w));
      V.onto = g;
      V.cold = true;
      V.wants = false;
      try {
        V.render(sheet0, p, p.still || 0, { ...c._o });
      } catch (e) {}
      V.cold = false;
      V.onto = was;
      if (V.wants && !V.soft) {
        const D = Math.min(devicePixelRatio || 1, 2),
          W1 = Math.min(wideOf(c) * D, +c.dataset.max || 1800);
        idle(() => {
          if (!V.rolls()) V.glr(W1, (W1 * p.h) / p.w);
        });
      }
    }
    if (cold.length) later(PHONE ? 240 : 60);
    else if (sheet0) sheet0.width = sheet0.height = 1;
  };
  /* a photograph has come: only the drawings that asked for it are drawn again */
  V.came = i => {
    for (const c of i._for || []) {
      if (c._warm) {
        if ((c._warm._wt = (c._warm._wt || 0) + 1) < 4) {
          cold.push(c._warm);
          later();
        }
        continue;
      }
      c._ver = 0;
      c._rest = false;
      if (live.has(c)) make(c);
      else if (close.has(c)) ask(c);
    }
    if (i._for) i._for.clear();
  };
  const wake = () => {
    if (live.size && !raf && !document.hidden) raf = requestAnimationFrame(tick);
  };
  /* a canvas in the page: data-piece, data-o (options), data-still (one image, moves under the pointer), data-t (one moment), data-off, data-fps, data-max, data-sky (follows the hour chosen on the page) */
  V.mount = (root = document) => {
    V.holds();
    const io =
      V.io || (V.io = new IntersectionObserver(step, { threshold: [0, 0.03, 0.06, 0.1, 0.15, 0.2, 0.3, 0.5, 0.8] }));
    for (const c of root.querySelectorAll('canvas[data-piece]:not([data-on])')) {
      c.dataset.on = 1;
      const p = V.pieces[c.dataset.piece];
      if (!p) {
        console.log('no piece ' + c.dataset.piece);
        continue;
      }
      V.seat1(c, p, c.dataset.o ? JSON.parse(c.dataset.o) : {});
      io.observe(c);
      near.observe(c);
      away.observe(c);
      if (p.fluid) box.observe(c);
      if (!navigator.connection?.saveData) cold.push(c);
    }
    later(warm.on ? 60 : 900);
    warm.on = true;
    /* where nothing moves by itself, everything in view is drawn again when the page has found its place */ if (calm)
      for (const ms of [200, 700, 1600, 3200])
        setTimeout(() => {
          for (const c of live) V.byHand(c, 90);
        }, ms);
  };
  /* the page changes (stay.js). Its drawings are let go; what has been worked out once stays. And what one sees first of the next page is drawn before it is shown */
  V.leave = () => {
    if (V.io) V.io.disconnect();
    near.disconnect();
    away.disconnect();
    box.disconnect();
    for (const c of new Set([...live, ...close, ...line, ...document.querySelectorAll('canvas[data-on]')])) {
      c._ver = c._vis = 0;
      letGo(c);
      c.width = c.height = 1;
    }
    live.clear();
    close.clear();
    line.clear();
    lid = null;
    bare = false;
    cold.length = 0;
    /* on a phone nothing of the last page is kept: its hand-written words, its menu, its photographs in their light */
    if (TOUCH) {
      for (const c of document.body.querySelectorAll('canvas')) drop(c);
      trim();
    }
    speed = 0;
    rolled = -1e9;
    mute1 = performance.now() + 160;
  };
  const land = () => {
    if (V.holds() || lid) return;
    const t0 = performance.now();
    for (const c of document.querySelectorAll('canvas[data-on]')) {
      if (!c._p || c._vis || c._ver === V.ver || c._hold || !c.clientWidth) continue;
      const r = c.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= innerHeight) continue;
      c._vis = true;
      live.add(c);
      if (performance.now() - t0 < 60) make(c);
      else ask(c);
    }
    wake();
  };
  V.firstLook = () => {
    if (V.holds()) return;
    mute1 = performance.now() + 120;
    const t0 = performance.now(),
      H = innerHeight;
    for (const c of document.querySelectorAll('canvas[data-on]')) {
      if (!c._p || c._ver === V.ver || !c.clientWidth) continue;
      const r = c.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= H) continue;
      c._vis = true;
      live.add(c);
      if (performance.now() - t0 < 160) make(c);
      else ask(c);
    }
    free = 0;
    wake();
  };
  const box = new ResizeObserver(L => {
    for (const e of L) {
      const c = e.target;
      if (c._p && c._vis && (wideOf(c) !== c._p.w || highOf(c) !== c._p.h)) {
        c._rs = true;
        if (c._still || calm) V.redraw(c);
      }
    }
    wake();
  });
  /* Safari paints a drawing once more onto a sheet as fine as the screen, up to three times over while it moves. On a screen with three points to one a drawing has two: there it is laid out at two thirds of its size and scaled up, and that sheet has just the points of the drawing. Only for drawings that fill their box */
  const THIN = (V.thin =
      V.apple && PHONE && devicePixelRatio > 2.4 && !!(window.CSS && CSS.supports && CSS.supports('scale', '1.5'))),
    thin = c => {
      c._z = false;
      const o = c.offsetParent,
        s = getComputedStyle(c);
      if (!o || s.position !== 'absolute' || s.transform !== 'none' || (s.scale && s.scale !== 'none')) return;
      const a = c.getBoundingClientRect();
      if (Math.abs(c.offsetWidth - o.clientWidth) > 1 || Math.abs(c.offsetHeight - o.clientHeight) > 1) return;
      c.classList.add('z3');
      const b = c.getBoundingClientRect();
      if ([a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height].some(v => Math.abs(v) > 1.2))
        c.classList.remove('z3');
      else c._z = true;
    },
    wideOf = c => (c._z && c.offsetParent ? c.offsetParent.clientWidth : c.clientWidth),
    highOf = c => (c._z && c.offsetParent ? c.offsetParent.clientHeight : c.clientHeight);
  V.seat1 = (c, p, o = {}) => {
    c._p = p.fluid ? Object.assign({}, p) : p;
    c._o = o;
    c._t0 = V.clock ? V.clock() : performance.now();
    c._fps = +c.dataset.fps || 30;
    c._still = c.dataset.still !== undefined;
    if (!p.fluid) c.style.aspectRatio = p.w + '/' + p.h;
  };
  /* photographs, figures, signs, words and tickets have hard edges: on a phone with three points to one they are drawn with every point the screen has, as long as it keeps up without effort. The light in them stays at two (Scene.lo) */
  const FINE = TOUCH && devicePixelRatio > 2.4,
    SHARP = (V.sharp = new Set(
      'home tower wheel acts foot fest map bar seven gift badge pass card power sign signs free form13 cast yours fig count'
        .split(' ')
        .map(n => 'site.' + n)
        .concat('seal.line', 'seal.turn', 'ticket', 'ticket.life', 'ticket.dial')
    ));
  /* They have every point while the page stands. What the hand moves has two to one: in motion nobody sees the difference, and that is when a phone needs its memory and its time */
  const stands = () => performance.now() - rolled > 420,
    fines = c =>
      FINE && !V.soft && !Q.lv && !Q.weary && SHARP.has(c.dataset.piece) && (stands() || (c._fine > 0 && !led(c)));
  const size = (c, full) => {
    const p = c._p;
    if (!c.clientWidth) return;
    const fine = fines(c);
    if (fine && c._z) {
      c.classList.remove('z3');
      c._z = undefined;
    }
    if (THIN && c._z === undefined && p.fluid && !fine) thin(c);
    const wide = wideOf(c);
    if (p.fluid) {
      p.w = Math.max(40, Math.round(wide));
      p.h = Math.max(40, Math.round(highOf(c)));
    }
    const D = Math.min(devicePixelRatio || 1, fine ? 3 : 2),
      /* the picture keeps all its points on every computer. What is slow draws it less often */ d =
        fine ? D : full || !moves(c) ? 2 : V.soft || c._own9 ? Math.min(D, 1, p.few || 9) : /* a small drawing full of fine edges keeps every point of a phone */ p.crisp && wide < 460 ? Math.min(devicePixelRatio || 1, 3) : D,
      top = V.mem.top;
    let W = Math.max(2, Math.round(Math.min(wide * d, +c.dataset.max || (fine ? 2700 : 1800)))),
      H = Math.max(2, Math.round((W * p.h) / p.w));
    /* no taller than the card of this device can draw in one go */
    if (H > top) {
      W = Math.max(2, Math.round((W * top) / H));
      H = top;
    }
    c._fine = fine ? W / wide : 0;
    if (c.width !== W || c.height !== H) {
      letGo(c);
      c.width = W;
      c.height = H;
      c._rest = c._whole = false;
      c._got = null;
    }
  };
  /* Only what one sees of a drawing that moves is worked out anew: the rows in the window and a good piece more, most of it on the side to which the page is moving. What lies further away keeps its last picture, and is drawn before one gets there.
   spanOf: where the window begins and ends on it, and how many rows a point of the page has. A drawing that is turned is always drawn whole */
  const EDGE = 120,
    allOf = c => !c._got || (c._got[0] <= 0 && c._got[1] >= c.height),
    spanOf = c => {
      const r = c.getBoundingClientRect(),
        W = c.clientWidth,
        H = c.clientHeight;
      return W && H && r.height && Math.abs(r.width * H - r.height * W) < 0.012 * r.width * H
        ? [-r.top, innerHeight - r.top, c.height / r.height]
        : null;
    },
    rowsOf = (c, q, up, down) => [
      Math.max(0, Math.floor((q[0] - up) * q[2])),
      Math.min(c.height, Math.ceil((q[1] + down) * q[2]))
    ];
  const draw = c => {
    const p = c._p,
      el = Math.max(0, clock() - c._t0) / 1000,
      t =
        c._time !== undefined
          ? c._time
          : (calm || c._still) && !c._hover
            ? c.dataset.t !== undefined
              ? +c.dataset.t
              : p.still
            : c.dataset.t !== undefined && !c._hover
              ? +c.dataset.t
              : p.live
                ? el
                : V.wrap(el + (+c.dataset.off || 0), p.dur),
      sy = c.dataset.sync !== undefined && !calm ? V.wrap(performance.now() / 1000, p.dur) : null,
      /* the grain lies still like the grain of a paper, only the light moves in it: changed eleven times a second it shook */
      o = { ...c._o, seed: 3, el };
    if (c.dataset.sky === 'one') o.hour = V.oneHour();
    else if (V.HOUR !== undefined && c.dataset.sky !== undefined) o.hour = V.HOUR;
    if (p.rest && c.dataset.sky === undefined) {
      const r = p.rest(sy ?? t, o);
      if (r && c._rest && c._ver === V.ver && allOf(c)) return;
      if (r) c._part = null;
      if (Q.lv && !!r !== !!c._rest) size(c, !!r);
      c._rest = r;
    }
    if (c.width > 1) {
      V.onto = c;
      try {
        const S = V.render(c, p, sy ?? t, o);
        if (S) {
          c._runs = S.runs;
          c._area = S.area || 0;
          c._calm = !!S.calm;
          if (!c._part) c._whole = true;
          if (!S.same) {
            lift1(c);
            c._n9 = (c._n9 || 0) + 1;
          }
        }
      } finally {
        V.onto = null;
        c._part = null;
      }
    }
  };
  /* one evening, from late afternoon to midnight and back, the same for every drawing that asks */
  V.oneHour = () =>
    V.HOUR !== undefined
      ? V.HOUR
      : 16.6 + 6.9 * (0.5 - 0.5 * Math.cos((((clock() / 1000) % 44) / 44) * Math.PI * 2 + 1.1));
  /* two T, or F and T, never touch */
  for (const f of ['C', 'c'])
    if (V.fonts && V.fonts[f]) Object.assign(V.fonts[f].k, { TT: 50, FT: 34, TY: 40, TV: 40, TW: 40, 'ÜT': 0 });
  const farOff = c => {
    const r = c.getBoundingClientRect();
    return !!r.width && (r.top > innerHeight + 1100 || r.bottom < -1100);
  };
  V.redraw = c => {
    /* a scene that runs on far away does not take a sheet for it: the drawing is made when one comes near */
    if (!c._vis && c.dataset.on && (c._far ??= farOff(c))) return void (c.width > 1 && c._ver && layDown(c));
    if (V.holds() || performance.now() < restTill) {
      c._ver = 0;
      return ask(c);
    }
    size(c);
    c._rest = false;
    c._sig = 0;
    c._part = null;
    draw(c);
  };
  let again = 0;
  V.lost = () => {
    for (const c of new Set([...live, ...close])) letGo(c);
    if (V.carried) {
      dropSoon(V.carried.values());
      V.carried.clear();
    }
  };
  V.redrawAll = () => {
    V.ver++;
    for (const c of live) c._sig = 0;
    if (!again)
      again = requestAnimationFrame(() => {
        again = 0;
        const t0 = performance.now();
        for (const c of live)
          if (performance.now() - t0 < 60) make(c);
          else ask(c);
        for (const c of close) if (c._ver !== V.ver) ask(c);
      });
  };
  /* the oldest picture is drawn first and never more than a few milliseconds of work go into one frame, so the page always scrolls freely */
  /* What moves goes on moving while the page is scrolled: what stood still until the page stood came late, and went on with a jerk. Only without a card, or on a device that can hardly keep up, the light holds still for that long, and its own clock with it.
   No new work is given to a card that has not finished the last: waiting for it would stop the page */
  let pace = 1,
    stood1 = 0,
    last1 = 0,
    fence = null,
    gl1 = null,
    asked1 = 0;
  let high1 = 0,
    early = !!document.prerendering;
  if (early)
    document.addEventListener(
      'prerenderingchange',
      () => {
        early = false;
        stood1 = performance.now() - high1;
        START.t0 = performance.now();
      },
      { once: true }
    );
  const clock = (V.clock = () =>
    early
      ? high1
      : (high1 = Math.max(high1, performance.now() - stood1))); /* it stands still or goes on, it never goes back */
  const rests = now => {
    const dt = now - last1,
      r = now - rolled < 200 && (V.soft || Q.lv > 2);
    last1 = now;
    if (dt < 400) {
      if (r) {
        stood1 += dt;
        pace = 0;
      } else if (pace < 1) {
        pace = Math.min(1, pace + dt / 700);
        stood1 += dt * (1 - pace * pace * (3 - 2 * pace));
      }
    } else pace = 1;
    return r;
  };
  const handed = () => {
    if (V.soft || fence) return;
    gl1 = boards[0] && boards[0].gl;
    if (!gl1 || gl1.isContextLost()) return;
    try {
      fence = gl1.fenceSync(gl1.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl1.flush();
      asked1 = performance.now();
    } catch (e) {
      fence = null;
    }
  };
  const behind = () => {
    if (!fence) return false;
    if (V.soft || gl1.isContextLost()) {
      fence = null;
      return false;
    }
    const w = performance.now() - asked1;
    if (w < 6000 && gl1.getSyncParameter(fence, gl1.SYNC_STATUS) !== gl1.SIGNALED) return true;
    gl1.deleteSync(fence);
    fence = null;
    return false;
  };
  V.held1 = () => ({ stood1, behind: !!fence });
  /* the meter, only with ?meter in the address */ if (/[?&]meter\b/.test(location.search)) {
    const at = document.currentScript.src.replace('light.js', 'meter.js');
    addEventListener('load', () => {
      const m = document.createElement('script');
      m.src = at;
      document.head.append(m);
    });
  }
  const tick = now => {
    raf = 0;
    watch(now);
    const rest = rests(now),
      /* what moves gives the card new work at every step, and what waits to be made ready would never have its turn. So after a while everything stands still for one step, only what the hand moves does not */
      turn = kept && now - kept > 90 && ![...live].some(led);
    if (now >= free && now >= restTill && !turn && !V.holds() && !behind()) {
      const due = [],
        v = now - rolled < 120 ? Math.max(-9, Math.min(9, speed)) : 0;
      /* what stands still again goes back into the ground of the page */
      if (TOUCH && now - rolled > 900)
        for (const c of live) if (c._mv && now - c._ml > 1700) V.lift(c, (c._mv = false));
      if (FINE)
        for (const c of live)
          if (!c._rs && c.width > 1 && fines(c) !== c._fine > 0) {
            c._rs = true;
            c._last = 0;
            if (!moves(c)) V.redraw(c);
          }
      for (const c of live)
        if (
          !c._hold &&
          (!rest || led(c) || (!V.soft && !allOf(c))) &&
          (!V.only || V.only === c || !V.only.isConnected) &&
          moves(c)
        ) {
          const time = now - (c._last || 0) >= 1000 / fpsOf(c) - 4;
          if (!time && allOf(c)) continue;
          const q = c._whole && !V.soft ? spanOf(c) : null;
          c._lack = false;
          if (q && !allOf(c)) {
            const [a, b] = rowsOf(c, q, 40, 40);
            c._lack = b > a && (a < c._got[0] || b > c._got[1]);
          }
          if ((!time || (rest && !led(c))) && !c._lack) continue;
          c._want =
            q && rowsOf(c, q, v > 0.2 ? 48 : EDGE - Math.min(0, v) * 110, v < -0.2 ? 48 : EDGE + Math.max(0, v) * 110);
          if (c._want && c._want[1] <= c._want[0]) continue;
          due.push(c);
        }
      due.sort((a, b) => b._lack - a._lack || (a._last || 0) - (b._last || 0));
      const t0 = performance.now(),
        room = now - rolled < 160 ? 4 : 7.5;
      for (const c of due) {
        c._last = now;
        if (c._rs) {
          c._rs = false;
          size(c);
        }
        const w = c._want;
        /* where nothing moves a drawing is always drawn whole: nobody comes back later for the rest */
        c._part = w && c._whole && !calm && !V.soft && !rest && w[1] - w[0] < c.height * 0.94 ? w : null;
        draw(c);
        if (performance.now() - t0 > room) break;
      }
      if (due.length) handed();
      if (due.length && led(due[0])) {
        const w = performance.now() - t0;
        if (w > 14) free = now + w * 1.15;
      } else spent(t0, now);
    }
    wake();
  };
  let wide = innerWidth;
  addEventListener('resize', () => {
    /* on a phone the address bar comes and goes: that is no new size */ if (TOUCH && innerWidth === wide) return;
    wide = innerWidth;
    V.redrawAll();
  });
  document.addEventListener('visibilitychange', wake);
  /* a tab that has been in the background for half a minute gives its memory back. When one returns, everything in sight is drawn before it is shown */
  let nap = 0,
    asleep = false;
  V.NAP = TOUCH ? 1500 : 30000;
  const sleep = () => {
      if (asleep) return;
      asleep = true;
      line.clear();
      for (const c of document.querySelectorAll('canvas[data-on]'))
        if (c._ver) {
          c._rest = false;
          letGo(c);
          /* a phone sleeps soon, and shows the page as it was in the list of its programs: what one saw last stays on it */
          if (TOUCH && c._vis) continue;
          c._ver = c._up = 0;
          c.width = c.height = 1;
          if (c._p.free) c._p.free(c);
        }
      trim();
      for (const b of boards) if (b) b.rest();
    },
    awake = () => {
      if (!asleep) return;
      asleep = false;
      for (const c of live)
        if (c._ver !== V.ver) make(c);
        else c._last = 0;
      for (const c of close) if (c._ver !== V.ver) ask(c);
      wake();
    };
  document.addEventListener('visibilitychange', () => {
    clearTimeout(nap);
    if (document.hidden)
      nap = setTimeout(() => {
        if (document.hidden) sleep();
      }, V.NAP);
    else awake();
  });
  /* another page takes this one's place: a phone may keep this one asleep behind it, but not with everything in its hands */
  if (TOUCH) {
    addEventListener('pagehide', sleep);
    document.addEventListener('freeze', sleep);
    addEventListener('pageshow', awake);
    document.addEventListener('resume', awake);
  }
  /* the first board is begun while the other scripts are still being read */ if (!/[?&]soft=1/.test(location.search))
    GLR(1, 1);
  /* the window moves to another screen */ const screen1 = () => {
    try {
      matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
        'change',
        () => {
          V.redrawAll();
          screen1();
        },
        { once: true }
      );
    } catch (e) {}
  };
  screen1();
  V.now = () => {
    const p = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Berlin',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).formatToParts(new Date()),
      g = k => +p.find(x => x.type === k).value;
    return (g('hour') % 24) + g('minute') / 60 + g('second') / 3600;
  };
  V.hhmm = h => {
    const m = Math.round(V.wrap(h, 24) * 60) % 1440;
    return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };
})();

/* ---- the thirteen figures, each in its final version ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    hyp = Math.hypot;
  V.two = (en, de) => (V.LANG === 'de' ? de : en);
  /* the symbol: twelve marks, the length grows by .7709 per hour on a radius of 37, thickness 3.7 */
  V.LEN = k => (10.02 + 0.7709 * k) / 37;
  V.TH = 3.7 / 37;
  V.mark = (k, cx, cy, R, len = V.LEN(k), th = V.TH) => {
    const a = (k * 30 - 90) * RAD,
      c = Math.cos(a),
      s = Math.sin(a);
    return S.bar(cx + c * R, cy + s * R, cx + c * R * (1 - len), cy + s * R * (1 - len), R * th);
  };
  const tri = x => {
    x = wrap(x, 2);
    return x < 1 ? x : 2 - x;
  };
  V.tri = tri;
  const F = (V.fig = {});
  V.DISC = [
    [
      'photography',
      'Photography',
      'Fotografie',
      ['PHOTO-', 'GRAPHY'],
      'Thirty-six frames of one day: three times twelve.'
    ],
    ['fine-arts', 'Fine Arts', 'Bildende Kunst', ['FINE', 'ARTS'], 'One stroke of a brush with twelve hairs.'],
    [
      'art-installations',
      'Art Installations',
      'Installationen',
      ['ART INSTAL-', 'LATIONS'],
      'Twelve gates to walk through.'
    ],
    ['music', 'Music', 'Musik', ['MUSIC'], 'Twelve bars, one phrase.'],
    ['dance', 'Dance', 'Tanz', ['DANCE'], 'Two dancers, six marks each.'],
    ['fashion', 'Fashion', 'Mode', ['FASHION'], 'Twelve threads: six down, six across.'],
    ['literature', 'Literature', 'Literatur', ['LITERATURE'], 'Twelve lines of a page. One word stands out.'],
    [
      'culinary-arts',
      'Culinary Arts',
      'Kulinarik',
      ['CULINARY', 'ARTS'],
      'A round dish in twelve. One part is served.'
    ],
    ['film', 'Film', 'Film', ['FILM'], 'Twelve rays, from the lens to the screen.'],
    ['theatre', 'Theatre', 'Theater', ['THEATRE'], 'Twelve folds open on one light.'],
    [
      'creative-workshops',
      'Creative Workshops',
      'Workshops',
      ['CREATIVE', 'WORKSHOPS'],
      'Twelve pieces, turned by hand.'
    ],
    ['sports', 'Sports', 'Sport', ['SPORTS'], 'One ball at twelve moments.'],
    ['health-wellness', 'Health & Wellness', 'Gesundheit', ['HEALTH &', 'WELLNESS'], 'One drop, twelve rings.']
  ].map(([id, en, de, lines, why]) => ({
    id,
    get en() {
      return V.LANG === 'de' ? de : en;
    },
    EN: en,
    de,
    lines,
    why
  }));
  /* a disc cut by a line at the height b: what stands above it */
  const over = (x, y, r, b) => {
    const d = b - y;
    if (d >= r) return S.disc(x, y, r);
    if (d <= -r) return '';
    const q = Math.sqrt(r * r - d * d);
    return `M${(x - q).toFixed(3)} ${b.toFixed(3)}A${r.toFixed(3)} ${r.toFixed(3)} 0 ${d > 0 ? 1 : 0} 1 ${(x + q).toFixed(3)} ${b.toFixed(3)}Z`;
  };
  V.over = over;
  F.photography = (s, W, H, t) => {
    const r = W / H,
      opt = [
        [12, 3],
        [9, 4],
        [6, 6],
        [4, 9],
        [3, 12]
      ];
    let [C, Rw] = opt.reduce((b, o) =>
      Math.abs(Math.log(W / o[0] / (H / o[1]) / 1.12)) < Math.abs(Math.log(W / b[0] / (H / b[1]) / 1.12)) ? o : b
    );
    const g = Math.max(W, H) * 0.0075,
      w = (W - g * (C - 1)) / C,
      h = (H - g * (Rw - 1)) / Rw,
      rad = Math.min(w, h) * 0.335,
      moon = [];
    for (let i = 0; i < 36; i++) {
      const x = (i % C) * (w + g),
        y = ((i / C) | 0) * (h + g),
        hr = wrap((i * 24) / 36 + 1.5 + t * 2, 24),
        up = Math.sin(((hr - 5) / 16.2) * Math.PI),
        day = hr > 5 && hr < 21.2,
        cy = day ? y + h * (1.12 - up * 0.72) : y + h * (1.12 - Math.sin((wrap(hr - 21.2, 24) / 7.8) * Math.PI) * 0.72),
        cx = x + w / 2,
        d = over(cx, cy, rad, y + h);
      s.lit(S.rect(x, y, w, h), { r: hr, l: [0, y, 0, y + h] });
      if (!d) continue;
      if (day) s.lit(d, { r: hr, l: [0, cy + rad, 0, cy - rad], t: [0, 1] });
      else moon.push([d, cy]);
    }
    s.flush();
    for (const [d, cy] of moon) s.lit(d, { r: 'cool', l: [0, cy - rad * 1.2, 0, cy + rad], t: [0.3, 1] });
  };
  F.photography.fast = true;
  /* into how many pieces a bend is cut: none is shorter than seven points of the picture, so a small bend does not cost as much as a large one */
  const pieces = (V.pieces1 = (s, len, most, least = 4) =>
    s.fast ? Math.max(least, Math.min(most, Math.ceil((len * Math.hypot(s.M[0], s.M[1])) / 7))) : most);
  /* 2. fine arts: one stroke, twelve hairs, two turns of the wrist, a dry end */
  F['fine-arts'] = (s, W, H, t, o = {}) => {
    const n = 12,
      rin = Math.min(W, H) * 0.02,
      e = Math.min(W, H) * 0.03,
      ps = (k => {
        while (((H - 2 * rin * (k - 1)) / k + rin + e) * 2 > W * 0.94) k += 2;
        return k;
      })(Math.max(3, Math.round(H / Math.min(H / 3, W / 2.35) / 2 - 0.5) * 2 + 1)),
      B = (H - 2 * rin * (ps - 1)) / ps,
      p = B / n,
      th = p * 0.8,
      Ro = B + rin,
      xl = Ro + e,
      xr = W - Ro - e,
      end = [0.02, 0.07, 0.03, 0.12, 0.05, 0.16, 0.08, 0.04, 0.13, 0.06, 0.1, 0.03];
    for (let i = 0; i < n; i++) {
      const xe = W * (1 - end[i]) - e * 0.6,
        segs = [];
      let u = 0,
        x = -2,
        cy = Ro;
      for (let q = 0; q < ps; q++) {
        const right = q % 2 === 0,
          lastq = q === ps - 1,
          off = right ? i : n - 1 - i,
          y = q * (B + 2 * rin) + (off + 0.5) * p,
          to = lastq ? xe : right ? xr : xl;
        segs.push({ k: 0, x0: x, x1: to, y, u, len: Math.abs(to - x) });
        u += Math.abs(to - x);
        x = to;
        if (!lastq) {
          const c = [to, (q + 1) * (B + 2 * rin) - rin],
            r = right ? Ro - (i + 0.5) * p : rin + (i + 0.5) * p;
          segs.push({ k: 1, c, r, dir: right ? 1 : -1, u, len: Math.PI * r });
          u += Math.PI * r;
        }
      }
      const T = u,
        f = v => tri(v * (ps * 0.87) + 0.1 + i * 0.035 - t * 0.34),
        prog = o.draw === undefined ? 1e9 : o.draw * (T + 200) - i * 14;
      for (const g of segs) {
        const k = clamp((prog - g.u) / g.len);
        if (k <= 0) break;
        if (g.k === 0) {
          const X1 = lerp(g.x0, g.x1, k),
            via = [];
          for (let q = 0; q <= 10; q++) via.push([q / 10, f((g.u + (g.len * k * q) / 10) / T)]);
          s.lit(S.rect(Math.min(g.x0, X1) - (g.u ? 0.3 : 0), g.y - th / 2, Math.abs(X1 - g.x0) + 0.6, th), {
            l: [g.x0, 0, X1, 0],
            via
          });
        } else {
          const m = pieces(s, Math.PI * g.r, 16);
          for (let q = 0; q < m; q++) {
            const k0 = q / m;
            if (k < k0) break;
            const kk = Math.min(1, (q + 1.06) / m, k),
              A = -Math.PI / 2 + g.dir * Math.PI * k0,
              Z = -Math.PI / 2 + g.dir * Math.PI * kk;
            s.lit(S.band(g.c[0], g.c[1], g.r - th / 2, g.r + th / 2, A, Z), {
              l: [
                g.c[0] + g.r * Math.cos(A),
                g.c[1] + g.r * Math.sin(A),
                g.c[0] + g.r * Math.cos(Z),
                g.c[1] + g.r * Math.sin(Z)
              ],
              t: [f((g.u + g.len * k0) / T), f((g.u + g.len * kk) / T)]
            });
          }
        }
      }
    }
  };
  /* 4. music: twelve bars keep time */
  const beat = (() => {
    const R = V.rnd(27),
      P = [];
    for (let i = 0; i < 32; i++)
      P.push(
        Array.from(
          { length: 12 },
          (_, k) => 0.22 + 0.74 * Math.pow(R(), 0.8) * (0.62 + 0.38 * Math.sin(((k + 1.2) / 13) * Math.PI))
        )
      );
    return P;
  })();
  beat[0] = [0.34, 0.58, 0.46, 0.82, 0.7, 0.97, 0.55, 0.88, 0.64, 0.4, 0.76, 0.5];
  V.musicAt = t => {
    const st = 0.375,
      n = 32,
      i0 = Math.floor(t / st) % n,
      k = wrap(t / st, 1),
      e = 1 - Math.pow(1 - k, 3);
    return Array.from({ length: 12 }, (_, i) => {
      const a = beat[(i0 + n - 1) % n][i],
        b = beat[i0][i];
      return lerp(a * 0.86, b, clamp(e * 1.6)) - 0.1 * b * smooth((k - 0.45) / 0.55);
    });
  };
  F.music = (s, W, H, t) => {
    const g = W * 0.008,
      w = (W - g * 11) / 12,
      M = V.musicAt(t);
    for (let i = 0; i < 12; i++) {
      const h = H * M[i];
      s.lit(S.rect(i * (w + g), H - h, w, h), { l: [0, H, 0, H - h], t: [0, 1] });
    }
  };
  /* 6. fashion: twelve threads, over and under. The light runs along each thread */
  F.fashion = (s, W, H, t) => {
    const nx = 6,
      ny = 6,
      mx = W / nx,
      my = H / ny,
      M = Math.min(mx, my),
      T = M * 0.74,
      g = M * 0.05;
    const f = (x, i, dir) => tri(x * 1.7 + i * 0.31 - dir * t * 0.3);
    for (let c = 0; c < nx; c++) {
      const X = (c + 0.5) * mx;
      for (let r = -1; r <= ny; r++)
        if ((r + c) & 1) continue;
        else {
          const y0 = (r - 0.5) * my + T / 2 + g,
            y1 = (r + 1.5) * my - T / 2 - g,
            via = [];
          for (let q = 0; q <= 6; q++) via.push([q / 6, f(lerp(y0, y1, q / 6) / H, c, c & 1 ? 1 : -1)]);
          s.lit(S.rect(X - T / 2, y0, T, y1 - y0), { l: [0, y0, 0, y1], via });
        }
    }
    for (let r = 0; r < ny; r++) {
      const Y = (r + 0.5) * my;
      for (let c = -1; c <= nx; c++)
        if (!((r + c) & 1)) continue;
        else {
          const x0 = (c - 0.5) * mx + T / 2 + g,
            x1 = (c + 1.5) * mx - T / 2 - g,
            via = [];
          for (let q = 0; q <= 6; q++) via.push([q / 6, f(lerp(x0, x1, q / 6) / W + 0.5, r, r & 1 ? 1 : -1)]);
          s.lit(S.rect(x0, Y - T / 2, x1 - x0, T), { l: [x0, 0, x1, 0], via });
        }
    }
  };
  /* 7. literature: twelve lines; the lengths are those of real words (the Park's own sentences). The light reads */
  const PAGE = [
    'big ideas need space',
    'come curious dare to',
    'be inspired a place',
    'where ideas take action',
    'space to think slow and',
    'build with care we host',
    'house and hone those',
    'who think ahead one',
    'long summer by the river',
    'under the tower clock',
    'read aloud from noon',
    'until the light is gone'
  ];
  V.PAGE = PAGE;
  F.literature = (s, W, H, t) => {
    const p = H / 12,
      h = p * 0.72,
      g = W * 0.022,
      cur = wrap(t + 5.4, 12);
    PAGE.forEach((ln, r) => {
      const w = ln.split(' ').map(x => x.length),
        sum = w.reduce((a, b) => a + b, 0),
        sc = (W - g * (w.length - 1)) / sum;
      let x = 0;
      w.forEach((n, i) => {
        const wd = n * sc,
          y = r * p + (p - h) / 2,
          a = x / W,
          b = (x + wd) / W,
          on = r === 7 && i === 0;
        const f = u => {
          if (on) return 0.0;
          let d = r + u - cur;
          d = ((d + 18) % 12) - 6;
          return clamp(
            0.6 +
              0.05 * Math.sin(r * 1.9 + i * 2.3) -
              0.62 * Math.exp(-(d * d) / (d < 0 ? 3.4 : 0.5)) +
              (d > 0 ? 0.1 : 0),
            0.0,
            1
          );
        };
        s.lit(S.rect(x, y, wd, h), {
          r: 'long',
          l: [x, 0, x + wd, 0],
          via: [0, 0.25, 0.5, 0.75, 1].map(q => [q, f(lerp(a, b, q))])
        });
        x += wd + g;
      });
    });
  };
  /* 8. culinary arts: a round dish in twelve parts, one served at every tick */
  const slice = (cx, cy, R, a, half, g, out, rr) => {
    const ux = Math.cos(a),
      uy = Math.sin(a),
      ox = cx + ux * out,
      oy = cy + uy * out,
      off = g / 2 / Math.sin(half),
      P = (r, th) => [ox + r * Math.cos(th), oy + r * Math.sin(th)];
    const ap = [ox + ux * off, oy + uy * off];
    const da = Math.asin(g / 2 / R),
      A = P(R, a - half + da),
      B = P(R, a + half - da),
      kr = rr / R;
    const e = (p, q, d) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [p[0] + ((q[0] - p[0]) * d) / L, p[1] + ((q[1] - p[1]) * d) / L];
    };
    const a1 = e(ap, A, rr * 1.3),
      a2 = e(A, ap, rr),
      a3 = P(R, a - half + da + kr),
      b3 = P(R, a + half - da - kr),
      b2 = e(B, ap, rr),
      b1 = e(ap, B, rr * 1.3),
      f = p => p.map(v => +v.toFixed(2)).join(' ');
    return `M${f(a1)}L${f(a2)}Q${f(A)} ${f(a3)}A${R.toFixed(2)} ${R.toFixed(2)} 0 0 1 ${f(b3)}Q${f(B)} ${f(b2)}L${f(b1)}Q${f(ap)} ${f(a1)}Z`;
  };
  F['culinary-arts'] = (s, W, H, t) => {
    const M = Math.min(W, H),
      R = M * 0.43,
      cx = W / 2 - M * 0.015,
      cy = H / 2 + M * 0.025,
      k = Math.floor(t),
      e = ease.spring(wrap(t, 1) * 1.15),
      rot = (k + e) * 30 * RAD;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * 30 * RAD + 15 * RAD + rot,
        slot = wrap(i + k, 12),
        up = slot === 0 ? e : slot === 1 ? 1 - e : 0,
        out = 0 + up * M * 0.085;
      const ox = cx + Math.cos(a) * out,
        oy = cy + Math.sin(a) * out;
      s.lit(slice(cx, cy, R, a, 15 * RAD, M * 0.012, out, M * 0.022), {
        c: [ox, oy, 0, R],
        via: [
          [0, 0.5],
          [0.16, 0.5],
          [0.4, 0.16],
          [0.62, 0.02],
          [0.8, 0.3],
          [0.9, 0.6],
          [1, 1]
        ]
      });
    }
  };
  /* 9. film: twelve rays from the lens to the screen */
  F.film = (s, W, H, t) => {
    const ox = -W * 0.015,
      oy = H * 0.5,
      sx = W * 0.87,
      y0 = H * 0.0,
      y1 = H,
      g = H * 0.0085,
      n = 12,
      h = (y1 - y0 - g * (n - 1)) / n,
      lens = H * 0.0036;
    for (let i = 0; i < n; i++) {
      const a = y0 + i * (h + g),
        b = a + h,
        ya = oy + (i - 6) * lens * 2 + lens * 0.25,
        yb = ya + lens * 1.5,
        ph = t * 0.42 + i * 0.083,
        via = [];
      for (let q = 0; q <= 14; q++) {
        const u = q / 14;
        via.push([u, clamp(0.02 + tri(u * 1.75 - ph) * 0.98)]);
      }
      s.lit(
        S.poly([
          [ox, ya],
          [sx, a],
          [sx, b],
          [ox, yb]
        ]),
        { l: [ox, 0, sx, 0], via }
      );
      const lit = tri(1.75 - ph);
      s.lit(S.rect(sx + g * 1.6, a, W - sx - g * 1.6, h), { r: 'warm', t: [1 - lit, 1 - lit * 0.9], l: [sx, 0, W, 0] });
    }
  };
  /* 12. sports: one ball, twelve moments */
  F.sports = (s, W, H, t) => {
    const M = Math.min(W, H),
      r = M * 0.118,
      fl = H - r * 1.02,
      g = M * 0.011,
      dt = 0.098,
      T = t / 1.5,
      top = fl - r - M * 0.035,
      ex = M * 0.042 + r * 1.15;
    /* even pressed flat, no ball leaves the sheet */ const pos = q => {
      const u = T - q * dt + 100.55,
        k = wrap(u, 1),
        y = fl - top * 4 * k * (1 - k),
        sq = Math.max(0, 1 - Math.min(k, 1 - k) / 0.045);
      return { x: W - ex - (q * (W - 2 * ex)) / 11, y: y + r * 0.22 * sq, sx: 1 + 0.15 * sq, sy: 1 - 0.22 * sq };
    };
    for (let q = 11; q >= 0; q--) {
      const p = pos(q),
        a = q / 11,
        m = [r * p.sx, 0, 0, r * p.sy, p.x, p.y],
        k = (r + g) / r,
        C = 'M-1 0A1 1 0 1 1 1 0A1 1 0 1 1 -1 0Z',
        L = [0, 1, 0, -1];
      s.lit(C, { t: [0.5, 0.5], s: 0 }, [m[0] * k, 0, 0, m[3] * k, m[4], m[5]]);
      s.lit(
        C,
        q === 0
          ? { l: L, t: [0, 0.74], r: 'beam' }
          : { l: L, r: 'long', t: [clamp(0.1 + a * 0.56), clamp(0.46 + a * 0.5)] },
        m
      );
    }
  };
  /* light running along an arc; on paper (svg) the arc is cut in short pieces, each with its own light */
  V.arcLit = (s, cx, cy, r0, r1, a0, a1, p = {}) => {
    const via = p.via || [
      [0, (p.t || [0, 1])[0]],
      [1, (p.t || [0, 1])[1]]
    ];
    if (a1 - a0 < 0.0005) return;
    /* Safari paints a light that runs round slowly: there a short arc is cut in pieces as well */ const small =
      V.apple && s.fast && p.a === undefined && (a1 - a0) * r1 * Math.hypot(s.M[0], s.M[1]) < 150;
    if (s.mode !== 'svg' && !small) {
      s.lit(S.band(cx, cy, r0, r1, a0, a1), { r: p.r, s: p.s, a: p.a, k: [cx, cy, a0, a1], via });
      return;
    }
    const at = o => {
      for (let j = 0; j < via.length - 1; j++)
        if (o <= via[j + 1][0])
          return lerp(via[j][1], via[j + 1][1], (o - via[j][0]) / Math.max(1e-6, via[j + 1][0] - via[j][0]));
      return via[via.length - 1][1];
    };
    const n = small ? V.pieces1(s, (a1 - a0) * r1, 22, 5) : Math.max(3, Math.ceil((a1 - a0) / (9 * RAD))),
      m = (r0 + r1) / 2;
    for (let i = 0; i < n; i++) {
      const A = lerp(a0, a1, i / n),
        B = lerp(a0, a1, (i + 1) / n),
        e = i < n - 1 ? 0.004 : 0;
      s.lit(S.band(cx, cy, r0, r1, A, B + e), {
        r: p.r,
        s: p.s,
        l: [cx + m * cos(A), cy + m * sin(A), cx + m * cos(B), cy + m * sin(B)],
        t: [at(i / n), at((i + 1) / n)]
      });
    }
  };

  /* own ramps, taken over from the first drawings */
})();

(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    hyp = Math.hypot;
  const F = V.fig,
    tri = V.tri,
    K = '#000000';
  const io = x => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };

  /* ---------------------------------------------------------------- dance: one turn in twelve steps.
   One arc, moved by thirty degrees each time. The centre turns first; every arc hangs on the one inside it, swings past and comes to rest, like a skirt. */
  const TURN = 7.2,
    STEP = 1 / 240,
    CURVE = (() => {
      const n = Math.round(TURN / STEP),
        a = new Float64Array(12),
        v = new Float64Array(12),
        out = [],
        lead = t => {
          const u = wrap(t / TURN, 1);
          return 360 * (Math.floor(t / TURN) + 0.24 * u + 0.76 * io(seg(u, 0.06, 0.5)));
        };
      for (let i = 0; i <= 3 * n; i++) {
        const t = i * STEP;
        if (i >= 2 * n && i % 8 === 0) out.push(Float32Array.from([...a.map(x => x - 720), ...v]));
        for (let k = 0; k < 12; k++) {
          const up = k ? a[k - 1] : lead(t),
            uv = k ? v[k - 1] : 0,
            w = 13.5 - k * 0.32;
          v[k] += (w * w * (up - a[k]) - 2 * 0.54 * w * (v[k] - uv * 0.55)) * STEP;
        }
        for (let k = 0; k < 12; k++) a[k] += v[k] * STEP;
      }
      const lag = out[0].slice(0, 12);
      return out.map(r => r.map((x, i) => (i < 12 ? x - lag[i] : x)));
    })();
  V.TURN = TURN;
  const turnAt = (t, k) => {
    const x = wrap(t, TURN) / STEP / 8,
      i = Math.min(CURVE.length - 2, Math.floor(x)),
      f = x - i;
    return [lerp(CURVE[i][k], CURVE[i + 1][k], f), lerp(CURVE[i][k + 12], CURVE[i + 1][k + 12], f)];
  };
  V.turnAt = turnAt;
  F.dance = (s, W, H, t, o = {}) => {
    const M = Math.min(W, H),
      R = o.R || Math.max(M * 0.488, Math.min(Math.max(W, H) * 0.488, M * 0.6)),
      cx = o.cx === undefined ? W / 2 : o.cx,
      cy = o.cy === undefined ? H / 2 : o.cy,
      p = R / 12.35,
      w = p * 0.64;
    for (let k = 0; k < 12; k++) {
      const [a, v] = turnAt(t + (o.off || 0), k),
        r1 = R - (11 - k) * p,
        fast = clamp(Math.abs(v) / 300),
        len = 150 + 62 * fast,
        A1 = (k * 30 - 90 + a) * RAD,
        A0 = A1 - len * RAD;
      V.arcLit(s, cx, cy, r1 - w, r1, A0, A1, {
        via: [
          [0, 1],
          [0.3, 0.84],
          [0.62, 0.4],
          [1, 0]
        ]
      });
    }
  };
  /* the folds: where each hangs from the rail, and how far its lower end is pulled into the corner */
  V.foldEdges = (W, H, op, t, N = 60) => {
    const n = 6,
      half = W / 2,
      tie = H * 0.55,
      sw = (x, v) => sin(t * 1.05 + x * 9 + v * 2.2) * W * 0.0036 * v * (1 - 0.7 * op);
    const edge = i => {
      const P = [],
        B = tie * Math.pow(i / n, 0.82) + 1e-6,
        c = op < 0.5 ? (op * 2) / H : lerp(1 / H, 1 / B, Math.pow((op - 0.5) * 2, 1 + 1.6 * (1 - i / n))),
        end = Math.min(H, 1 / Math.max(c, 1e-6));
      for (let q = 0; q <= N; q++) {
        const y = end * sin(((q / N) * PI) / 2),
          z = clamp(y * c);
        P.push([
          half * (i / n) * Math.pow(Math.max(0, 1 - Math.pow(z, 2.1)), 0.5) + (i ? sw(i / n, y / H) * (1 - z) : 0),
          y
        ]);
      }
      return P;
    };
    const E = Array.from({ length: n + 1 }, (_, i) => (i ? edge(i) : null));
    E[0] = E[1].map(q => [0, q[1]]);
    return E;
  };
  F.theatre = (s, W, H, t, o = {}) => {
    const T = 14,
      u = wrap(t + 5.4, T),
      op = o.open !== undefined ? o.open : io(seg(u, 0.4, 3.9)) * (1 - io(seg(u, 11.2, 13.8))),
      n = 6,
      half = W / 2,
      gap = W * 0.0085,
      E = V.foldEdges(W, H, op, t, 40);
    V.stage(s, W, H, op, u, 1, o.open !== undefined);
    for (const side of [0, 1]) {
      const m = side ? [-1, 0, 0, 1, W, 0] : null,
        last = E[n],
        low = last[last.length - 1];
      s.flat(S.poly([[-2, -2], [half, -2], ...last, ...(op ? [[-2, low[1]]] : [[-2, H]])]), K, m);
      s.flush();
      for (let i = 0; i < n; i++) {
        const B = E[i + 1].map(([x, y]) => [x - gap / 2, y]),
          A = i
            ? E[i].map(([x, y]) => [x + gap / 2, y])
            : [
                [0, 0],
                [0, B[B.length - 1][1]]
              ],
          yb = B[B.length - 1][1],
          ya = A[A.length - 1][1],
          odd = (i + side) & 1,
          P = [
            ...A.filter(q => q[0] >= 0),
            ...(ya < H - 1 && i ? [[0, ya]] : []),
            ...(yb < H - 1 ? [[0, yb]] : []),
            ...B.reverse().map(([x, y]) => [Math.max(0, x), y])
          ];
        s.lit(
          S.poly(P),
          {
            l: [0, 0, 0, lerp(H, Math.max(yb, H * 0.3), op * 0.86)],
            via: odd
              ? [
                  [0, 0],
                  [0.22, 0.06],
                  [0.5, 0.5],
                  [0.78, 0.94],
                  [1, 1]
                ]
              : [
                  [0, 0.12],
                  [0.18, 0.4],
                  [0.42, 0.84],
                  [0.7, 1],
                  [1, 1]
                ]
          },
          m
        );
      }
    }
  };
  /* ---------------------------------------------------------------- creative workshops: thirty-six pieces of one kind, each a quarter of the disc, turned by hand until they join */
  const ROT = [
    ['230123', '103210', '230123', '321032', '012301', '321032'],
    ['232323', '101010', '232323', '101010', '232323', '101010'],
    ['232323', '321032', '232323', '101010', '012301', '101010'],
    ['210321', '321032', '232323', '101010', '012301', '123012']
  ].map(p => p.map(r => [...r].map(Number)));
  F['creative-workshops'] = (s, W, H, t) => {
    const [C, Rw] = [
        [12, 3],
        [9, 4],
        [6, 6],
        [4, 9],
        [3, 12]
      ].reduce((b, o) =>
        Math.abs(Math.log(W / o[0] / (H / o[1]))) < Math.abs(Math.log(W / b[0] / (H / b[1]))) ? o : b
      ),
      g = Math.min(W, H) * 0.0111,
      z = Math[Math.abs(Math.log(W / C / (H / Rw))) < 0.17 ? 'min' : 'max']((W + g) / C, (H + g) / Rw) - g,
      /* nearly square: all tiles whole; otherwise a wall that runs on */ wd = C * (z + g) - g,
      gx = wd < W * 0.97 && wd > W * 0.87 ? g + (W * 0.92 - wd) / (C - 1) : g,
      /* on a poster the tiles stand on the margins of the title */ X0 = (W - C * (z + gx) + gx) / 2,
      Y0 = (H - Rw * (z + g) + g) / 2,
      T = 9,
      q = t / T,
      n = Math.floor(q),
      A = ROT[wrap(n, 4)],
      B = ROT[wrap(n + 1, 4)];
    s.clip(S.rect(0, 0, W, H), () => {
      for (let j = 0; j < Rw; j++)
        for (let i = 0; i < C; i++) {
          let d = wrap(B[j % 6][i % 6] - A[j % 6][i % 6], 4);
          if (d === 3) d = -1;
          const ord = ((i * 7 + j * 11) % 36) / 36,
            e = io(seg((q - n) * T, 2.2 + ord * 5, 3.3 + ord * 5 + Math.abs(d) * 0.25)),
            a = ((A[j % 6][i % 6] + d * e) * PI) / 2,
            c = cos(a),
            y = sin(a),
            k = z / 2 / (Math.abs(c) + Math.abs(y)),
            odd = (i + j) % 2;
          s.lit('M-1 -1L1 -1A2 2 0 0 1 -1 1Z', { l: [-1, -1, 0.44, 0.44], t: odd ? [1, 0] : [0, 1] }, [
            c * k,
            y * k,
            -y * k,
            c * k,
            X0 + i * (z + gx) + z / 2,
            Y0 + j * (z + g) + z / 2
          ]);
        }
    });
  };
  F['health-wellness'] = (s, W, H, t) => {
    const n = 12,
      p = H / (n - 0.06),
      br = 0.72 + 0.28 * sin((t * TAU) / 9),
      A = p * 0.62 * br,
      th = p * 0.56,
      lam = Math.min(W, H * 1.05);
    for (let j = 0; j < n; j++) {
      const c = p * (j + 0.47),
        up = [],
        dn = [],
        ph = -j * 0.52 - t * 0.55,
        N = Math.ceil(W / (lam / 44)),
        sh = tri((0.5 * j) / n + t * 0.05);
      for (let q = 0; q <= N; q++) {
        const x = (W * q) / N,
          w = (TAU * x) / lam + ph,
          y = c + A * sin(w),
          m = 1;
        up.push([x, y - (th / 2) * m]);
        dn.unshift([x, y + (th / 2) * m]);
      }
      const via = Array.from({ length: 9 }, (_, i) => [
        i / 8,
        tri((j % 2 ? 1 - i / 8 : i / 8) * 1.1 + t * 0.06 + j * 0.045)
      ]);
      s.lit(S.poly(up.concat(dn)), { l: [0, 0, W, 0], via });
    }
  };
  {
    const one = F.dance;
    F.dance = (s, W, H, t, o = {}) => {
      if (o.R) return one(s, W, H, t, o);
      const M = Math.min(W, H),
        L = Math.max(W, H),
        n = Math.max(1, Math.round((L / M) * 0.92)),
        step = L / n,
        R = Math.min(M * 0.405, step * 0.405),
        wide = W > H;
      for (let i = 0; i < n; i++) {
        const c = n === 1 ? L / 2 : step * (i + 0.5);
        const a = i * -75 * RAD,
          x = wide ? c : W / 2,
          y = wide ? H / 2 : c;
        s.group([cos(a), sin(a), -sin(a), cos(a), x, y], () => one(s, W, H, t, { R, cx: 0, cy: 0, off: -i * 0.5 }));
      }
    };
  }
  {
    const one = F['culinary-arts'];
    F['culinary-arts'] = (s, W, H, t, o = {}) => {
      const n = W > H * 1.7 ? Math.max(1, Math.round((W / H) * 0.92)) : 1;
      if (n === 1) return one(s, W, H, t, o);
      const w = W / n;
      for (let i = 0; i < n; i++) s.group([1, 0, 0, 1, i * w, 0], () => one(s, w, H, t + i * 1.37, o));
    };
  }
  V.stage = (s, W, H, op) => {
    const R = Math.min(W * 0.31, H * 0.31),
      cy = lerp(H * 1.04, H * 0.655, op);
    if (R < 1) return;
    s.lit(S.disc(W / 2, cy, R), { l: [0, cy - R, 0, cy + R], t: [0, 1] });
    s.flush();
  };
})();

(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    hyp = Math.hypot;
  /* small sheets on which a field is worked out. Within one picture every field has its own; they come back when the picture is done */
  const pads = new Map(),
    stock = new Map(),
    pad = (s, w, h) => {
      const k = w + 'x' + h;
      let L = stock.get(k);
      if (!L) stock.set(k, (L = []));
      let p = L.pop();
      if (!p) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true });
        p = { k, c, g, im: g.createImageData(w, h) };
      }
      p.s = s;
      (s.lent || (s.lent = [])).push(p);
      pads.set(k, p);
      return p;
    };
  V.padsBack = L => {
    for (const p of L) {
      p.s = null;
      stock.get(p.k).push(p);
    }
  };
  /* a light that is worked out column by column: col(x) gives back what goes on under x, with v = -.5 at the top and .5 at the foot */
  V.byColumn = col => {
    const f = (x, y) => clamp(col(x)(y - 0.5));
    f.col = col;
    return f;
  };
  V.field = (s, box, fn, r, o = {}) => {
    const [x, y, w, h] = box,
      n = o.n || 64,
      nx = Math.max(6, Math.round(w >= h ? n : (n * w) / h)),
      ny = Math.max(6, Math.round(w >= h ? (n * h) / w : n)),
      as = w / h;
    if (s.mode === 'svg') {
      const q = V.fieldPicture(fn, r, as, Math.max(w, h));
      s.clip(S.rect(x, y, w, h), () =>
        s.svg.push(
          `<image href="${q}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${o.a < 1 ? ` opacity="${o.a.toFixed(3)}"` : ''}/>`
        )
      );
      return;
    }
    /* again: the same field once more, as it was just worked out */
    s.own([x, y, x + w, y + h], r, i => {
      const row = i * 4 + 2,
        last = pads.get(nx + 'x' + ny),
        again = o.again && last && last.s === s;
      const work = () => {
        const p = pad(s, nx, ny);
        const d = p.im.data,
          a0 = o.see ? Math.max(0, Math.floor(o.see[0] * nx) - 3) : 0,
          a1 = o.see ? Math.min(nx, Math.ceil(o.see[1] * nx) + 3) : nx;
        const H9 = o.hold,
          k9 = H9 && `${nx}|${ny}|${row}|${as.toFixed(4)}`;
        if (H9 && H9.k === k9 && H9.beat === o.beat) {
          d.set(H9.d);
          p.row = row;
          p.wet = true;
          p.sg = H9.sg;
          return p;
        }
        if (again) {
          d.set(last.im.data);
          for (let q = 1; q < d.length; q += 4) d[q] = row;
        } else if (fn.col) {
          new Uint32Array(d.buffer).fill(((255 << 24) | (127 << 16) | (row << 8)) >>> 0);
          for (let a = a0; a < a1; a++) {
            const g = fn.col((a + 0.5) / nx);
            for (let b = 0, i = a * 4; b < ny; b++, i += nx * 4) d[i] = clamp(g((b + 0.5) / ny - 0.5)) * 255;
          }
        } else
          for (let b = 0; b < ny; b++)
            for (let a = a0, i = (b * nx + a0) * 4; a < a1; a++) {
              d[i++] = clamp(fn((a + 0.5) / nx, (b + 0.5) / ny, as)) * 255;
              d[i++] = row;
              d[i++] = 127;
              d[i++] = 255;
            }
        p.row = row;
        p.wet = true;
        let u = 17,
          v = 5;
        const e = new Uint32Array(d.buffer);
        for (let q = 0; q < e.length; q++) {
          u = Math.imul(u ^ e[q], 0x9e3779b1);
          u ^= u >>> 15;
          v = Math.imul((v + e[q]) | 0, 0x85ebca6b);
          v ^= v >>> 13;
        }
        p.sg = (u >>> 0) * 1048576 + (v >>> 12);
        if (H9) {
          if (!H9.d || H9.d.length !== d.length) H9.d = new Uint8ClampedArray(d.length);
          H9.d.set(d);
          H9.k = k9;
          H9.beat = o.beat;
          H9.sg = p.sg;
        }
        return p;
      };
      let p;
      if (again && last.row === row) p = last;
      else p = work();
      const dry = () => {
        if (p.wet) {
          p.wet = false;
          p.g.putImageData(p.im, 0, 0);
        }
        return p.c;
      };
      return {
        sg: V.sig(x, y, w, h, o.a ?? 1) + p.sg,
        net: { d: p.im.data, nx, ny, x, y, w, h, a: o.a < 1 ? o.a : 1 },
        pat: {
          get c() {
            return dry();
          },
          sx: (w + 1) / (nx - 1),
          sy: (h + 1) / (ny - 1),
          x: x - 0.5 - (0.5 * (w + 1)) / (nx - 1),
          y: y - 0.5 - (0.5 * (h + 1)) / (ny - 1),
          a: o.a < 1 ? o.a : 1,
          grow: true
        },
        fn: m => {
          m.beginPath();
          m.rect(x, y, w, h);
          m.clip();
          if (o.a < 1) m.globalAlpha *= o.a;
          const T = m.getTransform(),
            z = V.grown(dry(), (w / nx) * Math.hypot(T.a, T.b), (h / ny) * Math.hypot(T.c, T.d));
          m.imageSmoothingEnabled = true;
          m.imageSmoothingQuality = z.q;
          m.drawImage(z.c, 0.5 * z.fx, 0.5 * z.fy, (nx - 1) * z.fx, (ny - 1) * z.fy, x - 0.5, y - 0.5, w + 1, h + 1);
        }
      };
    });
  };
  /* several lights of one ramp, each inside its own shape, in one pass */
  V.maskClip = (s, d, fn) => s.clip(d, fn, null, true);
})();

(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    hyp = Math.hypot;
  const mx = V.mixHex;
  const HALL = (V.HALL = {
    sb: 0.4,
    off: 0.315,
    hw: 0.027,
    cy: 0.36,
    amp: 0.21,
    sun: 0.335,
    base: 0.885,
    slope: 0.172,
    wall: 0.7,
    rows: [0.1, 0.8]
  });
  V.hallAt = (W, H, t, q) => {
    const M = Math.min(W, H),
      X = Math.max(W, H),
      f = 0.95 * M + 0.22 * (X - M),
      Zb = f * (1 / q.sb - 1),
      u = (t * TAU) / 20,
      cx = W * 0.5 - W * 0.045 * sin(u + 0.5),
      cy = H * q.cy,
      k = W / H > 1.4 ? lerp(1, 0.8, clamp((W / H - 1.4) / 1.6)) : 1,
      off = W * q.off * k,
      hw = Math.min(W * q.hw, M * 0.045),
      n = 6,
      L = [];
    for (let i = 0; i < n; i++)
      for (const e of [-1, 1]) L.push([W * 0.5 + e * off, Zb * lerp(q.rows[0], q.rows[1], i / (n - 1)), e]);
    const z = Zb * 0.955,
      sun = {
        x: W * 0.5 + W * q.amp * sin(u + 0.9),
        y: H * (0.52 - 0.04 * cos(u * 2)),
        z,
        r: Math.min(M * q.sun, H * 0.34)
      };
    if (q.walk) {
      /* somebody walks towards the end wall: everything comes nearer by the same way */ const d = Zb * q.walk;
      return {
        M,
        f,
        Zb: Zb - d,
        cx,
        cy,
        hw,
        L: L.map(([x, z, e]) => [x, z - d, e]).filter(c => c[1] > -f * 0.5),
        sun: { ...sun, z: z - d },
        sc: v => f / (f + v)
      };
    }
    return { M, f, Zb, cx, cy, hw, L, sun, sc: v => f / (f + v) };
  };
})();

/* Art installations, the shadows built as geometry. Seen from above, a column hides one wedge of the room from the sun. That wedge is laid on the floor and the ceiling
   and stands up on the wall it reaches. So every shadow starts at the foot of its column, bends once at the wall and has a clean edge at any size. */
(() => {
  const V = window.VAC,
    { S, lerp, clamp, smooth } = V,
    F = V.fig,
    K = '#000000',
    O = '#ff6633',
    PO = '#ffe9e1',
    PU = '#8e7ffd',
    DP = '#333048',
    mx = V.mixHex;
  const RAMP = V.ramp([
    [0, K],
    [0.1, '#07060c'],
    [0.3, '#1d1a2c'],
    [0.46, mx(DP, PU, 0.3)],
    [0.62, PU],
    [0.74, mx(PU, O, 0.46)],
    [0.86, O],
    [0.95, mx(O, PO, 0.62)],
    [1, PO]
  ]);
  const cut = (P, f) => {
    const R = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        u = f(a),
        v = f(b);
      if (u >= 0) R.push(a);
      if (u >= 0 !== v >= 0) {
        const k = u / (u - v);
        R.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]);
      }
    }
    return R;
  };
  /* all shadows of one surface go round the same way, so that two of them make one */
  const turn = P => {
    let a = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a < 0 ? P.slice().reverse() : P;
  };
  F['art-installations'] = (s, W, H, t, o = {}) => {
    const q0 = o.hall ? { ...V.HALL, ...o.hall } : V.HALL,
      R = V.hallAt(W, H, t, q0),
      { M, f, Zb, cx, cy, hw, L, sun, sc } = R,
      hd = hw,
      X = (x, z) => cx + (x - cx) * sc(z),
      Y = (y, z) => cy + (y - cy) * sc(z),
      ks = sc(sun.z),
      sx = X(sun.x, sun.z),
      sy = Y(sun.y, sun.z),
      sr = sun.r * ks,
      SL = q0.slope;
    const glow = (h, x, y, z) => {
        const dx = (sun.x - x) / M,
          dy = (sun.y - y) / M,
          dz = (sun.z - z) / M,
          d2 = dx * dx + dy * dy + dz * dz;
        return q0.base + SL * Math.log(h / M / (d2 * Math.sqrt(d2) + 0.1));
      },
      dark = v => clamp(v * 0.6 - 0.015, 0.1, 0.5);
    /* the sun is wide, so a shadow has a sharp foot and a soft edge that grows with the way. SOFT steps from the widest shadow to the narrowest */
    const zn = -f * 0.06,
      SOFT = 4,
      rho = M * 0.013,
      wedges = Array.from({ length: SOFT }, (_, j) => {
        const d = rho * (1 - (2 * j) / (SOFT - 1)),
          ray = (p, sx0) => [sx0 + ((p[0] - sx0) / (sun.z - p[1])) * (sun.z - zn), zn];
        return L.map(([x, z]) => {
          const A = [
              [x - hw, z - hd],
              [x + hw, z - hd],
              [x - hw, z + hd],
              [x + hw, z + hd]
            ],
            by = v => A.slice().sort((p, q) => (p[0] - v) / (sun.z - p[1]) - (q[0] - v) / (sun.z - q[1])),
            a = by(sun.x + d)[0],
            b = by(sun.x - d)[3],
            ea = ray(a, sun.x + d),
            eb = ray(b, sun.x - d);
          if (eb[0] <= ea[0]) {
            const w0 = b[0] - a[0],
              w1 = eb[0] - ea[0],
              k = clamp(w0 / Math.max(1e-6, w0 - w1)),
              m = [lerp(a[0], ea[0], k), lerp((a[1] + b[1]) / 2, zn, k)];
            return [a, b, m, m];
          }
          return [a, b, eb, ea];
        });
      });
    if (V.formsHere(s)) {
      /* the card draws the hall itself, from its corners */
      const N = [sun.x, sun.y, sun.z],
        sg = V.sig(W, H, M, f, Zb, cx, cy, hw, SL, q0.base, q0.wall, ...N, sun.r, ...L.flatMap(c => [c[0], c[1]])),
        G = [M, f, Zb, sc(Zb)],
        C = [cx, cy, W, H],
        Q = [q0.base, SL, q0.wall],
        P = L.map(c => ({ x: c[0], z: c[1], q: c[2] })).sort((a, b) => b.z - a.z);
      /* the box of every side: ceiling, left, right, floor, end */ const e0 = X(0, Zb),
        e1 = Y(0, Zb),
        e2 = X(W, Zb),
        e3 = Y(H, Zb),
        BX = [
          [0, 0, W, e1 + 2],
          [0, 0, e0 + 2, H],
          [e2 - 2, 0, W, H],
          [0, e3 - 2, W, H],
          [e0 - 2.8, e1 - 2.8, e2 + 2.8, e3 + 2.8]
        ].map(b => {
          const x = clamp(b[0], 0, W),
            y = clamp(b[1], 0, H);
          return [x, y, Math.max(1, clamp(b[2], 0, W) - x), Math.max(1, clamp(b[3], 0, H) - y)];
        });
      const room = sunny => (D, p) => {
        const x = v => v * p.a + p.e,
          y = v => v * p.d + p.f,
          tol = W * 1e-6;
        wedges.forEach((wedge, j) => {
          const c = [0, 0, 0, 0];
          c[j] = 1;
          for (const w of wedge) {
            const E = cut(
              cut(w, q => q[0]),
              q => W - q[0]
            );
            if (E.length > 2)
              for (const h of [0, H])
                D.poly(
                  E.map(q => [x(X(q[0], q[1])), y(Y(h, q[1]))]),
                  c,
                  E.map((a, i) => {
                    const b = E[(i + 1) % E.length];
                    return (a[0] < tol && b[0] < tol) || (a[0] > W - tol && b[0] > W - tol);
                  })
                );
            for (const at of [0, W]) {
              let z0 = 1e9,
                z1 = -1e9;
              w.forEach((a, i) => {
                const b = w[(i + 1) % 4];
                if ((a[0] - at) * (b[0] - at) < 0) {
                  const z = lerp(a[1], b[1], (at - a[0]) / (b[0] - a[0]));
                  z0 = Math.min(z0, z);
                  z1 = Math.max(z1, z);
                }
              });
              if (z1 > z0)
                D.poly(
                  [
                    [x(X(at, z0)), y(Y(0, z0))],
                    [x(X(at, z1)), y(Y(0, z1))],
                    [x(X(at, z1)), y(Y(H, z1))],
                    [x(X(at, z0)), y(Y(H, z0))]
                  ],
                  c,
                  [1, 0, 1, 0]
                );
            }
          }
        });
        D.shades(p.box);
        D.room(p, {
          G,
          C,
          N,
          Q,
          X: BX.flat(),
          J: BX.flatMap(([, , w, h]) => [
            Math.max(6, Math.round(w >= h ? 44 : (44 * w) / h)),
            Math.max(6, Math.round(w >= h ? (44 * h) / w : 44))
          ]),
          D: [sx, sy, sr, sunny ? 1 : 0]
        });
      };
      /* the columns, from the last to the first: the side to the aisle takes the light, the side to us is black */
      const columns = (D, p) => {
        const x = v => v * p.a + p.e,
          y = v => v * p.d + p.f,
          g = (p.row * 4 + 2) / 255,
          one = 128 / 255;
        for (const c of P) {
          const z0 = c.z - hd,
            z1 = c.z + hd,
            xl = c.x - hw,
            xr = c.x + hw,
            xi = c.q < 0 ? xr : xl,
            a = X(xi, z0),
            b = X(xi, z1),
            y0 = Y(0, z0),
            y1 = Y(H, z0),
            v0 = Y(0, z1),
            v1 = Y(H, z1),
            on = smooth(clamp(((sun.x - xi) * -c.q) / (M * 0.05)));
          if (c.q < 0 ? b > a : b < a) {
            const at = v =>
              clamp(
                on > 0
                  ? lerp(0.14, Math.min(0.9, glow(Math.max(Math.abs(sun.x - xi), M * 0.05), xi, v, c.z) + 0.04), on)
                  : 0.14
              );
            D.fall(
              [
                [x(a), y(y0)],
                [x(b), y(v0)],
                [x(b), y(v1)],
                [x(a), y(y1)]
              ],
              [0, 0.25, 0.5, 0.75, 1].map(k => [y(lerp(y0, y1, k)), at(H * k)]),
              [0, g, one, 1]
            );
          }
          D.poly(
            [
              [x(X(xl, z0)), y(y0)],
              [x(X(xr, z0)), y(y0)],
              [x(X(xr, z0)), y(y1)],
              [x(X(xl, z0)), y(y1)]
            ],
            [8 / 255, g, one, 1]
          );
        }
        D.paint(p.box);
      };
      s.rect(0, 0, W, H, K);
      if (!o.end) {
        s.form([0, 0, W, H], RAMP, sg, (D, p) => {
          room(true)(D, p);
          columns(D, p);
        });
        return s.flush();
      }
      s.form([0, 0, W, H], RAMP, sg + 1, room(false));
      s.flush();
      o.end([e0, e1, e2, e3], [sx, sy, sr], () =>
        s.lit(S.disc(sx, sy, sr), {
          r: RAMP,
          l: [0, sy + sr, 0, sy - sr],
          via: [
            [0, 0.86],
            [0.3, 0.865],
            [0.62, 0.95],
            [1, 1]
          ]
        })
      );
      s.flush();
      s.form([0, 0, W, H], RAMP, sg + 2, (D, p) => {
        D.empty(p.box);
        columns(D, p);
      });
      return s.flush();
    }
    const flat = y =>
      wedges.map(wedge =>
        wedge
          .map(P =>
            cut(
              cut(P, p => p[0]),
              p => W - p[0]
            )
          )
          .filter(P => P.length > 2)
          .map(P => S.poly(turn(P.map(p => [X(p[0], p[1]), Y(y, p[1])]))))
          .join('')
      );
    const wall = x =>
      wedges.map(wedge =>
        wedge
          .map(P => {
            const z = [];
            P.forEach((a, i) => {
              const b = P[(i + 1) % 4];
              if ((a[0] - x) * (b[0] - x) < 0) z.push(lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])));
            });
            if (z.length < 2) return '';
            const z0 = Math.min(...z),
              z1 = Math.max(...z);
            return S.poly(
              turn([
                [X(x, z0), Y(0, z0)],
                [X(x, z1), Y(0, z1)],
                [X(x, z1), Y(H, z1)],
                [X(x, z0), Y(H, z0)]
              ])
            );
          })
          .join('')
      );
    const B = [X(0, Zb), Y(0, Zb), X(W, Zb), Y(H, Zb)],
      far = z => clamp(z, 0, Zb * 1.2),
      n = 44,
      e = 0.8;
    /* one surface: its light, and in the shadow the same light, far down */
    const face = (P, fn, sh) => {
      const x0 = Math.max(0, Math.min(...P.map(q => q[0])) - 2),
        x1 = Math.min(W, Math.max(...P.map(q => q[0])) + 2),
        y0 = Math.max(0, Math.min(...P.map(q => q[1])) - 2),
        y1 = Math.min(H, Math.max(...P.map(q => q[1])) + 2);
      if (x1 - x0 < 1 || y1 - y0 < 1) return;
      const put = (g, q) =>
        V.field(s, [x0, y0, x1 - x0, y1 - y0], (u, v) => g(fn(x0 + u * (x1 - x0), y0 + v * (y1 - y0))), RAMP, {
          n,
          ...q
        });
      V.maskClip(s, S.poly(P), () => put(v => v));
      if (sh)
        sh.forEach((d, j) => d && V.maskClip(s, d, () => put(dark, { a: 1 / (SOFT - j), again: j > 0 && !!sh[0] })));
    };
    s.rect(0, 0, W, H, K);
    face(
      [
        [B[0] - e, B[1] - e],
        [B[2] + e, B[1] - e],
        [B[2] + e, B[3] + e],
        [B[0] - e, B[3] + e]
      ],
      (px, py) => q0.wall - 0.2 * smooth(clamp((Math.hypot(px - sx, py - sy) / sr - 1) / 2.2))
    );
    face(
      [
        [0, 0],
        [W, 0],
        [B[2], B[1]],
        [B[0], B[1]]
      ],
      (px, py) => {
        const z = far(f * (cy / Math.max(0.5, cy - py) - 1)),
          k = 1 / sc(z);
        return Math.min(0.74, glow(sun.y * 0.3, cx + (px - cx) * k, 0, z));
      },
      flat(0)
    );
    face(
      [
        [0, 0],
        [B[0], B[1]],
        [B[0], B[3]],
        [0, H]
      ],
      (px, py) => {
        const z = far(f * (cx / Math.max(0.5, cx - px) - 1)),
          k = 1 / sc(z);
        return Math.min(0.74, glow(Math.max(sun.x, W * 0.16) * 0.5, 0, cy + (py - cy) * k, z));
      },
      wall(0)
    );
    face(
      [
        [W, 0],
        [B[2], B[1]],
        [B[2], B[3]],
        [W, H]
      ],
      (px, py) => {
        const z = far(f * ((W - cx) / Math.max(0.5, px - cx) - 1)),
          k = 1 / sc(z);
        return Math.min(0.74, glow(Math.max(W - sun.x, W * 0.16) * 0.5, W, cy + (py - cy) * k, z));
      },
      wall(W)
    );
    face(
      [
        [0, H],
        [B[0], B[3]],
        [B[2], B[3]],
        [W, H]
      ],
      (px, py) => {
        const z = far(f * ((H - cy) / Math.max(0.5, py - cy) - 1)),
          k = 1 / sc(z);
        return Math.min(0.97, glow(H - sun.y, cx + (px - cx) * k, H, z));
      },
      flat(H)
    );
    const shine = () =>
      s.lit(S.disc(sx, sy, sr), {
        r: RAMP,
        l: [0, sy + sr, 0, sy - sr],
        via: [
          [0, 0.86],
          [0.3, 0.865],
          [0.62, 0.95],
          [1, 1]
        ]
      });
    if (o.end) {
      s.flush();
      o.end(B, [sx, sy, sr], shine);
      s.flush();
    } else shine();
    /* the columns, from the last to the first: the side to the aisle takes the light, the side to us is black */
    const P = L.map(c => ({ x: c[0], z: c[1], q: c[2] })).sort((a, b) => b.z - a.z);
    for (const c of P) {
      const z0 = c.z - hd,
        z1 = c.z + hd,
        xl = c.x - hw,
        xr = c.x + hw,
        xi = c.q < 0 ? xr : xl,
        a = X(xi, z0),
        b = X(xi, z1),
        y0 = Y(0, z0),
        y1 = Y(H, z0),
        v0 = Y(0, z1),
        v1 = Y(H, z1),
        face = Math.abs(sun.x - xi),
        on = smooth(clamp(((sun.x - xi) * -c.q) / (M * 0.05)));
      if (c.q < 0 ? b > a : b < a) {
        /* the light leaves a side gradually, as the sun passes behind it */ const at = y =>
          clamp(on > 0 ? lerp(0.14, Math.min(0.9, glow(Math.max(face, M * 0.05), xi, y, c.z) + 0.04), on) : 0.14);
        s.lit(
          S.poly([
            [a, y0],
            [b, v0],
            [b, v1],
            [a, y1]
          ]),
          { r: RAMP, l: [0, y0, 0, y1], via: [0, 0.25, 0.5, 0.75, 1].map(k => [k, at(H * k)]) }
        );
      }
      s.lit(
        S.poly([
          [X(xl, z0), y0],
          [X(xr, z0), y0],
          [X(xr, z0), y1],
          [X(xl, z0), y1]
        ]),
        { r: RAMP, t: [0.03, 0.03] }
      );
    }
    s.flush();
  };
})();
;window.VACV&&VACV('282027',document.currentScript);
