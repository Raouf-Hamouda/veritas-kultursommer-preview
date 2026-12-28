/* The scenes of the site. Each one fills the window: the day in its lights, the house from noon to night, the disciplines, the spoken lights, the foot.
   The light is drawn, every word stands in the page. */
VAC.part(
  'scenes',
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
      { S, clamp, lerp, seg, wrap, smooth } = V,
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
        narrow,
        phone,
        VW,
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
        page,
        sign,
        hint,
        root
      } = X,
      io = X.smooth;
    const seen = V.seen,
      eur = n => V.eur(n),
      cost = e => (e.free ? two('Free entry', 'Eintritt frei') : eur(F.prices[e.id]));
    /* how long until something begins, said the way one says it */
    const away = (V.away = q => {
      const n = hour(),
        d = Math.round((Date.parse(q.day) - Date.parse(today)) / 864e5);
      if (gone(q)) return two('Over', 'Vorbei');
      if (!d && q.e.e <= n) return '';
      if (!d && q.e.h <= n)
        return two('On now, until ', 'Läuft, bis ') + (q.e.to === '24:00' ? two('midnight', 'Mitternacht') : q.e.to);
      if (d) return '';
      const m = Math.max(1, Math.round((q.e.h - n) * 60));
      if (m < 60) return two(`In ${m} minute${m > 1 ? 's' : ''}`, `In ${m} Minute${m > 1 ? 'n' : ''}`);
      const h = Math.round(m / 60);
      return h > 5 ? '' : two(`In ${h} hour${h > 1 ? 's' : ''}`, `In ${h} Stunde${h > 1 ? 'n' : ''}`);
    });

    /* ==== the day: every event is a tile in the light of its hour. One is open with its ticket, the next event by itself, any other under the pointer ====
   Weights between 0 and 1 say how open a tile and its row are. The weights of a row are always 1 together, so the wall is always exactly as large as its place */
    const FX = [0.7, 0.86, 0.64, 0.5, 0.5, 0.52, 0.7, 0.85, 0.22, 0.5, 0.52, 0.5],
      FY = [0.58, 0.24, 0.52, 0.5, 0.74, 0.5, 0.56, 0.42, 0.22, 0.3, 0.8, 0.62];
    /* the light of a strip: one of the twelve. The door stands a little further to the side here, so that the name has room beside it; on a phone the low sun has the soft sky of "come outside" */
    const M = V.MIX,
      door = q => ({
        r: M.signature,
        q: 144,
        f: t => V.LAMP.door(t, q),
        on: (s, box, r, t) => V.doorOn(s, box, r, t, q)
      }),
      OUT = V.WORDS[7].l,
      OWN = {
        big: { 7: door({ x: 0.85, y0: 0.52, y1: 0.84 }) },
        small: {
          6: { r: OUT.r, q: 128, ...OUT.wide },
          7: door({ x: 0.9, w: 0.05, y0: 0.3, y1: 0.74 }),
          9: { r: M.signature, f: t => V.LAMP.horizon(t, { y: 1.03, r: 3.2, up: 0.7 }) }
        }
      };
    const lamp = (i, small) => OWN[small ? 'small' : 'big'][i] || V.LIT12[i],
      inkAt = (i, small, as, a, b) => V.inkUnder({ l: lamp(i, small) }, as, a, b);
    const FYB = [0.6, 0.3, 0.52, 0.5, 0.66, 0.5, 0.62, 0.6, 0.57, 0.62, 0.56, 0.66];
    const DAY = (V.DAY = {
      o: {},
      E: [],
      f: [],
      w: [],
      v: [],
      open: 0,
      near: 0,
      last: 0,
      t0: 0,
      box: null,
      els: [],
      key: '',
      plan: null
    });
    /* On a computer the tiles stand in as many rows as they need to be read with ease, and the row with the open tile is the higher one. On a phone they lie under one another.
   The first and the last tile of a row reach to the edge of the window, but their words keep the margin of the page */
    const partOf = c => clamp(0.27 + 1.05 / c, 0.44, 0.62),
      planDay = (W, H, n) => {
        const small = phone.matches,
          key = `${W}x${H}:${n}${small ? 's' : ''}`;
        if (DAY.plan?.key === key) return DAY.plan;
        if (small) {
          const low = clamp((H - 280) / Math.max(1, n - 1), 48, 66);
          return (DAY.plan = {
            key,
            small,
            W,
            H,
            edge: 0,
            pad: 0,
            L: W,
            open: W,
            tall: H - (n - 1) * low,
            low,
            rows: Array.from({ length: n }, (_, i) => [i, 1])
          });
        }
        const pad = clamp(W * 0.0145, 15, 26),
          edge = Math.max(0, mar(W) - pad),
          L = W - 2 * edge,
          per = r => Math.ceil(n / r);
        let r = 1;
        while (r < 4 && per(r) > 2 && (L * (1 - partOf(per(r)))) / (per(r) - 1) < 122) r++;
        const rows = [];
        for (let i = 0, a = 0; i < r; i++) {
          const m = Math.floor(n / r) + (i < n % r ? 1 : 0);
          rows.push([a, m]);
          a += m;
        }
        const tall = H * [1, 1, 0.62, 0.48, 0.4][r];
        return (DAY.plan = {
          key,
          small,
          W,
          H,
          edge,
          pad,
          L,
          open: L * partOf(per(r)),
          tall,
          low: r > 1 ? (H - tall) / (r - 1) : tall,
          rows
        });
      };
    const rowOf = (P, i) => P.rows.findIndex(([a, m]) => i < a + m),
      shutOf = (P, m) => (m > 1 ? (P.L - P.open) / (m - 1) : P.L);
    /* the wall with the weights w (tiles) and v (rows): one box for every tile, cut on whole points of the screen */
    const wall = (P, w, v, px, py = px) => {
      const on = q => Math.round(q * px) / px,
        down = q => Math.round(q * py) / py,
        out = [],
        R1 = P.rows.length;
      let y = 0;
      P.rows.forEach(([a, m], r) => {
        const h = R1 > 1 ? P.low + (P.tall - P.low) * v[r] : P.tall,
          y0 = down(y),
          y1 = r === R1 - 1 ? P.H : down(y + h),
          sh = shutOf(P, m);
        let x = P.edge;
        for (let i = 0; i < m; i++) {
          const q = m > 1 ? sh + (P.open - sh) * w[a + i] : P.L,
            x0 = i ? on(x) : 0,
            x1 = i === m - 1 ? P.W : on(x + q);
          out.push([x0, y0, x1 - x0, y1 - y0]);
          x += q;
        }
        y += h;
      });
      return out;
    };
    const restOf = (P, open, live) => {
      const or = rowOf(P, open),
        w = [],
        v = [];
      P.rows.forEach(([, m], r) => {
        v.push(live ? +(r === or) : 1 / P.rows.length);
        for (let i = 0; i < m; i++) w.push(live && r === or ? +(w.length === open) : 1 / m);
      });
      return [w, v];
    };
    /* where the light stands behind a tile: always as large as behind the open one, so that a closed tile shows the middle of it */
    const lightBox = (P, i, [x, y, w, h]) => {
      const l = DAY.E[i].l,
        [fx, fy] = DAY.f[i] || [FX[l], P.small ? FY[l] : FYB[l]],
        bw = Math.max(P.open + P.edge, w),
        bh = Math.max(P.tall, h);
      return [clamp(x + w / 2 - fx * bw, x + w - bw, x), clamp(y + h / 2 - fy * bh, y + h - bh, y), bw, bh];
    };
    V.piece('site.day', {
      fluid: true,
      w: 1600,
      h: 600,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          n = DAY.E.length,
          q = now(),
          dt = Math.min(0.06, q - DAY.last);
        DAY.last = q;
        if (!n) return s.ground(K);
        const was = DAY.plan,
          P = planDay(W, H, n),
          live = DAY.t0 && q - DAY.t0 > 0.55,
          [gw, gv] = restOf(P, DAY.open, live),
          byRoll = P.small && live && DAY.roll !== undefined;
        if (byRoll)
          gv.forEach((_, r) => {
            gv[r] = clamp(1 - Math.abs(r - Math.min(DAY.roll, n - 1)));
          });
        let moving = false;
        if (was !== P) [DAY.w, DAY.v] = [[...gw], [...gv]];
        for (const [A, G] of [
          [DAY.w, gw],
          [DAY.v, gv]
        ])
          G.forEach((g, i) => {
            if (calm) A[i] = g;
            else if (V.glide(A, i, g, dt, byRoll ? 0.24 : 0.17)) moving = true;
          });
        const Q = wall(P, DAY.w, DAY.v, s.px || 1, s.py);
        /* once more when the typeface has come: the names are measured in it */ const k1 = P.key + SANS('Az20:30');
        if (k1 !== DAY.key) {
          DAY.key = k1;
          dress(P);
        }
        const k = Q.map((_, i) => {
          const r = rowOf(P, i),
            m = P.rows[r][1],
            R1 = P.rows.length;
          return m > 1
            ? clamp((DAY.w[i] - 1 / m) / (1 - 1 / m))
            : R1 > 1
              ? clamp((DAY.v[r] - 1 / R1) / (1 - 1 / R1))
              : 1;
        });
        Q.forEach((b, i) => {
          const [x, y, w, h] = b,
            B = lightBox(P, i, b);
          V.maskClip(s, S.rect(x, y, w, h), () =>
            V.shed(s, B, lamp(DAY.E[i].l, P.small), t * 0.7 + i * 1.7, 0, [(x - B[0]) / B[2], (x + w - B[0]) / B[2]])
          );
        });
        s.flush();
        /* what is over keeps its light: the day is seen whole at every hour */
        Q.forEach((b, i) => {
          const c = DAY.els[i],
            key = b.map(v => v.toFixed(1)).join();
          if (!c || c._c === key) return;
          c._c = key;
          const st = c.style;
          st.transform = `translate(${b[0]}px,${b[1]}px)`;
          st.width = b[2] + 'px';
          st.height = b[3] + 'px';
          st.setProperty('--k', io(clamp(k[i] * 1.45 - 0.28)).toFixed(3));
          st.setProperty('--v', k[i] > 0.05 ? 'visible' : 'hidden');
          const c9 = (1 - io(clamp(k[i] * 3.2))).toFixed(3);
          st.setProperty('--c', c9);
          if (P.small) {
            /* the closed words stay in the middle of their row, on whole points of the screen */
            const d9 = devicePixelRatio || 1;
            st.setProperty('--sy', Math.round(((b[3] - P.low) / 2) * d9) / d9 + 'px');
            st.setProperty('--u', +c9 ? 'visible' : 'hidden');
          }
        });
        if (V.onto) {
          DAY.cv = V.onto;
          V.onto._fps = moving || !DAY.t0 || q - DAY.t0 < 0.7 ? 60 : P.small ? 0.02 : 30;
        }
      }
    });
    const openDay = i => {
      if (i === DAY.open && DAY.els[i]?.classList.contains('on')) return;
      DAY.open = i;
      if (DAY.cv) DAY.cv._fps = 60;
      DAY.els.forEach((e, j) => e.classList.toggle('on', j === i));
    };
    /* On a phone the scroll of the page opens the tiles: the open one stays where one reads, and the hours of the day pass through it. Each of them rests for a moment before the next one comes */
    const LOOK = 0.47;
    let dq = 0,
      done1 = 0;
    const rollDay = () => {
      dq = 0;
      clearTimeout(done1);
      done1 = setTimeout(() => {
        /* it never stays half open */ if (DAY.roll === undefined || DAY.roll === Math.round(DAY.roll)) return;
        DAY.roll = Math.round(DAY.roll);
        if (DAY.cv) {
          DAY.cv._fps = 60;
          V.byHand(DAY.cv, 500);
        }
      }, 110);
      const P = DAY.plan,
        n = DAY.els?.length;
      if (!P || !P.small || !n || !DAY.box?.isConnected) return;
      const r = DAY.box.getBoundingClientRect();
      if (r.bottom < -120 || r.top > innerHeight + 200) return;
      const f = clamp((innerHeight * LOOK - r.top - P.tall / 2) / P.low, 0, n - 1),
        i = Math.max(0, Math.min(n - 2, Math.floor(f))),
        g = n < 2 ? 0 : i + io(clamp((f - i - 0.18) / 0.64));
      if (g === DAY.roll) return;
      DAY.roll = g;
      DAY.t0 ||= now() - 1;
      openDay(Math.round(g));
      if (DAY.cv) {
        DAY.cv._fps = 60;
        V.byHand(DAY.cv, 500);
      }
    };
    addEventListener(
      'scroll',
      () => {
        if (!dq) dq = requestAnimationFrame(rollDay);
      },
      { passive: true }
    );
    const toDay = i => {
      const P = DAY.plan;
      DAY.t0 ||= now() - 1;
      if (!P?.small) return openDay(i);
      scrollBy({
        top: DAY.box.getBoundingClientRect().top + i * P.low + P.tall / 2 - innerHeight * LOOK,
        behavior: calm ? 'instant' : 'smooth'
      });
    };
    /* sizes and inks for this size of the wall. Every word looks for its ink on the light it stands on, and the light behind a closed tile moves a little until its name can be read well */
    const SANS = (() => {
        let x;
        return str => {
          x ||= document.createElement('canvas').getContext('2d');
          x.font = '600 100px Sans';
          return x.measureText(str).width / 100;
        };
      })(),
      NEAR = [[0, 0]];
    for (let d = 1; d < 7; d++)
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ])
        NEAR.push([a * d * 0.06, b * d * 0.06]);
    const dress = P => {
      const box = DAY.box,
        set = (e, k, v) => e.style.setProperty(k, v),
        least = Math.min(...P.rows.map(([, m]) => shutOf(P, m))),
        words = DAY.E.map(({ q }) => two(q.e.name)),
        firsts = new Set(P.rows.map(r => r[0]));
      DAY.f = [];
      set(box, '--bw', P.open.toFixed(1) + 'px');
      set(box, '--bh', P.tall.toFixed(1) + 'px');
      if (P.small) set(box, '--lo', P.low.toFixed(1) + 'px');
      const sw = least - 2 * P.pad,
        long = Math.max(...words.flatMap(w => w.split(/[\s\u00ad-]+/)).map(SANS)),
        nm = Math.max(14, Math.min(clamp(P.W * 0.0148, 17, 24), (sw / long) * 0.985)),
        base = clamp(P.tall * 0.25, 40, 100),
        tz = clamp(P.W * 0.0185, 21, 32);
      if (!P.small) {
        set(box, '--pad', P.pad.toFixed(1) + 'px');
        set(box, '--nm', nm.toFixed(2) + 'px');
        set(box, '--sw', sw.toFixed(1) + 'px');
        set(box, '--hz', base.toFixed(1) + 'px');
        set(box, '--tz', tz.toFixed(1) + 'px');
      }
      DAY.els.forEach((e, i) => {
        const pl = firsts.has(i) ? P.edge : 0;
        set(e, '--pl', pl + 'px');
        if (!P.small)
          set(e, '--hb', Math.min(base, (P.open - 2 * P.pad) / X.measure(X.UP(words[i])).w).toFixed(1) + 'px');
      });
      DAY.els.forEach((e, i) => {
        const { l, over } = DAY.E[i],
          pl = firsts.has(i) ? P.edge : 0,
          r = $('.in', e).getBoundingClientRect(),
          bw = P.open + P.edge,
          bh = P.tall,
          as = bw / bh,
          r1 = rowOf(P, i),
          m = P.rows[r1][1],
          last = i === P.rows[r1][0] + m - 1,
          full = w => (P.small ? P.W : w + pl + (last ? P.edge : 0)),
          rel = (q, pad = 4) => {
            const b = q.getBoundingClientRect();
            return [b.left - r.left - pad, b.top - r.top - pad, b.right - r.left + pad, b.bottom - r.top + pad];
          },
          ask = ([w, h], q, f) => {
            const x = clamp(w / 2 - f[0] * bw, w - bw, 0),
              y = clamp(h / 2 - f[1] * bh, h - bh, 0);
            return inkAt(l, P.small, as, [(q[0] - x) / bw, (q[1] - y) / bh], [(q[2] - x) / bw, (q[3] - y) / bh]);
          };
        /* the name on the closed tile, as it stands in the open row and in the others */
        const f0 = [FX[l], P.small ? FY[l] : FYB[l]],
          states = [],
          line = SANS(words[i]) * nm,
          lines = Math.max(1, Math.ceil(line / sw - 0.02));
        if (P.small)
          states.push([
            [P.W, P.low],
            [mar(P.W) - 6, 0, rel($('.shut span', e))[2] + 2, P.low]
          ]);
        else
          for (const [w, h] of [[shutOf(P, m), P.tall], ...(P.rows.length > 1 ? [[P.L / m, P.low]] : [])])
            states.push([
              [full(w), h],
              [
                pl + P.pad - 5,
                P.pad - 5,
                pl + P.pad + Math.min(sw, Math.max(line, tz * 2.3)) + 5,
                P.pad + tz + nm * (0.4 + 1.1 * lines) + 5
              ]
            ]);
        let best = null;
        for (const [gx, gy] of NEAR) {
          const f = [f0[0] + (P.small ? 0 : gx), f0[1] + gy];
          if (f.some(v => v < 0.04 || v > 0.96)) continue;
          const A = states.map(([b, q]) => ask(b, q, f)),
            k = A.every(q => q.c === A[0].c) ? Math.min(...A.map(q => q.k)) : 0;
          if (!best || k > best.k) best = { f, k, c: A[0].c };
          if (k >= 5.2) break;
        }
        DAY.f[i] = best.f;
        set(e, '--shut', best.c);
        /* the open tile */
        const st = [full(P.open), P.tall],
          top = rel($('.hd', e)),
          low = rel($('.go p', e)),
          wide =
            Math.max(
              ...$$('.hd time,.hd b,.ld', e).map(q => {
                const g = document.createRange();
                g.selectNodeContents(q);
                return g.getBoundingClientRect().right;
              })
            ) -
            r.left +
            4;
        top[2] = wide;
        top[3] = rel($('.ld', e))[3];
        const move = q => [q[0] + pl, q[1], q[2] + pl, q[3]];
        /* one tile, one ink, as long as it can be read down there too */ const ct = ask(st, move(top), best.f).c,
          lw = ask(st, move(low), best.f),
          c = lw.on[ct] >= Math.min(4.5, lw.k * 0.72) ? ct : lw.c;
        set(e, '--top', ct);
        set(e, '--low', c);
        set(e, '--off', c === K ? W0 : K);
      });
    };
    /* The hand on the tiles. Only a hand that moves opens one, never a page that moves under a hand that lies still; it has to stay for a moment, so that passing over opens nothing.
   What it is over is asked of the wall as it will stand once everything has come to rest: so nothing runs away from under it */
    const handOn = box => {
      if (box._hand) return;
      box._hand = true;
      let x0 = -1,
        y0 = -1,
        want = -1,
        wait = 0;
      const at = e => {
        const P = DAY.plan,
          r = box.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top;
        if (!P) return DAY.open;
        const i = wall(P, ...restOf(P, DAY.open, true), 1).findIndex(
          ([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h
        );
        return i < 0 ? DAY.open : i;
      };
      box.addEventListener(
        'pointermove',
        e => {
          if (
            e.pointerType !== 'mouse' ||
            phone.matches ||
            V.rolls() ||
            (Math.abs(e.clientX - x0) < 2 && Math.abs(e.clientY - y0) < 2)
          )
            return;
          const first = x0 < 0;
          x0 = e.clientX;
          y0 = e.clientY;
          if (first) return;
          const i = at(e);
          if (i === want) return;
          want = i;
          clearTimeout(wait);
          if (i !== DAY.open)
            wait = setTimeout(() => {
              DAY.t0 ||= now() - 1;
              openDay(i);
              want = -1;
            }, 75);
        },
        { passive: true }
      );
      box.addEventListener('pointerleave', () => {
        clearTimeout(wait);
        want = -1;
        x0 = y0 = -1;
      });
      /* and when the page has moved under the mouse, the tile that lies under it now */ let rest = 0;
      addEventListener(
        'scroll',
        () => {
          clearTimeout(rest);
          rest = setTimeout(() => {
            const M = V.mouse;
            if (!M || phone.matches || !DAY.plan) return;
            const r = box.getBoundingClientRect();
            if (M[0] < r.left || M[0] >= r.right || M[1] < r.top || M[1] >= r.bottom) return;
            const i = at({ clientX: M[0], clientY: M[1] });
            if (i !== DAY.open) {
              DAY.t0 ||= now() - 1;
              openDay(i);
            }
          }, 90);
        },
        { passive: true }
      );
    };
    const soon = q => {
      const a = gone(q) ? '' : away(q);
      return a
        ? `<u class="cm">, </u><i>${a.replace(/^./, c => c.toLowerCase()).replace(/, (until|bis) .*$/, '<u>$&</u>')}</i>`
        : '';
    };
    const showDay = (day, first) => {
      const box = $('.day', DAY.sec),
        Q0 = all.filter(q => q.day === day && q.e !== DAY.o.skip),
        Q1 = Q0.filter(q => !gone(q)),
        Q = !F.preview && phone.matches && Q1.length > 2 ? Q1 : Q0;
      box.style.setProperty('--n', Q.length);
      DAY.box = box;
      DAY.day = day;
      DAY.E = Q.map(q => ({ q, l: V.lightOf(q.e.h), over: gone(q) }));
      DAY.key = '';
      DAY.plan = null;
      const soon1 = Q.findIndex(q => !gone(q) && (q.day > today || q.e.h > hour()) && q.e.h >= (DAY.o.after ?? 0)),
        next = soon1 < 0 ? Q.findIndex(q => !X.past(q)) : soon1;
      DAY.near = next;
      DAY.open = next < 0 ? Q.length - 1 : next;
      DAY.t0 = first ? 0 : now() - 0.3;
      $$('li', box).forEach(e => e.remove());
      $('ol', box).innerHTML = DAY.E.map(({ q, l }, i) => {
        const e = q.e,
          over = gone(q),
          act = e.acts?.[q.day],
          who = act ? T(F.artists[act].name) + ', ' : '',
          u = to('event', e.id, q.day);
        return `<li${over ? ' class="over"' : ''}><a class="shut" href="${u}" tabindex="-1" aria-hidden="true"><time>${e.from}</time><span>${T(e.name)}</span></a><div class="in"><a class="hd" href="${u}"><time datetime="${q.day}T${e.from}">${e.from}</time><b>${T(e.name)}</b></a><p class="ld">${T(e.lead)}</p><div class="go">${over || e.free ? `<a class="btn" href="${u}">${two('More', 'Mehr')}</a>` : `<a class="btn" href="${to('tickets', e.id, q.day, 'reserve')}" aria-label="Ticket: ${T(e.name)}, ${date(q.day)}, ${e.from}">Ticket</a>`}<p><b>${over ? away(q) : cost(e)}</b><span>${who}${esc(pname(e.place))}${soon(q)}</span></p></div></div></li>`;
      }).join('');
      DAY.els = $$('li', box);
      handOn(box);
      DAY.els.forEach((e, i) => {
        e.addEventListener('focusin', () => {
          if (!phone.matches || $('a:focus-visible', e)) toDay(i);
        });
        e.addEventListener('click', p => {
          if (!e.classList.contains('on')) {
            p.preventDefault();
            toDay(i);
          }
        });
      });
      openDay(DAY.open);
      $$('.week7 button', DAY.sec).forEach(b => b.setAttribute('aria-pressed', b.dataset.day === day));
      $('h2 b', DAY.sec).textContent = DAY.o.title || (day === today ? two('Today', 'Heute') : wday(day));
      $('h2 span', DAY.sec).textContent = DAY.o.title ? dnum(day) : day === today ? date(day) : dnum(day);
      $$('.hint', DAY.sec).forEach(e => {
        e.textContent = hint();
      });
      if (!first) X.again($('canvas', box));
    };
    V.dayScene = (sec, o = {}) => {
      if (!sec) return;
      DAY.sec = sec;
      DAY.o = o;
      const near = o.day || (all.find(q => q.day >= today && !gone(q)) || all[0]).day,
        wk = $('.week7', sec);
      if (wk)
        wk.innerHTML = F.days
          .map(
            d =>
              `<button type="button" data-day="${d}" aria-label="${date(d)}"${d < today ? ' class="past"' : ''}><span>${wday(d).slice(0, two(3, 2))}</span> ${+d.slice(8)}</button>`
          )
          .join('');
      if (wk)
        wk.addEventListener('click', e => {
          const b = e.target.closest('button');
          if (b) showDay(b.dataset.day);
        });
      showDay(near, true);
      phone.addEventListener('change', () => showDay(DAY.day, !DAY.t0));
      const eye = new IntersectionObserver(
        q => {
          if (q[0].isIntersecting) {
            DAY.t0 ||= now();
            eye.disconnect();
          }
        },
        { threshold: 0.35 }
      );
      eye.observe($('.day', sec));
    };

    /* ==== a scene that stays while the page is scrolled: how far somebody is in it, from 0 to 1 ==== */
    const PINS = [];
    let pq = 0;
    const pins = () => {
        pq = 0;
        const top = 0,
          /* first everything is measured, then the scenes change: otherwise the page is worked out again for every one of them */
          R = PINS.map(p => p.el.getBoundingClientRect());
        for (const [i, p] of [...PINS].entries()) {
          const r = R[i];
          if (r.bottom < -400 || r.top > innerHeight + 400) {
            if (!p.off) {
              p.off = true;
              p.out?.();
            }
            continue;
          }
          p.off = false;
          const u = clamp((top - r.top) / Math.max(1, r.height - p.hold.clientHeight));
          p.f(u, r);
          if ((V.soft || calm) && u !== p.u) {
            p.u = u;
            p.hold.querySelectorAll('canvas').forEach(c => V.byHand(c));
          }
        }
      },
      roll = () => {
        if (!pq) pq = requestAnimationFrame(pins);
      },
      /* in a scroll it runs first of all, before anything of this picture is changed */
      rollF = V.firstThing ? V.firstThing(pins) : roll;
    const pin = p => {
      if (!PINS.length) {
        addEventListener('scroll', rollF, { passive: true });
        addEventListener('resize', roll);
      }
      PINS.push(p);
      roll();
    };

    /* ==== the rules of the scroll, one for all scenes that stay ====
       The finger leads. The picture stays FOLLOW seconds behind it, and there is no speed limit: whoever is quick has seen everything in time, nothing comes late.
       run: from 0 to 1; it begins with a times the even pace and ends with b times.
       taken: how far out the front of a light stands when it has taken the share x of the window. A front that simply moves on takes nearly nothing at first and then nearly everything at once.
       path: a smooth way through values that lie at even distances of the finger; path(L)(0) is the first, path(L)(1) the last. With it a scene can go quickly where the picture changes little and slowly where it changes much, so that every step changes the same
       land: a scene that stays does not stop dead. Its words and pictures come to rest softly, d points before and after the place where it begins to stay, and go on as softly where it is let go. s: how far the page is past that place, way: how long the scene stays. Gives back by how many points they lie lower */
    const FOLLOW = 0.09,
      run = (x, a, b) => (x <= 0 ? 0 : x >= 1 ? 1 : x * (a + x * (3 - 2 * a - b + x * (a + b - 2)))),
      taken = x => {
        if (x <= 0 || x >= 1) return clamp(x);
        let a = 0,
          b = 1;
        for (let i = 0; i < 16; i++) {
          const m = (a + b) / 2;
          if (0.75 * smooth(seg(m, 0.16, 0.86)) + 0.25 * m < x) a = m;
          else b = m;
        }
        return (a + b) / 2;
      },
      path = L => x => {
        const y = clamp(x) * (L.length - 1),
          i = Math.min(L.length - 2, Math.floor(y)),
          f = y - i,
          b = L[i],
          c = L[i + 1],
          a = L[i - 1] ?? 2 * b - c,
          d = L[i + 2] ?? 2 * c - b;
        return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
      },
      land = (s, way, d) => (Math.max(0, d - Math.abs(s)) ** 2 - Math.max(0, d - Math.abs(s - way)) ** 2) / (4 * d);

    /* What the scroll calls for comes in its own time. Every change has ended before the next one begins, what was passed on the way is left out, and while the page flies by the scene holds still, though never longer than one change takes. at(): somebody has chosen by hand */
    const paced = (turn, gap) => {
      let want,
        is,
        last = -9,
        asked = 0,
        t = 0;
      const look = () => {
          t = 0;
          if (want === is) return;
          const n = now(),
            w = Math.max(last + gap - n, V.pace() > 1.5 && n - asked < gap ? 0.07 : 0);
          if (w > 0.001 && !calm) {
            t = setTimeout(look, w * 1000);
            return;
          }
          last = n;
          is = want;
          turn(want);
        },
        f = q => {
          if (q === want) return;
          if (want === is) asked = now();
          want = q;
          if (!t) look();
        };
      f.at = q => {
        want = is = q;
        last = now();
      };
      return f;
    };

    /* Is this photograph there, unpacked and ready to be shown? If not it is asked for, and wake() is called as soon as it has come. One that never comes holds nobody up: after four seconds the scene goes on without it */
    const ready = (e, wake) => {
      if (e._ok || !e.decode) return true;
      const here = e.complete && e.naturalWidth > 0;
      if (here ? e._asks : e._waits) return false;
      /* a phone puts photographs away and fetches them again: what was asked before that does not count any more */
      const mark = (e._mark = {}),
        ok = () => {
          if (e._ok || e._mark !== mark || !e.getAttribute('src')) return;
          e._ok = true;
          wake();
        };
      if (here) {
        e._asks = true;
        e.decode().then(ok, ok);
      } else {
        e._waits = true;
        e.addEventListener('load', wake, { once: true });
        e.addEventListener('error', ok, { once: true });
        /* one that was broken before anybody asked says nothing any more */
        setTimeout(() => e.complete && !e.naturalWidth && ok(), 300);
      }
      setTimeout(ok, 4000);
      return false;
    };

    /* ==== n things, one after the other, led by the finger ====
   to(x): where the scroll stands, 0 is the first one, 1 the second. Each of them holds still round its place (lo to both sides), between two of them they go over into each other exactly as far as the finger goes, forwards and backwards.
   When the page rests on the way, the one that has begun to come arrives, and from there it goes on when the page goes on, never back. What lies further away comes at once, and nothing in between flashes up.
   draw(a, b, f): b has come over a as far as f. drift(x): the way of the finger itself, for what moves on slowly while the rest holds still. can(i): is it there? If not everything waits, and it calls wake() as soon as it has come. hand(i): somebody points at one. go(i): somebody has chosen one and the page scrolls there */
    const lead = ({ n, lo = 0.2, draw, drift, can = () => true }) => {
      const M = { x: 0, far: 0, r: 0, rV: 0, q: 0, qV: 0, off: 0, dir: 1, moved: -9, last: 0, run: 0, still: true, hand: -1, hx: 0, near: 0, J: null, key: '' },
        at = () => clamp(M.x + M.off, 0, n - 1),
        seat = x => {
          const i = Math.min(n - 1, Math.floor(x));
          return i + io(seg(x - i, lo, 1 - lo));
        },
        put = (a, b, f) => {
          const k = `${a}|${b}|${f.toFixed(4)}`;
          if (k === M.key) return;
          M.key = k;
          draw(a, b, f);
        },
        step = () => {
          M.run = 0;
          const t = now(),
            d = Math.min(0.05, t - M.last),
            /* it rests when nothing had moved at the last picture either: one picture that comes late is no rest */
            rests = M.last - M.moved > 0.12;
          M.last = t;
          /* the page has stopped on its way to the chosen one: somebody has taken it over */
          if (M.near && t - M.moved > 1.2) {
            M.near = 0;
            M.hand = -1;
          }
          if (rests && !M.still && M.hand < 0) {
            M.still = true;
            const i = clamp(Math.round(seat(at()) + M.dir * 0.32), 0, n - 1);
            M.off = clamp(at(), i - lo + 0.01, i + lo - 0.01) - M.x;
          }
          const to = M.hand >= 0 ? M.hand : seat(at()),
            soft = rests || M.hand >= 0,
            time = soft ? 0.17 : 0.07;
          let more = false;
          /* once it rests it comes in more softly: what is left of its speed must not carry it past its place and back */
          if (soft && !M.soft) {
            const top = (2 / time) * Math.abs(to - M.q);
            M.qV = clamp(M.qV, -top, top);
          }
          M.soft = soft;
          /* it still waits for a photograph, and the finger has gone on in the meantime: that one is not meant any more */
          if (M.J && !M.J.f && t - M.J.t > 0.4 && Math.round(to) !== M.J.b) M.J = null;
          if (!M.J && Math.abs(to - M.q) > 1.5) M.J = { a: Math.round(M.q), b: Math.round(to), f: 0, t };
          if (M.J) {
            const J = M.J;
            if (can(J.b)) {
              /* the finger is further already: this one is only passed */
              more = V.glide(J, 'f', 1, d, Math.abs(to - J.b) > 0.6 ? 0.06 : 0.14, 1e9, 0.004);
              put(J.a, J.b, clamp(J.f));
              if (!more) {
                M.q = J.b;
                M.qV = 0;
                M.J = null;
                more = true;
              }
            }
          } else {
            /* what one sees is there, nobody has to ask for it. Beyond it the next one must have come first */
            let l = Math.floor(M.q + 0.001),
              g = Math.ceil(M.q - 0.001);
            while (l > to && can(l - 1)) l--;
            while (g < to && can(g + 1)) g++;
            more = V.glide(M, 'q', clamp(to, l, g), d, time, 20, 0.002);
            const q = clamp(M.q, 0, n - 1),
              a = Math.min(n - 1, Math.floor(q + 0.002)),
              f = q - a < 0.002 ? 0 : q - a;
            put(a, f ? a + 1 : a, f);
          }
          if (drift) {
            if (Math.abs(M.x - M.r) > 1.5) M.r = M.x;
            if (V.glide(M, 'r', M.x, d, 0.1, 1e9, 0.002)) more = true;
            drift(M.r);
          }
          if (more || !rests || M.near) M.run = requestAnimationFrame(step);
        },
        /* the quiet mode shows the one that is meant, whole, as soon as it is there */
        quiet = () => {
          const i = M.hand >= 0 ? M.hand : Math.round(M.x);
          if (can(i)) put(i, i, 0);
        },
        wake = () => {
          if (calm) return quiet();
          if (M.run) return;
          M.last = now() - 0.016;
          M.run = requestAnimationFrame(step);
        };
      return {
        wake,
        hand: i => {
          if (M.near) return;
          M.hand = i;
          M.hx = M.x;
          wake();
        },
        go: i => {
          const q = Math.abs(M.x - i);
          M.hand = i;
          M.hx = M.x;
          M.near = calm || q < 0.1 ? 0 : q;
          M.moved = now();
          wake();
        },
        to: x => {
          x = clamp(x, 0, n - 1);
          if (x === M.x && !calm) return;
          const d = x - M.x;
          if (M.near) {
            const q = Math.abs(x - M.hand);
            if (q < 0.1) M.off = clamp(x + M.off, M.hand - lo + 0.01, M.hand + lo - 0.01) - x;
            if (q < 0.1 || q > M.near + 0.1) {
              M.near = 0;
              M.hand = -1;
            } else M.near = Math.min(M.near, q);
          } else if (M.hand >= 0 && Math.abs(x - M.hx) > 0.2) M.hand = -1;
          if (calm) {
            M.x = x;
            return quiet();
          }
          /* a finger that slips back by a hair while it lifts does not go the other way */
          if ((x - M.far) * M.dir > 0) M.far = x;
          else if (Math.abs(x - M.far) > 0.04) {
            M.dir = -M.dir;
            M.far = x;
          }
          M.off -= Math.sign(M.off) * Math.min(Math.abs(M.off), Math.abs(d) * 0.6);
          M.still = false;
          M.x = x;
          M.moved = now();
          wake();
        }
      };
    };

    /* ==== the place: the roofs of the factory, from the afternoon into the night. The page is the clock: the hour, the light, the tower and the sentence hang on the finger ====
       q: how far the page is past the place where the scene begins to stay, in windows. way: how long it stays.
       EVE: the hour at every tenth of that way. The afternoon changes the light slowly and the dusk quickly, so the hours are set so that the light changes by the same amount from one to the next.
       The clock goes as long as one sees it: it is on its way already while the scene comes, and it goes on while the scene leaves */
    const EVE = [16.6, 17.65, 18.65, 19.45, 20.1, 20.65, 21.25, 22.05, 22.7, 23.05, 23.4],
      evening = path(EVE),
      HO = { h: EVE[0], q: -1, qV: 0, to: -1, way: 1, last: 0, run: 0, plan: null },
      hourAt = q => {
        const come = clamp(-q / 0.75),
          go = clamp((q - HO.way) / 0.5);
        return evening(q / HO.way) - (7.5 * (EVE[1] - EVE[0]) * come * (1 - come / 2)) / HO.way + 0.58 * go;
      };
    V.piece('site.dusk', {
      fluid: true,
      w: 1600,
      h: 684,
      dur: 3600,
      live: true,
      still: 0,
      draw(s) {
        const P = HO.plan,
          f = P ? Math.min(s.h, P.y + P.hh * 0.56) : s.h * 0.7;
        V.glows(
          s,
          [{ box: [0, 0, s.w, f], see: [0, 0, s.w, s.h], l: V.skyLight(HO.h, 0, 1), t: 0 }],
          HO.top > 0.004 ? { top: [0, s.h * 0.6 * HO.top, 'white'], bow: -s.w * 0.05 * HO.top } : {}
        );
        if (V.onto) V.onto._fps = 2;
      }
    });
    const houseScene = sec => {
      if (!sec || sec.hidden) return;
      const box = $('.hold', sec),
        c = $('canvas', box),
        I = $$('.roofs img', box),
        roofs = $('.roofs', box),
        hands = $('.hands', box),
        H1 = $$('.hands line', box),
        hr = $('.hr', box),
        T1 = $$('.tells p', box),
        tx = $('.tx', box);
      /* the veil of the night (dusk) leaves a last light behind the roofs, it never gets quite dark */
      const fall = $('.fall', box);
      let dusk = document.createElement('div');
      dusk.className = 'dusk';
      fall.before(dusk);
      /* on a phone a veil is a strip one point wide that is stretched over the scene, instead of a sheet as large as the window */
      const slim = (e, stops) => {
        const s9 = document.createElement('canvas'),
          g9 = s9.getContext('2d'),
          l9 = g9.createLinearGradient(0, 0, 0, 512),
          e9 = new Image();
        s9.width = 1;
        s9.height = 512;
        for (const [at9, a9] of stops) l9.addColorStop(at9, `rgba(0,0,0,${a9})`);
        g9.fillStyle = l9;
        g9.fillRect(0, 0, 1, 512);
        e9.className = e.className;
        e9.alt = '';
        e9.src = s9.toDataURL();
        e.replaceWith(e9);
        return e9;
      };
      if (V.mem.phone)
        dusk = slim(dusk, [
          [0, 1],
          [0.36, 0.65],
          [0.58, 0.41],
          [0.78, 0.35],
          [0.9, 0.67],
          [1, 1]
        ]);
      /* the lights of the night: the marks and the hands of the clock and a few windows, on the windows of the photograph itself. They lie over the veils */
      const lamps = document.createElement('div'),
        im8 = `${X.HERE}img/skyline-lamps`;
      lamps.className = 'lamps';
      lamps.setAttribute('aria-hidden', 'true');
      lamps.innerHTML = `<picture><source media="(max-width:719px) and (max-aspect-ratio:7/10)" srcset="${im8}-tall.webp"><img src="${im8}.webp" alt="" loading="lazy" decoding="async"></picture>`;
      lamps.append(hands.cloneNode(true));
      /* the black veil for whoever was quicker than the evening is not needed any more: nobody is */
      fall.replaceWith(lamps);
      const lamp = $('img', lamps),
        hand2 = $('.hands', lamps);
      H1.push(...$$('line', hand2));
      let said = '',
        lit = 0;
      /* the three sentences follow one another as far as the finger goes: one goes up and away, then the next one comes up from below. Each stands still for more than a third of a window */
      const TELL = lead({
        n: T1.length,
        lo: 0.3,
        draw: (a, b, f) =>
          T1.forEach((e, j) => {
            const o = j === a && a === b ? 1 : j === a ? 1 - smooth(seg(f, 0, 0.45)) : j === b ? smooth(seg(f, 0.5, 1)) : 0,
              y = o === 1 || !o ? 0 : j === a ? (o - 1) * 12 : (1 - o) * 16;
            e.style.opacity = o.toFixed(3);
            e.style.transform = y ? `translateY(${y.toFixed(1)}px)` : '';
            e.style.visibility = o ? '' : 'hidden';
            e.classList.toggle('on', j === (f < 0.5 ? a : b));
          })
      });
      $('.tells', box).classList.add('led');
      T1.forEach((e, j) => {
        e.classList.toggle('on', !j);
        e.style.visibility = j ? 'hidden' : '';
      });
      const W3 = [hr, $('.tells', box), $('.link', tx)],
        ys = [];
      const lumi = x => {
        const v = [1, 3, 5]
          .map(i => parseInt(x.slice(i, i + 2), 16) / 255)
          .map(q => (q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4));
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      /* an upright phone gets a narrower cut of the same pictures, only what it shows of them: it begins 558 points further right */
      const seat1 = e => {
        const { x, w } = HO.plan,
          cut = e.naturalWidth && e.currentSrc.includes('-tall') ? 558 : 0;
        e.style.objectPosition = `${(+x.toFixed(1) + (cut * w) / 1800).toFixed(cut ? 3 : 1)}px 0`;
      };
      for (const e of [...I, lamp]) e.addEventListener('load', () => HO.plan && seat1(e));
      /* unpacked, the three pictures of the roofs weigh 12 MB on a phone and 26 on a computer. They are put down when the scene is far away, and are back three windows before one returns */
      new IntersectionObserver(
        es => {
          const here = es.at(-1).isIntersecting;
          for (const e of [...I, lamp]) here ? X.takeUp(e) : e.complete && e.naturalWidth && X.putDown(e);
        },
        { rootMargin: V.mem.phone ? '300% 0px' : '350% 0px' }
      ).observe(sec);
      const lay = () => {
        const W = box.clientWidth,
          H = box.clientHeight,
          w = W * lerp(2.42, 1, clamp((W / H - 0.58) / 0.95)),
          hh = (w * 1201) / 1800,
          y = H * 0.985 - hh * 0.691,
          x = clamp(W * 0.5 - 0.545 * w, W - w, 0);
        const z = w / 1800,
          low = HO.plan?.low || 0;
        /* c: what the roofs come nearer to while the evening falls: the middle of the window, at the height of the clock */
        HO.plan = { x, y, w, hh, z, H, low, c: [W / 2, y + 559.6 * z] };
        /* the pictures are wider than a narrow window: only what one sees of them is ever drawn. The hands have a small sheet of their own over the clock */
        roofs.style.height = `${hh.toFixed(1)}px`;
        /* the lights are the part of the photograph from line 520 to line 800 */
        lamps.style.height = `${(280 * z).toFixed(2)}px`;
        [...I, lamp].forEach(seat1);
        for (const [e, y0] of [
          [hands, 535.6],
          [hand2, 15.6]
        ])
          e.style.cssText = `left:${(x + 1243.6 * z).toFixed(2)}px;top:${(y0 * z).toFixed(2)}px;width:${(48 * z).toFixed(2)}px;height:${(48 * z).toFixed(2)}px`;
        /* in an upright window the words stand over the roofs, in a wide one beside the chimneys */
        const up = narrow.matches && (W < 480 || W < H * 1.1);
        tx.style.setProperty('--x', (up ? mar(W) : Math.max(mar(W), x + w * 0.405)).toFixed(0) + 'px');
        tx.style.setProperty('--room', (y + hh * (up ? 0.2 : 0.415)).toFixed(0) + 'px');
        const t = box.getBoundingClientRect().top + low,
          f = Math.min(H, y + hh * 0.56);
        W3.forEach((e, i) => {
          const r = e.getBoundingClientRect();
          ys[i] = [(r.top - t) / f, (r.bottom - t - (i ? 0 : r.height * 0.16)) / f];
        });
      };
      const inkOf = (h, [a, b]) => {
        let lo = 1,
          hi = 0;
        for (let j = 0; j < 6; j++) {
          const l = lumi(V.skyHex(h, clamp(lerp(a, b, j / 5))));
          lo = Math.min(lo, l);
          hi = Math.max(hi, l);
        }
        return (lo + 0.05) / 0.05 >= 1.05 / (hi + 0.05) ? K : W0;
      };
      /* what cannot be seen is not kept ready either: a picture that has not come yet, and one that lies wholly under the next. The one below goes a moment later, when the next is surely there */
      const veil = (e, a) => {
          const q = a.toFixed(3);
          if (e._a === q) return;
          e._a = q;
          e.style.opacity = q;
          seen1(e);
        },
        under1 = (e, on) => {
          if (e._low === on) return;
          e._low = on;
          clearTimeout(e._t);
          if (on)
            e._t = setTimeout(() => {
              e._gone = true;
              seen1(e);
            }, 500);
          else {
            e._gone = false;
            seen1(e);
          }
        },
        seen1 = e => {
          const v = e._gone || +e._a === 0 ? 'hidden' : '';
          if (e.style.visibility !== v) e.style.visibility = v;
        };
      /* the roofs and the words: they come to rest softly and leave softly, and with every step of the finger the roofs come a little nearer */
      const stand = () => {
        const { H, y, z, c } = HO.plan,
          low = land(HO.q * H, HO.way * H, H * 0.22),
          g = 1 + 0.06 * clamp((HO.q + 0.5) / (HO.way + 1)),
          at = (e, top) => {
            const m = `translate(${(c[0] * (1 - g)).toFixed(2)}px,${(c[1] + (top - c[1]) * g + low).toFixed(2)}px) scale(${g.toFixed(5)})`;
            if (e._m !== m) e.style.transform = e._m = m;
          };
        HO.plan.low = low;
        at(roofs, y);
        at(lamps, y + 520 * z);
        const m = low ? `translateY(${low.toFixed(2)}px)` : '';
        if (tx._m !== m) tx.style.transform = tx._m = m;
      };
      const show = () => {
        const h = (HO.h = hourAt(HO.q)),
          k = (a, b) => io(seg(h, a, b));
        stand();
        const a1 = k(16.2, 18.7),
          a2 = k(19.7, 21.9);
        veil(I[1], a1);
        veil(I[2], a2);
        const n1 = k(22.3, 23.5);
        veil(dusk, n1);
        veil(lamps, k(21.3, 22.6));
        under1(I[0], a1 > 0.9995);
        under1(I[1], a2 > 0.9995);
        const v = V.hhmm(Math.min(h, 23.98));
        if (v !== said) {
          said = v;
          V.setText(hr, v);
        }
        H1.forEach((e, i) => e.setAttribute('transform', `rotate(${(i % 2 ? (h % 1) * 360 : (h % 12) * 30).toFixed(1)})`));
        /* the sky takes every minute of the dusk: X.nightSky leaves an hour and a half of it out within a few minutes */
        const sk = h;
        if (narrow.matches) {
          const t9 = V.skyHex(sk, 0);
          if (sec._t9 !== t9) {
            sec._t9 = t9;
            X.strip(box, t9);
          }
        }
        const pp = h > 22 || inkOf(sk, [0, 76 / Math.max(1, HO.plan.H)]) === W0 ? 'black' : 'white';
        if (sec.dataset.paper !== pp) {
          sec.dataset.paper = pp;
          X.under();
        }
        W3.forEach((e, j) => {
          const q = h > 22 ? W0 : inkOf(sk, ys[j]);
          if (e._ink !== q) {
            e._ink = q;
            e.style.color = q;
          }
        });
        /* the sky goes from colour to colour in soft steps: thirty pictures a second are enough for it */
        const n = now();
        if (c._p && (HO.q === HO.to || n - lit > 0.03 || n < lit)) {
          lit = n;
          X.again(c);
        }
      };
      const step = () => {
        const n = now(),
          d = Math.min(0.05, n - HO.last);
        HO.last = n;
        /* who jumps over more than a window is there at once */
        if (calm || Math.abs(HO.to - HO.q) > 1.2) {
          HO.q = HO.to;
          HO.qV = 0;
        } else V.glide(HO, 'q', HO.to, d, FOLLOW, 1e9, 0.0004);
        show();
        HO.run = HO.q === HO.to ? 0 : requestAnimationFrame(step);
        /* the hour has arrived after the page stood still: the ground of the page takes its last colour */
        if (!HO.run) X.under();
      };
      if (narrow.matches) sec._tint = () => (HO.top > 0.004 ? '#ffffff' : sec._t9 || '#ffffff');
      lay();
      show();
      new ResizeObserver(() => {
        lay();
        show();
      }).observe(box);
      pin({
        el: sec,
        hold: box,
        f: (p, r) => {
          const top = clamp(r.top / innerHeight);
          HO.way = Math.max(0.01, r.height / HO.plan.H - 1);
          TELL.to((clamp(p) - 0.28) / 0.34 + 0.5);
          const g = Math.max(-1, Math.min(HO.way + 1, -r.top / HO.plan.H));
          if (Math.abs(top - (HO.top || 0)) > 0.002) {
            HO.top = top < 0.004 ? 0 : top;
            box.style.setProperty('--come', (1 - smooth(clamp(HO.top * 1.7))).toFixed(3));
            if (c._p) X.again(c);
          }
          if (g === HO.to) return;
          HO.to = g;
          if (!HO.run) {
            HO.last = now();
            HO.run = requestAnimationFrame(step);
          }
        }
      });
    };

    /* ==== the years of the factory: on a wide window the finger leads them. A photograph opens over the last one from its middle line, exactly as far as the finger goes, and the words change while it is half open. On a phone the years simply move along (js/site.js, the list with its window) ==== */
    V.yearsScene = sec => {
      if (!sec || narrow.matches) return;
      const hold = $('.held', sec),
        A = $$('.list li', sec),
        B = A.map(l => $('button', l)),
        P = $$('.win .frame img', sec),
        said = $('.win p', sec),
        n = A.length,
        st = { on: -1 },
        /* where the scene stays: under the bar */
        lid = () => parseFloat(getComputedStyle(hold).top) || 0,
        range = () => sec.offsetHeight - hold.offsetHeight,
        /* the first year has been in sight all the way in, so the second one begins to come with the first steps. The last one stays until the scene goes */
        share = n - 0.6;
      const there = e => {
          e.loading = 'eager';
          return ready(e, () => LEAD.wake());
        },
        draw = (a, b, f) => {
          const on = f >= 0.5 ? b : a,
            open = a !== b && f > 0,
            q = 50 * (1 - f),
            lo = q.toFixed(2),
            hi = (100 - q).toFixed(2);
          P.forEach((e, k) => {
            const see = k === a || k === b;
            if (e._see !== see) {
              e._see = see;
              e.style.visibility = see ? 'visible' : 'hidden';
            }
            if (!see) return;
            e.style.zIndex = open && k === b ? 1 : 0;
            /* the old one goes just as far as the new one has come: nothing of it stands out beside a photograph of another shape */
            e.style.clipPath = !open
              ? 'none'
              : k === b
                ? `inset(${lo}% 0)`
                : `polygon(0 0, 100% 0, 100% ${lo}%, 0 ${lo}%, 0 ${hi}%, 100% ${hi}%, 100% 100%, 0 100%)`;
          });
          said.style.opacity = (!open ? 1 : on === a ? 1 - seg(f, 0.04, 0.4) : seg(f, 0.58, 0.96)).toFixed(3);
          if (on === st.on) return;
          st.on = on;
          A.forEach((e, k) => e.classList.toggle('on', k === on));
          said.innerHTML = $('p', A[on]).innerHTML;
        },
        LEAD = lead({ n, lo: 0.16, draw, can: k => there(P[k]) }),
        /* a tablet that is turned gets the narrow page: there the years move along, and the one that is being read is the one in the picture */
        read = () => {
          const y = $('.win', sec).getBoundingClientRect().bottom + 70,
            D = A.map(l => Math.abs(l.getBoundingClientRect().top + 24 - y));
          return D.indexOf(Math.min(...D));
        };
      sec.classList.add('led9');
      draw(0, 0, 0);
      pin({
        el: sec,
        hold,
        f: (p, r) => {
          for (const e of P) e.loading = 'eager';
          LEAD.to(narrow.matches ? read() : clamp((lid() - r.top) / Math.max(1, range())) * share - 0.1);
        }
      });
      B.forEach((e, k) => {
        e.addEventListener('click', () => {
          if (narrow.matches) return LEAD.hand(k);
          LEAD.go(k);
          scrollTo({
            top: scrollY + sec.getBoundingClientRect().top - lid() + ((k + 0.1) / share) * range(),
            behavior: calm ? 'auto' : 'smooth'
          });
        });
        e.addEventListener('pointerenter', q => {
          if (q.pointerType === 'mouse' && !V.rolls()) LEAD.hand(k);
        });
        e.addEventListener('focus', () => {
          if (e.matches(':focus-visible')) LEAD.hand(k);
        });
        e.addEventListener('blur', () => LEAD.hand(-1));
      });
      $('.list', sec).addEventListener('pointerleave', () => LEAD.hand(-1));
    };

    /* the next time something is on, said the way one says it */
    const when = q => `${q.day === today ? two('Today', 'Heute') : wday(q.day)}, ${q.e.from}`;

    /* ==== rooms: a photograph lights the whole scene. The name that is chosen is the one in the picture; by itself it goes on ==== */
    const roomsScene = (sec, R, sec1 = 6) => {
      if (!sec) return;
      sec.style.setProperty('--n', R.length);
      const ph = $('.ph', sec),
        gl = $('.glows', sec),
        ul = $('.names2', sec);
      const im = (n, k) => `${X.HERE}img/${n}${k}.webp`;
      gl.innerHTML = R.map(
        r =>
          `<picture><source media="(max-width:719px)" srcset="${im(r.glow || r.pic, '-down')}"><img src="${im(r.glow || r.pic, '-side')}" alt="" decoding="async"></picture>`
      ).join('');
      ph.innerHTML = R.map(
        (r, i) =>
          `<img src="${im(r.pic, r.small || '-800')}" srcset="${r.small ? `${im(r.pic, r.small)} 960w,${im(r.pic, '')} 1600w` : V.widths(`${X.HERE}img/${r.pic}`)}" sizes="(max-width:719px) 100vw,64vw" width="${r.size[0]}" height="${r.size[1]}" style="aspect-ratio:${r.size.join('/')};object-fit:cover" alt="${T(r.alt)}" ${i ? 'loading="lazy"' : V.opens() ? 'loading="lazy" fetchpriority="low"' : 'loading="eager"'} decoding="async">`
      ).join('');
      ul.innerHTML = R.map(r => `<li><a href="${r.href}"><b>${T(r.name)}</b><span>${r.text}</span></a></li>`).join('');
      const A = $$('li', ul),
        B = [...ph.children],
        C = $$('img', gl);
      let i = -1,
        hand = false,
        vis = false,
        t = 0;
      const set = j => {
          if (j === i) return;
          for (const G of [A, B, C])
            G.forEach((e, k) => {
              e.classList.toggle('was', k === i);
              e.classList.toggle('on', k === j);
            });
          i = j;
        },
        next = () => {
          clearTimeout(t);
          if (vis && !hand && !calm)
            t = setTimeout(() => {
              set((i + 1) % A.length);
              next();
            }, sec1 * 1000);
        };
      A.forEach((e, j) => {
        e.addEventListener('pointerenter', q => {
          if (q.pointerType === 'mouse') {
            hand = true;
            clearTimeout(t);
            set(j);
          }
        });
        e.addEventListener('focusin', () => {
          hand = true;
          clearTimeout(t);
          set(j);
        });
        e.addEventListener('focusout', () => {
          hand = false;
          next();
        });
      });
      ul.addEventListener('pointerleave', () => {
        hand = false;
        next();
      });
      set(0);
      new IntersectionObserver(
        q => {
          vis = q[0].isIntersecting;
          next();
        },
        { threshold: 0.3 }
      ).observe(sec);
    };

    /* ==== a light of the festival fills the scene, and what is said there is written by hand, once, when somebody comes ==== */
    const since = () => {
      const c = V.onto;
      if (!c) return 99;
      if (!c._vis) return 0;
      return now() - (c._s0 ||= now());
    };
    const lampOf = (o, as) => {
      if (o.l !== undefined)
        return (
          V.shut?.[o.l] ||
          (o.l === 7
            ? door(
                phone.matches
                  ? { x: 0.845, w: 0.082, y0: 0.2, y1: 0.74, lean: 0.1 }
                  : { x: 0.815, w: 0.06, y0: 0.13, y1: 0.57 }
              )
            : V.LIT12[o.l])
        );
      const d = V.WORDS[o.i];
      return typeof d.l === 'number' ? V.LIT12[d.l] : { ...d.l, ...(as >= 1.1 ? d.l.wide : d.l.tall) };
    };
    V.piece('site.word', {
      fluid: true,
      w: 1600,
      h: 684,
      dur: 3600,
      live: true,
      still: 3,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          l = lampOf(o, W / H),
          sec = c && c.closest('.scene'),
          hw = sec && $('.hw', sec),
          m = o.melt && Math.min(H * 0.34, 420);
        V.shed(
          s,
          [0, 0, W, H],
          l,
          t * 0.8 + 2,
          undefined,
          undefined,
          m ? { top: [0, m, 'white'], foot: [H - m, H, 'white'], bow: Math.min(56, W * 0.04) } : undefined
        );
        if (hw && o.i !== undefined) {
          const key = W + 'x' + H;
          if (c._bk !== key) {
            c._bk = key;
            const a = c.getBoundingClientRect(),
              b = hw.getBoundingClientRect();
            c._bx = [b.left - a.left, b.top - a.top, b.width, b.height];
          }
          const B = c._bx,
            u = calm || V.cold ? 9 : since(),
            str = V.WORDS[o.i].w,
            k = V.inkUnder(
              { l: { ...l, wide: {}, tall: {} } },
              W / H,
              [B[0] / W + 0.02, B[1] / H + 0.04],
              [(B[0] + B[2] * 0.8) / W, (B[1] + B[3]) / H - 0.04]
            ).c;
          if (B[3] > 30 && B[2] > 30) {
            const b = V.inkBox(str, B[2], B[3]) || [0, 0, B[2], B[3]],
              z = Math.min(B[2] / (b[2] - b[0]), B[3] / (b[3] - b[1]));
            s.group([z, 0, 0, z, B[0] - b[0] * z, B[1] + (B[3] - (b[3] - b[1]) * z) / 2 - b[1] * z], () =>
              V.wordIn(s, str, [0, 0, B[2], B[3]], seg(u, 0.3, 2.3), { c: k })
            );
          }
          if (c) c._fps = u < 2.6 ? 60 : 30;
        } else if (c) c._fps = 30;
      }
    });
    /* the night over the power house, at the end of every page. So late only purple is left, and it ends in black */
    V.piece('site.night', {
      fluid: true,
      w: 1600,
      h: 684,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        s.sky(o.h || 23.4, { l: [0, 0, 0, s.h * (o.y || 0.86)] });
        if (V.onto) V.onto._fps = 0.2;
      }
    });

    /* an exhibition says whether it is open at this moment */
    const openNow = (V.openNow = x => {
      const m = T(x.hours).match(/(\d+):(\d+)\D+(\d+):(\d+)/),
        h = hour();
      if (!m) return '';
      const a = +m[1] + m[2] / 60,
        b = (+m[3] || 24) + m[4] / 60;
      return h >= a && h < b ? two(`Open now, until ${m[3]}:${m[4]}`, `Jetzt geöffnet, bis ${m[3]}:${m[4]} Uhr`) : '';
    });
    const place1 = x => ({
      pic: x.pic,
      size: X.SIZE[x.pic],
      name: x.name,
      alt: x.lead,
      href: to('exhibition', x.id),
      text: `${T(F.disciplines[x.d].name)}, ${esc(pname(x.place))}<br>${openNow(x) || T(x.hours)}`
    });
    /* what is on the day after the one that stands above it (V.dayScene): everything of that day, one after the other, with its photograph, so that a visit can be planned. After the last day the exhibitions stand here */
    const nextDay = sec => {
      if (!sec) return;
      const near = (all.find(q => q.day >= today && !gone(q)) || all[0]).day,
        day = F.days.find(d => d > near),
        /* a day with more than six: the evening counts, that is what people come for */
        L = day ? all.filter(q => q.day === day).slice(-6) : [];
      if (!L.length) {
        $('h2 b', sec).textContent = two('Exhibitions', 'Ausstellungen');
        $('.whole', sec)?.remove();
        return roomsScene(sec, F.exhibitions.map(place1));
      }
      sec.classList.add('next1');
      $('h2', sec).innerHTML = `<b>${near === today ? two('Tomorrow', 'Morgen') : wday(day)}</b> <span>${near === today ? date(day) : dnum(day)}</span>`;
      const w = $('.whole', sec);
      if (w) w.href = to('programme') + '?' + day;
      const GLOW = ['window', 'white', 'steel'];
      roomsScene(
        sec,
        L.map((q, i) => {
          const pic = q.e.pic || F.places[q.e.place]?.pic || 'four',
            night = pic === 'power-night';
          return {
            pic,
            small: night ? '-960' : '',
            glow: GLOW[i % 3],
            size: X.SIZE[pic] || [3, 2],
            name: q.e.name,
            alt: q.e.lead,
            href: to('event', q.e.id, day),
            text: `${q.e.from}, ${esc(pname(q.e.place))}, ${cost(q.e)}`
          };
        }),
        5
      );
    };
    V.scenes = () => {
      V.dayScene($('.scene.days1'));
      houseScene($('.scene.house1'));
      nextDay($('.scene.rooms'));
      const map = $('.scene.way2 .air,.scene.visit1 .air');
      if (map) V.air(map, X.spots(['4', '2', '7', '13', '110', 'tower']));
    };
    V.SC = {
      pin,
      lead,
      ready,
      run,
      taken,
      path,
      land,
      FOLLOW,
      paced,
      door,
      lamp,
      inkAt,
      FX,
      FY,
      DAY,
      showDay,
      roomsScene,
      houseScene,
      since,
      cost,
      soon,
      away,
      when,
      place1,
      lampOf
    };
    const home0 = PAGE.home;
    PAGE.home = () => {
      home0();
      V.scenes();
    };
    PAGE.lab = () => V.scenes();
  }
);
;window.VACV&&VACV('282326',document.currentScript);
