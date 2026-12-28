/* The change from one discipline to the next, taken over from the film of the festival.
   Between two figures stands one row of twelve bars, the twelve marks of the logo. A bar bends (fine arts, dance), turns with the others like one sheet
   (literature, film, health), closes with them like a fan (the clock, culinary arts), walks back into the room (art installations), folds (theatre)
   or is cut (photography, fashion, workshops). The wave runs from left to right. */
VAC.part(
  'turn',
  ({
    addEventListener,
    setTimeout,
    setInterval,
    requestAnimationFrame,
    requestIdleCallback,
    IntersectionObserver,
    ResizeObserver,
    MutationObserver,
    matchMedia,
    LIFE
  }) => {
    const V = window.VAC,
      { S, RAD, TAU, lerp, clamp, seg, ease, smooth, wrap, tri } = V,
      F = V.fig,
      PI = Math.PI,
      sin = Math.sin,
      cos = Math.cos,
      hyp = Math.hypot;
    /* ---- a figure as twelve ribbons: 61 points, each with its half width ---- */
    const N = 61,
      G = N - 1,
      R = (V.rib = { N });
    const mk = (f, u) => {
      const a = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) a.set(f(i / G, i), i * 4);
      return { a, u: u ? Float32Array.from({ length: N }, (_, i) => u(i / G)) : null };
    };
    const disc = (x, y, rx, ry = rx) => mk(q => [x, y + ry * Math.cos(PI * q), rx * Math.sin(PI * q), 0]);
    const B2L = [
        [0, 0],
        [0.3, 0.22],
        [0.53, 0.38],
        [0.6, 0.45],
        [0.8, 0.62],
        [1, 0.66]
      ],
      b2l = v => {
        for (let i = 1; i < B2L.length; i++)
          if (v <= B2L[i][0]) {
            const [a, A] = B2L[i - 1],
              [b, B] = B2L[i];
            return lerp(A, B, (v - a) / (b - a));
          }
        return 0.66;
      };
    const via = (f, n = 8) => Array.from({ length: n + 1 }, (_, i) => [i / n, clamp(f(i / n))]);
    const form = (R.form = {
      'fine-arts': (W, H, t) => {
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
          end = [0.02, 0.07, 0.03, 0.12, 0.05, 0.16, 0.08, 0.04, 0.13, 0.06, 0.1, 0.03],
          out = [];
        for (let i = 0; i < n; i++) {
          const sg = [];
          let u = 0,
            x = -2;
          for (let q = 0; q < ps; q++) {
            const right = q % 2 === 0,
              last = q === ps - 1,
              off = right ? i : n - 1 - i,
              y = q * (B + 2 * rin) + (off + 0.5) * p,
              to = last ? W * (1 - end[i]) - e * 0.6 : right ? xr : xl;
            sg.push({ x0: x, x1: to, y, u, len: Math.abs(to - x) });
            u += Math.abs(to - x);
            x = to;
            if (!last) {
              const r = right ? Ro - (i + 0.5) * p : rin + (i + 0.5) * p;
              sg.push({ cx: to, cy: (q + 1) * (B + 2 * rin) - rin, r, dir: right ? 1 : -1, u, len: PI * r });
              u += PI * r;
            }
          }
          const T = u;
          const nA = Math.max(1, Math.round((G - ps * 6) / (ps - 1))),
            D = [];
          sg.forEach((g, j) => {
            const m = j === sg.length - 1 ? G - D.length : g.r ? nA : 6;
            for (let v = 0; v < m; v++) D.push([j, v / m]);
          });
          D.push([sg.length - 1, 1]);
          out.push({
            ...mk((_, j) => {
              const [gi, k] = D[j],
                g = sg[gi];
              if (g.r) {
                const A = -PI / 2 + g.dir * PI * k;
                return [
                  g.cx + g.r * Math.cos(A),
                  g.cy + g.r * Math.sin(A),
                  ((-Math.cos(A) * th) / 2) * g.dir,
                  ((-Math.sin(A) * th) / 2) * g.dir
                ];
              }
              const dx = Math.sign(g.x1 - g.x0);
              return [lerp(g.x0, g.x1, k), g.y, 0, (dx * th) / 2];
            }),
            u: Float32Array.from(D, ([j, k]) =>
              b2l(tri(((sg[j].u + sg[j].len * k) / T) * (ps * 0.87) + 0.1 + i * 0.035 - t * 0.34))
            ),
            along: 1
          });
        }
        return out;
      },
      music: (W, H, t) => {
        const g = W * 0.008,
          w = (W - g * 11) / 12,
          L = [];
        const M = V.musicAt(t);
        for (let i = 0; i < 12; i++) {
          const h = H * M[i],
            x = i * (w + g) + w / 2;
          L.push({ ...R.bar(x, H, x, H - h, w), p: { l: [0, H, 0, H - h], via: via(b2l) } });
        }
        return L;
      },
      literature: (W, H, t) => {
        const p = H / 12,
          h = p * 0.72,
          g = W * 0.022,
          cur = wrap(t + 5.4, 12),
          L = [];
        V.PAGE.forEach((ln, r) => {
          const w = ln.split(' ').map(x => x.length),
            sum = w.reduce((a, b) => a + b, 0),
            sc = (W - g * (w.length - 1)) / sum,
            cut = [];
          let x = 0;
          w.forEach((n, i) => {
            x += n * sc;
            if (i < w.length - 1) cut.push([x / W, (x + g) / W]);
            x += g;
          });
          const y = r * p + p / 2,
            one = (w[0] * sc) / W;
          L.push({
            ...R.bar(0, y, W, y, h),
            cut,
            p: {
              l: [0, 0, W, 0],
              via: via(v => {
                if (r === 7 && v <= one) return 0;
                let d = r + v - cur;
                d = ((d + 18) % 12) - 6;
                return clamp(
                  0.6 + 0.05 * Math.sin(r * 1.9) - 0.62 * Math.exp(-(d * d) / (d < 0 ? 3.4 : 0.5)) + (d > 0 ? 0.1 : 0)
                );
              }, 16)
            }
          });
        });
        return L;
      },
      film: (W, H, t) => {
        const ox = -W * 0.015,
          oy = H * 0.5,
          sx = W * 0.87,
          g = H * 0.0085,
          h = (H - g * 11) / 12,
          lens = H * 0.0036,
          L = [];
        for (let i = 0; i < 12; i++) {
          const a = i * (h + g),
            ya = oy + (i - 6) * lens * 2 + lens,
            ph = t * 0.42 + i * 0.083;
          L.push({
            ...mk(q => [lerp(ox, sx, q), lerp(ya, a + h / 2, q), 0, lerp(lens * 0.75, h / 2, q)]),
            p: { l: [ox, 0, sx, 0], via: via(u => b2l(clamp(0.02 + tri(u * 1.75 - ph) * 0.98)), 14) },
            sc: [a, h, tri(1.75 - ph)]
          });
        }
        L.after = (s, k) => {
          for (const r of L) {
            const [a, h, l] = r.sc,
              X = sx + g * 1.6,
              w = (W - X) * k;
            s.lit(S.rect(X, a, w, h), {
              r: 'long',
              t: [lerp(0.36, 0.1, 1 - l), lerp(0.36, 0.02, 1 - l)],
              l: [sx, 0, W, 0]
            });
          }
        };
        return L;
      },
      sports: (W, H, t) => {
        const M = Math.min(W, H),
          r = M * 0.118,
          fl = H - r * 1.02,
          T = t / 1.5,
          top = fl - r - M * 0.035,
          ex = M * 0.042 + r * 1.15,
          L = [];
        for (let q = 0; q < 12; q++) {
          const u = T - q * 0.098 + 100.55,
            k = wrap(u, 1),
            y0 = fl - top * 4 * k * (1 - k),
            sq = Math.max(0, 1 - Math.min(k, 1 - k) / 0.045),
            x = W - ex - (q * (W - 2 * ex)) / 11,
            y = y0 + r * 0.22 * sq,
            rx = r * (1 + 0.15 * sq),
            ry = r * (1 - 0.22 * sq),
            a = q / 11;
          L.push({
            ...disc(x, y, rx, ry),
            grp: 11 - q,
            p: {
              l: [0, y + ry, 0, y - ry],
              via: q === 0 ? via(v => b2l(v * 0.74)) : via(v => clamp(lerp(0.1 + a * 0.56, 0.46 + a * 0.5, v)))
            }
          });
        }
        L.gap = M * 0.011;
        L.ord = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
        return L;
      },
      dance: (W, H, t) => {
        const M = Math.min(W, H),
          rr = M * 0.44,
          cx = W / 2,
          cy = H / 2,
          p = rr / 12.35,
          w = p * 0.64,
          L = [];
        for (let k = 0; k < 12; k++) {
          const [a, v] = V.turnAt(t, k),
            rm = rr - (11 - k) * p - w / 2,
            len = 150 + 62 * clamp(Math.abs(v) / 300),
            A1 = (k * 30 - 90 + a) * RAD,
            A0 = A1 - len * RAD;
          L.push({
            ...mk(q => {
              const g = lerp(A0, A1, q),
                c = Math.cos(g),
                n = Math.sin(g);
              return [cx + rm * c, cy + rm * n, (c * w) / 2, (n * w) / 2];
            }),
            u: Float32Array.from({ length: N }, (_, i) => {
              const q = i / G;
              return b2l(
                q < 0.3
                  ? lerp(1, 0.84, q / 0.3)
                  : q < 0.62
                    ? lerp(0.84, 0.4, (q - 0.3) / 0.32)
                    : lerp(0.4, 0, (q - 0.62) / 0.38)
              );
            }),
            along: 1
          });
        }
        return L;
      },
      'health-wellness': (W, H, t) => {
        const p = H / 11.94,
          br = 0.72 + 0.28 * Math.sin((t * TAU) / 9),
          A = p * 0.62 * br,
          th = p * 0.56,
          lam = Math.min(W, H * 1.05),
          L = [];
        for (let j = 0; j < 12; j++) {
          const c = p * (j + 0.47),
            ph = -j * 0.52 - t * 0.55;
          L.push({
            ...mk(q => {
              const x = W * q;
              return [x, c + A * Math.sin((TAU * x) / lam + ph), 0, th / 2];
            }),
            p: { l: [0, 0, W, 0], via: via(q => b2l(V.tri((j % 2 ? 1 - q : q) * 1.1 + t * 0.06 + j * 0.045)), 10) }
          });
        }
        return L;
      },
      theatre: (W, H, t) => {
        const op = ease.io(seg(t, 0.1, 2)),
          E = V.foldEdges(W, H, op, t),
          L = [];
        for (const side of [0, 1])
          for (let i = 0; i < 6; i++) {
            const A = E[i],
              B = E[i + 1],
              g = W * 0.0043,
              yb = B[G][1],
              odd = (i + side) & 1;
            L.push({
              ...mk((q, j) => {
                const a = A[j],
                  b = B[j],
                  x0 = a[0] + (i ? g : 0),
                  x1 = Math.max(x0, b[0] - g),
                  m = (x0 + x1) / 2,
                  y = (a[1] + b[1]) / 2,
                  hx = (x1 - x0) / 2,
                  hy = (b[1] - a[1]) / 2;
                return side ? [W - m, y, -hx, hy] : [m, y, hx, hy];
              }),
              p: {
                l: [0, 0, 0, lerp(H, Math.max(yb, H * 0.3), op * 0.86)],
                via: (odd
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
                ).map(([q, v]) => [q, b2l(v)])
              }
            });
          }
        L.before = (s, k) => V.stage(s, W, H, op, t, k);
        L.black = 1;
        return L;
      }
    });
    R.bar = (x0, y0, x1, y1, th) => {
      const L = hyp(x1 - x0, y1 - y0) || 1,
        nx = ((-(y1 - y0) / L) * th) / 2,
        ny = (((x1 - x0) / L) * th) / 2;
      return mk(q => [lerp(x0, x1, q), lerp(y0, y1, q), nx, ny]);
    };
    R.get = (id, t = 0, W = 1000, H = 1000) => {
      const L = form[id](W, H, t);
      L.id = id;
      return L;
    };
    const LEAVE = V.bez1(0.48, 0, 0.28, 1),
      OPEN = V.bez1(0.44, 0, 0.18, 1),
      RISE = V.bez1(0.2, 0.7, 0.1, 1),
      near = d => Math.atan2(sin(d), cos(d)),
      f2 = v => v.toFixed(2);

    /* ---- the pen: a path for the canvas, or a text for the drawing file */
    const pen = s => {
      if (s.mode === 'svg') {
        let d = '';
        return {
          M: (x, y) => {
            d += `M${f2(x)} ${f2(y)}`;
          },
          L: (x, y) => {
            d += `L${f2(x)} ${f2(y)}`;
          },
          C: (a, b, c, e, x, y) => {
            d += `C${f2(a)} ${f2(b)} ${f2(c)} ${f2(e)} ${f2(x)} ${f2(y)}`;
          },
          Z: () => {
            d += 'Z';
          },
          end: () => d
        };
      }
      const p = new Path2D();
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
      const g = (x, y) => {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      };
      return {
        M(x, y) {
          p.moveTo(x, y);
          g(x, y);
        },
        L(x, y) {
          p.lineTo(x, y);
          g(x, y);
        },
        C(a, b, c, e, x, y) {
          p.bezierCurveTo(a, b, c, e, x, y);
          g(a, b);
          g(c, e);
          g(x, y);
        },
        Z() {
          p.closePath();
        },
        end() {
          p.bb = [x0 - 1, y0 - 1, x1 + 1, y1 + 1];
          return p;
        }
      };
    };
    /* one edge of a ribbon as a soft curve; a real corner stays a corner. It runs for every ribbon of every picture, so it works in sheets of its own and leaves nothing behind to clear away */
    const eX = new Float64Array(N + 4),
      eY = new Float64Array(N + 4),
      eU = new Float64Array(N + 4),
      eV = new Float64Array(N + 4),
      eQ = new Float64Array(N + 4),
      /* 0: there is no such piece, 1: too short for a direction, 2: it has one */ eK = new Uint8Array(N + 4),
      eT = [0, 0],
      tan = (k, out) => {
        const p = k > 0 && eK[k - 1] === 2,
          q = eK[k] === 2;
        if (!p || !q) {
          if (q || p) {
            const i = q ? k : k - 1;
            eT[0] = eU[i];
            eT[1] = eV[i];
          } else eT[0] = eT[1] = 0;
          return;
        }
        const a = eU[k - 1],
          b = eV[k - 1],
          c = eU[k],
          d = eV[k];
        if (a * c + b * d < 0.7) {
          eT[0] = out ? c : a;
          eT[1] = out ? d : b;
          return;
        }
        const A = eQ[k - 1],
          B = eQ[k],
          x = a * A + c * B,
          y = b * A + d * B,
          l = hyp(x, y) || 1;
        eT[0] = x / l;
        eT[1] = y / l;
      };
    const edge = (P, a, sg, i0, i1, move) => {
      const st = i1 > i0 ? 1 : -1,
        n = Math.abs(i1 - i0);
      for (let k = 0; k <= n + 2; k++) {
        const i = i0 + (k - 1) * st;
        if (i < 0 || i > G) eX[k] = NaN;
        else {
          eX[k] = a[i * 4] + sg * a[i * 4 + 2];
          eY[k] = a[i * 4 + 1] + sg * a[i * 4 + 3];
        }
      }
      for (let k = 0; k < n + 2; k++) {
        const dx = eX[k + 1] - eX[k],
          dy = eY[k + 1] - eY[k];
        if (dx !== dx) {
          eK[k] = 0;
          eQ[k] = 0;
          continue;
        }
        const l = hyp(dx, dy);
        eQ[k] = l;
        if (l > 0.01) {
          eK[k] = 2;
          eU[k] = dx / l;
          eV[k] = dy / l;
        } else eK[k] = 1;
      }
      eK[n + 2] = 0;
      if (move) P.M(eX[1], eY[1]);
      else P.L(eX[1], eY[1]);
      for (let k = 1; k <= n; k++) {
        const l = eQ[k] / 3;
        if (l < 0.004) continue;
        if (eK[k - 1] !== 2 && eK[k + 1] !== 2) {
          P.L(eX[k + 1], eY[k + 1]);
          continue;
        }
        tan(k, true);
        const x = eX[k] + eT[0] * l,
          y = eY[k] + eT[1] * l;
        tan(k + 1, false);
        P.C(x, y, eX[k + 1] - eT[0] * l, eY[k + 1] - eT[1] * l, eX[k + 1], eY[k + 1]);
      }
    };
    const soft = (s, a, i0 = 0, i1 = G) => {
      const P = pen(s);
      edge(P, a, 1, i0, i1, true);
      edge(P, a, -1, i1, i0, false);
      P.Z();
      return P.end();
    };
    const straight = a => {
      const x = a[G * 4] - a[0],
        y = a[G * 4 + 1] - a[1],
        l = hyp(x, y) || 1;
      for (let i = 6; i < G; i += 6)
        if (Math.abs((a[i * 4] - a[0]) * y - (a[i * 4 + 1] - a[1]) * x) / l > 0.35) return false;
      return true;
    };
    /* a ribbon with its words: the gaps open by k */
    const words = (s, a, cut, k) => {
      const at = q => {
          const x = clamp(q) * G,
            i = Math.min(G - 1, x | 0),
            f = x - i;
          return [0, 1, 2, 3].map(j => lerp(a[i * 4 + j], a[i * 4 + 4 + j], f));
        },
        P = pen(s),
        box = (q0, q1) => {
          const A = at(q0),
            B = at(q1);
          P.M(A[0] + A[2], A[1] + A[3]);
          P.L(B[0] + B[2], B[1] + B[3]);
          P.L(B[0] - B[2], B[1] - B[3]);
          P.L(A[0] - A[2], A[1] - A[3]);
          P.Z();
        };
      let x = 0;
      for (const [p, q] of cut) {
        const m = (p + q) / 2,
          h = ((q - p) / 2) * k;
        if (m - h > x) box(x, m - h);
        x = m + h;
      }
      box(x, 1);
      return P.end();
    };
    /* the light along a ribbon: a straight one in one piece; a bent one in short pieces inside its own outline, so no seam shows */
    const ride = (s, a, u, d) => {
      if (d || straight(a)) {
        const v = [];
        let L = 0;
        const f = [0];
        for (let j = 1; j < N; j++) {
          L += hyp(a[j * 4] - a[j * 4 - 4], a[j * 4 + 1] - a[j * 4 - 3]);
          f.push(L);
        }
        for (let j = 0; j <= 12; j++) {
          const q = Math.round((j / 12) * G);
          v.push([clamp(f[q] / (L || 1)), u[q]]);
        }
        return s.lit(d || soft(s, a), { r: 'long', l: [a[0], a[1], a[G * 4], a[G * 4 + 1]], via: v });
      }
      const g = new Float32Array(G);
      for (let j = 0; j < G; j++) g[j] = Math.atan2(a[j * 4 + 5] - a[j * 4 + 1], a[j * 4 + 4] - a[j * 4]);
      let i0 = 0;
      while (i0 < G) {
        let i1 = i0 + 1;
        while (i1 < G && Math.abs(near(g[i1] - g[i0])) < 0.17) i1++;
        const x0 = a[i0 * 4],
          y0 = a[i0 * 4 + 1],
          x1 = a[i1 * 4],
          y1 = a[i1 * 4 + 1],
          l = hyp(x1 - x0, y1 - y0) || 1,
          ux = (x1 - x0) / l,
          uy = (y1 - y0) / l,
          P = pen(s),
          e = i0 ? 1.1 : 0,
          n = Math.max(1, Math.min(6, i1 - i0)),
          v = [],
          nx = a[i0 * 4 + 2],
          ny = a[i0 * 4 + 3];
        P.M(x0 + nx - ux * e, y0 + ny - uy * e);
        edge(P, a, 1, i0, i1, false);
        edge(P, a, -1, i1, i0, false);
        P.L(x0 - nx - ux * e, y0 - ny - uy * e);
        P.Z();
        for (let j = 0; j <= n; j++) {
          const q = i0 + Math.round((j / n) * (i1 - i0));
          v.push([clamp(((a[q * 4] - x0) * ux + (a[q * 4 + 1] - y0) * uy) / l), u[q]]);
        }
        for (let j = 1; j < v.length; j++) if (v[j][0] < v[j - 1][0]) v[j][0] = v[j - 1][0];
        s.lit(P.end(), { r: 'long', l: [x0, y0, x1, y1], via: v });
        i0 = i1;
      }
    };
    /* a thin black edge, so that two ribbons that pass each other stay two */
    const rim = (s, a, g) => {
      const o = new Float32Array(a);
      for (let i = 0; i < N; i++) {
        const l = hyp(o[i * 4 + 2], o[i * 4 + 3]) || 1,
          w = Math.min((l + g) / l, 9);
        o[i * 4 + 2] *= w;
        o[i * 4 + 3] *= w;
      }
      s.lit(soft(s, o), { r: 'long', t: [0.5, 0.5], s: 0 });
    };

    /* ---- the row: hanging from the top or standing on the floor, one step longer from left to right */
    const row = (W, h, hang) => {
      const g = W * 0.0075,
        w = (W - 11 * g) / 12;
      return Array.from({ length: 12 }, (_, i) => {
        const l = (h * (10.02 + 0.7709 * i)) / 18.5;
        return {
          x0: i * (w + g),
          x1: i * (w + g) + w,
          x: i * (w + g) + w / 2,
          w,
          l,
          y0: hang ? 0 : h - l,
          y1: hang ? l : h,
          y: hang ? l / 2 : h - l / 2
        };
      });
    };
    const glow = (f, i, t) => b2l(clamp(f * 1.02 + 0.04 * sin(t * 0.8 - i * 0.42)));
    const ONRAMP = [0, 0.28, 0.5, 0.58, 0.78, 1];
    const bar = (s, x0, x1, y0, y1, hang, i, t) =>
      s.lit(S.rect(x0, y0, x1 - x0, y1 - y0), {
        r: 'long',
        l: hang ? [0, y0, 0, y1] : [0, y1, 0, y0],
        via: ONRAMP.map(f => [f, glow(f, i, t)])
      });
    /* the light of a bar at a height, for everything that is cut out of a bar */
    const barAt = (y, y0, y1, hang, i, t) =>
      glow(clamp(hang ? (y - y0) / (y1 - y0 || 1) : (y1 - y) / (y1 - y0 || 1)), i, t);

    /* ---- first way: every ribbon is taken off its place, straightened and set in the row */
    const lightAt = (p, x, y) => {
      const V1 = p.via,
        at = v => {
          v = clamp(v);
          if (!V1) return p.t ? lerp(p.t[0], p.t[1], v) : v;
          if (v <= V1[0][0]) return V1[0][1];
          for (let i = 1; i < V1.length; i++)
            if (v <= V1[i][0]) return lerp(V1[i - 1][1], V1[i][1], (v - V1[i - 1][0]) / (V1[i][0] - V1[i - 1][0] || 1));
          return V1[V1.length - 1][1];
        };
      if (p.c) return at((hyp(x - p.c[0], y - p.c[1]) - p.c[2]) / (p.c[3] - p.c[2]));
      const [x0, y0, x1, y1] = p.l,
        dx = x1 - x0,
        dy = y1 - y0;
      return at(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
    };
    const strip = r => {
      const a = r.a,
        th = new Float32Array(G),
        ds = new Float32Array(G),
        hw = new Float32Array(N * 2),
        u = new Float32Array(N),
        f = new Float32Array(N);
      let pr = null,
        L = 0,
        mx = 0,
        my = 0,
        mw = 0,
        mt = 0;
      for (let i = 0; i < G; i++) {
        const dx = a[i * 4 + 4] - a[i * 4],
          dy = a[i * 4 + 5] - a[i * 4 + 1],
          l = hyp(dx, dy);
        let g = l > 1e-3 ? Math.atan2(dy, dx) : (pr ?? -PI / 2);
        if (pr !== null) g = pr + near(g - pr);
        th[i] = pr = g;
        ds[i] = l;
        L += l;
        f[i + 1] = L;
        mx += (a[i * 4] + dx / 2) * l;
        my += (a[i * 4 + 1] + dy / 2) * l;
        mt += g * l;
        mw += l;
      }
      for (let i = 0; i < N; i++) {
        const g = (th[Math.max(0, i - 1)] + th[Math.min(G - 1, i)]) / 2,
          c = cos(-g),
          n = sin(-g),
          hx = a[i * 4 + 2],
          hy = a[i * 4 + 3];
        hw[i * 2] = hx * c - hy * n;
        hw[i * 2 + 1] = hx * n + hy * c;
        f[i] /= L || 1;
        u[i] = r.u ? r.u[i] : r.p ? lightAt(r.p, a[i * 4], a[i * 4 + 1]) : 0.3;
      }
      return { th, ds, hw, u, f, L, mx: mx / mw, my: my / mw, mt: mt / mw };
    };
    const TURN = { film: 0, 'health-wellness': 0, literature: 0, 'fine-arts': 1 };
    const bend = (z, B, i, q, t, id, hang) => {
      const k = TURN[id] ?? Math.round((z.mt + PI / 2) / PI - 1e-3),
        tb = -PI / 2 + k * PI,
        down = sin(tb) > 0,
        L = lerp(1, B.l / (z.L || 1), q),
        a = new Float32Array(N * 4),
        u = new Float32Array(N),
        qs = smooth(q);
      let x = 0,
        y = 0,
        mx = 0,
        my = 0,
        mw = 0;
      for (let j = 0; j < N; j++) {
        const g0 = lerp(z.th[Math.max(0, j - 1)], tb, q),
          g1 = lerp(z.th[Math.min(G - 1, j)], tb, q),
          g = (g0 + g1) / 2,
          hx = lerp(z.hw[j * 2], 0, q),
          hy = lerp(z.hw[j * 2 + 1], B.w / 2, q),
          c = cos(g),
          n = sin(g),
          v = down === hang ? z.f[j] : 1 - z.f[j];
        a[j * 4] = x;
        a[j * 4 + 1] = y;
        a[j * 4 + 2] = hx * c - hy * n;
        a[j * 4 + 3] = hx * n + hy * c;
        u[j] = lerp(z.u[j], glow(v, i, t), qs);
        if (j < G) {
          const l = z.ds[j] * L,
            dx = cos(g1) * l,
            dy = sin(g1) * l;
          mx += (x + dx / 2) * l;
          my += (y + dy / 2) * l;
          mw += l;
          x += dx;
          y += dy;
        }
      }
      const ox = lerp(z.mx, B.x, q) - mx / mw,
        oy = lerp(z.my, B.y, q) - my / mw;
      for (let j = 0; j < N; j++) {
        a[j * 4] += ox;
        a[j * 4 + 1] += oy;
      }
      return { a, u };
    };
    const SAME = Array.from({ length: 12 }, (_, i) => i),
      byX = L => {
        const o = L.map((r, i) => {
            let x = 0,
              y = 0;
            for (let j = 0; j < N; j++) {
              x += r.a[j * 4];
              y += r.a[j * 4 + 1];
            }
            return [x / N, y / N, i];
          }).sort((a, b) => (Math.abs(a[0] - b[0]) > 2 ? a[0] - b[0] : a[1] - b[1])),
          m = [];
        o.forEach((q, b) => (m[q[2]] = b));
        return m;
      };
    const PLACE = {
      theatre: () => SAME.map(i => (i < 6 ? i : 17 - i)),
      dance: byX,
      sports: () => SAME.map(i => 11 - i),
      'fine-arts': () => SAME.map(i => 11 - i)
    };
    const plain = (s, r) => {
      if (r.u) return ride(s, r.a, r.u);
      s.lit(r.cut ? words(s, r.a, r.cut, 1) : soft(s, r.a), { r: 'long', ...r.p });
    };
    const BEND = (id, form) => ({
      strips(s, c) {
        const { W, h, hang, Q, ft, t } = c,
          hf = c.hf || h,
          L = (form || (() => R.get(id, ft, W, hf)))(c),
          B = row(W, h, hang),
          m = PLACE[id] ? PLACE[id](id === 'dance' ? R.get(id, c.f0, W, hf) : L) : SAME,
          M = Math.min(W, h),
          all = SAME.every(b => Q(b) < 0.0004);
        if (L.before) L.before(s, 1);
        if (L.before) s.flush();
        for (const i of L.ord || SAME) {
          const b = m[i],
            q = Q(b),
            r = L[i];
          if (q > 0.9995) continue;
          const g = L.gap || 0;
          if (q < 0.0004) {
            if (g) rim(s, r.a, g);
            plain(s, r);
            continue;
          }
          const z = bend(strip(r), B[b], b, q, t, id, hang),
            e = lerp(g, sin(PI * q) * M * 0.006, clamp(q * 5));
          if (e > 0.3) rim(s, z.a, e);
          const k = smooth((0.35 - q) / 0.35);
          ride(s, z.a, z.u, r.cut && k > 0 && straight(z.a) ? words(s, z.a, r.cut, k) : null);
          if (r.p && k > 0) s.lit(r.cut ? words(s, z.a, r.cut, k) : soft(s, z.a), { r: 'long', ...r.p, a: k });
        }
        if (L.after) {
          const k = c.near;
          if (k > 0.004) {
            s.flush();
            L.after(s, k);
          }
        }
        s.flush();
      }
    });

    /* ---- second way: the row closes like a fan. Into the clock, into a round dish */
    const fan = (s, c, E) => {
      const { W, h, hang, Q, t } = c,
        B = row(W, h, hang),
        P = B[1].x - B[0].x,
        yr = h * 0.37,
        out = [];
      for (let b = 0; b < 12; b++) {
        const q = Q(b);
        if (q > 0.9995) continue;
        const k = 1 - q,
          n = b - 5.5,
          ph = k * 30 * RAD * n,
          r1 = E.r1,
          pitch = lerp(P, (r1 * PI) / 6, k),
          mxx = lerp(W / 2, E.cx, k),
          my = hang ? lerp(yr, E.cy + r1, k) : lerp(h - yr, E.cy - r1, k),
          si = Math.abs(ph) < 1e-5 ? 1 : sin(ph) / ph,
          co = Math.abs(ph) < 1e-5 ? 0 : (1 - cos(ph)) / ph;
        let x = mxx + pitch * n * si,
          y = my + (hang ? -1 : 1) * pitch * n * co,
          dx = sin(ph),
          dy = (hang ? 1 : -1) * cos(ph);
        const piv = [lerp(W / 2, E.cx, k), lerp(hang ? yr : h - yr, E.cy, k)],
          ro = k * (E.rot || 0) * RAD,
          cr = cos(ro),
          sr = sin(ro),
          px = x - piv[0],
          py = y - piv[1];
        x = piv[0] + px * cr - py * sr;
        y = piv[1] + px * sr + py * cr;
        [dx, dy] = [dx * cr - dy * sr, dx * sr + dy * cr];
        const p = E.part(b),
          a = new Float32Array(N * 4),
          u = new Float32Array(N),
          off = (p.off || 0) * smooth(k);
        for (let j = 0; j < N; j++) {
          const f = j / G,
            [d, hw, lu, fb = f, wb = 1] = p.at(f),
            v = lerp(-yr + fb * B[b].l, d - r1, k) + off,
            w = lerp((B[b].w / 2) * wb, hw, k);
          a[j * 4] = x + dx * v;
          a[j * 4 + 1] = y + dy * v;
          a[j * 4 + 2] = -dy * w;
          a[j * 4 + 3] = dx * w;
          u[j] = lerp(glow(fb, b, t), lu, smooth(k));
        }
        out.push([b, k, { a, u }]);
      }
      const M = Math.min(W, h);
      for (const [, k, z] of out) {
        const e = sin(PI * k) * M * 0.005;
        if (e > 0.3) rim(s, z.a, e);
        ride(s, z.a, z.u);
      }
      if (E.white) {
        s.flush();
        for (const [, k, z] of out) {
          const w = smooth(seg(k, 0.5, 0.95));
          if (w > 0) s.flat(soft(s, z.a), '#ffffff', null, null, w);
        }
      }
      s.flush();
    };
    const clock = (cx, cy, r) => ({
      cx,
      cy,
      r1: r * 0.66,
      rot: 15,
      white: 1,
      part: b => {
        const k = (12 - b) % 12,
          l = V.LEN(k);
        return { at: f => [r * (1 - l + f * l), (r * V.TH) / 2, 0.4] };
      }
    });
    const DISH = [
        [0, 0.5],
        [0.16, 0.5],
        [0.4, 0.16],
        [0.62, 0.02],
        [0.8, 0.3],
        [0.9, 0.6],
        [1, 1]
      ].map(([q, v]) => [q, b2l(v)]),
      dishAt = v => {
        for (let i = 1; i < DISH.length; i++)
          if (v <= DISH[i][0])
            return lerp(DISH[i - 1][1], DISH[i][1], (v - DISH[i - 1][0]) / (DISH[i][0] - DISH[i - 1][0]));
        return DISH[DISH.length - 1][1];
      };
    const dish = {
      strips(s, c) {
        const { W, h, t } = c,
          M = Math.min(W, h),
          rr = M * (h > W ? 0.425 : 0.41),
          g = M * 0.012,
          T = Math.max(0, c.alive - 0.25) / c.beat,
          k = Math.floor(T),
          e = V.ease.spring(wrap(T, 1) * 1.15),
          d0 = g / 2 / sin(15 * RAD),
          dm = rr * cos(15 * RAD),
          tn = Math.tan(15 * RAD);
        fan(s, c, {
          cx: W / 2,
          cy: h / 2,
          r1: rr * 0.55,
          rot: 0,
          part: b => {
            const i = wrap(b + 6 - k, 12),
              slot = wrap(i + k, 12),
              up = slot === 6 ? 0 : 0,
              n = b,
              on = wrap(k, 12),
              S0 = c.hang ? 11 - n : (n + 6) % 12,
              now = S0 === on ? e : S0 === wrap(on - 1, 12) && T >= 0 ? 1 - e : 0;
            return {
              off: (k === 0 && S0 === 11 ? 0 : now) * M * 0.055,
              at: f => {
                const d = f < 0.72 ? lerp(d0, dm, f / 0.72) : dm + (rr - dm) * sin((((f - 0.72) / 0.28) * PI) / 2),
                  hw = f < 0.72 ? (d - d0) * tn : Math.max(0, Math.sqrt(Math.max(0, rr * rr - d * d)) - g / 2);
                return [
                  d,
                  hw,
                  dishAt(d / rr),
                  Math.min(1, f / 0.72),
                  f < 0.72 ? 1 : clamp(hw / (rr * sin(15 * RAD) - g / 2))
                ];
              }
            };
          }
        });
      }
    };

    /* ---- third way: the bars walk back into a room and become its columns; then the light comes on */
    const hall = {
      under(s, c) {
        const { W, h, ft } = c,
          k = c.gone ? c.near : seg(c.p, 0.26, 0.92),
          q = V.HALL;
        if (k < 0.004) return;
        const e = smooth(k);
        F['art-installations'](s, W, h, ft, {
          hall: { base: lerp(0.1, q.base, e), wall: lerp(0.02, q.wall, e), sun: q.sun * lerp(0.12, 1, e) }
        });
        s.flush();
      },
      strips(s, c) {
        const { W, h, hang, Q, ft, t } = c,
          B = row(W, h, hang),
          A = V.hallAt(W, h, ft, V.HALL),
          X = (x, z) => A.cx + (x - A.cx) * A.sc(z),
          Y = (y, z) => A.cy + (y - A.cy) * A.sc(z),
          P = A.L.map((l, j) => ({ e: l[2], d: j >> 1, x: l[0], z: l[1] - A.hw }))
            .map(p => ({
              b: p.e < 0 ? p.d : 11 - p.d,
              z: p.z,
              x0: X(p.x - A.hw, p.z),
              x1: X(p.x + A.hw, p.z),
              y0: Y(0, p.z),
              y1: Y(h, p.z)
            }))
            .sort((a, b) => b.z - a.z);
        for (const p of P) {
          const q = Q(p.b),
            b = B[p.b];
          if (q > 0.9995 || q < 0.0004) continue;
          const x0 = lerp(p.x0, b.x0, q),
            x1 = lerp(p.x1, b.x1, q),
            y0 = lerp(p.y0, b.y0, q),
            y1 = lerp(p.y1, b.y1, q),
            n = smooth(seg(1 - q, 0.62, 1));
          s.lit(S.rect(x0 - W * 0.0025, y0, x1 - x0 + W * 0.005, y1 - y0), { r: 'long', t: [0.5, 0.5], s: 0 });
          s.lit(S.rect(x0, y0, x1 - x0, y1 - y0), {
            r: 'long',
            l: hang ? [0, y0, 0, y1] : [0, y1, 0, y0],
            via: ONRAMP.map(f => [f, lerp(glow(f, p.b, t), 0.985, n)])
          });
        }
        s.flush();
      }
    };

    /* ---- fourth way: the curtain. The bars grow down to the floor, then the folds open on the light */
    /* the sun behind it comes up from under the floor and goes down again: it never appears at once */
    const curtain = BEND('theatre', c => {
      const op = clamp(c.near),
        hf = c.hf || c.h,
        L = R.form.theatre(c.W, hf, 0.1 + 1.9 * op);
      L.before = s => {
        const r = Math.min(c.W * 0.31, hf * 0.31),
          cy = lerp(Math.max(hf, c.h) + r * 1.03, hf * 0.655, V.io5(op));
        if (op > 0.001) s.lit(S.disc(c.W / 2, cy, r), { l: [0, cy - r, 0, cy + r], t: [0, 1] });
      };
      return L;
    });

    /* ---- fifth way: the bars are cut. m bars make one column; the column falls into frames, tiles or threads */
    const SKY = [
        [0, 0.72, 1],
        [4, 0.55, 1],
        [5.5, 0.24, 0.84],
        [7, 0.06, 0.6],
        [9, 0.02, 0.5],
        [12, 0, 0.3],
        [14, 0, 0.3],
        [16, 0, 0.42],
        [18, 0, 0.6],
        [19.5, 0, 0.82],
        [21, 0.04, 1],
        [22.5, 0.3, 1],
        [24, 0.72, 1]
      ],
      skyOf = h => {
        h = wrap(h, 24);
        let j = 0;
        while (h > SKY[j + 1][0]) j++;
        const A = SKY[j],
          B = SKY[j + 1],
          q = (h - A[0]) / (B[0] - A[0]);
        return [lerp(A[1], B[1], q), lerp(A[2], B[2], q)];
      };
    const column = (c, C) => {
      const { W, h, hang, Q } = c,
        B = row(W, h, hang),
        g = W * 0.0075,
        m = 12 / C,
        cw = (W - g * (C - 1)) / C;
      return Array.from({ length: C }, (_, k) => {
        const L = Array.from({ length: m }, (_, i) => ({ b: k * m + i, i, q: Q(k * m + i) })),
          q = Math.max(...L.map(l => l.q));
        return { k, X: k * (cw + g), cw, g, m, L, q, B };
      });
    };
    const whole = (s, c, K, fresh) => {
      const { h, hang, t } = c;
      for (const l of K.L) {
        if (l.q > 0.9995) continue;
        const b = K.B[l.b],
          a = smooth(seg(l.q, 0.36, 1)),
          sw = K.cw / K.m,
          x0 = lerp(K.X + l.i * sw - (l.i ? 0.6 : 0), b.x0, a),
          x1 = lerp(K.X + (l.i + 1) * sw + (l.i < K.m - 1 ? 0.6 : 0), b.x1, a);
        bar(s, x0, x1, lerp(0, b.y0, a), lerp(h, b.y1, a), hang, lerp(K.k * K.m + (K.m - 1) / 2, l.b, a), t);
      }
    };
    const frames = {
      strips(s, c) {
        const { W, h, hang, t, ft } = c,
          [C, Rw] = W / h > 1.9 ? [12, 3] : [6, 6];
        for (const K of column(c, C)) {
          if (K.q > 0.36) {
            whole(s, c, K);
            continue;
          }
          const k = smooth(seg(0.36 - K.q, 0, 0.36)),
            fh = (h - K.g * (Rw - 1)) / Rw,
            id = K.k * K.m + (K.m - 1) / 2;
          for (let r = 0; r < Rw; r++) {
            const e = smooth(clamp(k * 1.5 - (r / Rw) * 0.5)),
              y = r * (fh + K.g),
              y0 = r ? y - (K.g / 2) * (1 - e) : 0,
              y1 = r < Rw - 1 ? y + fh + (K.g / 2) * (1 - e) : h,
              hr = ((r * C + K.k) * 24) / (C * Rw) + 5 + ft * 1.1,
              [a, b] = skyOf(hr),
              hh = wrap(hr, 24);
            s.lit(S.rect(K.X, y0, K.cw, y1 - y0 + (e < 0.02 && r < Rw - 1 ? 0.8 : 0)), {
              r: 'long',
              l: [0, y1, 0, y0],
              via: [0, 0.25, 0.5, 0.75, 1].map(v => [
                v,
                lerp(barAt(lerp(y1, y0, v), 0, h, hang, id, t), lerp(a, b, v), e)
              ])
            });
            const up = sin(((hh - 5) / 16.2) * PI),
              day = hh > 5 && hh < 21.2,
              cy = day ? y + fh * (1.12 - up * 0.72) : y + fh * (1.12 - sin((wrap(hh - 21.2, 24) / 7.8) * PI) * 0.72),
              rad = Math.min(K.cw, fh) * 0.335 * smooth(seg(e, 0.25, 1));
            if (rad > 0.5) {
              const d = V.over(K.X + K.cw / 2, cy, rad, y + fh);
              if (d) s.lit(d, { r: 'long', l: [0, cy - rad, 0, cy + rad], t: day ? [a, b] : [0.42, 0.95] });
            }
          }
        }
        s.flush();
      }
    };
    /* tiles: a square loses one corner, then every piece turns by one quarter */
    const TURN4 = V.bez1(0.5, 0, 0.1, 1),
      tiles = {
        strips(s, c) {
          const { W, h, hang, t } = c,
            r = W / (c.hf || h),
            [C, Rw] = r > 1.9 ? [12, 5] : r > 1.15 ? [4, 3] : [6, r < 0.82 ? 8 : 6];
          for (const K of column(c, C)) {
            if (K.q > 0.36) {
              whole(s, c, K);
              continue;
            }
            const k = smooth(seg(0.36 - K.q, 0, 0.36)),
              fh = (h - K.g * (Rw - 1)) / Rw,
              id = K.k * K.m + (K.m - 1) / 2;
            for (let j = 0; j < Rw; j++) {
              const e = smooth(clamp(k * 1.5 - (j / Rw) * 0.5)),
                i = K.k,
                y = j * (fh + K.g),
                y0 = j ? y - (K.g / 2) * (1 - e) : 0,
                y1 = j < Rw - 1 ? y + fh + (K.g / 2) * (1 - e) : h;
              if (e < 0.02) {
                bar(s, K.X, K.X + K.cw, 0, h, hang, id, t);
                break;
              }
              const n0 = [
                  [2, 3],
                  [1, 0]
                ][j % 2][i % 2],
                T = (Math.max(0, c.alive) / c.beat) * 0.52 - (i / C + j / Rw) * 0.42,
                n = Math.floor(T),
                tu = n0 + (T > 0 ? n + TURN4(seg(T - n, 0.08, 0.62)) : 0),
                an = (tu * PI) / 2,
                cs = cos(an),
                sn = sin(an),
                ax = 1 / (Math.abs(cs) + Math.abs(sn)),
                kx = (K.cw / 2) * ax,
                ky = ((y1 - y0) / 2) * ax,
                ro = 2 * e,
                cx = K.X + K.cw / 2,
                cy = (y0 + y1) / 2,
                P = pen(s),
                at = (x, y) => [cx + kx * (cs * x - sn * y), cy + ky * (sn * x + cs * y)],
                q = 0.5523,
                A = at(-1, -1),
                B = at(1, -1),
                D1 = at(1, 1 - ro),
                D2 = at(1, 1 - ro + ro * q),
                D3 = at(1 - ro + ro * q, 1),
                D4 = at(1 - ro, 1),
                E1 = at(-1, 1);
              P.M(...A);
              P.L(...B);
              P.L(...D1);
              P.C(...D2, ...D3, ...D4);
              P.L(...E1);
              P.Z();
              const d = P.end();
              if (e < 0.999)
                s.lit(d, {
                  r: 'long',
                  l: [0, y1, 0, y0],
                  via: [0, 0.25, 0.5, 0.75, 1].map(v => [v, barAt(lerp(y1, y0, v), 0, h, hang, id, t)])
                });
              const l0 = at(-1, -1),
                l1 = at(0.44, 0.44),
                odd = (i + j) % 2;
              s.lit(d, {
                r: 'long',
                l: [...l0, ...l1],
                via: [0, 0.3, 0.5, 0.6, 0.8, 1]
                  .map(v => [v, b2l(odd ? 1 - v : v)])
                  .map((v, z, Z) =>
                    odd ? [[0, 0.2, 0.4, 0.5, 0.7, 1][z], b2l(1 - [0, 0.2, 0.4, 0.5, 0.7, 1][z])] : v
                  ),
                a: e
              });
            }
          }
          s.flush();
        }
      };
    /* threads: six down, then six shoot across, over and under */
    const weave = {
      strips(s, c) {
        const { W, h, hang, t, ft, Q } = c,
          KK = column(c, 6),
          g = W * 0.0075,
          py = (h + g) / 6,
          ge = Math.min(W, h) * 0.007,
          Tx = (KK[0].cw + g) * 0.8,
          Ty = py * 0.8,
          f = (x, i, d) => b2l(tri(x * 1.15 + i * 0.31 - d * ft * 0.22 + 8)),
          X = [];
        for (const K of KK) {
          if (K.q > 0.36) {
            whole(s, c, K);
            X.push(null);
            continue;
          }
          const k = smooth(seg(0.36 - K.q, 0, 0.36)),
            x = K.X + K.cw / 2,
            w = lerp(K.cw, Tx, k),
            id = K.k * 2 + 0.5;
          X.push([x, w]);
          s.lit(S.rect(x - w / 2, 0, w, h), {
            r: 'long',
            l: [0, 0, 0, h],
            via: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(v => [
              v,
              lerp(barAt(v * h, 0, h, hang, id, t), f(v, K.k, K.k & 1 ? 1 : -1), k)
            ])
          });
        }
        for (let r = 0; r < 6; r++) {
          const e = TURN4(seg(1 - Q(r * 2 + (r & 1)), 0.7, 1));
          if (e < 0.002) continue;
          const y = r * py + (py - g) / 2,
            left = !(r & 1),
            x0 = left ? 0 : W - W * e,
            x1 = left ? W * e : W,
            P = {
              r: 'long',
              l: [0, 0, W, 0],
              via: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(v => [v, f(v + 0.5, r, r & 1 ? 1 : -1)])
            };
          let a = x0;
          const put = (p, q) => {
            p = Math.max(p, x0);
            q = Math.min(q, x1);
            if (q - p > 0.2) s.lit(S.rect(p, y - Ty / 2, q - p, Ty), P);
          };
          X.forEach((v, k) => {
            if (!v) return;
            const [x, w] = v;
            if ((r + k) & 1) {
              put(a, x - w / 2 - ge);
              a = Math.max(a, x + w / 2 + ge);
            } else {
              const p = Math.max(x - w / 2 - 0.5, x0 - ge),
                q = Math.min(x + w / 2 + 0.5, x1 + ge);
              if (q > p) s.lit(S.rect(p, y - Ty / 2 - ge, q - p, Ty + 2 * ge), { r: 'long', t: [0.5, 0.5], s: 0 });
            }
          });
          put(a, x1);
        }
        s.flush();
      }
    };

    const WAY = {
      photography: frames,
      'art-installations': hall,
      theatre: curtain,
      'creative-workshops': tiles,
      fashion: weave,
      'culinary-arts': dish
    };
    for (const d of V.DISC) if (!WAY[d.id]) WAY[d.id] = BEND(d.id);
    /* the moment at which each figure shows itself best */
    const T0 = {
      photography: 1.6,
      'fine-arts': 1.1,
      'art-installations': 6.4,
      music: 1.5,
      dance: 0.9,
      fashion: 0.8,
      literature: 1.4,
      'culinary-arts': 0,
      film: 1,
      theatre: 2.2,
      'creative-workshops': 0,
      sports: 1.1,
      'health-wellness': 1.4
    };
    const WHOLE = { literature: 1, film: 1, 'health-wellness': 1 };
    const HANG = [1, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1];

    /* ---- the window of the disciplines ----
   One figure stands. When another one is asked for, the twelve parts leave from left to right into the row, and the row opens on the new one.
   By itself this takes its second. When the scroll leads (q.k: how far the next one has come over the one that is there), it goes exactly as far as the finger, forwards and backwards. The fourteenth place is the clock: it is free ---- */
    const IDS = V.DISC.map(d => d.id),
      OUT = 0.5,
      IN = 0.7,
      LAP = 0.18,
      RATE = 0.62,
      BEAT = 1.8,
      NEW = OUT - LAP,
      ALL = OUT + IN - LAP;
    V.stand = i => ({ at: i, to: i, next: i, t0: 0, st: -9, k: undefined, born: {}, left: 0, was: i });
    /* the scroll takes over a figure that stands, and lets go of it again: then the change that has begun goes on by itself from where it is */
    V.standLed = q => {
      q.born = { [q.at]: q.st };
      q.k = 0;
    };
    V.standFree = (q, now) => {
      if (q.k === undefined) return;
      q.st = q.born[q.at] ?? now - IN;
      q.t0 = q.k > 0 ? now - q.k * ALL : 0;
      q.k = undefined;
    };
    V.standing = (s, q, W, H, now, calm) => {
      const R0 = Math.min(W, H) * 0.36,
        C = clock(W / 2, H / 2, R0),
        led = q.k !== undefined;
      let u = 0;
      if (led) {
        /* every figure keeps the moment at which it was first seen, so it goes on moving where it was */
        u = q.k * ALL;
        q.born[q.at] ??= now - IN;
        if (u > NEW) q.born[q.next] ??= now;
        if (!u || q.was !== q.at) q.left = now;
        q.was = q.at;
      } else {
        if (calm) q.at = q.next = q.to;
        if (!q.t0 && q.to !== q.at) {
          q.t0 = now;
          q.next = q.to;
        }
        u = q.t0 ? now - q.t0 : 0;
        if (q.t0 && u < NEW) q.next = q.to;
        if (q.t0 && u >= ALL) {
          q.at = q.next;
          q.st = q.t0 + NEW;
          q.t0 = 0;
          u = 0;
          if (q.to !== q.at) {
            q.t0 = now;
            q.next = q.to;
          }
        }
      }
      const go = led ? u > 0 : !!q.t0,
        stA = led ? q.born[q.at] : q.st,
        stE = led ? q.born[q.next] : q.t0 + NEW,
        hang = !!HANG[q.next],
        idA = IDS[q.at],
        idB = IDS[q.next],
        D1 = OUT - Math.max(LAP, OUT * 0.24),
        S1 = OUT - D1,
        S2 = Math.max(LAP, IN * 0.22),
        D2 = IN - S2,
        so = WHOLE[idA] ? 0.3 : 1,
        si = WHOLE[idB] ? 0.3 : 1;
      const Qo = b => (go ? LEAVE((u - (S1 * so * b) / 11) / D1) : 0),
        Qi = b => (go ? 1 - OPEN((u - NEW - S2 * (1 - si) - (S2 * si * b) / 11) / D2) : 1),
        B = row(W, H, hang);
      const ctx = (id, Q, near, st, gone) => {
        const age = now - st;
        return {
          id,
          W,
          h: H,
          hang,
          Q,
          near,
          t: now,
          ft: T0[id] + (age - IN * 0.6) * RATE,
          f0: T0[id] + ((gone && go ? (led ? q.left : q.t0) - st : 0) - IN * 0.6) * RATE,
          alive: age - IN * 0.82,
          beat: BEAT,
          p: clamp((led && !gone ? u - NEW : age) / IN),
          gone
        };
      };
      const A = u < OUT && idA ? ctx(idA, Qo, go ? 1 - smooth(seg(u, 0, OUT * 0.62)) : 1, stA, true) : null,
        E = go && u > NEW && idB ? ctx(idB, Qi, smooth(seg(u, NEW + IN * 0.42, ALL)), stE, false) : null;
      if (u < OUT && !idA) fan(s, { W, h: H, hang, Q: Qo, t: now }, C);
      if (A && WAY[idA].under) WAY[idA].under(s, A);
      if (E && WAY[idB].under) WAY[idB].under(s, E);
      if (go) {
        for (let b = 0; b < 12; b++)
          if (Qo(b) > 0.9995 && Qi(b) > 0.9995) bar(s, B[b].x0, B[b].x1, B[b].y0, B[b].y1, hang, b, now);
        s.flush();
      }
      if (A) WAY[idA].strips(s, A);
      if (E) WAY[idB].strips(s, E);
      if (go && u > NEW && !idB) fan(s, { W, h: H, hang, Q: Qi, t: now }, C);
      s.flush();
      return go;
    };
  }
);
;window.VACV&&VACV('282103',document.currentScript);
