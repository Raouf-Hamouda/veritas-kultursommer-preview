/* The home page is one day of light. It opens with the light of the hour and the flight into the clock (js/opening.js), the day passes, the night comes, and the morning after it is white.
   Every light comes out of the ground of the page and goes back into it; where something changes, the next light opens from its own source over the last one (js/flow.js). */
VAC.part(
  'home',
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
      { S, clamp, lerp, seg, wrap, smooth } = V,
      M = V.MIX,
      LP = V.LAMP,
      K = '#000000',
      W0 = '#ffffff';
    const { $, $$, two, esc, T, to, now, calm, phone, mar, all, gone, today, pname, date, wday, PAGE } = X,
      io = X.smooth,
      CC = V.cap('c'),
      eur = n => V.eur(n),
      out3 = x => 1 - Math.pow(1 - clamp(x), 3),
      in3 = x => Math.pow(clamp(x), 3);
    const came = V.cameTo,
      seat = V.passOf,
      flat = V.flat1,
      NIGHT = V.NIGHT1,
      WHITE = V.WHITE1,
      front = V.front1,
      write = V.write1;

    /* ==== tickets: what one would say at that hour, written into its light, and under it the event that belongs to it ====
   The next light opens from its own source and takes the word away with it. While somebody is at the ticket, nothing changes under the hand */
    /* the word of an event is its number in V.WORDS: word in data/festival.js. Without one, its discipline and its hour choose */
    /* which word is black, because it stands in the bright part */
    const FROM = V.FROM1,
      INKW = { 2: K, 9: K },
      HOLD = 5.4,
      OVER = 1.2;
    /* the beam of the projector is wide enough here for its whole word */
    const BEAM = { r: V.WORDS[9].l.r, f: t => LP.projector(t, { x: -0.05, y: 0.57, a: 0, w: 0.62 }) };
    const Y = { L: [], at: 0, f: 0, top: 0, S: [], held: false, busy: false, seen: false, sec: null };
    const sayRow = () => {
      const q = Y.L[Y.at],
        b = $('.sold', Y.sec),
        a = $('.at', b),
        go = $('.btn', b);
      if (!q || !b) return;
      b.classList.add('sw');
      clearTimeout(Y.w);
      const put = () => {
        const e = q.q && q.q.e,
          day = q.q && q.q.day;
        $('time', b).textContent = e ? e.from : '';
        b.classList.toggle('all', !e);
        $('b', b).textContent = e
          ? two(e.name)
          : two(
              'Choose an event, pay with your telephone, and the ticket is there.',
              'Veranstaltung wählen, mit dem Handy bezahlen, und schon ist das Ticket da.'
            );
        $('p span', b).textContent = e ? `${date(day)}, ${pname(e.place)}` : '';
        $('.cost', b).textContent = e ? eur(F.prices[e.id]) : '';
        a.href = e ? to('event', e.id, day) : to('tickets');
        go.href = e ? to('tickets', e.id, day, 'reserve') : to('tickets');
        go.textContent = e ? 'Ticket' : two('Buy a ticket', 'Ticket kaufen');
        if (e) go.setAttribute('aria-label', `Ticket: ${two(e.name)}, ${date(day)}, ${e.from}`);
        else go.removeAttribute('aria-label');
        b.classList.remove('sw');
      };
      if (calm || Y.first === undefined) {
        Y.first = 1;
        put();
      } else Y.w = setTimeout(put, 420);
    };
    /* the light of one word, as large as the scene. It is there before one comes, and it drifts slowly */
    V.piece('site.says', {
      fluid: true,
      w: 1452,
      h: 860,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          Q = seat(c, W, H),
          q = Y.L[Y.S[o.n || 0]?.i ?? 0];
        if (!q) return s.ground(K);
        const small = W < 720,
          box = [0, Q.top * 0.3, W, H - Q.top * 0.3 - Q.foot * 0.62],
          as = box[2] / box[3],
          l = q.i === 9 && !small ? BEAM : SC.lampOf(q.l === undefined ? { i: q.i } : { l: q.l }, as);
        V.glows(s, [{ box, see: [0, 0, W, H], l, t: t * 0.8 + 2 }], {
          top: [0, Q.top, 'black'],
          foot: [H - Q.foot, H - Q.foot * 0.3, 'black'],
          bow: small ? 0 : W * 0.02
        });
        s.flush();
        if (c) c._fps = 30;
      }
    });
    /* where the word stands: between the title and the line with the event */
    const seatWord = S => {
      const sec = Y.sec,
        q = Y.L[S.i],
        a = $('.hd3', sec),
        b = $('.sold', sec),
        W = sec.clientWidth,
        H = sec.clientHeight,
        small = W < 720,
        m = mar(W),
        y0 = a.offsetTop + a.offsetHeight + (small ? 12 : H * 0.035),
        y1 = b.offsetTop - (small ? 26 : H * 0.075),
        iw = W - 2 * m,
        str = V.WORDS[q.i].w,
        x0 = small ? 0 : q.i === 9 ? 0.3 : 0,
        x1 = small || q.i === 9 || str.length > 10 ? 1 : 0.8;
      S.str = str;
      V.sheet9(S.hand, str, [m + x0 * iw, y0, (x1 - x0) * iw, y1 - y0], {
        c: INKW[q.i] || W0,
        lines: small && str.length > 8 ? 2 : 1,
        v: 0.55
      });
    };
    const stay = (c, v) => {
      if (v === !!c._hold) return;
      c._hold = v;
      if (v) c._h0 = V.clock();
      else c._t0 += V.clock() - c._h0;
    };
    const nextWord = i => {
      if (Y.L.length < 2 || Y.busy) return;
      Y.busy = true;
      const A = Y.S[Y.top],
        N = Y.S[1 - Y.top];
      Y.at = i ?? (Y.at + 1) % Y.L.length;
      N.i = Y.at;
      N.e.style.visibility = '';
      seatWord(N);
      cancelAnimationFrame(N.hand._r9);
      V.redraw(N.c);
      sayRow();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          stay(A.c, true);
          stay(N.c, true);
          A.e.style.zIndex = 0;
          N.e.style.zIndex = 1;
          V.pen9(N.hand, V.long9(N.str), 520);
          const over = () => {
            N.e.style.opacity = 1;
            A.e.style.opacity = 0;
            A.e.style.visibility = 'hidden';
            stay(N.c, false);
            Y.top = 1 - Y.top;
            Y.f = 0;
            Y.busy = false;
          };
          if (calm) return over();
          const g = N.e.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: OVER * 1000,
            easing: 'cubic-bezier(.45,0,.35,1)',
            fill: 'forwards'
          });
          g.finished.then(() => {
            over();
            g.cancel();
          }, over);
        })
      );
    };
    const saysScene = sec => {
      if (!sec) return;
      Y.sec = sec;
      const got = new Set(),
        L = [{ i: 1 }];
      for (const q of all) {
        const i = q.e.word ?? (V.sayOf ? V.sayOf(q.e) : 0);
        if (
          (F.preview ? q.day < today : gone(q)) ||
          q.e.free ||
          !F.prices[q.e.id] ||
          got.has(i) ||
          got.has(q.e.id) ||
          (q.e.word === undefined && F.events.some(e => e.word === i))
        )
          continue;
        got.add(i);
        got.add(q.e.id);
        L.push({ i, q });
      }
      Y.L = L;
      sayRow();
      const row = $('.sold', sec),
        c0 = $('canvas', sec),
        nx = c0.nextSibling;
      Y.S = [0, 1].map(n => {
        const e = document.createElement('div'),
          c = n ? c0.cloneNode() : c0,
          hand = document.createElement('canvas');
        e.className = 'lay9';
        e.style.cssText = `z-index:${1 - n};opacity:${1 - n}${n ? ';visibility:hidden' : ''}`;
        c.dataset.o = `{"n":${n}}`;
        hand.className = 'hand9';
        hand.setAttribute('aria-hidden', 'true');
        e.append(c, hand);
        sec.insertBefore(e, nx);
        c._hold = !!n;
        return { e, c, hand, i: 0 };
      });
      for (const [e, v] of [
        ['pointerenter', true],
        ['pointerleave', false],
        ['focusin', true],
        ['focusout', false]
      ])
        row.addEventListener(e, () => {
          Y.held = v;
          if (!v) Y.f = Math.max(Y.f, HOLD - 1.6);
        });
      for (const S of Y.S) S.e.addEventListener('click', () => nextWord());
      let size0 = '',
        wrote = false;
      const lay = () => {
        const k = sec.clientWidth + 'x' + sec.clientHeight + '|' + row.offsetTop;
        if (k === size0) return;
        size0 = k;
        for (const S of Y.S) {
          seatWord(S);
          if (wrote || calm) V.pen9(S.hand, 0);
        }
      };
      LIFE.after(V.fontsIn(), () => {
        lay();
        const o = new ResizeObserver(lay);
        o.observe(sec);
        o.observe(row);
      });
      new IntersectionObserver(
        es => {
          const r = es[es.length - 1];
          Y.seen = r.isIntersecting;
          if (Y.seen && !wrote && r.intersectionRatio > 0.3) {
            wrote = true;
            lay();
            V.pen9(Y.S[Y.top].hand, V.long9(Y.S[Y.top].str || ''));
          }
        },
        { threshold: [0, 0.32, 0.5] }
      ).observe(sec);
      if (!calm)
        setInterval(() => {
          if (!Y.seen || !wrote || Y.held || Y.busy || document.hidden || V.rolls()) return;
          Y.f += 0.25;
          if (Y.f > HOLD) nextWord();
        }, 250);
    };

    /* ==== four ways to come, each with a quarter of the white page. The light opens out of the place that is touched, in the colours of the one that is touched, and stays there. With a mouse it opens under the pointer and goes along with it.
   Whoever only scrolls past gets the light of the one in the middle of the window, from the side where the finger was last. A new light always opens over the one before, so it never gets dark in between ==== */
    /* cur: the light that is there, nx: the one that is opening over it. x, y: its middle, tx, ty: where that is going. then: whose turn it is after this one */
    const WAYS = {
        k: 0,
        on: -1,
        last: 0,
        m: 0,
        mV: 0,
        m0: 0,
        seen: -9,
        cur: null,
        nx: null,
        then: -1,
        hx: -1,
        down: false,
        press: 0,
        pressV: 0
      },
      OPEN9 = 1.15,
      WLIT = [
        [
          [0.34, '#ffffff'],
          [0.46, '#ffece5'],
          [0.62, '#ffc4ae'],
          [0.8, '#ff8a61'],
          [0.94, '#ff6633'],
          [1, '#ff6633']
        ],
        [
          [0.34, '#ffffff'],
          [0.46, '#efedfc'],
          [0.62, '#cdc7fb'],
          [0.8, '#a599fd'],
          [0.94, '#8e7ffd'],
          [1, '#8e7ffd']
        ],
        [
          [0.34, '#ffffff'],
          [0.46, '#efedfc'],
          [0.6, '#cdc7fb'],
          [0.74, '#ffe1d5'],
          [0.88, '#ff9a75'],
          [1, '#ff6633']
        ],
        [
          [0.34, '#ffffff'],
          [0.46, '#ffece5'],
          [0.6, '#ffcbb8'],
          [0.74, '#e4e2f6'],
          [0.88, '#a99dfd'],
          [1, '#8e7ffd']
        ]
      ].map(q => V.ramp([[0, '#ffffff']].concat(q)));
    /* the postcards stand in the light they have in the shop: rays that run out of the point round which the fan is laid. It lies still, so it is drawn once and costs nothing while one scrolls */
    V.piece('site.rays', {
      fluid: true,
      w: 1288,
      h: 760,
      dur: 1,
      still: 0,
      rest: () => true,
      draw(s) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          f = c && c.parentElement && $('canvas:not(.rays4)', c.parentElement);
        if (!f || !V.glass) {
          s.ground('#ffffff');
          return;
        }
        const x = f.offsetLeft - c.offsetLeft,
          y = f.offsetTop - c.offsetTop,
          w = f.offsetWidth,
          h = f.offsetHeight;
        V.glass(
          s,
          {
            l: { r: V.EVE, q: 128, f: t => V.LAMP.horizon(t, { y: 0.6, r: 1.9, up: 0.95 }) },
            t: 0,
            g: {
              k: 3,
              n: 18,
              push: 0.105,
              shade: 0.16,
              x: x + w / 2,
              y: y + (h * (104 + 352.4 + 1400)) / 720,
              size: (44 * V.RAD) / 17.5,
              c0: 7,
              c1: 300
            }
          },
          null,
          { top: [0, H * 0.24, 'white'], foot: [H * 0.74, H, 'white'], bow: W * 0.01, soft: 0.62, flare: 0.3 }
        );
      }
    });
    V.piece('site.ways', {
      fluid: true,
      w: 1288,
      h: 760,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          sec = c && c.closest && c.closest('.offers'),
          n = now(),
          dt = Math.min(0.05, n - WAYS.last);
        WAYS.last = n;
        s.ground('#ffffff');
        /* the back office can hide some of them */
        const A = sec ? $$('a', sec) : [];
        if (!A.length) return;
        const r = (W < 720 ? 330 : Math.min(W * 0.36, 540)) / H,
          cap = W / H / (W < 720 ? 1 : 1.24),
          mouse = matchMedia('(hover:hover)').matches,
          at = i => [i % 2 ? 1.02 * W : -0.02 * W, A[i].offsetTop + A[i].offsetHeight / 2],
          /* q: one light, k: how far it is lit. It leans to the side where there is more room */
          light = (q, k) => {
            const f0 = V.LAMP.beat({
              x: q.x / W,
              y: q.y / H,
              z: r * (0.45 + 0.55 * X.smooth(k)) * (1 + 0.09 * WAYS.press),
              dir: [clamp(1 - (2 * q.x) / W, -1, 1), 0],
              lean: 0.22,
              beat: 1,
              wave: 0,
              flow: calm ? 0 : t * 0.09,
              move: calm ? 0 : 0.05,
              g: Math.min(1, k * 1.6),
              y0: 2,
              len: 0,
              top: 1e4
            });
            return {
              r: WLIT[q.i % WLIT.length],
              q: 220,
              f: () => V.moved((u, v, as) => f0(u, v, Math.min(as, cap)), f0, 0, cap)
            };
          },
          paint = (l, next) =>
            V.glows(s, [{ box: [0, 0, W, H], see: [0, 0, W, H], l, t: 0, next }], {
              top: [0, H * 0.13, 'white'],
              foot: [H * 0.87, H, 'white']
            }),
          back = n - WAYS.seen > 0.5;
        /* the scene was away: what was lit then is forgotten */
        WAYS.seen = n;
        for (const j of ['cur', 'nx'])
          if (WAYS[j]) {
            if (back && !calm && !WAYS[j].fresh) WAYS[j] = null;
            else WAYS[j].fresh = false;
          }
        let k = 0;
        if (mouse) {
          const lit = WAYS.on >= 0;
          WAYS.k += ((lit ? 1 : 0) - WAYS.k) * (calm ? 1 : 1 - Math.exp(-dt * (lit ? 3.4 : 6)));
          if (!lit && WAYS.k < 0.004) {
            WAYS.k = 0;
            WAYS.cur = WAYS.nx = null;
          }
          k = WAYS.k;
        } else {
          /* where two stand side by side, one of each row is lit, left and right in turn */
          const L = A.map((a, i) => i).filter(i => !i || at(i)[1] > at(i - 1)[1] + A[i].offsetHeight * 0.4),
            way = L.map((i, n) => (n % 2 && A[i + 1] && !L.includes(i + 1) ? i + 1 : i)),
            Y = way.map(i => at(i)[1]),
            h = innerHeight,
            to = h * 0.5 - sec.getBoundingClientRect().top,
            end = Y.length - 1;
          if (calm || back || Math.abs(to - WAYS.m) > h) {
            WAYS.m = to;
            WAYS.mV = 0;
          } else V.glide(WAYS, 'm', to, dt, 0.07);
          const m = WAYS.m,
            i = way[Y.reduce((b, y, j) => (Math.abs(y - m) < Math.abs(Y[b] - m) ? j : b), 0)],
            is = WAYS.nx || WAYS.cur,
            from = () => [WAYS.hx < 0 ? at(i)[0] : WAYS.hx, at(i)[1]];
          k = Math.min(V.seg(m, Y[0] - h * 0.8, Y[0] - h * 0.12), 1 - V.seg(m, Y[end] + h * 0.12, Y[end] + h * 0.8));
          if (!is) {
            const [x, y] = from();
            WAYS.cur = { i, x, y, tx: x, ty: y };
            WAYS.m0 = m;
          } else if (is.i !== i && !WAYS.down && Math.abs(m - WAYS.m0) > (end ? (Y[end] - Y[0]) / end : h) * 0.4) {
            WAYS.m0 = m;
            opens(i, ...from());
          }
        }
        /* another one was touched while a light was still opening: now it is its turn */
        if (WAYS.then >= 0 && WAYS.nx && n - WAYS.nx.t0 >= OPEN9 * 0.69) {
          const q = WAYS.nx,
            i = WAYS.then;
          WAYS.then = -1;
          if (i !== q.i) opens(i, q.tx, q.ty, q.hand);
        }
        let go = V.glide(WAYS, 'press', WAYS.down && !calm ? 1 : 0, dt, 0.3);
        for (const q of [WAYS.cur, WAYS.nx])
          if (q)
            for (const j of ['x', 'y'])
              if (calm) q[j] = q['t' + j];
              else if (V.glide(q, j, q['t' + j], dt, mouse ? 0.34 : 0.26, 1e9, 0.2)) go = true;
        const cur = WAYS.cur,
          nx = WAYS.nx,
          lit = q => (q.off ? 0 : q.hand ? 1 : k);
        if (c)
          c._fps = go || nx || (mouse && k > 0 && k < 0.99) || Math.abs(WAYS.mV) > 6 || !V.mem.phone ? 60 : 30;
        if (!cur) return;
        const u = nx && !calm ? clamp((n - nx.t0) / OPEN9) : 1;
        if (u >= 1) {
          if (nx) {
            WAYS.cur = nx;
            WAYS.nx = null;
          }
          const q = WAYS.cur;
          return lit(q) < 0.004 ? 0 : paint(light(q, lit(q)));
        }
        const e = 1 - Math.pow(1 - u, 3),
          soft = r * 1.15,
          far = Math.max(...[0, W].flatMap(a => [0, H].map(b => Math.hypot(a - nx.x, b - nx.y)))) / H,
          all = Math.hypot(nx.x - cur.x, nx.y - cur.y) / H + r * 0.8 + soft;
        paint(light(cur, lit(cur)), {
          l: light(nx, lit(nx) * (0.4 + 0.6 * e)),
          t: 0,
          box: [0, 0, W, H],
          at: [nx.x, nx.y],
          k: Math.min(1, (e * all) / (far + soft)),
          soft,
          flare: 0
        });
      }
    });
    /* a light opens at x, y. While the one before is still opening, that one moves over to the new place; and where the same one is already lit, it only comes nearer */
    const opens = (i, x, y, hand) => {
      const is = WAYS.nx || WAYS.cur,
        go = WAYS.nx && now() - WAYS.nx.t0 < OPEN9 * 0.69;
      if (go || (is && !is.off && hand && is.hand && is.i === i && Math.hypot(x - is.x, y - is.y) < 110)) {
        is.tx = x;
        is.ty = y;
        is.hand ||= hand;
        WAYS.then = go ? i : -1;
        return;
      }
      const q = { i, x, y, tx: x, ty: y, t0: now(), hand, fresh: true };
      if (WAYS.nx) WAYS.cur = WAYS.nx;
      WAYS.cur ||= { ...q, off: true };
      WAYS.nx = q;
      WAYS.then = -1;
    };
    const waysScene = sec => {
      if (!sec) return;
      const c = $('canvas', sec),
        A = $$('a', sec),
        spot = e => {
          const b = c.getBoundingClientRect();
          return [e.clientX - b.left, clamp(e.clientY - b.top, b.height * 0.07, b.height * 0.93)];
        },
        /* how far this place is from one of them, and the one that is nearest */
        far = (a, x, y) =>
          Math.hypot(
            Math.max(a.offsetLeft - x, 0, x - a.offsetLeft - a.offsetWidth),
            Math.max(a.offsetTop - y, 0, y - a.offsetTop - a.offsetHeight)
          ),
        nearest = (x, y) => A.reduce((b, a, i) => (far(a, x, y) < far(A[b], x, y) ? i : b), 0),
        wake = () => {
          V.byHand(c, OPEN9 * 1000 + 200);
          c._fps = 60;
        },
        soft = { passive: true };
      /* the finger: the light opens under it at once, whether it taps, holds or scrolls. The page goes along with the finger, so up and down the light stays under it by itself; to the side it follows */
      sec.addEventListener(
        'touchstart',
        e => {
          const [x, y] = spot(e.changedTouches[0]);
          WAYS.down = true;
          WAYS.m0 = WAYS.m;
          opens(nearest(x, y), x, y, true);
          wake();
        },
        soft
      );
      sec.addEventListener(
        'touchmove',
        e => {
          const q = WAYS.nx || WAYS.cur;
          if (q && q.hand) q.tx = spot(e.changedTouches[0])[0];
        },
        soft
      );
      for (const k of ['touchend', 'touchcancel'])
        sec.addEventListener(
          k,
          () => {
            WAYS.down = false;
            WAYS.m0 = WAYS.m;
          },
          soft
        );
      for (const k of ['touchstart', 'touchmove'])
        addEventListener(
          k,
          e => {
            if (e.touches[0]) WAYS.hx = e.touches[0].clientX;
          },
          soft
        );
      /* the mouse. From the keyboard the light comes from the edge of the window */
      A.forEach((a, i) => {
        const on = (x, y) => {
            if (WAYS.on === i) return;
            WAYS.on = i;
            if (WAYS.cur) opens(i, x, y);
            else WAYS.cur = { i, x, y, tx: x, ty: y, fresh: true };
            wake();
          },
          off = () => {
            if (WAYS.on === i) WAYS.on = -1;
          };
        a.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') on(...spot(e));
        });
        a.addEventListener('pointerleave', off);
        a.addEventListener('focus', () => {
          if (a.matches(':focus-visible')) on(c.clientWidth * (i % 2 ? 1.02 : -0.02), a.offsetTop + a.offsetHeight / 2);
        });
        a.addEventListener('blur', off);
      });
      sec.addEventListener('pointermove', e => {
        const q = WAYS.nx || WAYS.cur;
        if (e.pointerType === 'mouse' && q) [q.tx, q.ty] = spot(e);
      });
    };

    const home0 = PAGE.home;
    PAGE.home = () => {
      home0();
      V.actsScene($('.scene.figs'));
      saysScene($('.scene.says1'));
      waysScene($('.offers'));
      V.signsScene($('.signs3'));
      V.fanScene($('.cards4 canvas:not(.rays4)'), true);
      $$('[data-price]').forEach(e => {
        const q = F.shop.find(g => g.id === e.dataset.price);
        if (!q) return (e.closest('a') || e).remove(); /* hidden, or not sold any more */
        e.textContent = eur(q.price);
        const i = $('img', e.closest('a'));
        if (q.img && i) {
          /* it has got another picture */
          i.removeAttribute('srcset');
          i.src = X.HERE + q.img;
        }
      });
    };
  }
);
;window.VACV&&VACV('282103',document.currentScript);
