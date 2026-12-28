/* The opening of the home page. The whole day is one light over the horizon; the sun stands over the letter of the hour. The clock tower stands between KULTUR and SOMMER, where the bar stands in the logo.
   Who scrolls flies into the clock of the tower. Its twelve panes of glass become the twelve marks of the countdown, and out of the middle of the clock opens the light of the first summer. */
VAC.part(
  'opening',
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
      /* the rules of the scroll (js/scenes.js) */
      { run, taken, FOLLOW } = V.SC,
      { S, clamp, lerp, seg, wrap, smooth } = V,
      LP = V.LAMP,
      GL = window.DRAWN.letters,
      K = '#000000',
      W0 = '#ffffff',
      sin = Math.sin,
      cos = Math.cos,
      hypot = Math.hypot;
    const { $, $$, two, now, calm, mar, hour, HEAD, PAGE, all, onAt, today, pname, until, date, to, sun } = X,
      io = X.smooth,
      CC = V.cap('c'),
      front = V.front1,
      out3 = x => 1 - Math.pow(1 - clamp(x), 3),
      in3 = x => Math.pow(clamp(x), 3);
    const mx = (a, b, t) => V.mixHex(a, b, t),
      PU = '#8e7ffd';

    /* ==== the light of the day comes from js/flow.js (V.dayAt). Here the sun stands over the letter of its hour ==== */
    const lightAt = (P, h) => {
      const q = h < 5.2 ? h + 24 : h,
        d = V.dayAt(h),
        g = P.g / P.H,
        f = P.small ? 0.56 : clamp(P.W / P.H / 1.92, 0.72, 1.25),
        x = sunX(P, q) / P.W,
        up = P.small ? g / 0.72 : g / 0.79;
      return {
        r: d.r,
        q: 240,
        f: t =>
          LP.hill({
            x: x + (calm ? 0 : 0.01 * sin(t * 0.31)),
            y: g,
            w: d.w * f,
            h: d.h * up * (1 + (calm ? 0 : 0.022 * sin(t * 0.43))),
            s: d.s * up,
            b: d.b,
            lean: d.lean + (calm ? 0 : 0.03 * sin(t * 0.27)),
            a: 1.7,
            c: d.c,
            k: d.k
          })
      };
    };

    /* ==== where everything stands ==== */
    const pen = document.createElement('canvas').getContext('2d'),
      wid = s => {
        pen.font = '400 200px VAC';
        return pen.measureText(s).width / 200;
      },
      word = t => {
        const x = [...t].map((c, i) => wid(t.slice(0, i + 1)) - wid(c)),
          l = GL[t[0]][0] / 1000;
        return { t, x, l, w: x.at(-1) + GL[t.at(-1)][1] / 1000 - l };
      };
    /* the photograph of the tower: 700 by 2257; its wall goes from 57 to 649; the twelve panes stand round 337.5, 537.5. Each pane: its middle */
    const TW = 700,
      TH = 2257,
      WL = 57,
      WR = 649,
      CX = 337.5,
      CY = 537.5,
      OUT = 188,
      PANES = [
        [495, 88],
        [659, 125],
        [782, 243],
        [826, 403],
        [781, 571],
        [660, 695],
        [493, 743],
        [327, 703],
        [208, 583],
        [166, 421],
        [212, 257],
        [331, 135]
      ].map(([x, y]) => [90 + x / 2, 330 + y / 2]);
    let PL = {};
    const planOf = (W, H) => {
      const n = $('.first .now'),
        l = $('.left1'),
        nh = n ? n.offsetHeight : 0,
        lt = l ? l.offsetTop : H * 0.82;
      if (PL.W === W && PL.H === H && PL.nh === nh && PL.lt === lt) return PL;
      const M = mar(W),
        /* the keys of some Android phones take half of the window: it is still a phone held upright */
        small = W < 720 && (W < 480 || W < H * 1.1),
        hd = HEAD(),
        A = word('KULTUR'),
        B = word('SOMMER'),
        at = [],
        num = small ? clamp(W * 0.032, 11, 15) : clamp(W * 0.0105, 14, 19),
        P = { W, H, nh, lt, M, small, num, hd, at, n: PL.n + 1 || 1 };
      const row = (q, x0, y, z, n0) =>
        [...q.t].forEach((c, i) => {
          const x = x0 + (q.x[i] - q.l) * z;
          at.push({ c, x, y, z, m: x + ((GL[c][0] + GL[c][1]) / 2000) * z, n: n0 + i });
        });
      if (small) {
        const N = word('KULTURSOMMER'),
          z = (W - 2 * M) / N.w,
          b = H - nh - 2;
        row(N, M, b, z, 0);
        P.top = b - z * 0.7;
        P.g = P.top - num - 22;
        const fy = P.g + 7,
          k = Math.min((fy - hd - 6) / TH, (W * 0.5) / (WR - WL));
        P.t = { k, x: W * 0.5 - ((WL + WR) / 2) * k, y: fy - TH * k, foot: fy };
        P.sx = 0;
      } else {
        const base = H - nh - clamp(H * 0.012, 6, 16),
          fy = Math.min(H - 24, base + clamp(H * 0.115, 50, 120)),
          k = Math.min((fy - hd - clamp(H * 0.016, 7, 20)) / TH, (W * 0.155) / (WR - WL)),
          wall = (WR - WL) * k,
          gap = clamp(W * 0.017, 13, 30),
          z = (W - 2 * M - wall - 2 * gap) / (A.w + B.w);
        row(A, M, base, z, 0);
        row(B, W - M - B.w * z, base, z, 6);
        P.top = base - z * 0.7;
        P.g = base + 2;
        P.t = { k, x: M + A.w * z + gap - WL * k, y: fy - TH * k, foot: fy };
        P.sx = W - M - B.w * z;
        P.kx = A.w * z + gap * 0.6;
      }
      P.c0 = [P.t.x + CX * P.t.k, P.t.y + CY * P.t.k];
      const free = lt - hd,
        pad = clamp(free * 0.045, 8, 40);
      P.R = Math.min((free - 2 * pad) / 2, W * (small ? 0.405 : 0.36));
      P.c1 = [W / 2, hd + free / 2 + (small ? Math.max(0, free / 2 - P.R) * 0.3 : 0)];
      P.k1 = P.R / OUT;
      return (PL = P);
    };
    /* the sun stands over the letter of its hour; in the night it goes back under the ground */
    const sunX = (P, q) => {
      const L = P.at;
      if (q < 12) return lerp(P.W * 0.02, L[0].m, clamp((q - 5.2) / 6.8));
      if (q < 23) {
        const i = Math.min(10, Math.floor(q - 12));
        return lerp(L[i].m, L[i + 1].m, q - 12 - i);
      }
      return q < 24.4 ? L[11].m : lerp(L[11].m, P.W * 0.02, smooth(clamp((q - 24.4) / 4.8)));
    };
    const hourOf = (P, x, y, fine) => {
      const L = P.at;
      if (P.small && !fine) return 12 + L.reduce((q, a) => (Math.abs(a.m - x) < Math.abs(q.m - x) ? a : q)).n;
      if (x <= L[0].m) return 12;
      for (let i = 0; i < 11; i++)
        if (x < L[i + 1].m) return 12 + i + Math.round(clamp((x - L[i].m) / (L[i + 1].m - L[i].m)) * 12) / 12;
      return 23;
    };
    /* it begins with the first light and runs up to the hour it is */
    const sunStep = () => {
      const n = now(),
        d = Math.min(0.05, n - sun.last),
        R = hour();
      sun.last = n;
      if (!sun.t0) {
        sun.t0 = n;
        sun.from = R > 6.5 ? 5.3 : 19.5;
        sun.h = sun.from;
      }
      const goal = sun.hand ?? R;
      if (calm) {
        sun.h = goal;
        return;
      }
      const k = clamp((n - sun.t0 - 0.25) / 2.9);
      if (k < 1 && sun.hand === null) {
        sun.h = wrap(lerp(sun.from, R < sun.from ? R + 24 : R, io(k)), 24);
        return;
      }
      if (Math.abs(goal - sun.h) > 13) sun.h = goal > 12 ? 12 : goal;
      if (sun.hand === null) sun.quick = false;
      sun.h += (goal - sun.h) * (1 - Math.exp(-d * (sun.quick ? 16 : 7)));
      if (Math.abs(goal - sun.h) < 0.004) sun.h = goal;
    };

    /* ==== how far somebody has flown: 0 before the tower, 1 when the dial stands ====
       The clock comes nearer from the first step on and lands softly (up to FLY). While it still lands the light opens (OPEN), and at the end of it number and words stand already and only the light goes slowly on */
    const Z = { to: 0, p: 0, last: 0, u0: 0, began: false, go: 0, at: 0, dir: 1, moved: 0, still: true, own: 0, goes: 0, mix: 0, way: -1, said: 0, led: 0, down: true },
      FLY = 0.58,
      OPEN = [0.27, 0.853],
      ARR = 0.8;
    const zStep = () => {
      const n = now(),
        d = Math.min(0.05, n - Z.last);
      Z.last = n;
      const goal = Z.to,
        at1 = !Z.began || calm;
      if (at1) {
        Z.p = goal;
        Z.pV = 0;
        Z.began = true;
      } else {
        V.glide(Z, 'p', goal, d, FOLLOW);
        Z.p = clamp(Z.p);
      }
      /* the number and the words under it come and go as far as the finger does (said). When it stops on the way they do it to the end by themselves: nobody stands before half a word */
      const come = seg(seg(Z.p, ...OPEN), 0.52, 0.88),
        stops = n - Z.led > 0.2;
      if (at1) Z.said = Math.round(come);
      else
        V.glide(
          Z,
          'said',
          stops ? +(come > (Z.down ? 0.1 : 0.9)) : Z.down ? Math.max(Z.said, come) : Math.min(Z.said, come),
          d,
          stops ? 0.16 : 0.05,
          1e9,
          0.002
        );
      if (Z.p >= ARR) Z.u0 ||= n;
      else if (Z.p < ARR - 0.06) Z.u0 = 0;
      /* the dial shows one number after the other. The finger turns it: every bit of the way takes the next number and its light further, and when the finger rests, the number that has begun to come arrives in its own time. From wherever it stands then the finger takes it on. Whoever only looks sees it go on by itself */
      if (Z.p <= OPEN[0]) Z.go = Z.at = Z.atV = Z.own = Z.goes = Z.mix = 0;
      const rests = n - Z.moved > 0.16;
      if (rests && !Z.still) {
        Z.still = true;
        Z.go = Math.round(Z.go + Z.dir * 0.34);
      }
      if (Z.u0) V.glide(Z, 'at', Z.go, d, rests ? 0.3 : FOLLOW, rests ? 1.5 : 1e9, 0.002);
      if (!rests) Z.mix *= Math.exp(-d * 9);
      if (Z.own) {
        Z.own = n - Z.goes < TURN ? clamp((n - Z.goes) / TURN, 1e-6, 1) : 0;
        if (!Z.own) {
          Z.go++;
          Z.at++;
        }
      } else if (Z.u0 && !calm && Z.at === Z.go && rests && n - Math.max(Z.u0, Z.moved, Z.goes + TURN) > LAST - TURN) {
        Z.goes = n;
        Z.own = 1e-6;
        Z.mix = 1;
      }
      return Z.p;
    };

    /* ==== the tower ==== */
    const rgba = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join()},${a})`,
      ready = i => i._dec && i.naturalWidth,
      one = (n, big) => V.img(V.IMG + n + (big ? '' : '-400') + '.webp'),
      tall = (n, big) => {
        big ||= START.big;
        const a = one(n, big);
        return !big || ready(a) ? a : one(n, false);
      },
      dark = h => {
        h = wrap(h, 24);
        return h > 12 ? io(seg(h, 19.3, 21)) : 1 - io(seg(h, 4.7, 6));
      };
    /* the brick takes the colours of the light it stands in: the same light, read behind the tower from its top down to the horizon */
    const veilOf = (P, l, h) => {
      const x = P.c0[0] / P.W,
        a = P.t.y / P.H,
        b = P.g / P.H,
        L = [0, 1, 2, 3, 4, 5, 6].map(i => V.sample(l.r, clamp(l.f(0)(x, lerp(a, b, i / 6), P.W / P.H)))),
        q = wrap(h, 24),
        ev = io(seg(q, 17.6, 19.8)) * (1 - io(seg(q, 20.6, 21.6))),
        share = (P.g - P.t.y) / (TH * P.t.k);
      return {
        key: P.n + 'v' + h,
        veil: (g, W1, H1) => {
          const lin = f => {
            const c = g.createLinearGradient(0, 0, 0, H1 * share);
            L.forEach((v, i) => c.addColorStop(i / 6, f(v, i / 6)));
            return c;
          };
          g.globalCompositeOperation = 'color';
          g.globalAlpha = 0.46;
          g.fillStyle = lin(v => v);
          g.fillRect(0, 0, W1, H1);
          if (ev > 0) {
            g.globalCompositeOperation = 'multiply';
            g.globalAlpha = ev * 0.78;
            g.fillStyle = lin((v, u) => mx(mx(v, PU, 0.5), W0, u * 0.55));
            g.fillRect(0, 0, W1, H1);
          }
          g.globalAlpha = 1;
          g.globalCompositeOperation = 'source-over';
        }
      };
    };
    /* ==== the first moment ==== The page brings its first light along, and once in a visit the seal (its head and its first lines, KULTURSOMMER_TOOLS/first_light.py), so something stands there before the scripts, the letters and the photographs have come. The drawing takes them over when the tower can come up. A line that is too slow does not hold the page for ever, and nobody who scrolls has to wait */
    const root = document.documentElement,
      START = { on: !root.classList.contains('dawn1'), t: 0, op: 0, up: 0, big: false },
      /* which photograph it is, the large or the small one, goes by the finest the drawing can be here (light.js: at most 1800 points across). While it is getting ready it is coarser for a moment, and would ask for both */
      standsBy = P => {
        START.big ||= TW * P.t.k * Math.min(devicePixelRatio || 1, 1800 / P.W) > 420;
        return ready(one('tower-tall', START.big)) && (dark(hour()) <= 0 || ready(one('tower-night', START.big)));
      },
      waitsFor = P => {
        const n = now();
        START.t ||= n;
        if (
          !V.hasty &&
          Z.to < 0.003 &&
          n - START.t < (root.classList.contains('opening') ? 5 : 1.2) &&
          !(standsBy(P) && V.sealed())
        )
          return true;
        begins();
        return false;
      },
      begins = () => {
        START.on = V.first1 = true;
        root.classList.add('on1');
        /* the large photograph for the flight comes now, beside the opening. A phone that shows it from the beginning has it already */
        fetch(V.IMG + 'tower-tall.webp', { priority: 'low' })
          .then(r => r.blob())
          .catch(() => {});
        setTimeout(() => {
          root.classList.remove('dawn1', 'late1', 'on1');
          /* a seal that rolls takes itself away (js/more.js) */
          for (const e of $$('.dawn9,.seal1:not(.rolls)')) e.remove();
        }, 300);
      },
      /* a photograph that comes later than its light does not stand there all at once: it comes up then */
      riseOf = (im, op, flies) => {
        if (!op || calm || flies) return op;
        const n = now();
        START.op ||= n;
        if (!START.up && ready(im)) START.up = n - START.op > 0.4 ? n : -1;
        return START.up > 0 ? Math.min(op, seg(n, START.up, START.up + 1.25)) : op;
      };
    /* who jumps past the opening does not wait for a light that is not on the screen any more */
    addEventListener(
      'scroll',
      () => {
        if (!START.on && $('.first')?.getBoundingClientRect().bottom < 1) begins();
      },
      { passive: true }
    );
    let pad;
    /* cut: the light comes after this and is laid under it. Then the hole can be cut out of the picture itself */
    const tower = (s, P, l, h, h1, op, k, x, y, ko, cut) => {
      const px = s.px || 1,
        night = dark(h),
        sky = Math.round((h < 4.9 ? 21.7 : Math.min(h, 21.7)) * 50) / 50,
        opt = { keep: lerp(0.64, 0.34, night), ...veilOf(P, l, sky) },
        w = TW * k,
        hh = TH * k,
        big = w * px > 420,
        im = tall('tower-tall', big || k > P.t.k * 1.02);
      op = riseOf(im, op, k > P.t.k * 1.001);
      if (!ready(im) || op <= 0) return;
      const li = night > 0 ? tall('tower-night', big) : null,
        /* it comes down from above, quick at first, and sets down softly on its ground */
        e = op >= 1 ? 1 : 1 - Math.pow(1 - Math.pow(op, 1.15), 3.4),
        up = (e - 1) * (y + hh),
        lights = li && ready(li) ? night : 0;
      if (k < P.t.k * 1.02) {
        /* its shadow gathers while it comes nearer */
        if (op >= 1) ground(s, P, h, night);
        else if (e > 0.9) s.group(null, () => ground(s, P, h, night), smooth(seg(e, 0.9, 1)));
        const go = () => {
          V.tinted(s, im, x, y + up, w, hh, sky, opt);
          if (lights) {
            s.put(li, x, y + up, w, hh, lights);
            s.flush();
          }
          hands(s, k, x, y + up, h1, night, 1);
        };
        go();
        if (op < 1) s.flush();
        /* while the page rests, the large photograph for the flight is made ready */
        if (op >= 1 && now() - sun.t0 > 3.6 && sun.h === (sun.hand ?? hour())) {
          const b = tall('tower-tall', true);
          if (ready(b)) V.tint(s, b, b.naturalWidth, Math.round((b.naturalWidth * TH) / TW), sky, opt);
          if (night > 0) tall('tower-night', true);
        }
        return;
      }
      /* near by: the photograph once in its full size, and the light of the summer takes it away from the middle of the clock */
      const T = V.tint(s, im, im.naturalWidth, Math.round((im.naturalWidth * TH) / TW), sky, opt),
        q = im.naturalWidth / TW,
        y0 = clamp(-y / k, 0, TH),
        y1 = clamp((s.h - y) / k, 0, TH),
        away = ko >= 1;
      if (y1 <= y0 || away) return;
      /* what the light takes away around (X1, Y1), z points for one of the page */
      const hole = (g, X1, Y1, z, ...R) => {
        const [a, b] = gone1(s, P, ko),
          r1 = b * z,
          r0 = Math.max(0, a * z);
        if (r1 <= 0) return;
        const l = g.createRadialGradient(X1, Y1, 0, X1, Y1, r1);
        for (let i = 0; i <= 8; i++) {
          const u = i / 8,
            e = 1 - u;
          l.addColorStop(clamp((r0 + (r1 - r0) * u) / r1), `rgba(0,0,0,${(e * e * (3 - 2 * e)).toFixed(3)})`);
        }
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = l;
        g.fillRect(...R);
        g.globalCompositeOperation = 'source-over';
      };
      s.raw([Math.max(0, x), Math.max(0, y), Math.min(s.w, x + w), Math.min(s.h, y + hh)], g => {
        const hp = Math.ceil((y1 - y0) * q),
          at = [x, y + y0 * k, w, (hp / q) * k];
        let src = T,
          sy = y0 * q;
        if (cut || ko <= 0) {
          g.drawImage(T, 0, sy, T.width, hp, ...at);
          if (lights) {
            const N = V.pic(li),
              nw = N.naturalWidth || N.width,
              z = nw / T.width,
              a = g.globalAlpha;
            g.globalAlpha = a * lights;
            g.drawImage(N, 0, sy * z, nw, hp * z, ...at);
            g.globalAlpha = a;
          }
          if (ko > 0) hole(g, x + CX * k, y + CY * k, 1, ...at);
          return;
        }
        {
          pad ||= document.createElement('canvas');
          if (pad.width !== T.width || pad.height < hp) {
            pad.width = T.width;
            pad.height = hp;
          }
          const c = pad.getContext('2d');
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalCompositeOperation = 'copy';
          c.drawImage(T, 0, -sy);
          c.globalCompositeOperation = 'source-over';
          if (lights) {
            c.globalAlpha = lights;
            c.drawImage(V.pic(li), 0, -sy, T.width, T.height);
            c.globalAlpha = 1;
          }
          hole(c, CX * q, CY * q - sy, q / k, 0, 0, T.width, hp);
          src = pad;
          sy = 0;
        }
        g.drawImage(src, 0, sy, T.width, hp, ...at);
      });
      s.flush();
      hands(s, k, x, y, h1, night, 1 - smooth(seg(ko, 0.02, 0.3)));
      return true;
    };
    const hands = (s, k, x, y, h, night, a) => {
      if (a <= 0) return;
      if (a < 1) s.group(null, () => V.clockFace(s, x + 335.8 * k, y + 530 * k, k, h, night), a);
      else V.clockFace(s, x + 335.8 * k, y + 530 * k, k, h, night);
      s.flush();
    };
    /* the edge of the light that opens: from where to where it is soft */
    const SOFT = 0.8,
      reach = (s, P, ko) => {
        const [x, y] = P.c1,
          far =
            Math.max(
              ...[
                [0, 0],
                [s.w, 0],
                [0, s.h],
                [s.w, s.h]
              ].map(([a, b]) => hypot(a - x, b - y))
            ) / s.h,
          r = ko * (far + SOFT);
        return [(r - SOFT) * s.h, r * s.h];
      };
    /* the photograph goes a little before the light: where the light is strong, nothing of the wall is left */
    const gone1 = (s, P, ko) => {
      const [, b] = reach(s, P, ko);
      return [b - SOFT * 0.66 * s.h, b - SOFT * 0.04 * s.h];
    };
    /* it stands on the ground: dark where it touches, and its long shadow lies on the side away from the sun */
    const ground = (s, P, h, night) => {
      const { k, x, foot } = P.t,
        a = x + WL * k,
        b = x + WR * k,
        m = (a + b) / 2,
        q = h < 5.2 ? h + 24 : h,
        side = clamp(((m - sunX(P, q)) / P.W) * 2.2, -1, 1),
        dy = P.small ? 15 : Math.min(P.H - foot, clamp(P.H * 0.06, 24, 60)),
        dx = side * dy * 3.4,
        day = 1 - night;
      s.raw(
        [Math.min(a, a + dx) - 30, foot - 8, Math.max(b, b + dx) + 30, foot + dy + 6],
        g => {
          const l = g.createLinearGradient(0, foot, 0, foot + dy);
          l.addColorStop(0, rgba('#3d3580', 0.44 * day + 0.2));
          l.addColorStop(0.35, rgba('#8e7ffd', 0.26 * day + 0.1));
          l.addColorStop(1, rgba('#8e7ffd', 0));
          g.fillStyle = l;
          for (const e of [0, 2.5, 5]) {
            g.globalAlpha = 0.42;
            g.beginPath();
            g.moveTo(a + e * 0.3, foot - 1);
            g.lineTo(b - e * 0.3, foot - 1);
            g.lineTo(b + dx + e, foot + dy);
            g.lineTo(a + dx - e, foot + dy);
            g.fill();
          }
          g.globalAlpha = 1;
          const c = g.createLinearGradient(0, foot - 3, 0, foot + 5);
          c.addColorStop(0, 'rgba(20,10,40,0)');
          c.addColorStop(0.4, 'rgba(20,10,40,.5)');
          c.addColorStop(1, 'rgba(20,10,40,0)');
          g.fillStyle = c;
          g.fillRect(a, foot - 3, b - a, 8);
        },
        V.sig(a, b, foot, dx, dy, day)
      );
      s.flush();
    };

    /* ==== the dial: what is left until the first summer. A full bar for each month that is left, a thin line for each one that is over; the running second draws the fine lines out as it passes ==== */
    const LEFT = () => {
      const [y, m, d] = (F.opens || '2027-05').split('-').map(Number),
        ms = Date.UTC(y, m - 1, d || 1) - 72e5 - Date.now(),
        q = V.left(),
        sp = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
      return {
        months: q.days ? Math.floor(q.n / 30) : q.n,
        L: [
          [q.days ? 0 : q.n, ['MONTH', 'MONAT'], ['MONTHS', 'MONATE']],
          [Math.floor(ms / 6048e5), ['WEEK', 'WOCHE'], ['WEEKS', 'WOCHEN']],
          [Math.ceil(ms / 864e5), ['DAY', 'TAG'], ['DAYS', 'TAGE']],
          [Math.floor(ms / 36e5), ['HOUR', 'STUNDE'], ['HOURS', 'STUNDEN']],
          [Math.floor(ms / 1e3), ['SECOND', 'SEKUNDE'], ['SECONDS', 'SEKUNDEN']]
        ]
          .filter(e => e[0] > 0)
          .map(([v, one, many]) => [sp(v), two(...(v === 1 ? one : many)), v])
      };
    };
    /* the light of each number, from the edge of the window (.30) to the middle of the dial (1): it always fills the whole window */
    const HALO = [
        [
          [0.3, '#8e7ffd'],
          [0.42, '#a99dfd'],
          [0.55, '#cdc7fb'],
          [0.66, '#ece6f8'],
          [0.76, '#ffe1d5'],
          [0.86, '#ffa988'],
          [0.95, '#ff6f3e'],
          [1, '#ff6633']
        ],
        [
          [0.3, '#ff6633'],
          [0.42, '#ff8a61'],
          [0.55, '#ffb9a0'],
          [0.66, '#ffe3d9'],
          [0.76, '#e6e1f8'],
          [0.86, '#b9b0fc'],
          [0.95, '#9587fd'],
          [1, '#8e7ffd']
        ],
        [
          [0.3, '#8e7ffd'],
          [0.41, '#a294fd'],
          [0.52, '#d9cdf3'],
          [0.62, '#ffc4ae'],
          [0.73, '#ff7d4f'],
          [0.82, '#ff9a75'],
          [0.91, '#ffd9cb'],
          [1, '#fff3ee']
        ],
        [
          [0.3, '#ff6633'],
          [0.41, '#ff8f67'],
          [0.52, '#ffd3c2'],
          [0.62, '#d8d1fa'],
          [0.73, '#9688fd'],
          [0.82, '#b0a5fd'],
          [0.91, '#e4e2f6'],
          [1, '#f6f4fd']
        ],
        [
          [0.3, '#a99dfd'],
          [0.44, '#8e7ffd'],
          [0.58, '#b9b0fc'],
          [0.7, '#ffe1d5'],
          [0.82, '#ffb295'],
          [0.92, '#ff7a4b'],
          [1, '#ff6633']
        ]
      ].map(q => V.ramp([[0, q[0][1]]].concat(q))),
      halo = i => HALO[i % HALO.length],
      LAST = 4.8,
      TURN = 1.7;
    const figure = (s, str, cx, top, h, w, c) => {
      if (!str.includes(' ')) return V.numC1(s, str, cx, top, h, c, { w });
      const z = Math.min(h / 0.72, w / V.ink(str, 1, 'c').w);
      s.text(str, cx, top + h * 0.5 + z * CC * 0.5, z, { f: 'c', al: 'c', opt: true, c });
    };
    const roll = (s, str, cx, top, h, w, p, c) => {
      const y = p < 1 ? (1 - out3(p)) * h * 1.2 : -in3(p - 1) * h * 1.2;
      if (p <= 0 || p >= 2) return;
      s.clip(S.rect(cx - w, top - h * 0.03, 2 * w, h * 1.06), () =>
        s.group([1, 0, 0, 1, 0, y], () => figure(s, str, cx, top, h, w, c))
      );
    };
    const footOf = (P, H, k) => {
      const e = smooth(k),
        up = (1 - e) * H * 0.5;
      return { foot: [H * (P.small ? 0.74 : 0.7) + up, H + up, 'white'], bow: clamp(P.W * 0.085, 26, 150) * e };
    };
    const beatOf = (P, H, t) => {
      const d = new Date(),
        sec = d.getSeconds() + (calm ? 0 : d.getMilliseconds() / 1000),
        th = (sec / 60) * Math.PI * 2,
        beat = calm ? 1 : clamp((sec % 1) / 0.92),
        R = P.R,
        z =
          (Math.max(R * 2.35, hypot(P.W * 0.5, Math.max(P.c1[1], H * 0.74 - P.c1[1])) * 1.03) *
            (1 + (calm ? 0 : 0.025 * sin(t * 0.9)))) /
          H;
      return {
        sec,
        /* up: the light as it is seen from so many points above the window. Its formula ends at the upper edge */
        lit: (r, up = 0) => ({
          r,
          q: 240,
          f: () =>
            LP.beat({
              x: P.c1[0] / P.W,
              y: (P.c1[1] + up) / H,
              z,
              dir: [sin(th), -cos(th)],
              lean: calm ? 0 : 0.3,
              beat,
              wave: calm ? 0 : 0.13,
              flow: calm ? 0 : t * 0.11,
              move: calm ? 0 : 0.055,
              g: 1,
              y0: 2,
              len: 0,
              top: 1e4
            })
        })
      };
    };
    /* the phase the count is in: which number stands, which comes, how far it has come, and how far the light between them has gone */
    const phase = n => {
      if (calm || n < 2) {
        const i = calm ? Math.min(2, n - 1) : 0;
        return { i, j: i, k: 0, w: 0 };
      }
      const at = Z.at + Z.own,
        i = Math.floor(at + 1e-4),
        k = clamp(at - i);
      /* by itself the light starts slowly and lands slowly. Under the finger it always goes on, slowly while a number stands and quicker while the next one comes: for more than half of the way the number stands */
      return {
        i: wrap(i, n),
        j: wrap(i + 1, n),
        k: lerp(seg(k, 0.22, 0.84), k, Z.mix),
        w: lerp(taken(run(k, 0.28, 0.28)), io(k), Z.mix)
      };
    };
    const marks = (s, P, p, k, x, y, q, sec, kk) => {
      const R = P.R,
        [cx, cy] = P.c1,
        t = seg(p, ...OPEN),
        m = smooth(seg(t, 0.06, 0.7)),
        fr = kk > 0 && kk < 1 ? front(s, P.c1, kk, SOFT) : -1e9,
        m0 = q.months || q.L.length,
        hair = Math.max(1.1 / R, 0.0062);
      if (t <= 0) return;
      for (let e = 0; e < 60; e++) {
        const big = e % 5 === 0,
          i = e / 5,
          push = 1 + (big ? 0.075 : 0.05) * Math.exp(-(((fr - R) / (R * 0.34)) ** 2)),
          far = wrap(sec - e, 60),
          a = far < 1 ? smooth(far) : Math.pow(Math.max(0, 1 - (far - 1) / 13), 2.2);
        if (!big) {
          const g = out3(seg(t, 0.6 + e * 0.0035, 0.8 + e * 0.0035));
          if (g > 0) s.flat(V.mark(i, cx, cy, R * push, (0.085 + 0.125 * a) * g, hair * (1 + 1.1 * a)), K);
          continue;
        }
        /* a pane of the real clock turns black and goes to its place on the dial */
        const full = i < m0,
          al = seg(t, 0.02 + i * 0.011, 0.19 + i * 0.011);
        if (al <= 0) continue;
        const th = (i * Math.PI) / 6,
          L1 = 0.335 * R * push,
          w1 = full ? 0.062 * R * push : hair * R,
          xm = cx + sin(th) * (R * push - L1 / 2),
          ym = cy - cos(th) * (R * push - L1 / 2),
          [u, v] = PANES[i],
          x0 = x + u * k,
          y0 = y + v * k;
        let a0 = Math.atan2(u - CX, CY - v);
        a0 += Math.round((th - a0) / Math.PI / 2) * Math.PI * 2;
        const an = lerp(a0, th, m),
          l = lerp(47 * k, L1, m) / 2,
          w = lerp(13 * k, w1, m) / 2,
          X1 = lerp(x0, xm, m),
          Y1 = lerp(y0, ym, m),
          c = sin(an),
          n = -cos(an);
        s.flat(
          S.poly([
            [X1 + c * l - n * w, Y1 + n * l + c * w],
            [X1 + c * l + n * w, Y1 + n * l - c * w],
            [X1 - c * l + n * w, Y1 - n * l - c * w],
            [X1 - c * l - n * w, Y1 - n * l + c * w]
          ]),
          K,
          null,
          null,
          al
        );
      }
      s.flush();
    };
    const count = (s, P, q, ph) => {
      const t = 0.52 + 0.36 * Z.said,
        /* the first number comes up while the light goes past the dial */
        c = seg(t, 0.52, 0.8);
      if (Z.said <= 0) return;
      const R = P.R,
        [cx, cy] = P.c1,
        top = cy - R * 0.41,
        h = R * 0.54,
        w = R * 1.06,
        zz = (R * 0.118) / CC,
        unit = (str, a) => {
          if (a > 0.01) s.text(str, cx, cy + R * 0.39, zz, { f: 'c', al: 'c', opt: true, c: K, a });
        },
        [n0, u0] = q.L[ph.i],
        [n1, u1] = q.L[ph.j],
        k = ph.k;
      if (k <= 0) {
        roll(s, n0, cx, top, h, w, c, K);
        unit(u0, smooth(seg(t, 0.62, 0.84)));
        return;
      }
      const both = () => {
        roll(s, n0, cx, top, h, w, 1 + seg(k, 0, 0.3), K);
        unit(u0, 1 - smooth(seg(k, 0, 0.25)));
        roll(s, n1, cx, top, h, w, seg(k, 0.24, 0.72), K);
        unit(u1, smooth(seg(k, 0.35, 0.62)));
      };
      /* who goes back up while a number is still changing */
      c < 1 ? s.group(null, both, c) : both();
    };

    /* ==== the picture ==== */
    V.piece('site.home', {
      few: 0.84,
      fluid: true,
      free: () => {
        V.mem.drop(pad);
        pad = null;
      },
      w: 1440,
      h: 700,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          P = planOf(W, H),
          c = V.onto,
          waits = !START.on && waitsFor(P);
        /* until then the light stays at its first hour */
        if (waits) sun.t0 = 0;
        sunStep();
        const p = zStep(),
          h = sun.h,
          tt = calm ? 0 : t,
          l = lightAt(P, h);
        const e = run(seg(p, 0, FLY), 1.4, 0),
          grow = Math.pow(P.k1 / P.t.k, e),
          k = P.t.k * grow,
          C = [lerp(P.c0[0], P.c1[0], e), lerp(P.c0[1], P.c1[1], e)],
          x = C[0] - CX * k,
          y = C[1] - CY * k,
          far = Math.pow(grow, 0.52),
          bx = C[0] - P.c0[0] * far,
          by = C[1] - P.c0[1] * far,
          ko = taken(run(seg(p, ...OPEN), 0.3, 0.3)),
          /* the hands go on by three hours on the way, always as far as the finger */
          h9 = h + 3 * e,
          q = p > OPEN[0] - 0.03 ? LEFT() : null,
          ph = q ? phase(q.L.length) : null,
          B = q ? beatOf(P, H, tt) : null,
          all1 = [0, 0, W, H];
        if (q && !q.L.length) q.L = [[' ', '', 0]];
        let done = false;
        if (ko < 1) {
          const G = [
              {
                box: [bx, by, W * far, H * far],
                see: all1,
                l,
                t: tt,
                next:
                  ko > 0 ? { l: B.lit(halo(ph.i)), t: 0, box: all1, at: P.c1, k: ko, soft: SOFT, flare: 0.8 } : undefined
              }
            ],
            F1 =
              by + P.g * far < H
                ? { foot: [by + (P.g + (P.small ? 10 : 4)) * far, by + (P.small ? P.at[11].y : H - 30) * far, 'white'] }
                : footOf(P, H, ko);
          /* while the summer opens in the clock, the tower comes first and the light is laid under it: a hole can be cut into it without a second sheet, of which a phone would keep one for every frame */
          done =
            ko > 0 &&
            k >= P.t.k * 1.02 &&
            s.mode === 'cv' &&
            V.canUnder(G) &&
            !document.documentElement.classList.contains('opening') &&
            tower(s, P, l, h, h9, 1, k, x, y, ko, true) === true;
          V.glows(s, G, done ? { ...F1, under: true } : F1);
        } else {
          const kk = ph.w;
          V.glows(
            s,
            [
              {
                box: all1,
                see: all1,
                l: B.lit(halo(ph.i)),
                t: 0,
                next:
                  kk > 0
                    ? { l: B.lit(halo(ph.j)), t: 0, box: all1, at: P.c1, k: kk, soft: SOFT, flare: 0.8 }
                    : undefined
              }
            ],
            footOf(P, H, 1)
          );
        }
        if (P.small) {
          const kk = ko < 1 ? 0 : ph.w;
          Z.two =
            !B || ko <= 0
              ? null
              : ko < 1
                ? [l, B.lit(halo(ph.i), LID.high), ko]
                : [B.lit(halo(ph.i), LID.high), kk > 0 ? B.lit(halo(ph.j), LID.high) : null, kk];
        }
        P.inkAt = v =>
          inkOn(P, l, tt, [
            [0.06, v],
            [0.2, v],
            [0.8, v],
            [0.94, v]
          ]);
        const op = V.opening ? V.opening(s, h, P, waits) : 1;
        if (op > 0 && ko < 1 && !done && !waits) tower(s, P, l, h, h9, op, k, x, y, ko);
        if (q) {
          marks(s, P, p, k, x, y, q, B.sec, ko >= 1 ? ph.w : 0);
          count(s, P, q, ph);
          s.flush();
        }
        show(P, h, p, l, tt, grow, C, ko, ph);
        if (c)
          c._fps = waits
            ? 12
            : Math.abs(Z.to - Z.p) > 0.0004 ||
                (Z.said > 0 && Z.said < 1) ||
                Math.abs((sun.hand ?? hour()) - h) > 0.004 ||
                now() - Math.max(sun.t0, START.up) < 4 ||
                (ph && Z.u0 && (ph.k > 0 || Z.at !== Z.go))
              ? 60
              : 30;
      }
    });

    /* ==== the letters, the hours over them, the line about now, and the bar at the top ==== */
    const colAt = (P, l, t, u, v) => V.sample(l.r, clamp(l.f(t)(u, v, P.W / P.H))),
      inkOn = (P, l, t, L) => V.oneInk(L.map(([u, v]) => colAt(P, l, t, u, v)));
    const LID = { w: 9, h: 5, high: 64 };
    /* the colour of the light at a place in the window (u across, y in points from the upper edge, above it too), as the card mixes it there: the light that stands, the one that comes over it, and the bright ring between them */
    const lightIn = (P, l, t, grow, C) => {
      const f = Math.pow(grow, 0.52),
        [La, Lb, k] = Z.two || [l, null, 0],
        day = La === l,
        at = P.c1,
        far = Math.max(hypot(at[0], P.H - at[1]), hypot(P.W - at[0], P.H - at[1]), hypot(at[0], at[1])) / P.H,
        rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)),
        as = P.W / P.H,
        fa = La.f(day ? t : 0),
        fb = Lb && Lb.f(0);
      return (u, y) => {
        const p = clamp(
          day
            ? fa(clamp((u * P.W - C[0] + P.c0[0] * f) / (P.W * f)), Math.max(-0.12, (P.c0[1] * f - C[1] + y) / (P.H * f)), as)
            : fa(u, (y + LID.high) / P.H, as)
        );
        if (!Lb) return rgb(V.sample(La.r, p));
        const d = (k * (far + SOFT) - hypot(u * P.W - at[0], y - at[1]) / P.H) / SOFT,
          m = smooth(clamp(d)),
          g = 0.8 * Math.exp(-(((d - 0.5) * 1.9) ** 2)),
          a = rgb(V.sample(La.r, lerp(p, 1, g))),
          b = rgb(V.sample(Lb.r, lerp(clamp(fb(u, (y + LID.high) / P.H, as)), 1, g)));
        return a.map((x, i) => lerp(x, b[i], m));
      };
    };
    /* a phone that is turned on its side has no strip for it */
    const noLid = () => {
      if (!LID.g) return;
      LID.g.canvas.remove();
      LID.on.classList.remove('lit9');
      LID.g = null;
    };
    /* the light goes on behind the clock of a phone, where the canvas of the scene ends: a few points of it, stretched softly over the strip above the window. Gives back the colour of the upper edge */
    const lid = (P, l, t, grow, C) => {
      const at = lightIn(P, l, t, grow, C),
        n = [0, 0, 0];
      if (!LID.g) {
        const e = document.createElement('canvas');
        e.className = 'lid9';
        e.width = LID.w;
        e.height = LID.h;
        e.setAttribute('aria-hidden', 'true');
        LID.on = $('.first > .hold');
        LID.on.prepend(e);
        /* the strip of one colour is not needed under it (css/flow.css) */ LID.on.classList.add('lit9');
        LID.g = e.getContext('2d');
        LID.d = LID.g.createImageData(LID.w, LID.h);
      }
      for (let j = 0; j < LID.h; j++)
        for (let i = 0; i < LID.w; i++) {
          const c = at((i + 0.5) / LID.w, (j / (LID.h - 1) - 1) * (LID.high - 1) + 1),
            q = (j * LID.w + i) * 4;
          c.forEach((x, m) => {
            LID.d.data[q + m] = x;
            if (j === LID.h - 1) n[m] += x / LID.w;
          });
          LID.d.data[q + 3] = 255;
        }
      LID.g.putImageData(LID.d, 0, 0);
      return (
        '#' +
        n
          .map(x =>
            Math.round(x)
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
      );
    };
    const apart = (a, b) =>
      a
        ? [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0)
        : 999;
    /* the large photographs further down, the roofs in the evening and the hall, come when the opening is over, one after the other: they never stand in the way of the tower */
    const others = L => {
      if (V.opens()) return void setTimeout(others, 700);
      L ||= $$('main img[loading=lazy][fetchpriority=low]');
      if (!L.length) return;
      L.shift().loading = 'eager';
      setTimeout(others, V.first1 ? 220 : 0, L);
    };
    others();
    const D = { key: '', L: [], H: [], paper: '', now: '', tint: '' };
    HALO.top = (r, P) => {
      const z = Math.max(P.R * 2.35, hypot(P.W * 0.5, Math.max(P.c1[1], P.H * 0.74 - P.c1[1])) * 1.03),
        e = clamp(1 - P.c1[1] / z);
      return V.sample(r, 0.3 + 0.7 * e * e * (3 - 2 * e));
    };
    const show = (P, h, p, l, t, grow, C, ko, ph) => {
      const sec = $('.first'),
        big = $('.name', sec),
        hrs = $('.hours', sec),
        line = $('.now', sec),
        left = $('.left1', sec);
      if (!big) return;
      if (!D.L.length) {
        big.setAttribute('aria-label', 'Kultursommer');
        big.innerHTML = P.at.map(a => `<i aria-hidden="true">${a.c}</i>`).join('');
        D.L = $$('i', big);
        D.H = $$('button', hrs);
      }
      if (D.key !== P.n) {
        D.key = P.n;
        /* on a phone the word lies on a sheet of its own. Its box is only as high as its letters: otherwise that sheet would be as large as the window */
        const up = P.small ? Math.floor(Math.min(...P.at.map(a => a.y - a.z * 0.8))) - 6 : 0,
          low = P.small ? Math.ceil(Math.max(...P.at.map(a => a.y))) + 8 : P.H;
        big.style.top = P.small ? up + 'px' : '';
        big.style.bottom = P.small ? P.H - low + 'px' : '';
        big.style.transformOrigin = P.small ? `0 ${-up}px` : '';
        hrs.style.setProperty('--num', P.num + 'px');
        sec.style.setProperty('--sx', P.sx.toFixed(1) + 'px');
        /* and as far as this what is on now may reach on a small phone held sideways: the tower stands behind it */
        sec.style.setProperty('--kx', P.kx ? P.kx.toFixed(1) + 'px' : 'none');
        D.L.forEach((e, i) => {
          const a = P.at[i];
          e.style.fontSize = a.z + 'px';
          e.style.left = a.x + 'px';
          e.style.bottom = low - a.y - a.z * 0.0035 - 0.9 + 'px';
          e.style.transformOrigin = `${a.m - a.x}px 100%`;
        });
      }
      /* the words stand beside the tower: who flies to the clock leaves them behind on both sides */
      const near = p < 0.5;
      if (D.near !== near) {
        D.near = near;
        big.style.visibility = near ? '' : 'hidden';
      }
      if (near) {
        const f = `matrix(${grow.toFixed(4)},0,0,${grow.toFixed(4)},${(C[0] - P.c0[0] * grow).toFixed(2)},${(C[1] - P.c0[1] * grow).toFixed(2)})`;
        big.style.transform = hrs.style.transform = p > 0 ? f : '';
      }
      const a1 = 1 - smooth(seg(p, 0.002, 0.07)),
        a2 = smooth(seg(Z.said, 0.33, 1));
      if (D.a1 !== a1) {
        D.a1 = a1;
        line.style.opacity = hrs.style.opacity = a1 < 1 ? a1.toFixed(3) : '';
        /* the word takes the line under it along, out of the window */
        const low = P.at[0].y;
        line.style.transform =
          a1 < 1 ? `translateY(${(C[1] + (low - P.c0[1]) * grow - low).toFixed(1)}px)` : '';
        line.style.visibility = hrs.style.visibility = a1 < 0.02 ? 'hidden' : '';
      }
      if (D.a2 !== a2) {
        D.a2 = a2;
        left.style.opacity = a2.toFixed(3);
        left.style.transform = `translateY(${((1 - a2) * 22).toFixed(1)}px)`;
        left.style.visibility = a2 < 0.02 ? 'hidden' : 'visible';
      }
      const at = wrap(h, 12),
        am = wrap(h, 24) < 12;
      if (p < 0.3)
        D.L.forEach((e, i) => {
          const a = P.at[i],
            nr = 1 - seg(Math.abs(at - 0.5 - i), 0.42, 0.62),
            g = 1 + 0.085 * io(nr),
            top = a.y - a.z * 0.7 * (P.small ? 1 + (g - 1) * 1.3 : g),
            from = V.rise ? V.rise(i) : 0;
          let f = P.small ? `scale(1,${(1 + (g - 1) * 1.3).toFixed(4)})` : `scale(${g.toFixed(4)})`;
          if (from || e._up) {
            e._up = from;
            e.style.visibility = from > 0.97 ? 'hidden' : '';
            f += ` translateY(${(from * 100).toFixed(1)}%)`;
            e.style.clipPath = from ? `inset(-40% -20% ${(from * 100).toFixed(1)}% -20%)` : '';
          }
          if (e._f !== f) {
            e._f = f;
            e.style.transform = f;
          }
          const b = D.H[i],
            n = String(am ? i : 12 + i),
            y = top - P.num * 0.5 - (P.small ? 6 : 11),
            q = `translate(${a.m.toFixed(1)}px,${y.toFixed(1)}px)`;
          if (b.textContent !== n) V.setText(b, n);
          if (b._f !== q) {
            b._f = q;
            b.style.transform = q;
          }
          const c = y > P.g ? K : inkOn(P, l, t, [[a.m / P.W, y / P.H]]);
          if (b._c !== c) {
            b._c = c;
            b.style.color = c;
          }
          b.classList.toggle('on', Math.floor(at) === i);
        });
      /* the bar takes the ink that goes with the light behind it; when the light of the summer has reached it, it is black */
      const v = (P.hd * 0.5) / P.H,
        off = ko > 0 ? reach({ w: P.W, h: P.H }, P, ko) : null,
        over = off && (off[0] + off[1]) / 2 > P.c1[1],
        pp =
          over ||
          inkOn(P, l, t, [
            [0.05, v],
            [0.2, v],
            [0.5, v],
            [0.72, v],
            [0.95, v]
          ]) === K
            ? 'white'
            : 'black';
      if (D.paper !== pp) {
        D.paper = pp;
        sec.dataset.paper = pp;
        X.under();
      }
      /* the strip behind the clock of a phone goes with every picture of the light. The ground of the page only follows now and then: a new one lets the browser paint the whole page. But as long as the page stands at its top, one sees the ground behind the clock: while the light comes up it goes along in small steps */
      if (!P.small) noLid();
      const tn = P.small ? lid(P, l, t, grow, C) : over ? HALO.top(halo(ph.i), P) : colAt(P, l, t, 0.5, 0);
      if (D.edge !== tn) X.strip(sec.firstElementChild, (D.edge = tn));
      const step = P.small ? apart(D.tint, tn) : D.tint !== tn ? 99 : 0,
        quick = P.small && Z.to < 0.003 && step > 15;
      if (now() - (D.tn || 0) > (quick ? 0.045 : P.small ? 0.3 : 0.7) && step > 6) {
        D.tint = tn;
        D.tn = now();
        sec.dataset.tint = tn;
        if (scrollY < sec.offsetTop + sec.offsetHeight - P.hd * 0.5) X.tint(tn, quick);
      }
      sayNow(h);
    };
    const sayNow = h => {
      const el = $('.first .now'),
        mine = sun.hand === null,
        q = onAt(h, today),
        n = q || all.find(q => q.day === today && q.e.h > h) || all.find(q => q.day > today) || all[0],
        t = V.hhmm(h),
        key = t + n.e.id + mine + innerWidth;
      if (key === D.now) return;
      D.now = key;
      const e = n.e,
        w = pname(e.place),
        eu = e.free || !F.prices[e.id] ? '' : V.eur(F.prices[e.id]);
      V.setText($('time', el), t);
      const nm = two(e.name);
      const b1 = $('b', el);
      V.setText(b1, nm);
      el.classList.toggle('long', nm.length > 10);
      const under9 = q
        ? mine
          ? two('On now: ', 'Jetzt: ') + w
          : `${w}, ${until(e)}`
        : `${n.day === today ? two('Next: ', 'Als Nächstes: ') : date(n.day) + ', '}${e.from}, ${w}`;
      $('.at', el).href = to('event', e.id, n.day);
      V.setText($('p span', el), under9);
      const b = $('.go3', el);
      V.setText($('.eu', b), eu);
      const wd = $('.wd', b);
      V.setText(wd, (wd.dataset.w = e.free ? two('More', 'Mehr') : 'Ticket'));
      b.href = e.free ? to('event', e.id, n.day) : to('tickets', e.id, n.day, 'reserve');
      b.setAttribute(
        'aria-label',
        `${e.free ? two('More', 'Mehr') : 'Ticket'}: ${two(e.name)}, ${date(n.day)}, ${e.from}${eu ? ', ' + eu : ''}`
      );
      /* on a phone the longest word stands beside the button, never under it. Only a new word is measured, not every minute of the clock */
      const fit9 = nm + eu + innerWidth + document.fonts.status;
      if (b1._fit9 === fit9) return;
      b1._fit9 = fit9;
      b1.style.fontSize = '';
      if (innerWidth < 861) {
        const k = b1.closest('p').clientWidth / b1.scrollWidth;
        if (k < 1) b1.style.fontSize = (parseFloat(getComputedStyle(b1).fontSize) * k * 0.985).toFixed(1) + 'px';
      }
    };

    const home0 = PAGE.home;
    PAGE.home = () => {
      home0();
      const sec = $('.first'),
        hold = $('.hold', sec),
        c = $('canvas.sky', sec);
      let back = 0;
      const rest = (ms = 900) => {
          clearTimeout(back);
          back = setTimeout(() => {
            sun.hand = null;
          }, ms);
        },
        P = () => PL,
        wake = () => {
          if (c) {
            c._fps = 60;
            V.byHand(c);
          }
        };
      hold.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || !P().at) return;
        const y = e.clientY - hold.getBoundingClientRect().top;
        if (Z.p > 0.02 || y < P().top - 64 || y > P().at[0].y + 30) {
          if (sun.hand !== null) rest(250);
          return;
        }
        clearTimeout(back);
        sun.hand = hourOf(P(), e.clientX, y);
        wake();
      });
      hold.addEventListener('pointerleave', () => rest());
      $$('.hours button', sec).forEach((b, i) => {
        b.addEventListener('focus', () => {
          if (b.matches(':focus-visible')) {
            clearTimeout(back);
            sun.hand = 12 + i;
            wake();
          }
        });
        b.addEventListener('blur', () => rest(0));
      });
      hold.addEventListener('click', e => {
        if (!P().at || Z.p > 0.02 || e.target.closest('a')) return;
        const y = e.clientY - hold.getBoundingClientRect().top;
        if (y > P().top - 48 && matchMedia('(hover:none)').matches) {
          clearTimeout(back);
          sun.hand = hourOf(P(), e.clientX, y);
          wake();
          rest(9000);
        }
      });
      /* a finger takes the sun, the clock and the letters with it, as the mouse does: on the letters as soon as it rests on them, on the picture when it goes sideways. Up and down stays the page. When it lets go, the day runs on a little with its speed */
      {
        const put = (x, ms) => {
          clearTimeout(back);
          sun.quick = true;
          sun.hand = clamp(hourOf(P(), x, 0, true), 12, 23.4);
          wake();
          if (ms) rest(ms);
        };
        let w = 0,
          early = false;
        V.wipe(hold, {
          from: () => !!P().at && Z.p <= 0.02,
          down: g => {
            const y = g.y - hold.getBoundingClientRect().top;
            early = false;
            g.lean = 0.7;
            if (y < P().top - 52 || y > P().at[0].y + 26) return;
            g.lean = 0.5;
            clearTimeout(w);
            w = setTimeout(() => {
              early = true;
              put(g.px);
            }, 70);
          },
          start: () => clearTimeout(w),
          move: g => put(g.px),
          drop: () => {
            clearTimeout(w);
            if (early) rest(0);
          },
          tap: () => clearTimeout(w),
          end: (g, v) => put(g.px + v * 130, 9000)
        });
      }
      if (!LEFT().L.length) {
        sec.classList.add('still');
        return;
      }
      V.SC.pin({
        el: sec,
        hold,
        f: (q, r) => {
          /* the flight ends before the scene does. On the rest of the way the finger turns the dial: one push, one number. It begins as soon as the light of the first number has arrived, so that no bit of the way does nothing */
          const way = r.height - hold.clientHeight,
            stay = parseFloat(getComputedStyle(sec).scrollMarginBottom) || 0,
            fly = Math.max(1, way - stay),
            from = fly * OPEN[1],
            u = clamp((q * way - from) / Math.max(1, way - from)) * 2;
          const to = clamp((q * way) / fly);
          if (to !== Z.to) {
            Z.down = to > Z.to;
            Z.led = now();
          }
          Z.to = to;
          if (Z.way >= 0 && u !== Z.way && stay) {
            Z.dir = u > Z.way ? 1 : -1;
            if (Z.still) Z.go = Z.at;
            Z.still = false;
            Z.go += u - Z.way;
            Z.moved = now();
          }
          Z.way = u;
          wake();
        }
      });
    };
  }
);
;window.VACV&&VACV('282236',document.currentScript);
