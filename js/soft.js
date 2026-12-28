/* The same lights on a computer without a graphics card.
   The formulas are those of glow.js and glass.js. The processor works them out on a coarse net of points, no more than it can do in a few thousandths of a second;
   between the points the colours run on evenly, and every point of the picture gets its grain. So the picture is the same, and the page stays free.
   This file is only fetched when it is needed. */
(() => {
  const V = window.VAC,
    C = V.gpu;
  if (!C) return;
  const { sqrt, abs, pow, exp, sin, cos, atan2, floor, min, max, log, round } = Math,
    TAU = Math.PI * 2,
    W0 = '#ffffff';
  const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x),
    sm = x => {
      x = x < 0 ? 0 : x > 1 ? 1 : x;
      return x * x * (3 - 2 * x);
    },
    edge = x => {
      x = sat(x);
      return x + (x * x * (3 - 2 * x) - x) * 0.6;
    },
    mix = (a, b, k) => a + (b - a) * k,
    fract = x => x - floor(x),
    len = (x, y) => sqrt(x * x + y * y),
    step2 = (a, b, x) => sm((x - a) / (b - a));

  /* ==== where on its ramp a light stands at a point: 0 its darkest colour, 1 its brightest. n: its kind and its numbers, as for the card; b: the box it stands in; one: how far apart two points of the net are ==== */
  const KINDS = [
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0 = 0] = n;
      return (gx, gy) => {
        const e = len(X(gx) * as - a0, Y(gy) - a1) - a2;
        return e < 0 ? 1 - (b0 > 0 ? sat(-e * b0) : 0) : sat(1 - e * a3);
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3] = n;
      return (gx, gy) => sat(1 - pow(len(X(gx) * as - a0, Y(gy) - a1) * a2, a3));
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0 = 0] = n;
      return (gx, gy) => {
        const y = Y(gy),
          x = X(gx) * as - a0,
          e = len(x, y - a1 - b0),
          up = e < a2 ? 1 - (0.16 * e * e) / (a2 * a2) : sat(0.8 - pow((e - a2) * a3, 0.78) * 0.74);
        if (y < a1 - 0.004) return up;
        const h = sat((y - a1) / (1 - a1)),
          q = abs(x) / (0.3 + 0.5 * h),
          dn = sat(0.16 + 0.42 * exp(-q * q) * pow(1 - h, 1.4));
        return mix(up, dn, sm((y - a1 + 0.004) / 0.008));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0 = 0] = n,
        band = (x, y, d, k) => {
          const off = 0.1 * d * sin(k * 2.7 + b0),
            wide = mix(0.75, 1.15, 0.5 + 0.5 * sin(k * 1.9));
          return (
            1 -
            pow(len(((x - a1 - off) * as) / wide, (y - a0) * 0.92) * a2, 0.86) -
            (k - 2 * floor(k / 2) > 0.5 ? 0.1 : 0) * sqrt(d)
          );
        };
      return (gx, gy) => {
        const x = X(gx),
          y = Y(gy),
          up = sat(1 - pow(len((x - a1) * as, y - a0 + 0.02) * a2, 0.86));
        if (y < a0 - 0.003) return up;
        const h = max(0, (y - a0) / (1 - a0)),
          c = pow(h, 0.62) * 8.5 - a3,
          k = floor(c),
          f = c - k,
          e = min(f, 1 - f),
          m = sm(e / 0.16);
        let v = band(x, y, h, k);
        if (e < 0.09) v = mix(v, band(x, y, h, f < 0.5 ? k - 1 : k + 1), 0.5 * (1 - e / 0.09));
        v = sat(v - 0.11 * (1 - m));
        return mix(up, v, sm((y - a0 + 0.003) / 0.006));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0 = 0] = n;
      return (gx, gy) => {
        const v = (Y(gy) - a1) / a3,
          u = (X(gx) - a0) / a2 - (1 - v) * b0,
          s = 0.1 + 0.13 * sat(v),
          gl = sat(0.5 - pow(len(max(0, max(-u, u - 1)) * a2 * as, max(0, max(-v, v - 1)) * a3) / 0.62, 0.7) * 0.52);
        if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return gl;
        const p = fract(u * 3),
          q = fract(v * 4);
        return gl + (0.98 - gl) * sm((min(p, 1 - p) - 0.02) / s) * sm((min(q, 1 - q) - 0.02) / s) * mix(1, 0.84, v);
      };
    },
    (n, as, X, Y, b, one) => {
      const [, a0, a1, a2, a3, b0 = 0, b1 = 0] = n,
        W = a1 * as,
        ox = one / b[2],
        oy = one / b[3],
        prop = b[2] / b[3];
      return (gx, gy) => {
        const x = X(gx),
          y = Y(gy),
          x1 = (x - a0) * as;
        if (y <= a3) {
          const v = sat(0.8 - pow(len(max(0, abs(x1) - W), max(0, a2 - y)) / 0.5, 0.55) * 0.86);
          return mix(v, 1, sat((a1 - abs(x - a0)) / ox + 0.5) * sat((y - a2) / oy + 0.5));
        }
        const f = min((y - a3) / (1 - a3), 1.35),
          e = abs(x1 + f * b0 * as) - mix(W, W * b1, f),
          v = sat((0.8 - pow(max(0, e) / 0.52, 0.55) * 0.86) * mix(1, 0.8, f)),
          hw = a1 * mix(1, b1, f),
          so = min((0.17 * pow(f, 0.8)) / prop, hw * 1.7) + 0.6 * ox,
          c1 = a0 - f * b0,
          u = sm(min(x - c1 + hw + so * 0.5, c1 + hw + so * 0.5 - x) / so);
        return mix(v, max(v, mix(1, 0.7, pow(f, 0.72)) * u), sm((u - 0.5) / 0.3));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3] = n;
      return (gx, gy) => {
        const x = X(gx) * as - a0,
          y = Y(gy) - a1;
        return sat(exp(-pow(abs(atan2(y, x) - a2) * a3, 2.4)) * mix(1.05, 0.8, sat(len(x, y) / 1.1)));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3] = n;
      return (gx, gy) => {
        const x = X(gx) * as - a0,
          y = Y(gy) - a1,
          an = fract((atan2(x, -y) - a2) / TAU),
          e = min(0.2, 0.014 / max(len(x, y), 0.02));
        return sat(pow(an, a3) * sm((1 - an) / max(0.008, e)));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3] = n;
      return (gx, gy) => {
        const x = X(gx),
          y = Y(gy);
        return sat(0.5 + ((x - 0.5) * a0 * as + (y - 0.5) * a1) * a2 + 0.05 * sin((x * as * 1.2 - y) * 2.2 + a3));
      };
    },
    (n, as, X, Y) => {
      const a0 = n[1];
      return (gx, gy) => sat(((1 - X(gx)) * 0.8 + Y(gy) * 0.34 + a0) * 1.02 - 0.06);
    },
    (n, as, X, Y, b) => {
      const [, a0, a1, a2, a3, ...P] = n,
        m = a3 | 0,
        via = q => {
          for (let i = 1; i < m; i++)
            if (q <= P[i * 2] || i === m - 1)
              return mix(P[i * 2 - 1], P[i * 2 + 1], sat((q - P[i * 2 - 2]) / (P[i * 2] - P[i * 2 - 2])));
          return P[m * 2 - 1];
        };
      return (gx, gy) => via(fract((atan2((Y(gy) - a1) * b[3], (X(gx) - a0) * b[2]) - a2) / TAU));
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3] = n;
      return (gx, gy) => mix(a2, a3, sat((Y(gy) - a0) / (a1 - a0)));
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3 = 0.26] = n;
      return (gx, gy) => {
        const p = (1.03 - X(gx)) * as,
          e = abs(Y(gy) - a0 - a1 * p) / max(0.02, p * a2 + 0.045);
        return sat(exp(-pow(e, 2.4)) * mix(1.05, a3, sat(p / 1.7)));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0, b1, b2, b3, c0, c1, , c3, d0, d1, d2] = n;
      return (gx, gy) => {
        const y = Y(gy),
          x = X(gx) * as - a0,
          y1 = y - a1,
          m = len(x, y1),
          r = m * a2,
          w = (x * b0 + y1 * b1) / max(m, 0.0001),
          R = r / (1 + b2 * w * sm(r / 0.8)),
          e = sat(1 - R);
        let l = e * e * (3 - 2 * e);
        l += c3 * sin(TAU * (R * 1.3 - c0)) * sm(e / 0.3) * sm(R / 0.4);
        const z = (R - a3 * 1.2) / 0.12;
        l += b3 * exp(-z * z) * (1 - a3) * sm(e / 0.22);
        return sat(0.3 * (1 - sm((y - d0) * d1)) * (1 - sm(1 - y * d2)) + c1 * 0.7 * sat(l));
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0, b1, b2, b3, c0, c1, c2 = 0, c3 = 0, d0 = 0, d1 = 0, d2 = 1] = n;
      return (gx, gy) => {
        const x = X(gx) * as - a0,
          y = Y(gy) - a1,
          up = y <= 0,
          D = up ? -y : y;
        let v = 0;
        if (c2 < 1) {
          const g = exp(-pow(abs(up ? x + b2 * D : x) * a2, b3));
          v = sat((1 - c1 * (1 - g)) * (1 - pow(D / (up ? b0 + (a3 - b0) * g : b1 * (0.45 + 0.55 * g)), c0)));
        }
        return c2 <= 0 ? v : mix(v, sat(1 - pow(len(x * c3, y * (up ? d0 : d1)), d2)), c2);
      };
    },
    (n, as, X, Y) => {
      const [, a0, a1, a2, a3, b0 = 0, b1 = 0] = n;
      return (gx, gy) => {
        const x = X(gx) - a0,
          y = Y(gy) - a1,
          w = atan2(y, x);
        return sm(1.02 - len(x * a2, y * a3) * (1 + 0.045 * sin(w * 2 + b0) + 0.03 * sin(w * 3 - b1)));
      };
    }
  ];
  const placeOf = (q, as, b, one) => {
    const x0 = b[0] + q.dx * b[2],
      iw = 1 / b[2],
      y0 = b[1],
      ih = 1 / b[3],
      f = KINDS[q.n[0]];
    return f
      ? f(
          q.n,
          as,
          g => (g - x0) * iw,
          g => (g - y0) * ih,
          b,
          one
        )
      : () => 0;
  };

  /* ==== the glasses, one after the other as in glass.js. P: the light behind, w: the twelve numbers of the glass, m: how far it has taken form ==== */
  const saw = (f, e) => {
      f = fract(f);
      const a = 1 - e;
      return f < a ? f / a : 1 - sm((f - a) / e);
    },
    stair = (u, e) => {
      const i = floor(u),
        f = u - i,
        a = 1 - e;
      return i + (f < a ? 0 : sm((f - a) / e));
    };
  const play = (u, e, w) => {
    const i = floor(u),
      f = u - i,
      q = sin(i * 2.4 + w) * 0.6 + sin(i * 1.13 - w * 0.7 + 1) * 0.4,
      a = 1 - e;
    return f < a ? q : mix(q, sin((i + 1) * 2.4 + w) * 0.6 + sin((i + 1) * 1.13 - w * 0.7 + 1) * 0.4, sm((f - a) / e));
  };
  const half = (e, s) => {
    e /= s;
    return e < 0 ? 0 : e > 0.5 ? 0.5 : e;
  };
  const seenOf = (w, P, W, H) => {
    if (!w) return (x, y) => P(x, y);
    const a1 = w.n || 0,
      a2 = w.push || 0,
      a3 = w.shade || 0,
      bx = w.x || 0,
      by = w.y || 0,
      bz = w.size || 1,
      bw = w.from || 0,
      c0 = w.c0 || 0,
      c1 = w.c1 || 0,
      c2 = w.c2 || 0,
      c3 = w.c3 || 0;
    const disc = (x, y, cx, cy, r, soft, p, m) => {
      const qx = x - cx,
        qy = y - cy,
        d = len(qx, qy),
        k = sm((r - d) / soft + 0.5) * m;
      if (k <= 0) return p;
      const v = d / r;
      return mix(p, sat(P(cx + qx * a2, cy + qy * a2) + a3 * (0.5 - v * v)), k);
    };
    switch (w.k) {
      case 1: {
        const e = half(c0, bz);
        return (x, y, m) => {
          const u = (x - bx) / bz + bw,
            s = saw(u, e) - 0.5;
          return sat(
            P(
              x + m * c1 * s,
              y + m * (a2 * s + (c2 ? c2 * (stair(u, e) - a1 * 0.5) : 0) + (c3 ? c3 * play(u, e, by) : 0))
            ) +
              m * a3 * s
          );
        };
      }
      case 2:
      case 13: {
        const e = half(c0, bz),
          many = w.k === 13;
        return (x, y, m) => {
          const ox = many ? bx + (x < bx ? -c1 : c1) : bx,
            qx = x - ox,
            qy = y - by,
            r = max(len(qx, qy), 1),
            u = r / bz + bw,
            s = saw(u, e) - 0.5;
          let dx = qx / r,
            dy = qy / r;
          if (!many) m *= sat(r / bz - 0.2);
          if (c3) {
            const z = c2 + c3 * stair(u, e),
              cz = cos(z),
              sz = sin(z),
              nx = dx * cz - dy * sz;
            dy = dx * sz + dy * cz;
            dx = nx;
            const R = max(0, r + a2 * s);
            return mix(P(x, y), sat(P(ox + dx * R, by + dy * R) + a3 * s), m);
          }
          const R = max(0, r + m * a2 * s);
          return sat(P(ox + dx * R, by + dy * R) + m * a3 * s);
        };
      }
      case 3:
        return (x, y, m) => {
          const qx = x - bx,
            qy = y - by,
            r = len(qx, qy),
            u = atan2(qx, -qy) / bz + bw,
            s = saw(u, half(c0, max(r * bz, 1))) - 0.5,
            z = m * a2 * s,
            cz = cos(z),
            sz = sin(z);
          return sat(P(bx + qx * cz - qy * sz, by + qx * sz + qy * cz) + m * sat(r / c1 - 0.3) * a3 * s);
        };
      case 4:
        return (x, y, m) => {
          const st = TAU / a1,
            k = floor(atan2(y - by, x - bx) / st + bw + 0.5) - bw,
            p = disc(x, y, bx + bz * cos(k * st), by + bz * sin(k * st), c0, c3, P(x, y), m);
          return c1 > 0 ? disc(x, y, bx, by, c1, c3, p, m) : p;
        };
      case 5:
        return (x, y, m) => {
          const cx = bx + (floor((x - bx) / bz) + 0.5) * bz,
            cy = by + (floor((y - by) / bz) + 0.5) * bz;
          if (bw <= 0) return disc(x, y, cx, cy, c0, c3, P(x, y), m);
          const hx = x - cx,
            hy = y - cy,
            d = len(hx, hy),
            k = sm((c0 - d) / c3 + 0.5) * m,
            p = P(x, y);
          if (k <= 0) return p;
          const v = d / c0;
          return mix(p, sat(P(mix(cx, c1, bw) + hx * a2, mix(cy, c2, bw) + hy * a2) + a3 * (0.5 - v * v)), k);
        };
      case 6:
        return (x, y, m) => {
          const ix = floor((x - bx) / bz),
            iy = floor((y - by) / c1),
            cx = bx + (ix + 0.5) * bz,
            cy = by + (iy + 0.5) * c1,
            qx = x - cx,
            qy = y - cy,
            k = sm(min(bz * 0.5 - c2 - abs(qx), c1 * 0.5 - c2 - abs(qy)) / c3 + 0.5) * m,
            p = P(x, y);
          if (k <= 0) return p;
          let ex = cx,
            ey = cy;
          if (bw > 0) {
            ex = mix(cx, 0.5 * W, bw);
            ey = mix(cy, 0.5 * H + c0 * sin((ix + iy * 3) * 0.55 + a1), bw);
          }
          return mix(p, sat(P(ex + qx * a2, ey + qy * a2) + a3 * (qy / c1)), k);
        };
      case 7:
        return (x, y, m) => {
          const v = abs(y - by) / bz,
            k = sm(((1 - v) * bz) / c3 + 0.5) * m * sm((c0 - x) / c1 + 0.5),
            p = P(x, y);
          return k <= 0 ? p : mix(p, sat(P(bx + (x - bx) * c2, by + (y - by) * a2) + a3 * (0.5 - v * v)), k);
        };
      case 8:
        return (x, y, m) => {
          const qx = x - bx,
            qy = y - by,
            r = max(len(qx, qy), 1),
            s = saw(log(1 + r / bz) * a1 + bw, half(c0 * a1, r + bz)) - 0.5,
            R = max(0, r + m * a2 * s * (r / bz)) / r;
          return sat(P(bx + qx * R, by + qy * R) + m * a3 * s);
        };
      case 9: {
        const e = half(c0, bz);
        return (x, y, m) => {
          const u = (y - by) / bz + bw,
            s = saw(u, e) - 0.5;
          return sat(
            P(
              x + m * (a2 * s + (c2 ? c2 * (stair(u, e) - a1 * 0.5) : 0) + (c3 ? c3 * play(u, e, bx) : 0)),
              y + m * c1 * s
            ) +
              m * a3 * s
          );
        };
      }
      case 14: {
        const e = half(c0, bz);
        return (x, y, m) => {
          const y1 = y + m * c1 * sin(x * c2 + bx),
            u = (y1 - by) / bz + bw,
            s = saw(u, e) - 0.5;
          return sat(P(x + m * (a2 * s + c3 * sin(floor(u) * 2.4)), y1) + m * a3 * s);
        };
      }
      case 10:
        return (x, y, m) => {
          const qx = (x - bx) / bz,
            qy = (y - by) / bz,
            ix = floor(qx),
            iy = floor(qy),
            fx = qx - ix - 0.5,
            fy = qy - iy - 0.5,
            t = ix + iy,
            up = t - 2 * floor(t / 2) < 0.5,
            k = sm((0.5 - abs(up ? fx : fy) - c1) / max(c0 / bz, 0.001) + 0.5) * m,
            p = P(x, y);
          if (k <= 0) return p;
          const cx = bx + (ix + 0.5) * bz,
            cy = by + (iy + 0.5) * bz,
            v = up ? fy : fx;
          return mix(
            p,
            sat(
              (up
                ? P(cx + a2 * sin(ix * 2.4 + bw), y + (y - cy) * a1)
                : P(x + (x - cx) * a1, cy + a2 * sin(iy * 1.9 - bw))) +
                a3 * (0.35 - 3 * v * v)
            ),
            k
          );
        };
      case 11:
        return (x, y, m) => {
          const qx = (x - bx) / bz,
            qy = (y - by) / bz,
            ix = floor(qx),
            iy = floor(qy),
            h = fract(sin(ix * 12.9898 + iy * 78.233) * 43758.5453 + floor(bw)),
            ox = h < 0.5 ? 0 : 1,
            oy = fract(h * 7) < 0.5 ? 0 : 1,
            dx = qx - ix - ox,
            dy = qy - iy - oy,
            r = len(dx, dy),
            k = sm(((1 - c1 - r) * bz) / c3 + 0.5) * m,
            p = P(x, y);
          return k <= 0
            ? p
            : mix(
                p,
                sat(P(bx + (ix + ox) * bz + dx * bz * a2, by + (iy + oy) * bz + dy * bz * a2) + a3 * (0.5 - r)),
                k
              );
        };
      case 12:
        return (x, y, m) => {
          let p = P(x, y);
          const k0 = floor((x - bx) / c1 + 0.5);
          for (let q = -2; q < 3; q++) {
            const k = k0 + q;
            if (k < 0 || k > a1 - 0.5) continue;
            p = disc(x, y, bx + k * c1, by - bz * abs(sin(k * c2 + bw)), c0, c3, p, m);
          }
          return p;
        };
      case 15:
        return (x, y, m) => {
          const qx = x - bx,
            qy = y - by,
            r = max(max(abs(qx) * c1, abs(qy)), 1),
            s = saw(log(1 + r / bz) * a1 + bw, half(c0 * a1, r + bz)) - 0.5,
            R = max(0, 1 + (m * a2 * s) / bz);
          return sat(P(bx + qx * R, by + qy * R) + m * a3 * s);
        };
      case 16: {
        const e = half(c0, bz);
        return (x, y, m) => {
          const up = y < by,
            ox = bx + (up ? c1 : -c1),
            oy = by + (up ? -c2 : c2),
            qx = x - ox,
            qy = y - oy;
          let r, dx, dy;
          if (up ? qx > 0 : qx < 0) {
            r = max(len(qx, qy), 1);
            dx = qx / r;
            dy = qy / r;
          } else {
            r = abs(qy);
            dx = 0;
            dy = qy < 0 ? -1 : 1;
          }
          const s = saw((up ? r : 2 * c2 - r) / bz + bw, e) - 0.5,
            k = m * sat(r / bz - 0.2),
            z = (up ? 1 : -1) * k * a2 * s;
          return sat(P(x + dx * z, y + dy * z) + k * a3 * s);
        };
      }
    }
    return (x, y) => P(x, y);
  };

  /* ==== colours ==== */
  const N = V.MIX.signature.length / 3,
    M = 1024,
    GAM = new Float32Array(4098);
  for (let i = 0; i < 4098; i++) {
    const x = i / 4096;
    GAM[i] = 255 * (x < 0.0031308 ? 12.92 * x : 1.055 * pow(x, 1 / 2.4) - 0.055);
  }
  const gam = x => {
    if (x <= 0) return 0;
    if (x >= 1) return 255;
    x *= 4096;
    const i = x | 0;
    return GAM[i] + (GAM[i + 1] - GAM[i]) * (x - i);
  };
  /* a ramp from the night (-1) over its darkest colour (0) to its brightest (1), and how much the grain moves along it there */
  const tabs = new WeakMap(),
    tabOf = r => {
      let T = tabs.get(r);
      if (T) return T;
      const [U, D] = C.endsOf(r);
      T = new Float32Array((2 * M + 2) * 4);
      for (let i = -M; i <= M + 1; i++) {
        const S = i < 0 ? D : U,
          u = min(1, abs(i) / M) * (N - 1),
          j = min(N - 2, u | 0),
          f = u - j,
          o = (i + M) * 4;
        for (let q = 0; q < 3; q++) T[o + q] = mix(S[j * 3 + q], S[j * 3 + 3 + q], f);
      }
      for (let i = 0; i <= 2 * M + 1; i++)
        T[i * 4 + 3] = abs(T[min(2 * M + 1, i + 20) * 4] - T[max(0, i - 20) * 4]) * 0.5;
      tabs.set(r, T);
      return T;
    };
  const NZ = 512;
  let noise = null;
  const grain = () => {
    if (!noise) {
      const R = V.rnd(27);
      noise = new Int8Array(NZ * NZ);
      for (let i = 0; i < NZ * NZ; i++) noise[i] = Math.round((R() + R() - 1) * 127);
    }
    return noise;
  };

  /* the net: nx by ny points over a part of the picture that is W by H points large, each with red, green, blue and its grain */
  let net = new Float32Array(0),
    line = new Float32Array(0),
    all = null,
    sheet = null,
    X1 = new Uint16Array(0),
    KIND = new Uint8Array(0);
  const spread = (cx, x0, y0, W, H, nx, ny, seed) => {
    const n = W * H,
      w4 = nx * 4,
      F = 65536;
    if (!all || all.length < n) all = new Int32Array(n);
    if (line.length < w4) line = new Float32Array(w4);
    if (X1.length <= nx) X1 = new Uint16Array(nx + 1);
    const O = all,
      L = line,
      P = net,
      Z = grain(),
      sx = (nx - 1) / W,
      sy = (ny - 1) / H,
      ox = ((seed * 197) | 0) & 511,
      oy = ((seed * 89) | 0) & 511;
    for (let k = 0; k < nx; k++) X1[k] = min(W, max(0, Math.ceil(k / sx - 0.5)));
    X1[nx - 1] = W;
    /* whole numbers, 65536 = one step of colour: the processor adds them several times faster */ if (KIND.length < nx)
      KIND = new Uint8Array(nx);
    let was = -1;
    const back = 1 / sx;
    for (let y = 0, i = 0; y < H; y++) {
      const v = (y + 0.5) * sy,
        j = v < ny - 2 ? v | 0 : ny - 2,
        f = v - j,
        a = j * w4,
        b = a + w4,
        nz = ((y + oy) & 511) * NZ;
      /* once for every row of the net: 1 = one plain colour, 2 = far from the ends of the scale, where nothing has to be held back */ if (
        j !== was
      ) {
        was = j;
        for (let k = 0; k < nx - 1; k++) {
          let lo = 1e9,
            hi = -1e9,
            m = 0,
            d = 0;
          for (let q = 0; q < 3; q++) {
            let l1 = 1e9,
              h1 = -1e9;
            for (const o of [a + k * 4 + q, a + k * 4 + 4 + q, b + k * 4 + q, b + k * 4 + 4 + q]) {
              const u = P[o];
              if (u < l1) l1 = u;
              if (u > h1) h1 = u;
            }
            if (l1 < lo) lo = l1;
            if (h1 > hi) hi = h1;
            if (h1 - l1 > d) d = h1 - l1;
          }
          for (const o of [a + k * 4 + 3, a + k * 4 + 7, b + k * 4 + 3, b + k * 4 + 7]) if (P[o] > m) m = P[o];
          KIND[k] = m < 0.4 && d < 0.4 ? 1 : lo > m + 1 && hi + m < 254 ? 2 : 0;
        }
      }
      for (let q = 0; q < w4; q++) {
        const u = P[a + q];
        L[q] = u + (P[b + q] - u) * f;
      }
      for (let k = 0, q = 0; k < nx - 1; k++, q += 4) {
        const xa = X1[k],
          e = i + X1[k + 1] - xa;
        if (e <= i) continue;
        const kind = KIND[k],
          r0 = L[q],
          g0 = L[q + 1],
          b0 = L[q + 2];
        if (kind === 1) {
          const c = -16777216 | (((b0 + 0.5) | 0) << 16) | (((g0 + 0.5) | 0) << 8) | ((r0 + 0.5) | 0);
          for (; i < e; i++) O[i] = c;
          continue;
        }
        const u1 = xa + 0.5 - k * back,
          dr = (L[q + 4] - r0) * sx,
          dg = (L[q + 5] - g0) * sx,
          dh = (L[q + 6] - b0) * sx,
          z1 = (((L[q + 3] + L[q + 7]) * 0.5 * F) / 127) | 0,
          d1 = (dr * F) | 0,
          d2 = (dg * F) | 0,
          d3 = (dh * F) | 0;
        let r = ((r0 + dr * u1 + 0.5) * F) | 0,
          g = ((g0 + dg * u1 + 0.5) * F) | 0,
          h = ((b0 + dh * u1 + 0.5) * F) | 0,
          p = nz + ((xa + ox) & 511);
        if (kind === 2)
          for (; i < e; i++) {
            const z = Math.imul(Z[p], z1);
            p = ((p + 1) & 511) | nz;
            O[i] = -16777216 | ((h + z) & 0xff0000) | (((g + z) >> 8) & 0xff00) | ((r + z) >> 16);
            r = (r + d1) | 0;
            g = (g + d2) | 0;
            h = (h + d3) | 0;
          }
        else
          for (; i < e; i++) {
            const z = Math.imul(Z[p], z1);
            p = ((p + 1) & 511) | nz;
            let R = (r + z) >> 16,
              G = (g + z) >> 16,
              B = (h + z) >> 16;
            R = R > 255 ? 255 : R < 0 ? 0 : R;
            G = G > 255 ? 255 : G < 0 ? 0 : G;
            B = B > 255 ? 255 : B < 0 ? 0 : B;
            O[i] = -16777216 | (B << 16) | (G << 8) | R;
            r = (r + d1) | 0;
            g = (g + d2) | 0;
            h = (h + d3) | 0;
          }
      }
    }
    if (!sheet) sheet = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const c = sheet.canvas;
    if (c.width < W || c.height < H) {
      c.width = max(c.width, W);
      c.height = max(c.height, H);
    }
    sheet.putImageData(new ImageData(new Uint8ClampedArray(O.buffer, 0, n * 4), W, H), 0, 0);
    cx.save();
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.drawImage(c, 0, 0, W, H, x0, y0, W, H);
    cx.restore();
    V.landed(cx);
  };
  /* a colour with its grain goes into the net. to2: the ground it goes over into, wh: how far, fine: how much grain is left */
  let I = 0;
  const put = (l, a, b, wh, t2, fine, slope, amp, jit) => {
    if (wh > 0) {
      let ml = (l + t2[0]) * 0.5,
        ma = (a + t2[1]) * 0.5,
        mb = (b + t2[2]) * 0.5;
      if (t2[0] >= 0.9) {
        const k = 1 - step2(0.3, 0.8, l);
        ml = mix(ml, 0.787, k);
        ma = mix(ma, 0.084, k);
        mb = mix(mb, -0.2955, k);
      }
      const u = (1 - wh) * (1 - wh),
        v = 2 * wh * (1 - wh),
        w = wh * wh;
      l = u * l + v * ml + w * t2[0];
      a = u * a + v * ma + w * t2[1];
      b = u * b + v * mb + w * t2[2];
    }
    const k = step2(0.02, 0.34, l) * (1 - 0.62 * step2(0.72, 1, l)) * (1 - step2(0.985, 0.999, l)),
      p = l + 0.3963377774 * a + 0.2158037573 * b,
      q = l - 0.1055613458 * a - 0.0638541728 * b,
      s = l - 0.0894841775 * a - 1.291485548 * b,
      l3 = p * p * p,
      m3 = q * q * q,
      s3 = s * s * s;
    net[I] = gam(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3);
    net[I + 1] = gam(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3);
    net[I + 2] = gam(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3);
    net[I + 3] = 330 * fine * (amp * k + slope * jit * 25 * k);
    I += 4;
  };

  /* how many points: the smooth lights need few, those with an edge need more */
  V.NET = { light: 26000, sharp: 60000, glass: 56000 };
  const SHARP = { 4: 1, 5: 1, 7: 1, 3: 1, 10: 1 };
  const room = n => {
    if (net.length < n * 4) net = new Float32Array(n * 4);
    I = 0;
  };

  V.softGlows = (s, list, o, ground, sig, box) =>
    s.raw(
      box,
      c => {
        const T = c.getTransform(),
          a = T.a,
          d = T.d,
          cw = c.canvas.width,
          ch = c.canvas.height,
          bow = max(0, o.bow || 0),
          white = e => (e && e[2] !== 'black' ? V.hex2lab(C.hexa(e[2])) : null),
          t0 = white(o.top),
          t1 = white(o.foot),
          P0 = o.top && o.top[3],
          PW = P0 && V.spread(P0),
          PQ = [0, 0, 0, 0],
          tp = o.top && [o.top[0] + bow, o.top[1] + bow],
          ft = o.foot && [o.foot[0] - bow, o.foot[1] - bow],
          area = list.reduce((n, g) => {
            const v = g.see || g.box;
            return n + v[2] * a * v[3] * d;
          }, 1);
        for (const g of list) {
          const v = g.see || g.box,
            xa = max(0, round(v[0] * a + T.e)),
            ya = max(0, round(v[1] * d + T.f)),
            xb = min(cw, round((v[0] + v[2]) * a + T.e)),
            yb = min(ch, round((v[1] + v[3]) * d + T.f)),
            W = xb - xa,
            H = yb - ya;
          if (W < 1 || H < 1) continue;
          const as = g.box[2] / g.box[3],
            q = C.readOne(g.l, g.t || 0, as),
            nx1 = (g.next && g.next.box) || g.box,
            q2 = g.next && C.readOne(g.next.l, g.next.t || 0, nx1[2] / nx1[3]),
            edgy = SHARP[q.n[0]] || (q2 && SHARP[q2.n[0]]),
            st = max(edgy ? 3 : 6, sqrt(area / (edgy ? V.NET.sharp : V.NET.light))),
            nx = max(2, Math.ceil(W / st) + 1),
            ny = max(2, Math.ceil(H / st) + 1),
            P = placeOf(q, min(as, q.cap || 1e9), g.box, st / a),
            R1 = tabOf(g.l.r);
          let P2 = null,
            R2,
            at,
            un,
            reach,
            soft,
            flare;
          if (q2) {
            P2 = placeOf(q2, min(nx1[2] / nx1[3], q2.cap || 1e9), nx1, st / a);
            R2 = tabOf(g.next.l.r);
            at = g.next.at || [0, 0];
            un = s.h;
            soft = g.next.soft || 0.5;
            flare = g.next.flare || 0;
            reach =
              max(
                ...[
                  [0, 0],
                  [s.w, 0],
                  [0, s.h],
                  [s.w, s.h]
                ].map(([x, y]) => len(x - at[0], y - at[1]))
              ) / un;
            reach = g.next.k * (reach + soft);
          }
          room(nx * ny);
          for (let j = 0; j < ny; j++) {
            const gy = (ya + (j * H) / (ny - 1) - T.f) / d;
            for (let i = 0; i < nx; i++) {
              const gx = (xa + (i * W) / (nx - 1) - T.e) / a,
                u = (gx / s.w) * 2 - 1,
                by = bow * u * u;
              let e0 = tp && tp[1] > tp[0] ? edge(1 - (gy + by - tp[0]) / (tp[1] - tp[0])) : 0,
                e1 = ft && ft[1] > ft[0] ? edge((gy - by - ft[0]) / (ft[1] - ft[0])) : 0,
                ep = 0,
                pi = 0,
                pf = 0;
              if (P0 && e0 > 0) {
                const w = sat(gx / s.w) * 64;
                pi = min(63, w | 0) * 4;
                pf = w - pi / 4;
                const z = 3 * pow(sat(((gy + by - tp[0]) / (tp[1] - tp[0])) * 1.25), 0.8),
                  zi = min(2, z | 0),
                  zf = z - zi,
                  w2 = w * 0.5,
                  bi = min(31, w2 | 0),
                  bf = w2 - bi;
                for (let n = 0; n < 4; n++) {
                  const lay = k => {
                    const q = (k * 33 + bi) * 4 + n;
                    return mix(PW[q], PW[q + 4], bf);
                  };
                  PQ[n] = mix(zi ? lay(zi - 1) : mix(P0[pi + n], P0[pi + 4 + n], pf), lay(zi), zf);
                }
                const tw = PQ[3];
                ep = e0 * tw;
                e0 *= 1 - tw;
              }
              const h0 = t0 ? e0 : 0,
                h1 = t1 ? e1 : 0,
                wh = max(h0, h1),
                to2 = h0 > h1 ? t0 : t1;
              if (t0) e0 = 0;
              if (t1) e1 = 0;
              const dm = o.dim && o.dim[2] > 0 ? o.dim[2] * edge((gy - o.dim[0]) / (o.dim[1] - o.dim[0])) : 0;
              if (dm > e1) e1 = dm;
              let fine = 1 - wh,
                p = P(gx, gy);
              p = mix(mix(p, -1, e0), -1, e1);
              let k = (((p + 1) * M + 0.5) | 0) * 4,
                l = R1[k],
                A = R1[k + 1],
                B = R1[k + 2],
                sl = R1[k + 3];
              if (P2) {
                const r = len(gx - at[0], gy - at[1]) / un,
                  z = (reach - r) / soft,
                  kk = sm(z);
                if (kk > 0 || flare) {
                  let w = P2(gx, gy);
                  w = mix(mix(w, -1, e0), -1, e1);
                  const y = (z - 0.5) * 1.9,
                    ring = flare ? exp(-y * y) * abs(flare) * (1 - e0) * (1 - e1) : 0,
                    to = flare > 0 ? 1 : -1;
                  if (ring) {
                    k = (((mix(p, to, ring) + 1) * M + 0.5) | 0) * 4;
                    l = R1[k];
                    A = R1[k + 1];
                    B = R1[k + 2];
                    w = mix(w, to, ring);
                  }
                  k = (((w + 1) * M + 0.5) | 0) * 4;
                  l = mix(l, R2[k], kk);
                  A = mix(A, R2[k + 1], kk);
                  B = mix(B, R2[k + 2], kk);
                  sl = mix(sl, R2[k + 3], kk);
                }
              }
              if (ep > 0) {
                const pl = PQ[0],
                  pa = PQ[1],
                  pb = PQ[2],
                  wp = step2(0.35, 0.7, abs(l - pl)),
                  wl = step2(0.2, 0.3, len(A - pa, B - pb)) * (1 - wp) * step2(0.45, 0.6, min(l, pl)),
                  u1 = (1 - ep) * (1 - ep),
                  v1 = 2 * ep * (1 - ep),
                  w1 = ep * ep;
                l = u1 * l + v1 * mix(mix((l + pl) * 0.5, 0.93, wl), 0.6689, wp) + w1 * pl;
                A = u1 * A + v1 * mix(mix((A + pa) * 0.5, 0.013, wl), 0.0494, wp) + w1 * pa;
                B = u1 * B + v1 * mix(mix((B + pb) * 0.5, -0.005, wl), -0.1738, wp) + w1 * pb;
                fine = mix(fine, 1, ep);
              }
              put(l, A, B, wh, to2, fine, sl, s.amp, s.jit);
            }
          }
          spread(c, xa, ya, W, H, nx, ny, s.seed);
        }
      },
      sig
    );

  V.softGlass = (s, A, B, o) => {
    const W = s.w,
      H = s.h;
    s.raw([0, 0, W, H], c => {
      const T = c.getTransform(),
        a = T.a,
        d = T.d,
        cw = c.canvas.width,
        ch = c.canvas.height,
        bow = max(0, o.bow || 0),
        tp = o.top && [o.top[0] + bow, o.top[1] + bow],
        ft = o.foot && [o.foot[0] - bow, o.foot[1] - bow],
        n0 = o.top && o.top[2] === 'black' ? 1 : 0,
        n1 = o.foot && o.foot[2] === 'black' ? 1 : 0,
        w1 = V.hex2lab(W0),
        K = o.calm || [-2, -1, 2, 3],
        F = o.flash && o.flash[3] > 0 ? o.flash : null,
        k1 = A.g ? A.g.k : 0,
        B1 = min(V.NET.glass, (cw * ch) / 5);
      /* strips are fine across and even along: the net follows them */ let sx = sqrt((cw * ch) / B1),
        sy = sx;
      const along = k1 === 1 ? 1 : k1 === 9 ? 2 : 0;
      if (along && !B) {
        const f = max(1.5, sx / 3.4);
        if (along === 1) {
          sx = f;
          sy = max(4, (cw * ch) / B1 / f);
        } else {
          sy = f;
          sx = max(4, (cw * ch) / B1 / f);
        }
      }
      const nx = max(2, Math.ceil(cw / sx) + 1),
        ny = max(2, Math.ceil(ch / sy) + 1);
      const see = g => {
          const b = g.box || [0, 0, W, H],
            as = b[2] / b[3],
            q = C.readOne(g.l, g.t || 0, as);
          return seenOf(g.g, placeOf(q, min(as, q.cap || 1e9), b, max(sx, sy) / a), W, H);
        },
        PA = see(A),
        RA = tabOf(A.l.r),
        mA = A.m ?? 1;
      let PB, RB, mB, at, soft, reach, flare;
      if (B) {
        PB = see(B);
        RB = tabOf(B.l.r);
        mB = B.m ?? 1;
        at = o.at || [W / 2, H / 2];
        soft = o.soft || 0.5;
        flare = o.flare || 0;
        reach =
          max(
            ...[
              [0, 0],
              [W, 0],
              [0, H],
              [W, H]
            ].map(([x, y]) => len(x - at[0], y - at[1]))
          ) / H;
        reach = sat(o.k) * (reach + soft);
      }
      room(nx * ny);
      for (let j = 0; j < ny; j++) {
        const y = (j * ch) / (ny - 1) / d,
          cy = 1 - step2(K[2], K[3], y / H);
        for (let i = 0; i < nx; i++) {
          const x = (i * cw) / (nx - 1) / a,
            u = (x / W) * 2 - 1,
            by = bow * u * u,
            e0 = tp && tp[1] > tp[0] ? edge(1 - (y + by - tp[0]) / (tp[1] - tp[0])) : 0,
            e1 = ft && ft[1] > ft[0] ? edge((y - by - ft[0]) / (ft[1] - ft[0])) : 0;
          let nb = max(n0 * e0, n1 * e1);
          const w0 = (1 - n0) * e0,
            w2 = (1 - n1) * e1,
            wh = max(w0, w2);
          let fine = 1 - wh;
          if (o.side && o.side[1] > o.side[0]) nb = max(nb, 1 - edge((x - o.side[0]) / (o.side[1] - o.side[0])));
          const calm = step2(K[0], K[1], x / W) * cy;
          let l, a1, b1, sl, k;
          if (B) {
            const r = len(x - at[0], y - at[1]) / H,
              z = (reach - r) / soft,
              kk = sm(z),
              pa = mix(kk < 1 ? PA(x, y, calm * mA) : 0, -1, nb),
              pb = mix(kk > 0 ? PB(x, y, calm * mB * sm(z * 0.7 - 0.35)) : 0, -1, nb),
              v = (z - 0.5) * 1.9,
              ring = exp(-v * v) * flare * (1 - nb);
            k = (((mix(pa, 1, ring) + 1) * M + 0.5) | 0) * 4;
            const k2 = (((mix(pb, 1, ring) + 1) * M + 0.5) | 0) * 4;
            l = mix(RA[k], RB[k2], kk);
            a1 = mix(RA[k + 1], RB[k2 + 1], kk);
            b1 = mix(RA[k + 2], RB[k2 + 2], kk);
            sl = mix(RA[k + 3], RB[k2 + 3], kk);
          } else {
            k = (((mix(PA(x, y, calm * mA), -1, nb) + 1) * M + 0.5) | 0) * 4;
            l = RA[k];
            a1 = RA[k + 1];
            b1 = RA[k + 2];
            sl = RA[k + 3];
          }
          if (F) {
            const r = len(x - F[0], y - F[1]) / H / F[2],
              f = sat(F[3] * exp(-r * r));
            l = mix(l, 1, f);
            a1 *= 1 - f;
            b1 *= 1 - f;
            fine *= 1 - f;
          }
          put(l, a1, b1, wh, w1, fine, sl, s.amp, s.jit);
        }
      }
      spread(c, 0, 0, cw, ch, nx, ny, s.seed);
    });
    s.flush();
  };
  /* a light that runs along a line and opens into the room behind it, as V.pour in glow.js. The line itself is worked out apart, so that its edges stay sharp */
  const flare = x => {
    x = sat(x);
    return pow(x * x * x * (x * (x * 6 - 15) + 10), 1.35);
  };
  V.softPour = (s, A, o) =>
    s.raw([0, 0, s.w, s.h], c => {
      const T = c.getTransform(),
        a = T.a,
        d = T.d,
        cw = c.canvas.width,
        ch = c.canvas.height,
        W = s.w,
        H = s.h,
        SX = V.POURX,
        SY = V.POURY,
        bow = o.foot ? o.bow || 0 : 0,
        f0 = o.foot ? o.foot[0] - bow : 0,
        f1 = o.foot ? o.foot[1] - bow : 0,
        w1 = V.hex2lab(W0),
        grow = o.grow ?? o.seam,
        own = max(0.01, o.own),
        soft = max(1, o.soft),
        fade = max(1, o.fade);
      let st = 1;
      const G = A.slice(0, 2)
        .filter(g => g.power > 0)
        .map(g => {
          const b = g.box,
            q = C.readOne(g.room, g.t || 0, b[2] / b[3]);
          return {
            ...g,
            kind: q.n[0],
            P: placeOf(q, min(b[2] / b[3], q.cap || 1e9), b, 3),
            R: tabOf(g.room.r),
            line: g.h > 0,
            end: max(g.end, 1)
          };
        });
      const cell = (S, u, v) => {
        const x = sat(u) * SX - 0.5,
          y = sat(v) * SY - 0.5,
          i = floor(x),
          j = floor(y),
          f = x - i,
          h = y - j,
          i0 = max(0, i),
          i1 = min(SX - 1, i + 1),
          j0 = max(0, j) * SX,
          j1 = min(SY - 1, j + 1) * SX;
        return mix(mix(S[j0 + i0], S[j0 + i1], f), mix(S[j1 + i0], S[j1 + i1], f), h);
      };
      const point = (gx, gy) => {
        const u = (gx / W) * 2 - 1,
          wh = f1 > f0 ? edge((gy - bow * u * u - f0) / (f1 - f0)) : 0;
        let l = 0,
          A1 = 0,
          B1 = 0,
          sl = 0,
          sum = 0;
        for (const g of G) {
          const n = g.line;
          let e,
            v = 0,
            k,
            pw = g.power;
          if (o.over) {
            const y1 = g.y + g.h;
            e = n ? (gy > y1 + 0.02 ? 1 : 0) : sat((gy - y1 + soft) / soft);
            if (n) v = (gy - g.y + g.h) / (2 * g.h);
            k = n ? sm((g.y - g.h - gy) / own) : 1;
          } else if (gx < (n ? grow : o.seam)) {
            if (!n) continue;
            e = abs(gy - g.y) > g.h + 0.02 || gx > g.run + 0.02 ? 1 : 0;
            v = (gy - g.y + g.h) / (2 * g.h);
            k = 0;
            pw = 1;
          } else {
            const x0 = n ? grow : o.seam,
              q = flare((gx - x0) / (o.wide - x0)) * g.open,
              cy = mix(g.y, o.mid, q),
              hh = max(1, g.h + (o.half - g.h) * q);
            e = max(
              sat((abs(gy - cy) - hh) / (2.4 * st + soft * q)),
              gx < o.seam ? (g.run < 0 ? 0 : sat((gx - g.run) / st + 0.5)) : sat((gx - g.front) / fade)
            );
            v = (gy - cy + hh) / (2 * hh);
            k = n ? sm((gx - g.from) / own) : 1;
          }
          if (e >= 1) continue;
          let p = k < 1 ? cell(g.sheet, gx / g.end, v) : 0;
          if (k > 0) p = mix(p, g.P(gx, gy), k);
          p = mix(mix(p, -1, edge(e)), -1, 1 - pw);
          const i = (((p + 1) * M + 0.5) | 0) * 4,
            L = g.R[i],
            w = L * L * L;
          l += L * w;
          A1 += g.R[i + 1] * w;
          B1 += g.R[i + 2] * w;
          sl += g.R[i + 3] * w;
          sum += w;
        }
        if (sum > 1e-6) {
          l /= sum;
          A1 /= sum;
          B1 /= sum;
          sl /= sum;
        }
        put(l, A1, B1, wh, w1, 1 - wh, sl, s.amp, s.jit);
      };
      const area = (x0, y0, x1, y1, step) => {
        const xa = max(0, round(x0 * a)),
          ya = max(0, round(y0 * d)),
          w = min(cw, round(x1 * a)) - xa,
          h = min(ch, round(y1 * d)) - ya;
        if (w < 1 || h < 1) return;
        const nx = max(2, Math.ceil(w / step) + 1),
          ny = max(2, Math.ceil(h / min(step, max(2, h / 6))) + 1);
        st = step / a;
        room(nx * ny);
        for (let j = 0; j < ny; j++)
          for (let i = 0; i < nx; i++)
            point(min(x1, x0 + (i * w) / (nx - 1) / a), min(y1, y0 + (j * h) / (ny - 1) / d));
        spread(c, xa, ya, w, h, nx, ny, s.seed);
      };
      const fine1 = max(2, sqrt((cw * ch) / (V.NET.sharp * (G.some(g => g.kind === 7 || g.kind === 10) ? 2.6 : 1)))),
        cut = o.over ? max(0, ...G.map(g => g.y + g.h)) : H;
      if (o.over) {
        area(0, 0, W, min(H, cut), fine1);
        if (cut < H) area(0, cut + 0.03, W, H, fine1 * 2);
      } else {
        /* the edge of the opening is cut as a curve, the net is too coarse for it */ if (o.foot)
          area(0, max(0, f0), W, H, fine1 * 2);
        c.save();
        c.beginPath();
        for (const g of G) {
          const x0 = g.line ? grow : o.seam,
            n = 96,
            z0 = (2.4 * fine1) / a,
            at = (i, z) => {
              const x = i < 0 ? x0 - 4 : x0 + ((W + 4 - x0) * i) / n,
                q = flare((x - x0) / (o.wide - x0)) * g.open;
              return [x, mix(g.y, o.mid, q) + z * (max(1, g.h + (o.half - g.h) * q) + soft * q + min(z0, soft * q))];
            };
          c.moveTo(...at(-1, -1));
          for (let i = 0; i <= n; i++) c.lineTo(...at(i, -1));
          for (let i = n; i >= -1; i--) c.lineTo(...at(i, 1));
          c.closePath();
        }
        c.clip();
        area(grow, 0, W, o.foot ? min(H, max(1, f0)) : H, fine1);
        c.restore();
        for (const g of G) if (g.line) area(0, g.y - g.h, g.run < 0 ? grow : min(grow, g.run), g.y + g.h, 3);
      }
    });

  /* a few small pictures nobody sees, while the page stands still: the processor has learnt the way when the first great one comes */
  const learn = () => {
    if (V.rolls && V.rolls()) {
      setTimeout(learn, 400);
      return;
    }
    const c = document.createElement('canvas'),
      W = 480,
      H = 300,
      W1 = min(1800, innerWidth),
      H1 = round(innerHeight * 1.4),
      l = {
        r: V.EVE,
        f: () => V.LAMP.hill({ x: 0.4, y: 0.7, w: 0.5, h: 0.8, s: 0.4, b: 0.5, lean: 0, a: 1.7, c: 0.9, k: 0.3 })
      };
    c.width = W;
    c.height = H;
    try {
      for (let i = 0; i < 4; i++)
        V.render(
          c,
          {
            w: W,
            h: H,
            o: {},
            draw: s =>
              V.glows(s, [{ box: [0, 0, W, H], l, t: i }], { top: [0, 70, 'white'], foot: [210, 300, 'black'], bow: 6 })
          },
          i,
          { seed: i }
        );
      c.width = W1;
      c.height = H1;
      V.render(c, { w: W1, h: H1, o: {}, draw: s => V.glows(s, [{ box: [0, 0, W1, H1], l, t: 1 }], {}) }, 1, {
        seed: 1
      });
    } catch (e) {}
    c.width = c.height = 1;
  };
  if (V.soft) {
    V.redrawAll();
    setTimeout(learn, 500);
  }
})();
;window.VACV&&VACV('281833',document.currentScript);
