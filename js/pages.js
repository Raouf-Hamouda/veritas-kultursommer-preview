/* What the inner pages show: the programme line by line, one event, who plays.
   The same lights, words and figures as on the first page. Every word stands in the page, the drawing only carries the light. */
VAC.part(
  'pages',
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
      F = window.FESTIVAL,
      X = V.site,
      SC = V.SC,
      { S, clamp, lerp, seg } = V,
      K = '#000000',
      W0 = '#ffffff';
    const {
        $,
        $$,
        two,
        esc,
        T,
        to,
        now,
        calm,
        phone,
        mar,
        all,
        today,
        gone,
        hour,
        pname,
        date,
        wday,
        dnum,
        PAGE,
        sign,
        hint,
        slug,
        asked,
        until,
        actOf,
        pic,
        put
      } = X,
      io = X.smooth,
      { FX, FY, since, cost, soon, away } = SC;
    const act = q => (q.e.acts?.[q.day] ? F.artists[q.e.acts[q.day]] : null),
      ev = q => to('event', q.e.id, q.day),
      buy = q => to('tickets', q.e.id, q.day, 'reserve');

    /* ==== a list of events. Beside every line stands a piece of the light of its hour. The line one points at opens: its light runs across the whole page, and the letters it passes change their ink ====
   The lights are the twelve of the festival. In a line as wide as a page they stand a little further to the right, so that the name on the left can be read */
    const LINES = new Map(),
      RL = {};
    let nth = 0;
    const M = V.MIX,
      LP = V.LAMP,
      PI = Math.PI,
      sin = Math.sin,
      hypot = Math.hypot;
    const wideOf = (l, dx = 0, cap = 2.6) => ({
      r: l.r,
      q: 96,
      f: t => {
        const g = l.f(t);
        return V.moved((x, y, as) => g(x - dx, y, Math.min(as, cap)), g, dx, cap);
      }
    });
    /* on a phone the light of the evening stands in the free corner under the hour and never lies behind the words. Its measure is the column, however wide the line has become */
    const CORNER = {
        6: () => ({ r: M.rose, q: 128, f: t => LP.dusk(t, { x: 0.5, y: 0.73, r: 0.185, f: 0.52 }) }),
        7: e => {
          const q = { x: 0.54, w: lerp(0.4, 0.19, e), y0: lerp(0.4, 0.46, e), y1: lerp(0.98, 0.84, e), lean: 0.1 };
          return { r: M.signature, q: 144, f: t => LP.door(t, q), on: (s, b, r, t) => V.doorOn(s, b, r, t, q) };
        },
        8: () => ({
          r: M.signature,
          q: 128,
          f: t => (x, y, as) => {
            const px = (x + 0.3) * as,
              dy = y - 0.805,
              d = hypot(px, dy);
            return clamp(
              Math.exp(-Math.pow(Math.abs(Math.atan2(dy, px) - 0.02 * sin(t * 0.5)) / 0.36, 2.4)) *
                (d < 0.5 ? lerp(1.12, 0.72, d / 0.5) : lerp(0.72, 0, clamp((d - 0.5) / 0.6)))
            );
          }
        }),
        9: () => ({ r: M.signature, q: 128, f: t => LP.horizon(t, { y: 0.8, r: 0.42, up: 0.36 }) }),
        10: () => ({ ...V.LIT12[10], k: t => [0.52, 0.66, -PI / 2 - 0.52 + 0.05 * sin(t * 0.4)] }),
        11: () => ({ r: M.last, q: 128, f: t => LP.horizon(t, { y: 0.93, r: 0.5, up: 0.52 }) })
      },
      SY = { 6: 0.73, 7: 0.72, 8: 0.85, 9: 0.86, 10: 0.34, 11: 0.88 };
    const corner = (L, i, e, edge) => {
      const l = CORNER[i](e),
        u = edge / L.col,
        a0 = L.col / L.v;
      return l.k
        ? {
            ...l,
            k: t => {
              const [x, y, c] = l.k(t);
              return [x / u, y, c];
            }
          }
        : {
            ...l,
            f: t => {
              const g = l.f(t);
              return (x, y) => g(x * u, y, a0);
            },
            on: l.on && ((s, b, r, t) => l.on(s, [b[0], b[1], L.col, b[3]], r, t))
          };
    };
    /* the flat lines of the box office carry the evening in their own measure: x along the column or the line, v from the top (-.5) to the foot (.5). At rest the hour can be read, lit the whole line can be read */
    /* Each is worked out column by column: what depends on x alone once for the column, then a few steps for every point under it. The powers are read from a table */
    const table = (f, z, n = 4096) => {
      const T = Float64Array.from({ length: n + 2 }, (_, i) => f((i * z) / n)),
        k = n / z;
      return u => {
        const q = u * k;
        if (!(q > 0)) return T[0];
        if (q >= n) return T[n];
        const i = q | 0;
        return T[i] + (T[i + 1] - T[i]) * (q - i);
      };
    };
    const BELL = table(u => Math.exp(-Math.pow(u, 2.4)), 4),
      P75 = table(u => Math.pow(u, 0.75), 1),
      P62 = table(u => Math.pow(u, 0.62), 1),
      P14 = table(u => Math.pow(u, 1.4), 1),
      P17 = table(u => Math.pow(u, 1.7), 1),
      sq = x => x * x,
      same = c => () => c;
    const bell = (c, h, m) => v => clamp(BELL(Math.abs(v - c) / h) * m),
      rise = (D, k) => v => {
        const d = D - v;
        return d < 0 ? 1 : clamp(1 - d / k);
      },
      slope =
        (p, q, hi = 1) =>
        v =>
          clamp(p + q * v, 0, hi);
    const FLAT = {
      6: {
        r: M.rose,
        a: x => {
          const X = sq((x - 0.74) * 2.9);
          return v => {
            const d = Math.sqrt(X + sq(v - 0.5));
            return d < 0.72 ? 1 - 0.16 * sq(d / 0.72) : clamp(0.8 - P75((d - 0.72) / 2.4) * 0.6);
          };
        },
        b: (x, t, k) => {
          const X = sq((x - 0.8) * k);
          return v => {
            const d = Math.sqrt(X + sq(v - 0.62));
            return d < 1.55 ? 1 - 0.16 * sq(d / 1.55) : clamp(0.8 - P62((d - 1.55) / 14) * 0.36, 0.44, 1);
          };
        }
      },
      7: {
        r: M.signature,
        a: x => {
          const d = Math.abs(x - 0.865) - 0.062;
          return same(d < 0 ? 1 : clamp(0.8 - Math.pow(d / 0.52, 0.55) * 0.92));
        },
        b: (x, t, k, on) => {
          if (on)
            return same(
              lerp(
                clamp(0.8 - Math.pow((Math.max(0, 0.9 - x) * k) / 13, 0.62) * 0.27),
                1,
                io(clamp((x - 0.74) / 0.13)) * (1 - io(clamp((x - 0.955) / 0.05)))
              )
            );
          const d = Math.max((k < 8 ? 0.76 : 0.795) - x, x - 0.972) * k;
          return same(d < 0 ? 1 : clamp(0.82 - Math.pow(d / 13, 0.62) * 0.27));
        }
      },
      8: {
        r: M.signature,
        a: (x, t, small) => {
          const p = Math.max(0, 1.04 - x);
          return bell((small ? -0.1 : 0.02) + 0.03 * sin(t * 0.5), 0.2 + p * 1.7, lerp(1.06, 0.66, clamp(p / 0.74)));
        },
        b: (x, t) => {
          const p = Math.max(0, 1.03 - x);
          return bell(0.02 + 0.03 * sin(t * 0.5), 0.2 + p * 3.1, lerp(1.06, 0.6, clamp(Math.pow(p / 0.95, 0.7))));
        }
      },
      9: {
        r: M.signature,
        a: (x, t) => rise(0.36 + 0.02 * sin(t * 0.7) + sq((x - 0.66) / 0.5) * 0.34, 1.95),
        b: (x, t) => rise(0.3 + 0.03 * sin(t * 0.7) + sq((x - 0.64) / 0.5) * 1.05, 4.1)
      },
      10: {
        r: M.dawn,
        a: (x, t) => {
          const h = 0.86 + 0.012 * sin(t * 0.4) - x;
          return v => {
            const z = h - v * 0.13;
            return z <= 0 ? 0.1 : lerp(0.1, 0.62 + 0.38 * P14(1 - z / 0.84), clamp(z / 0.022));
          };
        },
        b: (x, t, k, on) => {
          if (on) return same(0.6 + 0.36 * Math.pow(clamp(1 - (1 - x) / 0.9), 1.5));
          const h = (k < 8 ? 0.775 : 0.866) + 0.002 * sin(t * 0.4) - x,
            g = 0.4 / k;
          return v => {
            const z = h - v * g;
            return z <= 0 ? 0.1 : lerp(0.1, 0.6 + 0.4 * P17(1 - z / 0.9), clamp((z * k) / 0.07));
          };
        }
      },
      11: {
        r: M.last,
        a: x => {
          const E = 0.52 * Math.exp(-sq((x - 0.6) / 0.7));
          return slope(0.4 + 0.5 * E, E);
        },
        b: (x, t, k, on) => {
          if (on) return slope(0.4 + 0.5 * Math.pow(clamp(x), 2.2), 0.1);
          const E = 0.44 * Math.exp(-sq((x - 0.7) / 0.34));
          return slope(0.4 + 0.62 * E, E, 0.76);
        }
      }
    };
    const flatOne = (L, i) => L.flat && FLAT[i],
      high = (L, i) => (flatOne(L, i) ? L.c : L.v),
      flatLamp = (L, i, e, edge) => {
        const F0 = FLAT[i],
          k = L.W / L.c;
        return {
          r: F0.r,
          q: lerp(120, 420, e) | 0,
          f: t =>
            V.byColumn(x => {
              const p = x * edge;
              if (e <= 0) return F0.a(p / L.col, t, L.small);
              if (e >= 1) return F0.b(p / L.W, t, k, !!L.flood);
              const A = F0.a(Math.min(1, p / L.col), t, L.small),
                B = F0.b(p / L.W, t, k, !!L.flood);
              return v => {
                const a = A(v);
                return a + (B(v) - a) * e;
              };
            })
        };
      };
    const lineLamp = (L, i, e, edge) =>
        flatOne(L, i) ? flatLamp(L, i, e, edge) : L.small && CORNER[i] ? corner(L, i, e, edge) : lampFor(i, e, L.dx),
      lineY = (L, i) => (flatOne(L, i) ? 0.5 : L.small ? (SY[i] ?? FY[i]) : FY[i]);
    const lampFor = (i, e, dx = 0.7) => {
      switch (i) {
        case 0:
          return {
            r: V.LIT12[0].r,
            q: 160,
            f: t => LP.river(t, { x: lerp(0.7, 0.715, e), y: lerp(0.56, 0.54, e), r: lerp(1, 1.9, e) })
          };
        case 1:
          return {
            r: V.LIT12[1].r,
            q: 96,
            f: t => LP.sun(t, { x: lerp(0.9, 0.8, e), y: lerp(-0.1, -0.34, e), r: lerp(1.55, 3.1, e), p: 0.92 })
          };
        case 2:
          return {
            r: V.LIT12[2].r,
            q: lerp(144, 420, e) | 0,
            f: t =>
              LP.panes(t, {
                x: lerp(0.5, 0.585, e),
                y: lerp(0.25, 0.13, e),
                w: lerp(0.3, 0.135, e),
                h: lerp(0.5, 0.74, e),
                sk: 0.42
              })
          };
        case 6:
          return {
            r: V.LIT12[6].r,
            q: 200,
            f: t =>
              LP.dusk(t, {
                x: lerp(0.7, 0.665, e),
                y: lerp(0.72, 0.575, e),
                r: lerp(0.27, 0.36, e),
                f: lerp(0.92, 2.3, e)
              })
          };
        case 7:
          return SC.door({
            x: lerp(0.8, dx, e),
            w: lerp(0.115, 0.024, e),
            y0: lerp(0.2, 0.14, e),
            y1: lerp(0.72, 0.74, e),
            lean: lerp(0.05, 0.012, e)
          });
        case 8: {
          const beam = e => ({
            r: M.signature,
            q: 160,
            f: t => {
              const g = V.sayLight(
                (x, y, as) => {
                  const a = Math.min(as, 2.2),
                    px = (1.03 - x) * a,
                    d =
                      Math.abs(y - lerp(0.215, 0.3, e) - 0.03 * e * px) /
                      Math.max(0.02, px * lerp(0.42, 0.25, e) + 0.045);
                  return clamp(Math.exp(-Math.pow(d, 2.4)) * lerp(1.05, 0.26, clamp(px / 1.7)));
                },
                12,
                () => [lerp(0.215, 0.3, e), 0.03 * e, lerp(0.42, 0.25, e)]
              );
              g.cap = 2.2;
              return g;
            }
          });
          return e <= 0 ? (RL.b0 ||= beam(0)) : e >= 1 ? (RL[8] ||= beam(1)) : beam(e);
        }
        case 10:
          return {
            ...V.LIT12[10],
            k: t => [lerp(0.6, 0.755, e), lerp(0.56, 0.44, e), lerp(0.66, 0.07, e) + 0.035 * sin(t * 0.4)]
          };
        default:
          return (RL[i] ||= wideOf(V.LIT12[i], { 4: 0.14, 9: 0.4, 11: 0.34 }[i] || 0, { 9: 3.3, 11: 2.8 }[i] || 2.6));
      }
    };
    V.piece('site.lines', {
      fluid: true,
      w: 1600,
      h: 600,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const L = LINES.get(o.list),
          W = s.w,
          H = s.h;
        s.ground(L?.paper || K);
        if (!L || !L.o) return;
        L.t1 = t;
        const n = L.E.length,
          q = now(),
          dt = Math.min(0.06, q - L.last);
        L.last = q;
        let moving = false;
        for (let i = 0; i < n; i++) {
          const g = L.all || i === L.open ? 1 : 0;
          if (calm) L.w[i] = g;
          else if (V.glide(L.w, i, g, dt, V.rolls() ? 0.24 : 0.17)) moving = true;
        }
        const P = plan(L, Math.max(1, s.px || 1));
        P.forEach(([a, h, e, edge], i) => {
          const l = L.E[i].l,
            H1 = high(L, l),
            y = clamp(a + h / 2 - lineY(L, l) * H1, a + h - H1, a);
          const R = cut(s, a, h, edge);
          V.maskClip(s, R, () => V.shed(s, [0, y, edge, H1], lineLamp(L, l, e, edge), t * 0.7 + i * 1.7));
          if (L.E[i].over) s.flat(R, L.paper || K, null, null, L.paper === W0 ? 0.62 : 0.5);
        });
        s.flush();
        place(L, P);
        if (V.onto) V.onto._fps = moving ? 60 : 24;
      }
    });
    /* the light of a line is cut on whole points of the picture, wherever the line stands: no seam between two of them, and all of them can be drawn in one go */
    const cut = (s, a, h, edge) => {
      const px = s.px || 1,
        py = s.py || px,
        y0 = Math.round(a * py) / py;
      return S.rect(0, y0, Math.round(edge * px) / px, Math.round((a + h) * py) / py - y0);
    };
    /* where every line stands: how open it is decides how high it is and how far its light reaches. Together they are always as high as the list */
    const plan = (L, px = 1) => {
      const on = v => Math.round(v * px) / px,
        sum = L.w.reduce((a, b) => a + b, 0) || 1;
      let at = 0;
      return L.w.map((w, i) => {
        const h0 = L.c + ((L.o - L.c) * w) / Math.max(1, sum),
          a = on(at),
          b = i === L.w.length - 1 ? L.H : on(at + h0);
        at += h0;
        const e = io(clamp(w * 1.12));
        return [a, b - a, e, on(lerp(L.col, L.W, e))];
      });
    };
    const place = (L, P) =>
      P.forEach(([a, h, e, edge], i) => {
        const li = L.els[i],
          c = `${a.toFixed(1)},${h.toFixed(1)},${edge.toFixed(1)}`;
        if (li._c === c) return;
        li._c = c;
        const g = L.G[i],
          k = L.o > L.c ? clamp((h - L.c) / (L.o - L.c)) : 0,
          z = lerp(g.s, 1, k),
          y = lerp(L.yc, L.yo, k);
        li.style.transform = `translateY(${a}px)`;
        li.style.height = h + 'px';
        li.style.setProperty('--e', edge + 'px');
        if (!L.flat && !L.small) {
          const st = li.style;
          st.setProperty('--k', k.toFixed(3));
          st.setProperty('--by', (lerp(L.c / 2, L.o - L.pad - 30, k) - 30).toFixed(1) + 'px');
          st.setProperty('--pr', lerp(92, g.wt + 64 + L.gp, k).toFixed(1) + 'px');
          st.setProperty('--ps', lerp(17 / L.fs, 1, k).toFixed(4));
        }
        for (const m of g.nm) m.style.transform = `translateY(${(y - g.z * 0.35).toFixed(2)}px) scale(${z.toFixed(4)})`;
        g.tm.style.transform = `translateY(${(lerp(L.yc + g.z0 * 0.35 - g.t0 * 0.35, L.yo + g.z * 0.35 - g.tz * 0.35, k) - g.tz * 0.35).toFixed(2)}px) scale(${lerp(g.ts, 1, k).toFixed(4)})`;
      });
    const wordW = e => {
      const g = document.createRange();
      g.selectNode(e.firstChild);
      return g.getBoundingClientRect().width;
    };
    const lay = L => {
      let duo;
      const W = L.box.clientWidth,
        small = phone.matches,
        nar = small && L.flood && X.VW() < 361,
        mid = !small && !L.flat && W < 1180,
        duo0 = !small && L.flat && !L.flood && W < 900,
        m = mar(X.VW()),
        key = W + '|' + small + '|' + (small ? 0 : innerHeight);
      if (!W || key === L.key) return;
      duo = duo0;
      L.key = key;
      L.W = W;
      L.small = small;
      L.c = L.even
        ? small
          ? 66
          : Math.round(clamp(innerHeight * 0.078, 54, 74))
        : Math.round(clamp(L.fit ? L.fit(L.els.length) : 58, small ? 56 : L.flood ? 40 : 44, small ? 62 : 66));
      L.col = L.flood
        ? Math.round(
            m +
              X.measure(two('7 DAYS', '7 TAGE')).w *
                (nar ? 18 : small ? 21 : clamp(innerHeight * 0.034, 23, 30) * 0.86) +
              (nar ? 12 : small ? 18 : clamp(W * 0.046, 26, 44))
          )
        : small
          ? m + 72
          : L.even
            ? Math.round(clamp(W * 0.165, 148, 300))
            : Math.round(clamp(W * 0.185, 132, 200));
      const pad = small ? 15 : Math.round(clamp(innerHeight * 0.034, 20, 32)),
        gap = nar ? 10 : small ? 14 : Math.round(clamp(W * 0.018, 20, 32)),
        x = L.col + gap,
        right = small
          ? L.flood && !L.all
            ? W - (nar ? 12 : 56)
            : W - m - (L.all ? 92 : L.even ? 0 : 66)
          : L.flood
            ? W * 0.72
            : L.flat
              ? duo
                ? W - 136
                : W * (L.even ? 0.52 : 0.55) - 16
              : W - m - clamp(W * 0.19, 250, 320),
        low = small ? 24 : L.flat ? clamp(L.c * 0.5, 23, 32) : clamp(L.c * 0.5, 28, 37),
        big = L.flat ? low : small ? 44 : clamp(innerHeight * 0.122, 66, 104),
        tn = X.measure('20:30').w,
        S1 = L.box.style;
      for (const [k, v] of Object.entries({ col: L.col, x, pad, gap })) S1.setProperty('--' + k, v + 'px');
      L.pad = pad;
      L.gp = Math.round(clamp(W * 0.016, 16, 28));
      L.fs = clamp(W * 0.0175, 21, 30);
      S1.setProperty('--fs', L.fs.toFixed(1) + 'px');
      L.box.classList.toggle('small', small);
      L.box.classList.toggle('tight', duo);
      L.box.classList.toggle('mid', mid);
      L.box.classList.remove('brief', 'lean');
      L.G = L.els.map((li, i) => {
        const nm = $$('.nm', li),
          tm = $('time', li),
          w = X.measure(X.UP(L.E[i].n)).w,
          z = L.flat
            ? Math.min(big, ...L.E.map(q => (right - x) / X.measure(X.UP(q.n)).w))
            : Math.min(big, (right - x) / w),
          z0 = Math.min(low, small ? (W - x - m) / w : mid ? (W - x - m - 215) / w : 1e9, z),
          tz = L.flat
            ? Math.min(small ? 21 : z, (L.col - m - (small ? 9 : gap * 0.72)) / X.measure(X.UP(two(L.E[i].q.e.from))).w)
            : small
              ? 21
              : Math.min(z, (L.col - m - gap * 0.72) / tn),
          t0 = small ? 21 : low * 0.86;
        nm.forEach(e => {
          e.style.fontSize = z.toFixed(2) + 'px';
        });
        tm.style.fontSize = tz.toFixed(2) + 'px';
        li.style.setProperty('--z', z.toFixed(1) + 'px');
        const tk = $('.lb .tk', li),
          wt = tk ? wordW(tk) : 0;
        return { nm, tm, wt, z, z0: low, s: z0 / z, tz, t0: Math.min(tz, t0), ts: Math.min(1, t0 / tz) };
      });
      L.dx =
        L.flat || small
          ? 0.7
          : clamp(
              Math.max(0, ...L.E.map((q, i) => (q.l === 7 ? (x + X.measure(X.UP(q.n)).w * L.G[i].z) / W : 0))) + 0.07,
              0.7,
              (right + 30) / W
            );
      if (L.flood && !small) {
        const nw = Math.max(...L.E.map((q, i) => X.measure(X.UP(q.n)).w * L.G[i].z)),
          ww = Math.max(...$$('.lb .wh', L.box).map(e => e.scrollWidth)),
          ew = Math.max(...$$('.lb .by,.lc .by', L.box).map(e => e.offsetWidth)),
          wx = x + nw + clamp(W * 0.045, 26, 60);
        L.eu = ew + clamp(innerWidth * 0.02, 18, 34) + clamp(W * 0.05, 34, 52);
        const over1 = w => wx + w + 18 + ew + (one.matches ? m : clamp(innerWidth * 0.02, 18, 34)) > W,
          less = c =>
            Math.max(...$$('.lb .wh', L.box).map(e => e.scrollWidth - $$(c, e).reduce((a, q) => a + q.offsetWidth, 0))),
          o1 = over1(ww),
          o2 = o1 && over1(less('.sn,.dw')),
          o3 = o2 && (!L.all || over1(less('.sn,.dw,.ac1')));
        L.box.classList.toggle('brief', o1);
        L.box.classList.toggle('lean', o2 && !o3);
        duo = o3;
        L.box.classList.toggle('tight', duo);
        S1.setProperty('--wx', wx.toFixed(1) + 'px');
      }
      const low1 = Math.max(0, ...$$('.lb .un', L.box).map(e => e.offsetHeight)),
        zz = Math.max(...L.G.map(g => g.z));
      L.o = Math.round(pad + zz * 0.7 + (small ? 12 : 18) + low1 + (small ? 14 + 46 + pad : pad * 0.9));
      L.yo = pad + zz * 0.35;
      L.yc = small ? L.c / 2 - 8 : mid ? L.c / 2 - 12 : duo ? L.c / 2 - 10 : L.c / 2;
      if (L.flat) L.o = L.c;
      L.v = L.flat ? (small ? 198 : 195) : L.o;
      S1.setProperty('--un', pad + zz * 0.7 + (small ? 12 : 18) + 'px');
      L.H = L.o + (L.els.length - 1) * L.c;
      S1.height = L.H + 'px';
      S1.setProperty('--c', L.c + 'px');
      S1.setProperty('--o', L.o + 'px');
      L.els.forEach(li => {
        li._c = '';
      });
      if (L.even) room(L);
      place(L, plan(L));
      inks(L);
    };
    /* a line that is too long for the window says the date shorter, then how long it goes on, then nothing about the time. No word ever stands on the price */
    const room = L =>
      L.els.forEach(li => {
        const w = $('.lb .wh', li),
          b = $('.lb .by', li),
          end = () => {
            const g = document.createRange();
            g.selectNodeContents(w);
            return g.getBoundingClientRect().right;
          };
        li.classList.remove('sh1', 'sh2', 'sh3');
        for (const k of ['sh1', 'sh2', 'sh3']) {
          if (end() < b.getBoundingClientRect().left - 9) return;
          li.classList.add(k);
        }
      });
    /* every line looks for its ink on its own light, once: on the left for the name, on the right for the price and the button */
    const inks = L =>
      L.els.forEach((li, i) => {
        const l = lineLamp(L, L.E[i].l, 1, L.W),
          H1 = high(L, L.E[i].l),
          W = L.W,
          as = W / H1,
          y1 = clamp(L.o / 2 - lineY(L, L.E[i].l) * H1, L.o - H1, 0),
          slit = q => (q * L.o - y1) / H1,
          set = (k, c) => li.style.setProperty(k, c),
          wide = $$(L.flat ? '.lb .nm,.lb .wh' : '.lb .nm,.lb .ld,.lb .wh', li).map(e => {
            const g = document.createRange();
            g.selectNodeContents(e);
            return e.matches('.nm')
              ? X.measure(X.UP(e.textContent.trim())).w * L.G[i].z +
                  parseFloat(getComputedStyle(L.box).getPropertyValue('--x'))
              : g.getBoundingClientRect().right - L.box.getBoundingClientRect().left;
          }),
          R = Math.min(W, Math.max(...wide)) / W;
        const x0 = L.small ? parseFloat(L.box.style.getPropertyValue('--x')) / W : 0.01,
          foot = L.small ? 1 - 74 / L.o : 0.94,
          a = V.inkUnder({ l }, as, [L.all ? 0.04 : x0, slit(L.flat ? 0.2 : 0.06)], [R, slit(L.flat ? 0.8 : foot)]).c,
          b0 = L.box.getBoundingClientRect(),
          G1 = L.G[i],
          wide1 = !L.flat && !L.small,
          x1 = W - mar(X.VW()),
          xb = x1 - G1.wt - 64,
          xe = xb - L.gp,
          by = $('.lb .by,.lc .by', li),
          r = by.getBoundingClientRect(),
          at1 = (p, q) =>
            V.inkUnder({ l }, as, [p / W, slit((L.o - L.pad - 46) / L.o)], [q / W, slit((L.o - L.pad - 14) / L.o)]).c,
          b = wide1
            ? at1(xe - $('.lb .eu', li).offsetWidth, xe)
            : V.inkUnder(
                { l },
                as,
                [(r.left - b0.left) / W, slit(L.flat ? 0.2 : L.small ? foot : 0.3)],
                [(r.right - b0.left) / W, slit(L.flat ? 0.8 : 0.94)]
              ).c;
        const pl = wide1 ? at1(xb, x1) : b;
        set('--i1', a);
        set('--i2', L.flood && L.small && !L.all && L.E[i].l === 11 ? W0 : b);
        set('--i4', pl);
        set('--i3', pl === K ? W0 : K);
        const l0 = lineLamp(L, L.E[i].l, 0, L.col),
          y = clamp(L.c / 2 - lineY(L, L.E[i].l) * H1, L.c - H1, 0),
          v = q => (q - y) / H1,
          tm = L.yc,
          m = mar(X.VW()) / L.col;
        set(
          '--i0',
          V.inkUnder(
            { l: l0 },
            L.col / H1,
            [m, v(tm - 8)],
            [
              Math.min(
                0.96,
                m + (X.measure(X.UP(two(L.E[i].q.e.from))).w * L.G[i].tz * (L.flat ? L.G[i].ts : 1)) / L.col
              ),
              v(tm + 8)
            ]
          ).c
        );
      });
    /* what a list shows along its lower edge at this moment: its last line, as far as it is open. The sky of the foot begins with exactly that.
   out: 65 colours from left to right (Oklab), and how much of each is light; where the line is closed, the paper of the list stays */
    const veiled = (hex, paper, a) =>
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round(lerp(parseInt(hex.slice(i, i + 2), 16), parseInt(paper.slice(i, i + 2), 16), a))
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
    V.lowEdge = (box, out) => {
      const L = box && box._L;
      if (!L || !L.o || !L.W || L.flood || !L.w) return null;
      const i = L.E.length - 1,
        w = L.w[i];
      if (!(w > 0.002)) return { k: 0, lum: 0, moving: false };
      const [a, h, e, edge] = plan(L)[i],
        l = L.E[i].l,
        H1 = high(L, l),
        y = clamp(a + h / 2 - lineY(L, l) * H1, a + h - H1, a),
        d = { l: lineLamp(L, l, e, edge) },
        as = edge / H1,
        v = (a + h - 0.75 - y) / H1,
        t = (L.t1 || 0) * 0.7 + i * 1.7,
        k = io(clamp(w)),
        N = 64,
        paper = L.paper === W0 ? W0 : K,
        veil = L.E[i].over ? (paper === W0 ? 0.62 : 0.5) : 0;
      let lum = 0,
        sum = 0;
      for (let j = 0; j <= N; j++) {
        const x = (j / N) * L.W,
          on = edge > L.W - 1 ? 1 : clamp((edge - x) / (L.W / N) + 0.5);
        let hex = paper;
        if (on > 0) {
          hex = V.lightAt(d, clamp(x / edge), v, as, t);
          if (veil) hex = veiled(hex, paper, veil);
        }
        const q = V.hex2lab(hex);
        out[j * 4] = q[0];
        out[j * 4 + 1] = q[1];
        out[j * 4 + 2] = q[2];
        out[j * 4 + 3] = k * on;
        lum += q[0] * on;
        sum += on;
      }
      return { k, lum: sum ? lum / sum : 0, moving: w < 0.998 };
    };
    const HAND = { x: -1, y: -1 };
    const openLine = (L, i) => {
      if (L.open === i || L.all) return;
      const was = L.open,
        end = L.E.length - 1;
      L.open = i;
      L.on?.(i);
      L.els.forEach((e, j) => e.classList.toggle('on', j === i));
      const c = L.flood ? L.flood.c : $('canvas', L.box);
      if (calm) {
        L.w = L.w.map((_, j) => (j === i ? 1 : 0));
        place(L, plan(L));
        X.again(c);
        V.byHand(c, 420);
      } else if (c) {
        c._fps = 60;
        if (V.rolls()) V.byHand(c, 650);
      }
      const p = L.box._poured;
      if (p && (i === end || was === end)) {
        if (calm) X.again(p);
        else {
          p._fps = 60;
          if (V.rolls()) V.byHand(p, 650);
        }
      }
    };
    /* The page moves and the lines open one after the other: the one under the mouse, and on a phone the one in the middle of the screen. One list at a time */
    let fq = 0;
    const follow = () => {
      fq = 0;
      const M = V.mouse,
        y = M ? M[1] : innerHeight * 0.5,
        R = [];
      let hit = false;
      for (const L of LINES.values()) {
        if (!L.even || L.all || !L.o || !L.box.isConnected) continue;
        const r = L.box.getBoundingClientRect();
        if (!r.height || r.bottom < -60 || r.top > innerHeight + 60) continue;
        const on = y >= r.top && y < r.bottom && (!M || (M[0] >= r.left && M[0] < r.right));
        if (on) hit = true;
        R.push([L, on ? Math.min(L.E.length - 1, ((y - r.top) / L.c) | 0) : -1]);
      }
      for (const [L, i] of R)
        if (i >= 0) openLine(L, i);
        else if (M) openLine(L, L.rest);
        else if (hit) openLine(L, -1);
    };
    addEventListener('scroll', V.firstThing ? V.firstThing(follow) : () => (fq ||= requestAnimationFrame(follow)), {
      passive: true
    });
    V.dayLines = (box, Q, o = {}) => {
      const id = 'n' + ++nth,
        L = {
          id,
          paper: o.paper,
          box,
          E: Q.map(q => ({
            q,
            n: two(((o.acts && !q.pass && act(q)) || q.e).name),
            l: V.lightOf(q.e.h),
            over: !q.pass && !(o.flood && F.preview) && gone(q),
            key: q.pass ? 'pass' : q.e.id + q.day,
            say: q.pass ? 1 : sayOf(q.e)
          })),
          flood: o.flood,
          open: 0,
          last: 0,
          key: '',
          o: 0,
          v: 1,
          flat: true,
          even: !(o.pick || o.all),
          all: !!o.all,
          fit: o.fit,
          on: o.on
        };
      LINES.set(id, L);
      box._L = L;
      L.to = i => openLine(L, i);
      box.classList.toggle('flat', L.flat);
      box.classList.toggle('even', L.even);
      box.classList.toggle('dated', !!o.date);
      box.classList.toggle('all', L.all);
      /* at rest the line of what comes next is lit, if it is today */ const next =
        L.even && !o.still ? Q.findIndex(q => q.day === today && !X.past(q) && q.e.h > hour()) : -1;
      L.open = L.rest = o.open ?? next;
      L.w = Q.map((_, i) => ((L.all && !L.flood) || (i === L.open && !o.pick) ? 1 : 0));
      box.classList.add('lines');
      if (L.flood) {
        L.flood.lists.push(L);
        box.classList.add('lit3');
      }
      if (o.paper === W0) box.classList.add('onwhite');
      box.innerHTML = `${L.flood ? '' : `<canvas data-piece="site.lines" data-o='{"list":"${id}"}' aria-hidden="true"></canvas>`}<ol>${Q.map(
        (q, i) => {
          if (!L.even) return flat(q, i, o, L);
          const e = q.e,
            a = act(q),
            over = gone(q),
            led = o.acts && a,
            who = `${o.date ? `<u class="w1">${wday(q.day)} ${dnum(q.day)}</u><u class="s1">${q.day === today ? two('Today', 'Heute') : wday(q.day).slice(0, two(3, 2)) + ' ' + dnum(q.day)}</u>, ` : ''}${a && !led ? `<span class="ac">${T(a.name)},</span>` : ''}${esc(pname(e.place))}`,
            nm = T(led ? a.name : e.name),
            pay = e.free ? `<u class="w1">${cost(e)}</u><u class="s1">${two('Free', 'Frei')}</u>` : cost(e),
            verb = over || e.free ? two('More', 'Mehr') : 'Ticket',
            tk = `${verb}<i><b>${verb}</b></i>`;
          return `<li class="${i === L.open ? 'on' : ''}${over ? ' over' : ''}"><div class="la" aria-hidden="true"><b class="nm">${nm}</b><span class="wh">${who}${soon(q)}</span><span class="by"><span class="eu">${over ? away(q) : pay}</span><span class="tk">${tk}</span></span></div><div class="lb"><a class="go1" href="${ev(q)}" tabindex="-1" aria-hidden="true"></a><time datetime="${q.day}T${e.from}">${e.from}</time><a class="nm" href="${ev(q)}">${nm}</a><span class="wh">${who}${soon(q)}</span><div class="by"><span class="eu">${over ? away(q) : pay}</span>${over || e.free ? `<a class="tk" href="${ev(q)}" aria-label="${verb}: ${nm}">${tk}</a>` : `<a class="tk" href="${buy(q)}" aria-label="Ticket: ${nm}, ${date(q.day)}, ${e.from}">${tk}</a>`}</div></div></li>`;
        }
      ).join('')}</ol>`;
      L.els = $$('li', box);
      L.els.forEach((e, i) => {
        e.addEventListener('pointermove', p => {
          if (p.pointerType !== 'mouse' || (p.clientX === HAND.x && p.clientY === HAND.y)) return;
          HAND.x = p.clientX;
          HAND.y = p.clientY;
          if (!V.rolls()) openLine(L, i);
        });
        if (L.even) {
          let w = 0;
          e.addEventListener(
            'pointerdown',
            p => {
              if (p.pointerType !== 'mouse') w = setTimeout(() => openLine(L, i), 70);
            },
            { passive: true }
          );
          e.addEventListener('pointercancel', () => clearTimeout(w));
        }
        e.addEventListener('focusin', () => openLine(L, i));
        if (!L.even) {
          if (o.pick)
            e.addEventListener('click', p => {
              if (p.metaKey || p.ctrlKey || p.shiftKey) return;
              p.preventDefault();
              p.stopPropagation();
              const lit = L.open === i;
              openLine(L, i);
              o.pick(Q[i], i, lit);
            });
        }
      });
      if (L.even)
        box.addEventListener('pointerleave', p => {
          if (p.pointerType === 'mouse') {
            HAND.x = -1;
            openLine(L, L.rest);
          }
        });
      LIFE.after(
        V.fontsIn([
          ['400 40px VAC', 'AZ09'],
          ['400 16px Sans', 'Az0,'],
          ['500 16px Sans', 'Az0,'],
          ['600 16px Sans', 'Az0,']
        ]),
        () => {
          lay(L);
          new ResizeObserver(() => lay(L)).observe(box);
          if (L.fit)
            addEventListener('resize', () => {
              if (box.isConnected) lay(L);
            });
          if (X.isReady()) V.mount(box);
        }
      );
      return L;
    };

    /* one line to choose from. The festival pass stands among the events like one of them */
    const flat = (q, i, o, L) => {
      const e = q.e,
        a = q.pass ? null : act(q),
        nm = T(e.name),
        /* in the basket: how many, when it is more than one */
        /* (on a phone the number then stands instead of the place) */
        many = o.n?.[i] > 1 ? V.tickets(o.n[i]) + (q.pass ? '.&nbsp;' : ',&nbsp;') : '',
        who = q.pass
          ? `${many}${T(e.lead)}<span class="nar0">${T(e.more)}</span>`
          : `${many}${o.all ? `<span class="dw">${wday(q.day)}${two('&nbsp;', ',&nbsp;')}</span>${dnum(q.day)}<span class="pl">,&nbsp;</span>` : ''}${a ? `<span class="ac1">${T(a.name)},&nbsp;</span>` : ''}<span class="pl">${esc(pname(e.place))}</span>${o.all ? '' : L.flood ? (F.preview ? '' : `<span class="sn">${soon(q)}</span>`) : soon(q)}`,
        pay = q.pass ? V.eur(V.price('pass')) : cost(e),
        href = o.all ? '' : ` href="${q.pass ? to('tickets', 'pass', '', 'reserve') : buy(q)}"`,
        end = o.all ? `<button type="button" class="link" data-out="${i}">${o.all}</button>` : pay,
        /* a press on another line of the basket brings it up again */
        up = o.back && i !== L.open ? ` href="${q.pass ? to('tickets', 'pass', '', 'reserve') : buy(q)}"` : '';
      if (o.all && L.flood)
        return `<li class="${i === L.open ? 'on' : ''}${many ? ' many' : ''}"><div class="la" aria-hidden="true"><b class="nm">${nm}</b><span class="wh">${who}</span></div><div class="lb">${up ? `<a class="go1"${up} tabindex="-1" aria-hidden="true"></a>` : ''}<time>${e.from}</time>${up ? `<a class="nm"${up}>${nm}</a>` : `<b class="nm">${nm}</b>`}<span class="wh">${who}</span></div><div class="lc"><span class="eu by">${end}</span></div></li>`;
      return `<li class="${o.all || i === L.open ? 'on' : ''}${many ? ' many' : ''}"><div class="la" aria-hidden="true"><b class="nm">${nm}</b><span class="wh">${who}</span><span class="eu">${pay}</span></div><div class="lb">${o.all ? '' : `<a class="go1"${href} tabindex="-1" aria-hidden="true"></a>`}<time>${e.from}</time>${o.all ? `<b class="nm">${nm}</b>` : `<a class="nm"${href} aria-label="${nm}, ${q.pass ? '' : `${date(q.day)}, ${e.from}, `}${pay}">${nm}</a>`}<span class="wh">${who}</span><span class="eu by">${end}</span></div></li>`;
    };

    /* ==== the programme: what comes next first, then day after day. What is over stands at the end ==== */
    const dayList = (host, d) => {
      const past = [],
        next = [];
      for (const day of F.days) {
        const Q = all.filter(q => q.day === day && (!d || q.e.d === d)),
          a = Q.filter(q => !gone(q)),
          b = Q.filter(gone);
        if (a.length) next.push([day, a, false]);
        if (b.length) past.push([day, b, true]);
      }
      const begun = phone.matches && next[0]?.[0] === today ? next[0][1].filter(q => q.e.h <= hour()) : [],
        fold = begun.length > 1 && begun.length < next[0][1].length ? begun : [];
      if (fold.length) next[0][1] = next[0][1].slice(fold.length);
      const one = ([day, Q, was], i) =>
        `<section class="day2${was ? ' was' : ''}" id="d${day.slice(8)}${was && next.some(n => n[0] === day) ? 'b' : ''}" data-day="${day}"><div class="hd3"><h2><b>${day === today ? (was ? two('Earlier today', 'Heute vorbei') : two('Today', 'Heute')) : wday(day)}</b><span>${day === today ? date(day) : dnum(day)}</span></h2></div>${!i && fold.length ? `<details class="run"><summary><canvas data-piece="site.strips" data-o='${JSON.stringify({ l: fold.map(q => V.lightOf(q.e.h)) })}' aria-hidden="true"></canvas><b>${two(`${fold.length} events are on now`, `${fold.length} laufen gerade`)}</b></summary><div class="ls0"></div></details>` : ''}<div class="ls"></div></section>`;
      host.innerHTML =
        next.concat(past).map(one).join('') ||
        `<p class="none say">${two('Nothing in this discipline yet. More follows.', 'In dieser Sparte gibt es noch nichts. Weiteres folgt.')}</p>`;
      $$('.day2', host).forEach((e, i) => V.dayLines($('.ls', e), next.concat(past)[i][1], { paper: W0 }));
      if (fold.length) V.dayLines($('.ls0', host), fold, { open: fold.length - 1, paper: W0 });
      if (X.isReady()) V.mount(host);
    };
    /* the end of a page that is about something else: what comes next, the first one open in its light */
    V.nextUp = sec => {
      if (!sec) return;
      const Q = all.filter(q => !X.past(q) && (q.day > today || q.e.h > hour())),
        d = Q[0]?.day,
        L = Q.filter(q => q.day === d).slice(0, 4);
      if (!L.length) return sec.remove();
      $('h2 b', sec).textContent = d === today ? two('Today', 'Heute') : wday(d);
      $('h2 span', sec).textContent = d === today ? date(d) : dnum(d);
      sec.classList.toggle('now', d === today);
      V.dayLines($('.ls', sec), L, { open: 0, paper: sec.classList.contains('white') ? W0 : K });
    };
    /* ==== the box office in one light ====
   The line somebody points at is a slit. Its light runs along it to the right and opens into the room behind, where the word of its hour is written, and where the ticket lies later.
   One sheet lies under everything and carries the lines, the light and the room, so there is no seam. On a phone the room lies over the line */
    const FLOODS = new Map(),
      one = matchMedia('(max-width:860px)');
    let nf = 0;
    V.flood = host => {
      for (const [k, q] of FLOODS) if (q.host === host || !q.host.isConnected) FLOODS.delete(k);
      const B = {
        id: 'f' + ++nf,
        host,
        lists: [],
        lamps: [],
        src: null,
        step: 1,
        say: { i: -1, p: 0, key: '' },
        last: 0
      };
      FLOODS.set(B.id, B);
      return B;
    };
    const valueOf = (l, t, as) => {
      if (!l.k) {
        const f = l.f(t);
        return (u, v) => f(u, v, as);
      }
      const [a, b, c] = l.k(t),
        P = l.via;
      return (u, v) => {
        const q = V.wrap(Math.atan2(v - b, (u - a) * as) - c, 2 * PI) / (2 * PI);
        let i = 1;
        while (i < P.length - 1 && P[i][0] < q) i++;
        const [p0, v0] = P[i - 1],
          [p1, v1] = P[i];
        return lerp(v0, v1, clamp((q - p0) / (p1 - p0)));
      };
    };
    const fill = (A, { L, i, e, edge, h }, t, till = 1) => {
      const l = L.E[i].l,
        H1 = high(L, l),
        y1 = clamp(h / 2 - lineY(L, l) * H1, h - H1, 0),
        f = valueOf(lineLamp(L, l, e, edge), t, edge / H1),
        nx = V.POURX,
        ny = V.POURY;
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++)
          A.sheet[y * nx + x] = clamp(f(Math.min((x + 0.5) / nx, till), (((y + 0.5) / ny) * h - y1) / H1));
    };
    /* the same light once more, point by point, only to find the ink of what stands on it */
    const flare = x => {
      x = clamp(x);
      return Math.pow(x * x * x * (x * (x * 6 - 15) + 10), 1.35);
    };
    const poured = (A, o, box) => {
      const as = box[2] / box[3],
        room = valueOf(A.room, 2, as),
        nx = V.POURX,
        ny = V.POURY;
      return {
        r: A.room.r,
        f: () => (u, v) => {
          const x = box[0] + u * box[2],
            y = box[1] + v * box[3],
            r = room(u, v);
          if (!A.h) return r;
          const x0 = o.grow ?? o.seam,
            a = flare((x - x0) / (o.wide - x0)),
            cy = lerp(A.y, o.mid, a),
            hh = lerp(A.h, o.half, a),
            k = o.over ? io(clamp((A.y - A.h - y) / o.own)) : io(clamp((x - A.from) / o.own)),
            q = o.over ? 0 : clamp((y - cy + hh) / (2 * hh)),
            l = A.sheet[Math.min(ny - 1, (q * ny) | 0) * nx + (o.over ? Math.min(nx - 1, (u * nx) | 0) : nx - 1)],
            e = o.over ? 0 : clamp((Math.abs(y - cy) - hh) / (1 + o.soft * a));
          return clamp(lerp(l, r, k) * (1 - 1.9 * e));
        }
      };
    };
    /* what is different for some of the lights when they come out of a line. The door stands at the far end, so that the word is written before it; the light that turns keeps its point in the picture; the last light goes out into the night */
    const INROOM = {
      7: {
        room: SC.door({ x: 0.885, w: 0.055, y0: 0.16, y1: 0.7, lean: 0.03 }),
        from: 0.3,
        word: [0.15, 0.56],
        ink: K
      },
      10: {
        room: as => ({ ...V.LIT12[10], k: t => [0.7, 0.2, PI + Math.atan2(0.2, 0.39 * as) + 0.025 * sin(t * 0.4)] }),
        from: 0,
        word: [0.25, 0.62],
        ink: K
      },
      11: { room: { r: M.last, q: 128, f: t => LP.horizon(t, { y: 1.02, r: 1.5, up: 0.8 }) }, from: 0 }
    };
    V.piece('site.flood', {
      fluid: true,
      w: 1288,
      h: 800,
      dur: 3600,
      live: true,
      still: 3,
      draw(s, t, q0) {
        const B = FLOODS.get(q0.id),
          c = V.onto,
          W = s.w,
          H = s.h;
        s.ground(K);
        if (!B || V.cold || !B.show) return V.cold && !V.pourWaits() && V.canPour();
        B.c = c;
        const q = now(),
          dt = Math.min(0.06, q - (B.last || q)),
          px = s.px || 1;
        B.last = q;
        let moving = false;
        const go = (a, b, v) => {
          const d = b - a;
          if (calm || Math.abs(d) < 0.002) return b;
          moving = true;
          return a + d * (1 - Math.exp(-dt * v));
        };
        const b0 = B.host.getBoundingClientRect(),
          sh = B.show.getBoundingClientRect(),
          st = B.steps.getBoundingClientRect(),
          small = one.matches,
          over = small && B.step > 1,
          side = small && !over && B.src && B.src.L,
          ls = side && B.src.L.box.getBoundingClientRect(),
          seam = over ? W : side ? ls.right - b0.left : sh.left - b0.left,
          H1 = over ? sh.bottom - b0.top : st.height,
          low = Math.max(st.bottom, small ? sh.bottom : 0) - b0.top;
        let at = null;
        const rest = [];
        B.lists = B.lists.filter(L => L.box.isConnected);
        const src = B.src,
          wide = !small || over || W - seam > 40;
        for (const L of B.lists) {
          if (!L.o) continue;
          const oy = L.box.getBoundingClientRect().top - b0.top;
          L.w.forEach((w, i) => {
            L.w[i] = go(w, i === L.open ? 1 : 0, 11.5);
          });
          const P = plan(L, px);
          place(L, P);
          P.forEach(([a, h, e, edge], i) => {
            const r = { L, i, a: oy + a, h, e, edge };
            if (wide && src && src.L === L && i === L.open) at = r;
            else rest.push(r);
          });
        }
        /* the lights in the room: the one that is chosen opens, all others go out */
        const key = !wide ? '' : at ? at.L.E[at.i].key : src && src.l !== undefined ? 'l' + src.l : '',
          box = over
            ? [0, 0, W, at ? at.a + at.h : H1]
            : side
              ? [seam - (W - seam) * 0.15, 0, (W - seam) * 2.1, H1]
              : [seam, 0, W - seam, H1],
          as = box[2] / box[3];
        let A = key ? B.lamps.find(x => x.key === key) : null;
        if (key && !A)
          B.lamps.push(
            (A = {
              key,
              l: at ? at.L.E[at.i].l : src.l,
              sheet: new Float32Array(V.POURX * V.POURY),
              power: over && B.lamps.length ? 0 : 1,
              run: 0,
              open: 0,
              y: 0,
              h: 0,
              edge: -1,
              end: seam
            })
          );
        for (const x of B.lamps)
          if (x !== A) {
            x.power = go(x.power, 0, 8);
            x.edge = -1;
          }
        if (A) {
          A.power = go(A.power, 1, 9);
          if (!at || over || at.edge > seam - 3) {
            A.run = go(A.run, 1, 6.5);
            if (A.run > 0.3) A.open = go(A.open, 1, 5.2);
          }
          A.edge = A.end = at ? at.edge : -1;
          A.y = at ? at.a + at.h / 2 : over ? H1 : H1 / 2;
          A.h = at ? at.h / 2 : 0;
          if (at) fill(A, at, t * 0.7 + at.i * 1.7, side && A.l === 8 ? 0.84 : 1);
        }
        B.lamps = B.lamps.filter(x => x === A || (x.power > 0.015 && x.run > 0.03));
        const F0 = W - seam,
          fade = F0 * 0.5,
          soft = over ? 90 : side ? 46 : H1 * 0.4,
          /* on a phone the light opens below the days, its soft edge as well, so that one always reads them and gets at them.
             On a short day it ends with the list, and it never runs out of the picture at the bottom */
          brim = soft * 0.95,
          top = side && B.week ? Math.max(0, B.week.getBoundingClientRect().bottom - b0.top) + brim : 0,
          most = Math.max(60, (H - brim - top) / 2),
          half = side
            ? Math.min(
                Math.min(H1 * 0.5, F0 * 2.3, (ls.bottom - b0.top + 90 - top) / 2) * (1 + 0.6 * (B.tug || 0)),
                most
              )
            : H1 * 0.66,
          list = [A, ...B.lamps.filter(x => x !== A).sort((a, b) => b.power - a.power)].filter(Boolean).slice(0, 2),
          O = {
            seam,
            grow: at && !over ? seam - (side ? 12 : at.L.eu || 0) : seam,
            wide: seam + F0 * (side ? 1.08 : 0.62),
            mid:
              side && A
                ? clamp(
                    clamp(lerp(A.y, H1 / 2, 0.22), half * 0.5, H1 - half * 0.5),
                    top + half,
                    Math.max(top + half, H - brim - half)
                  )
                : H1 / 2,
            half,
            own: over ? Math.max(60, box[3] * 0.6) : F0 * 0.6,
            fade,
            soft,
            over,
            foot: H - low > 60 ? [low + 6, H] : null,
            bow: Math.min(60, (H - low) * 0.22)
          };
        /* on a phone the ticket of the line looks out of the light at the edge of the screen: it goes where the light opens */
        if (side && A) {
          const y = lerp(A.y, O.mid, 0.4);
          B.py = B.py === undefined ? y : go(B.py, y, 9);
          B.seat?.(seam, B.py);
        }
        for (const x of list) {
          const y0 = x.y / H1,
            own =
              side && x.l === 10
                ? { ...V.LIT12[10], k: t => [0.6, y0 - (F0 * 1.75) / H1, PI + 0.95 + 0.025 * sin(t * 0.4)] }
                : side && x.l === 11
                  ? {
                      r: M.last,
                      q: 128,
                      f: t => LP.horizon(t, { y: Math.min(1.02, y0 + (F0 * 1.05) / H1), r: 1.5, up: 0.62 })
                    }
                  : side && x.l === 8
                    ? { r: M.signature, q: 160, f: t => LP.sun(t, { x: 0.3, y: y0, r: (F0 * 2.3) / H1, p: 1.15 }) }
                    : !over && INROOM[x.l]?.room;
          x.room = own ? (own.call ? own(as) : own) : V.roomLamp(x.l, Math.min(as, 1.7));
          x.box = box;
          x.t = t * 0.8 + 2;
          x.from = seam + F0 * (side && x.l === 8 ? 0.05 : INROOM[x.l]?.from || 0);
        }
        /* some phones have a card that does everything but this one light: there the processor works it out, the same picture. Until that file has come the list stands without it */
        const own9 = !V.pourWaits() && !V.canPour(),
          pour = own9 ? V.softPour : V.pour;
        if (own9 && !pour) V.softFile();
        if (own9 && c && !c._own9) c._own9 = c._rs = true;
        if (V.pourWaits() || !pour) {
          if (A) A.run = A.open = 0;
          if (at) rest.push(at);
        } else
          pour(
            s,
            list.map(x => ({
              ...x,
              open: io(x.open),
              front: seam - fade + (F0 + fade) * x.run,
              run: !over && x.edge > seam - 3 ? 1e5 : x.edge
            })),
            O
          );
        for (const { L, i, a, h, e, edge } of rest) {
          const l = L.E[i].l,
            h1 = high(L, l),
            y = clamp(a + h / 2 - lineY(L, l) * h1, a + h - h1, a);
          V.maskClip(s, cut(s, a, h, edge), () =>
            V.shed(
              s,
              [0, y, edge, h1],
              lineLamp(L, l, e, edge),
              t * 0.7 + i * 1.7,
              undefined,
              undefined,
              /* the light of a line that rests goes on so slowly that fifteen steps a second are the same picture. The lines take turns, so no single picture has to carry all of them */
              e > 0 || calm ? undefined : { hold: (L.E[i].hold ||= {}), beat: Math.floor(performance.now() / 66 + i * 0.37) }
            )
          );
        }
        s.flush();
        /* the word of the hour, written by hand as soon as the room is light. The old one is taken back first */
        const Y = B.say,
          want = !small && B.step === 1 && at ? at.L.E[at.i].say : -1;
        if (Y.i !== want || Y.key !== key) {
          if (Y.p > 0 && !calm) {
            Y.p = Math.max(0, Y.p - dt * 5.5);
            moving = true;
          } else {
            Y.i = want;
            Y.key = key;
            Y.p = 0;
            Y.at = '';
          }
        } else if (want >= 0 && Y.p < 1 && A.open > 0.42) {
          Y.p = calm ? 1 : Math.min(1, Y.p + dt / 1.15);
          moving = true;
        }
        if (Y.i >= 0 && Y.p > 0) {
          const str = V.WORDS[Y.i].w,
            k1 = `${W}|${H1}|${Y.key}`;
          if (Y.at !== k1 && A && Y.key === key) {
            Y.at = k1;
            const [wx, ww] = INROOM[A.l]?.word || [0.27, 0.62],
              bw = F0 * ww,
              bh = H1 * 0.32,
              cy = clamp(lerp(H1 * 0.47, A.y, 0.3), bh / 2 + H1 * 0.1, H1 * 0.8 - bh / 2),
              b = V.inkBox(str, bw, bh) || [0, 0, bw, bh],
              z = Math.min(bw / (b[2] - b[0]), bh / (b[3] - b[1])),
              w = (b[2] - b[0]) * z,
              h = (b[3] - b[1]) * z,
              x = seam + F0 * wx + (bw - w) / 2,
              y = cy - h / 2;
            Y.m = [z, 0, 0, z, x - b[0] * z, y - b[1] * z];
            Y.b = [bw, bh];
            Y.c = V.inkUnder(
              { l: poured(A, O, box) },
              as,
              [(x - box[0]) / box[2], y / H1],
              [(x + w - box[0]) / box[2], (y + h) / H1]
            ).c;
            if (INROOM[A.l]?.ink) Y.c = INROOM[A.l].ink;
          }
          if (Y.m) s.group(Y.m, () => V.wordIn(s, str, [0, 0, ...Y.b], Y.p, { c: Y.c }));
          s.flush();
        }
        /* the note at the foot of the room finds its ink on the same light */
        const nk = `${key}|${W}|${H1}|${B.step}`;
        if (A && at && A.open > 0.3 && B.nk !== nk) {
          B.nk = nk;
          const n = B.note.getBoundingClientRect();
          if (n.width)
            B.show.style.setProperty(
              '--on4',
              V.inkUnder(
                { l: poured(A, O, box) },
                as,
                [(n.left - b0.left - box[0]) / box[2], (n.top - b0.top) / box[3]],
                [(n.right - b0.left - box[0]) / box[2], (n.bottom - b0.top) / box[3]]
              ).c
            );
        }
        /* on a phone this light reaches up to the clock: the menu takes the ink that goes with it, and the strip behind the clock its colour */
        if (small && B.host.id === 'reserve') {
          const up1 = !!(over && A && A.open > 0.3),
            tk = up1 ? `${key}|${W}|${Math.round(H1 / 40)}` : '',
            h = B.host;
          if (B.tk !== tk) {
            B.tk = tk;
            if (up1) {
              const f = poured(A, O, box).f(),
                hd = X.HEAD(),
                at9 = (u, y) => V.sample(A.room.r, f(u, y / box[3])),
                U5 = [0.06, 0.22, 0.5, 0.78, 0.94],
                n = [0, 0, 0];
              for (const u of U5) {
                const x = at9(u, 4);
                [1, 3, 5].forEach((i, j) => {
                  n[j] += parseInt(x.slice(i, i + 2), 16) / U5.length;
                });
              }
              const col = '#' + n.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
              h._tint = () => col;
              h.dataset.paper =
                V.oneInk(U5.flatMap(u => [at9(u, hd * 0.3), at9(u, hd * 0.7)])) === K ? 'white' : 'black';
            } else {
              h._tint = null;
              h.dataset.paper = 'black';
            }
            X.under();
          }
        }
        if (c) c._fps = own9 ? (moving ? 30 : 8) : moving ? 60 : 30;
      }
    });
    /* some lights beside one another, each a strip */
    V.piece('site.strips', {
      fluid: true,
      w: 92,
      h: 56,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t, o) {
        const n = o.l.length,
          w = s.w / n,
          px = s.px || 1,
          on = v => Math.round(v * px) / px;
        s.ground(K);
        o.l.forEach((l, i) => {
          const x = on(i * w);
          V.maskClip(s, S.rect(x, 0, (i === n - 1 ? s.w : on((i + 1) * w)) - x, s.h), () =>
            V.lampOn(s, [i * w, 0, w, s.h], l, t * 0.7)
          );
        });
        s.flush();
        if (V.onto) V.onto._fps = 24;
      }
    });
    /* a price as a length of light: the whole of it from edge to edge, or half of it */
    const BAR = {
      r: M.signature,
      q: 160,
      f: t => (x, y, as) =>
        clamp(1.03 - 0.47 * x - 0.05 * hypot((x - 0.1) * 1.6, y - 0.5) + 0.025 * sin(t * 0.5 + x * 4 + y * 0.8))
    };
    V.piece('site.bar', {
      fluid: true,
      w: 1288,
      h: 118,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t, o) {
        V.shed(s, [0, 0, s.w / (o.part || 1), s.h], BAR, t);
        s.flush();
        if (V.onto) V.onto._fps = 24;
      }
    });
    /* the pass: one light as wide as the window, and the sun goes over the seven days. It comes to the day the hand points at */
    const SEVEN = V.ramp([
      [0, '#8e7ffd'],
      [0.18, '#a498fc'],
      [0.42, '#e4e2f6'],
      [0.62, '#ffe9e1'],
      [0.8, '#ffb193'],
      [0.96, '#ff6633'],
      [1, '#ff6633']
    ]);
    V.piece('site.seven', {
      fluid: true,
      w: 1288,
      h: 230,
      dur: 3600,
      live: true,
      still: 9,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          m = mar(W);
        if (c && c._w7 !== W + 'x' + H) {
          c._w7 = W + 'x' + H;
          const b = c.getBoundingClientRect(),
            D = $$('.d7>span', c.closest('li')).map(e => {
              const r = e.getBoundingClientRect();
              return r.left + r.width / 2 - b.left;
            });
          c._x7 = D.length === 7 ? D : null;
        }
        const X7 = (c && c._x7) || Array.from({ length: 7 }, (_, i) => lerp(m + 40, W - m - 40, i / 6)),
          at7 = v => {
            const i = Math.min(5, Math.floor(v));
            return lerp(X7[i], X7[i + 1], v - i);
          },
          p = (t * 0.36) % 8.6,
          q = now(),
          dt = c ? Math.min(0.06, q - (c._l || q)) : 0;
        let x = at7(clamp(p - 0.7, 0, 6)),
          up = io(seg(p, 0, 1)) * (1 - io(seg(p, 7.3, 8.4)));
        if (calm || V.cold) {
          x = X7[3];
          up = 1;
        }
        if (c) {
          c._l = q;
          const on = c._hx !== undefined && c._hx !== null;
          c._hk = clamp((c._hk || 0) + (on ? dt : -dt) * 2.4);
          if (on) c._x = c._hk < 0.02 || c._x === undefined ? c._hx : c._x + (c._hx - c._x) * (1 - Math.exp(-dt * 7));
          const k = io(c._hk);
          if (k > 0) {
            x = lerp(x, c._x, k);
            up = lerp(up, 1, k);
          }
          c._fps = c._hk > 0 ? 60 : 30;
        }
        const up7 = Math.min(H * 0.22, 90),
          dn7 = Math.min(H * 0.34, 170),
          H7 = H - up7 * 0.55 - dn7 * 0.62;
        V.glows(
          s,
          [
            {
              box: [0, up7 * 0.55, W, H7],
              see: [0, 0, W, H],
              t,
              l: {
                r: SEVEN,
                q: 240,
                f: () =>
                  LP.hill({
                    x: x / W,
                    y: 0.84,
                    w: clamp(((X7[1] - X7[0]) / H7) * 1.15, 0.42, 1.3),
                    h: 0.2 + 0.7 * up,
                    s: 0.2,
                    b: 0.5,
                    lean: 0.06 * sin(t * 0.3),
                    a: 1.8,
                    c: 0.92,
                    k: 0.42 - 0.3 * up
                  })
              }
            }
          ],
          { top: [0, up7, 'white'], foot: [H - dn7, H, 'white'], bow: Math.min(46, W * 0.03) }
        );
        s.flush();
      }
    });
    /* ==== the wheel of the day, taken from the identity: the marks stand at their hours round the sun, and the sky is the hour ==== */
    const WH = { E: [], h: 12, to: 12, sel: 0, last: 0, key: '', small: false },
      RADS = Math.PI / 180,
      fontW = (() => {
        let x;
        return (str, f) => {
          x ||= document.createElement('canvas').getContext('2d');
          x.font = `${f} 100px Sans`;
          return x.measureText(str).width / 100;
        };
      })();
    /* two events at the same hour of the clock stand beside one another */
    const spread = L => {
      const S1 = L.map(e => ({ e, a: (e.h % 12) * 30 })).sort((p, q) => p.a - q.a || p.e.h - q.e.h),
        n = S1.length,
        gap = Math.min(14.4, 340 / Math.max(1, n));
      for (let k = 0; k < 40; k++)
        for (let i = 0; i < n; i++) {
          const p = S1[i],
            q = S1[(i + 1) % n],
            d = q.a - p.a + (i === n - 1 ? 360 : 0);
          if (n > 1 && d < gap) {
            p.a -= (gap - d) / 2;
            q.a += (gap - d) / 2;
          }
        }
      S1.forEach(p => {
        p.e.a = (p.a + 360) % 360;
      });
    };
    const fitWe = box => {
      const z = $('h2 a', box);
      if (!z) return;
      z.style.fontSize = '';
      const w = X.measure(X.UP(z.textContent)).w,
        max = box.clientWidth,
        px = parseFloat(getComputedStyle(z).fontSize);
      if (w * px > max) z.style.fontSize = (max / w).toFixed(1) + 'px';
    };
    const seatWheel = (W, H, c) => {
      const sec = c.closest('.scene'),
        H0 = Math.min(H, sec.querySelector('.wt').offsetHeight + sec.querySelector('.wt').offsetTop),
        /* measured anew when the typeface has come */ key =
          W + 'x' + H + '|' + H0 + '|' + fontW('20:30', 600) + fontW('20:30', 500);
      if (WH.key === key) return;
      WH.key = key;
      const small = (WH.small = phone.matches),
        m = mar(X.VW()),
        bar = X.HEAD();
      /* how far the words reach for a sun of 1 */
      const ZR = small ? (H0 < 600 ? 0.235 : 0.205) : 0.168,
        reach = e =>
          1 + ZR * 3.07 + ZR * (small ? fontW('20:30', 600) : Math.max(fontW('20:30', 600), fontW(e.n, 500)));
      let u = 1.3,
        d = 1.3,
        l = 1.3,
        r = 1.3;
      for (const e of WH.E) {
        const R = reach(e),
          x = Math.sin(e.a * RADS) * R,
          y = -Math.cos(e.a * RADS) * R;
        u = Math.max(u, -y + 0.12);
        d = Math.max(d, y + 0.12);
        r = Math.max(r, x + 0.12);
        l = Math.max(l, -x + 0.12);
      }
      fitWe($('.we', sec));
      const ti = $('.wt h1 b', sec);
      ti.style.fontSize = small ? ((W - 2 * m) / X.measure(X.UP(ti.textContent)).w).toFixed(1) + 'px' : '';
      if (small || H0 > W * 1.02) {
        const ld = $('.we .ld', sec),
          wide = $('.we', sec).clientWidth,
          fs = ld ? parseFloat(getComputedStyle(ld).fontSize) : 0,
          rows = q => Math.ceil(((fontW(q, 500) * fs) / wide) * 1.03),
          more =
            ld && ld.offsetHeight
              ? Math.max(
                  0,
                  Math.max(...WH.E.map(e => rows(T((act(e.q) && act(e.q).short) || e.q.e.lead)))) - rows(ld.textContent)
                ) *
                fs *
                1.18
              : 0,
          top = $('.wt h1', sec).getBoundingClientRect().bottom - sec.getBoundingClientRect().top + 14,
          foot = $('.we', sec).getBoundingClientRect().top - sec.getBoundingClientRect().top - 12 - more,
          k = Math.min((foot - top) / (u + d), (W - 20) / (l + r));
        Object.assign(WH, { r: k, cx: W / 2 + ((l - r) * k) / 2, cy: top + (foot - top - (u + d) * k) / 2 + u * k });
      } else {
        const x0 = W * (W < 1000 ? 0.4 : 0.46),
          top = bar + 12,
          k = Math.min((H0 - top - 22) / (u + d), (W - m * 0.7 - x0) / (l + r));
        Object.assign(WH, {
          r: k,
          cx: W - m * 0.7 - r * k - Math.max(0, (W - m * 0.7 - x0 - (l + r) * k) * 0.34),
          cy: top + (H0 - top - 22 - (u + d) * k) / 2 + u * k
        });
      }
      WH.z = WH.r * ZR;
      WH.H0 = H0;
      /* the words are links that lie on the drawing */
      $$('.wl a', sec).forEach((a, i) => {
        const e = WH.E[i],
          left = e.a > 180.01,
          z = WH.z,
          x0 = WH.r + z * 0.3,
          len = z * 2.77 + z * (small ? fontW('20:30', 600) : Math.max(fontW('20:30', 600), fontW(e.n, 500))) + 6,
          h = z * (small ? 1.9 : 2.3);
        a.style.cssText = `left:${WH.cx.toFixed(1)}px;top:${WH.cy.toFixed(1)}px;width:${len.toFixed(1)}px;height:${h.toFixed(1)}px;transform:rotate(${left ? e.a + 90 : e.a - 90}deg) translate(${(left ? -x0 - len : x0).toFixed(1)}px,${(small ? -h / 2 : -z * 0.84).toFixed(1)}px)`;
      });
    };
    const radial = (s, e, cx, cy, r0, k, z, al, small) => {
      const left = e.a > 180.01,
        rot = (left ? e.a + 90 : e.a - 90) * RADS,
        c = Math.cos(rot),
        n = Math.sin(rot);
      s.group(
        [c, n, -n, c, cx, cy],
        () => {
          const x = left ? -r0 : r0,
            side = left ? 'r' : 'l';
          if (small) return s.text(e.t, x, z * 0.35, z, { f: 'b', c: k, al: side, ls: -0.01 });
          s.text(e.t, x, z * 0.02, z, { f: 'b', c: k, al: side, ls: -0.01 });
          s.text(e.n, x, z * 1.08, z, { f: 'm', c: k, al: side, ls: -0.012 });
        },
        al
      );
    };
    V.piece('site.wheel', {
      fluid: true,
      w: 1452,
      h: 1000,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto;
        if (!c || !WH.E.length) return;
        seatWheel(W, H, c);
        const n = now(),
          dt = Math.min(0.05, n - WH.last),
          u = calm ? 99 : V.cameTo(c, 0.95);
        WH.last = n;
        const run = seg(u, 0.1, 2.9);
        /* it begins in the morning and runs up to the hour it is */
        if (run < 1) WH.h = lerp(WH.from, WH.to, X.smooth(run));
        else WH.h = calm ? WH.to : WH.h + (WH.to - WH.h) * (1 - Math.exp(-dt * 5.2));
        if (Math.abs(WH.to - WH.h) < 0.004) WH.h = WH.to;
        /* the strip above the window goes with the hour. Each new colour paints the ground of the whole page, so there are only a few on the way, and the last one when the wheel has arrived */
        if (c._t9 !== WH.h && (WH.h === WH.to || n - (c._t8 || 0) > 0.5)) {
          c._t9 = WH.h;
          c._t8 = n;
          X.under();
        }
        const h = V.wrap(WH.h, 24),
          { cx, cy, r, z, H0 } = WH;
        V.glows(s, [{ box: [0, 0, W, H0], see: [0, 0, W, H], l: V.skyLight(h, 0, 1), t: 0 }], {
          foot: [H0, H, 'white'],
          bow: -W * 0.012
        });
        s.sk = { h, y0: 0, y1: H0 };
        const at = y => V.skyHex(h, clamp(y / H0), s.k),
          k = V.oneInk([-0.42, -0.2, 0, 0.2].flatMap(q => [at(cy + q * r), V.skyHex(h, clamp((1 - q) / 2), s.k)])),
          grow = X.smooth(seg(u, 0, 0.9));
        s.lit(V.S.disc(cx, cy, r * lerp(0.86, 1, grow)), { r: h, l: [0, cy + r, 0, cy - r] });
        s.flush();
        WH.E.forEach((e, i) => {
          const g = X.smooth(seg(u, 0.35 + i * 0.075, 0.95 + i * 0.075));
          if (g <= 0) return;
          const v = e.a * RADS,
            sn = Math.sin(v),
            cs = -Math.cos(v),
            ink1 = V.oneInk([0.6, 2, 4, 6, 8, 9.5].map(q => at(cy + cs * (r + z * q)))),
            run1 = clamp(1 - Math.abs(h - e.h - 0.35) / 0.6),
            on = Math.max(run1, e.on || 0),
            r0 = r + z * 0.72,
            l = z * 1.75 * g;
          s.flat(
            V.S.bar(cx + sn * r0, cy + cs * r0, cx + sn * (r0 + l), cy + cs * (r0 + l), z * (0.52 + 0.6 * on)),
            ink1
          );
          radial(s, e, cx, cy, r0 + z * 1.75 + z * 0.6, ink1, z, g, WH.small);
        });
        let live = false;
        WH.E.forEach((e, i) => {
          const q = i === WH.sel ? 1 : 0;
          e.on = (e.on || 0) + (q - (e.on || 0)) * (calm ? 1 : 1 - Math.exp(-dt * 9));
          if (Math.abs(q - e.on) > 0.01) live = true;
          else e.on = q;
        });
        V.tilt(s, -0.1, cx, cy, () =>
          s.text(WH.word, 0, r * WH.ws * 0.27, r * WH.ws, { f: 'h', al: 'c', c: k, opt: true, a: grow })
        );
        s.flush();
        /* the words on the left look for their ink on the sky behind them */
        const mv = run < 1 || WH.h !== WH.to;
        if ((mv && n - (WH.tick || 0) > 0.09) || (!mv && WH.inkH !== h + '|' + WH.key)) {
          WH.tick = n;
          WH.inkH = mv ? '' : h + '|' + WH.key;
          const sec = c.closest('.scene'),
            b0 = sec.getBoundingClientRect(),
            of = e => {
              const b = e.getBoundingClientRect();
              return V.oneInk([0, 0.25, 0.5, 0.75, 1].map(q => at(b.top - b0.top + b.height * q)));
            },
            a = of($('.wt h1', sec)),
            b = of($('.we', sec));
          sec.style.setProperty('--w1', a);
          sec.style.setProperty('--w2', b);
          sec.style.setProperty('--w3', b === '#000000' ? W0 : K);
          const p = V.oneInk([at(8), at(X.HEAD())]) === '#000000' ? 'white' : 'black';
          if (sec.dataset.paper !== p) {
            sec.dataset.paper = p;
            V.under();
          }
        }
        c._fps = mv || live || u < 3.4 ? 60 : 1;
      }
    });
    /* what the wheel says on its left side about the event that is chosen */
    const sayWheel = (sec, i, still) => {
      if (WH.sel === i && WH.said === i) return;
      WH.sel = WH.said = i;
      const { q } = WH.E[i],
        e = q.e,
        box = $('.we', sec),
        a = act(q),
        free = e.free || gone(q),
        day = q.day === today ? two('Today', 'Heute') : wday(q.day);
      $$('.wl a', sec).forEach((l, j) => l.toggleAttribute('aria-current', j === i));
      const put = () => {
        box.innerHTML = `<h2><a href="${ev(q)}">${T(e.name)}</a></h2><p class="ld">${T((a && a.short) || e.lead)}</p><p class="wh">${day}, ${e.from}${two(' to ', ' bis ')}${e.to || ''}${e.to ? ', ' : ''}${esc(pname(e.place))}${gone(q) ? ', ' + away(q) : ''}</p><p class="wb"><span class="eu">${gone(q) ? '' : cost(e)}</span><a class="btn" href="${free ? ev(q) : buy(q)}">${free ? two('More', 'Mehr') : 'Ticket'}</a></p>`;
        fitWe(box);
        WH.inkH = '';
        box.classList.remove('out');
      };
      /* the new words are there at once and only grow bright, the button stays */ const n2 = now(),
        fast = n2 - (WH.wait || -9) < 0.5;
      WH.wait = n2;
      put();
      if (!still && !calm && !fast)
        [...box.children].forEach(e => {
          if (!e.classList.contains('wb'))
            e.animate(
              [
                { opacity: 0.15, transform: 'translateY(6px)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' }
            );
        });
    };
    V.dayWheel = sec => {
      if (!sec) return;
      sec._tint = () => {
        const y = X.HEAD() * 0.5 - sec.getBoundingClientRect().top,
          H0 = WH.H0 || 1,
          h = V.wrap(WH.h, 24),
          k = clamp((y - H0) / Math.max(1, sec.offsetHeight - H0));
        return y < H0 ? V.skyHex(h, clamp(y / H0)) : V.mixHex(V.skyHex(h, 1), W0, io(k));
      };
      const c = $('canvas', sec),
        left = all.filter(q => !gone(q) && (q.day > today || q.day === today)),
        d = left[0]?.day || F.days[0],
        L = all.filter(q => q.day === d),
        nx = L.findIndex(q => !gone(q) && (d > today || q.e.h > hour()));
      WH.E = L.map(q => ({ q, h: q.e.h, t: q.e.from, n: two(q.e.name) }));
      spread(WH.E);
      const tom = new Date(Date.parse(today) + 864e5).toISOString().slice(0, 10);
      WH.word = d === today ? two('TODAY', 'HEUTE') : d === tom ? two('TOMORROW', 'MORGEN') : X.UP(wday(d));
      WH.ws = Math.min(0.86, 2.42 / Math.max(1, V.inkBox ? hw(WH.word) : 2.7));
      WH.sel = -1;
      WH.home = d === today ? hour() : L[Math.max(0, nx)].e.h + 0.35;
      WH.to = WH.home;
      WH.from = Math.min(WH.to - 1, Math.max(6.6, L[0].e.h - 1.2));
      WH.h = calm ? WH.to : WH.from;
      $('.wl', sec).innerHTML = L.map(
        q => `<a href="${ev(q)}" aria-label="${T(q.e.name)}, ${q.e.from}, ${esc(pname(q.e.place))}"></a>`
      ).join('');
      const go = i => {
        sayWheel(sec, i);
        WH.to = WH.E[i].h + 0.35;
        if (c) c._fps = 60;
      };
      sayWheel(sec, Math.max(0, nx), true);
      $$('.wl a', sec).forEach((a, i) => {
        a.addEventListener('pointerenter', p => {
          if (p.pointerType === 'mouse' && !V.rolls()) go(i);
        });
        a.addEventListener('focus', () => go(i));
        a.addEventListener('click', p => {
          if ((WH.touch && WH.sel !== i) || phone.matches) {
            p.preventDefault();
            go(i);
          }
        });
        a.addEventListener('pointerdown', p => {
          WH.touch = p.pointerType !== 'mouse';
        });
      });
      sec.addEventListener('click', p => {
        if (!phone.matches || p.target.closest('a')) return;
        const b = sec.getBoundingClientRect(),
          x = p.clientX - b.left - WH.cx,
          y = p.clientY - b.top - WH.cy,
          far = Math.hypot(x, y) / WH.r;
        if (far < 0.7 || far > 3.1) return;
        const a = (Math.atan2(x, -y) / RADS + 360) % 360,
          near = WH.E.map((e, i) => [Math.abs(((e.a - a + 540) % 360) - 180), i]).sort((p, q) => p[0] - q[0])[0];
        if (near[0] < 13) go(near[1]);
      });
    };
    const hw = w => {
      let q = 0;
      for (const ch of w) q += V.fonts.h.g[ch]?.[0] ?? 0;
      return q / (V.fonts.h.u || 1000);
    };

    /* ==== the halls and what they are used for ==== */
    const deal = (a, b) => `<p class="go2">${a}${b || ''}</p>`,
      use1 = ([k, q]) => ({
        pic: q.pic,
        alt: two(q.lead),
        name: T(q.name),
        lead: T(q.lead),
        href: to('space', k),
        more: deal(`<a class="btn" href="${to('space', k)}">${two('See this space', 'Raum ansehen')}</a>`)
      });
    PAGE.spaces = () => {
      V.leafScene($('.uses'), Object.entries(F.spaces).map(use1));
      V.siteList($('.sites'), X.spots(['4', '2', '7', '14', '110', 'court'], true));
      V.air($('.air'), X.spots(['4', '2', '7', '110', 'court'], true), '');
    };
    const space0 = PAGE.space;
    PAGE.space = () => {
      space0();
      const E = Object.entries(F.spaces),
        i = Math.max(
          0,
          E.findIndex(([k]) => k === slug)
        );
      $('.row3').innerHTML = [1, 2, 3]
        .map(q => E[(i + q) % E.length])
        .map(
          ([k, q]) =>
            `<a href="${to('space', k)}">${pic(q.pic, two(q.lead), '(max-width:719px) 100vw,33vw')}<b>${T(q.name)}</b><span>${T(q.lead)}</span></a>`
        )
        .join('');
    };
    PAGE.exhibitions = () => {
      V.hallScene($('.hall1'), 'art-installations');
      put('.hint', esc(hint()));
      V.leafScene(
        $('.uses'),
        F.exhibitions.map(x => ({
          pic: x.pic,
          alt: two(x.lead),
          name: T(x.name),
          lead: T(x.lead),
          href: to('exhibition', x.id),
          more:
            `<p class="wh">${V.openNow(x) || T(x.hours)}<br><a href="${to('place', x.place)}">${esc(pname(x.place))}</a>, ${T(F.disciplines[x.d].name)}</p>` +
            deal(
              `<a class="btn" href="${to('exhibition', x.id)}">${two('About this exhibition', 'Mehr zur Ausstellung')}</a>`
            )
        })),
        true
      );
      const L = all
        .filter(
          q =>
            !gone(q) &&
            q.day >= today &&
            (q.e.show || ['photography', 'fine-arts', 'art-installations'].includes(q.e.d))
        )
        .slice(0, 4);
      if (L.length) V.dayLines($('.folk1 .ls'), L, { date: true, open: 0 });
      else $('.folk1').remove();
    };
    PAGE.programme = () => {
      V.dayWheel($('.wheel1'));
      V.signsScene($('.all13 .signs3'), 'all');
      $('.prog>.hint').textContent = hint();
      const host = $('.days2'),
        week = $('.week7'),
        sift = $('.sift2'),
        sel = $('.one select'),
        wall1 = $('.cal1'),
        all1 = two('All', 'Alle');
      let d = X.IDS.includes(slug) ? slug : '',
        way = 'week',
        cal = null,
        listed = null;
      week.innerHTML = F.days
        .map(
          q =>
            `<button type="button" data-day="${q}" aria-label="${date(q)}"${q < today ? ' class="past"' : ''}><span>${wday(q).slice(0, two(3, 2))}</span> ${+q.slice(8)}</button>`
        )
        .join('');
      sift.innerHTML =
        `<button type="button" class="every" data-d="">${all1}</button>` +
        X.IDS.map(
          q =>
            `<button type="button" data-d="${q}" aria-label="${T(F.disciplines[q].name)}" title="${T(F.disciplines[q].name)}">${sign(q)}</button>`
        ).join('');
      sel.innerHTML =
        `<option value="">${innerWidth < 380 ? all1 : two('All disciplines', 'Alle Sparten')}</option>` +
        X.IDS.map(q => `<option value="${q}">${T(F.disciplines[q].name)}</option>`).join('');
      const spy = () => {
        const y = X.HEAD() + $('.tools').offsetHeight + 40;
        let on = $('.day2', host);
        for (const e of $$('.day2', host)) if (e.getBoundingClientRect().top <= y) on = e;
        $$('button', week).forEach(b => b.setAttribute('aria-pressed', b.dataset.day === on?.dataset.day));
      };
      const turn1 = (w, move) => {
        way = w;
        const on = w === 'week';
        $$('.ways2 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === w));
        host.hidden = on;
        wall1.hidden = !on;
        if (!on && listed !== d) {
          listed = d;
          dayList(host, d);
        }
        $('.prog').classList.toggle('walled', on);
        X.root.classList.toggle('walled1', on);
        if (on && !cal) {
          cal = V.weekWall(wall1);
          if (d) cal.sift(d);
        } else if (on) cal.fresh();
        if (move) {
          history.replaceState(null, '', location.pathname + (d ? '?' + d : '') + (on ? '' : '#list'));
          const y = host.hidden ? wall1.getBoundingClientRect().top : host.getBoundingClientRect().top,
            z = $('.tools').offsetHeight;
          V.jump(scrollY + y - z + 1);
        }
        spy();
      };
      $$('.ways2 button').forEach(b => b.addEventListener('click', () => turn1(b.dataset.way, true)));
      const pick = (q, move) => {
        d = q;
        if (way === 'list') {
          listed = d;
          dayList(host, d);
        }
        cal?.sift(d);
        $$('button', sift).forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d));
        sel.value = d;
        if (move) {
          history.replaceState(null, '', location.pathname + (d ? '?' + d : ''));
          const y = host.getBoundingClientRect().top - $('.tools').offsetHeight;
          if (!host.hidden && y < -10) V.jump(scrollY + y + 1, true);
        }
        spy();
      };
      sift.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (b) pick(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.d, true);
      });
      sel.addEventListener('change', () => pick(sel.value, true));
      week.addEventListener('click', e => {
        const b = e.target.closest('button'),
          s =
            b &&
            ($(`.day2:not(.was)[data-day="${b.dataset.day}"]`, host) || $(`.day2[data-day="${b.dataset.day}"]`, host));
        if (s) V.jump(scrollY + s.getBoundingClientRect().top - $('.tools').offsetHeight + 1);
      });
      let q0 = 0;
      addEventListener(
        'scroll',
        () => {
          if (!q0)
            q0 = requestAnimationFrame(() => {
              q0 = 0;
              spy();
            });
        },
        { passive: true }
      );
      phone.addEventListener('change', () => {
        listed = null;
        pick(d);
      });
      pick(d);
      turn1(location.hash === '#list' ? 'list' : 'week');
      if (location.hash === '#list' || location.hash === '#calendar')
        requestAnimationFrame(() =>
          V.jump(
            scrollY + (way === 'list' ? host : wall1).getBoundingClientRect().top - $('.tools').offsetHeight + 1,
            true
          )
        );
    };

    /* ==== the twelve lights as a page can open in them (js/event.js), and what one would say there ==== */
    const SAY = {
        photography: 1,
        'fine-arts': 2,
        'art-installations': 2,
        architecture: 2,
        music: 5,
        literature: 5,
        dance: 10,
        fashion: 2,
        film: 9,
        theatre: 9,
        'culinary-arts': 3,
        'creative-workshops': 4,
        sports: 6,
        'health-wellness': 0
      },
      sayOf = e => (e.h >= 22.5 ? 11 : (SAY[e.d] ?? V.WORDS.reduce((a, w, i) => (w.h <= e.h ? i : a), 0)));
    /* the lights of a page that opens: the name stands at the foot, on one light or in the dark, never half and half. ink: the evening is written in white, foot: the light ends before the name, veil: it is a little darker under the bar */
    const beam = q => t => {
        const k = q.k + 0.012 * sin(t * 0.5);
        return V.sayLight(
          (x, y, as) => {
            const px = (1.03 - x) * as,
              d = Math.abs(y - q.y - k * px) / Math.max(0.02, px * q.w + 0.045);
            return clamp(Math.exp(-Math.pow(d, 2.4)) * lerp(1.05, q.far, clamp(px / 1.7)));
          },
          12,
          () => [q.y, k, q.w, q.far]
        );
      },
      HOURL = {
        6: { r: M.rose, q: 200, ink: W0, f: t => LP.dusk(t, { x: 0.73, y: 0.505, r: 0.22, f: 2.05 }) },
        7: { ...SC.door({ x: 0.8, w: 0.05, y0: 0.17, y1: 0.56 }), ink: W0 },
        8: { r: M.signature, q: 144, ink: W0, say: K, f: beam({ y: 0.14, k: 0.145, w: 0.165, far: 0.7 }) },
        9: { r: M.signature, f: t => LP.horizon(t, { y: 0.59, r: 5.4, up: 0.35 }) },
        10: { ...V.LIT12[10], ink: W0, k: t => [0.665, 0.47, 0.1 + 0.05 * sin(t * 0.4)] },
        11: { r: M.last, ink: W0, f: t => LP.horizon(t, { y: 1.24, r: 1.5, up: 0.96 }) }
      },
      TALLL = {
        6: { r: M.rose, q: 200, ink: W0, f: t => LP.dusk(t, { x: 0.66, y: 0.6, r: 0.17, f: 0.62 }) },
        7: { ...SC.door({ x: 0.84, w: 0.085, y0: 0.2, y1: 0.58, lean: 0.1 }), ink: W0 },
        8: { r: M.signature, q: 144, ink: W0, say: K, f: beam({ y: 0.135, k: 0.36, w: 0.36, far: 0.35 }) },
        9: { r: M.signature, f: t => LP.horizon(t, { y: 0.62, r: 2.6, up: 0.4 }) },
        10: { ...V.LIT12[10], ink: W0, say: W0, k: t => [0.74, 0.5, 0.16 + 0.05 * sin(t * 0.4)] },
        11: { r: M.last, ink: W0, f: t => LP.horizon(t, { y: 1.32, r: 1.3, up: 0.84 }) }
      },
      hourLamp = (i, tall) => (tall ? TALLL : HOURL)[i] || V.LIT12[i];
    V.sayOf = sayOf;
    V.hourLamp = hourLamp;
    V.restLamp = i => (FLAT[i] ? { r: FLAT[i].r, q: 96, f: t => V.byColumn(x => FLAT[i].a(x, t)) } : V.LIT12[i]);
    /* the light of the room where the ticket lies. The word stands on one light, and in a low strip, on a phone, the whole strip is lit */
    const ROOM1 = {
      7: { ...SC.door({ x: 0.845, w: 0.08, y0: 0.2, y1: 0.66, lean: 0.03 }), ink: W0, at: [0.09, 0.35, 0.6, 0.3] },
      8: { r: M.signature, q: 144, ink: K, f: t => LP.projector(t, { x: -0.34, y: 0.52, a: 0, w: 0.37 }) },
      10: { ...V.LIT12[10], k: t => [0.72, 0.3, 3.62 + 0.05 * sin(t * 0.4)] }
    };
    V.roomLamp = (i, as) =>
      as > 1.8
        ? FLAT[i]
          ? { r: FLAT[i].r, q: 200, f: t => V.byColumn(x => FLAT[i].b(x, t, as)) }
          : lampFor(i, 0)
        : ROOM1[i] || V.LIT12[i];
    /* ==== a discipline: the hall, when it is on, and the way in ==== */
    /* what one would say there, and the light it stands in: the dark lights stay in the evening, in the morning the two lights meet */
    V.SAYD = {
      photography: { i: 2 },
      'fine-arts': { i: 8 },
      'art-installations': { i: 1 },
      music: { i: 5 },
      dance: { i: 10, l: 'meet' },
      fashion: { i: 2 },
      literature: { i: 5 },
      'culinary-arts': { i: 3 },
      film: { i: 9, l: 'meet' },
      theatre: { i: 9, l: 'meet' },
      'creative-workshops': { i: 4 },
      sports: { i: 6, l: 'meet' },
      'health-wellness': { i: 0 }
    };
  }
);
;window.VACV&&VACV('282103',document.currentScript);
