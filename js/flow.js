/* What every page can use: lights that come out of the ground of the page and go back into it, one light that opens out of another, the figures of the disciplines,
   the thirteen signs, the fan of postcards, the evening and the moving logo at the foot. */
VAC.part(
  'flow',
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
      in3 = x => Math.pow(clamp(x), 3);

    /* ==== what every scene of light needs ==== */
    /* seconds since somebody has come to a scene: it counts from the moment a good part of it stands in the window */
    const came = (V.cameTo = (c, at = 0.7) => {
      if (!c) return 0;
      if (c._cm) return now() - c._cm;
      if (V.cold || !c._vis || !c.isConnected) return 0;
      const r = c.getBoundingClientRect(),
        h = innerHeight;
      if (r.top < h * at && r.bottom > h * 0.3) c._cm = now();
      return 0;
    });
    /* where a light goes over into the ground of the page: as long as its .dawn at the top and its .dusk at the foot */
    const seat = (V.passOf = (c, W, H, more) => {
      const k = W + 'x' + H;
      if (c && c._seat && c._seat.k === k) return c._seat;
      const sec = c && c.closest && c.closest('.scene'),
        q = { k, sec, top: 0, foot: 0 };
      if (sec) {
        q.top = $(':scope>.dawn', sec)?.offsetHeight || 0;
        q.foot = $(':scope>.dusk', sec)?.offsetHeight || 0;
        more?.(q, sec);
      }
      if (c) c._seat = q;
      return q;
    });
    const flat = (V.flat1 = c => ({
        r: V.ramp([
          [0, c],
          [1, c]
        ]),
        f: () =>
          V.sayLight(
            () => 0,
            11,
            () => [0, 1, 0, 1]
          )
      })),
      NIGHT = (V.NIGHT1 = flat(K)),
      WHITE = (V.WHITE1 = flat(W0));
    /* where the light of each word comes from */
    const FROM = (V.FROM1 = [
      [0.66, 0.52],
      [0.7, 0.42],
      [0, 0.2],
      [0.78, 0],
      [0.82, 0.4],
      [1, 0.95],
      [0.68, 0.5],
      [0.5, 1],
      [0.5, 1.1],
      [0, 0.55],
      [0.7, 0.46],
      [0.5, 1.1]
    ]);
    /* how far the front of the next light has come, in the measures of the scene */
    const front = (V.front1 = (s, at, k, soft) => {
      const reach =
        Math.max(
          ...[
            [0, 0],
            [s.w, 0],
            [0, s.h],
            [s.w, s.h]
          ].map(([x, y]) => Math.hypot(x - at[0], y - at[1]))
        ) / s.h;
      return (k * (reach + soft) - soft * 0.5) * s.h;
    });
    /* a word written by hand, in one line, as large as its room */
    const ONE = [8000, 400],
      write = (V.write1 = (s, str, box, p, o = {}) => {
        const [x, y, w, h] = box,
          q = o.lines === 2 ? [w, h] : ONE,
          b = V.inkBox(str, ...q);
        if (!b) return;
        const z = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])),
          iw = (b[2] - b[0]) * z,
          ih = (b[3] - b[1]) * z;
        s.group([z, 0, 0, z, (o.right ? x + w - iw : x) - b[0] * z, y + (h - ih) * (o.v ?? 0.5) - b[1] * z], () =>
          V.wordIn(s, str, [0, 0, ...q], p, o.paint ? { paint: o.paint } : { c: o.c })
        );
      });

    /* ==== the word lies on a small sheet of its own over the light: while it is written, only this sheet is drawn, and it is written on while the page moves. Far away it gives the sheet back, and is there again long before one returns ==== */
    const rest9 = new IntersectionObserver(
      es => {
        for (const e of es) {
          const cv = e.target;
          if (e.isIntersecting && cv._nap9) {
            [cv.width, cv.height] = cv._nap9;
            cv._nap9 = null;
            penTo(cv, cv._p9 ?? 0);
          } else if (!e.isIntersecting && !cv._nap9 && cv.width > 1) {
            cv._nap9 = [cv.width, cv.height];
            cv.width = cv.height = 1;
          }
        }
      },
      { rootMargin: '1300px 0px' }
    );
    LIFE.end(() => rest9.disconnect());
    const sheetOf = (V.sheet9 = (cv, str, box, o = {}) => {
      const [x, y, w, h] = box,
        q = o.lines === 2 ? [w, h] : ONE,
        b = V.inkBox(str, ...q);
      if (!b || w < 30 || h < 20) return false;
      const P1 = 6,
        z = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])),
        iw = (b[2] - b[0]) * z,
        ih = (b[3] - b[1]) * z,
        D = Math.min(3, devicePixelRatio || 1),
        W1 = Math.ceil(iw + 2 * P1),
        H1 = Math.ceil(ih + 2 * P1);
      Object.assign(cv.style, {
        left: (x - P1).toFixed(1) + 'px',
        top: (y + (h - ih) * (o.v ?? 0.5) - P1).toFixed(1) + 'px',
        width: W1 + 'px',
        height: H1 + 'px'
      });
      const px = [Math.round(W1 * D), Math.round(H1 * D)];
      if (cv._nap9) cv._nap9 = px;
      else [cv.width, cv.height] = px;
      rest9.observe(cv);
      cv._w9 = {
        w: W1,
        h: H1,
        dur: 1,
        still: 0,
        draw: s => {
          s.group([z, 0, 0, z, P1 - b[0] * z, P1 - b[1] * z], () =>
            V.wordIn(s, str, [0, 0, ...q], cv._p9, { c: o.c || W0 })
          );
          s.flush();
        }
      };
      return true;
    });
    const penTo = (cv, p) => {
      cv._p9 = p;
      if (!cv._w9 || cv._nap9) return;
      cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
      if (p > 0) {
        const was = V.onto;
        V.onto = null;
        try {
          V.render(cv, cv._w9, 0, { seed: 1 });
        } finally {
          V.onto = was;
        }
      }
    };
    /* writes the word on its sheet; what was being written there stops */
    const penOn = (V.pen9 = (cv, ms, wait = 0) => {
      cancelAnimationFrame(cv._r9);
      if (calm || !ms) {
        V.lift(cv, false);
        return penTo(cv, 1);
      }
      V.lift(cv);
      penTo(cv, 0);
      const t0 = performance.now() + wait,
        f = n => {
          const p = clamp((n - t0) / ms);
          if (p > 0) penTo(cv, p);
          if (p < 1) cv._r9 = requestAnimationFrame(f);
          else V.lift(cv, false);
        };
      cv._r9 = requestAnimationFrame(f);
    });
    const longOf = (V.long9 = str => Math.min(1700, 420 + str.length * 115));
    /* the word in the .hw of a scene: written once, as soon as its place stands well in the window */
    const wordIn1 = (c, sec, str, ink) => {
      const hw = $('.hw', sec);
      if (!hw || hw._c9) return;
      const cv = (hw._c9 = document.createElement('canvas'));
      cv.className = 'hand9';
      cv.setAttribute('aria-hidden', 'true');
      hw.append(cv);
      let done = false,
        wide = 0;
      const seat1 = () => {
        if (hw.clientWidth === wide) return;
        wide = hw.clientWidth;
        sheetOf(cv, str, [0, 0, hw.clientWidth, hw.clientHeight], { c: ink });
        if (done) penOn(cv, 0);
      };
      seat1();
      new ResizeObserver(seat1).observe(hw);
      const io1 = new IntersectionObserver(
        es => {
          if (!es.some(e => e.isIntersecting)) return;
          io1.disconnect();
          done = true;
          penOn(cv, longOf(str));
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.4 }
      );
      io1.observe(hw);
    };

    /* ==== a light with one word in it, white, so that it belongs to the light ==== */
    const MEET = (V.MEET1 = { r: M.meet, f: t => LP.meet(t, { a: 0.55, f: 1.5 }) });
    /* white belongs on the coloured light; where it is pale, the word is black */
    const inkFor = (l, B, q) => {
      const as = B[2] / B[3],
        L = [];
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 4; j++) {
          const c = V.lightAt(
              { l },
              (q[0] + (Math.min(q[2], q[3] * 4.4) * i) / 8 - B[0]) / B[2],
              (q[1] + q[3] * (0.1 + j * 0.27) - B[1]) / B[3],
              as
            ),
            v = [1, 3, 5]
              .map(n => parseInt(c.slice(n, n + 2), 16) / 255)
              .map(x => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
          L.push(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]);
        }
      L.sort((a, b) => a - b);
      return 1.05 / (L[Math.floor(L.length * 0.8)] + 0.05) > 2 ? W0 : K;
    };
    V.piece('site.melt', {
      fluid: true,
      w: 1452,
      h: 1000,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          Q = seat(c, W, H, (q, sec) => {
            const e = $('.hw', sec);
            if (e) {
              const a = c.getBoundingClientRect(),
                b = e.getBoundingClientRect();
              q.box = [b.left - a.left, b.top - a.top, b.width, b.height];
            }
          }),
          top = o.from || 'black',
          foot = o.into || 'white',
          box = [0, Q.top * 0.5, W, H - Q.top * 0.5 - Q.foot * 0.5],
          l = o.l === 'meet' ? MEET : SC.lampOf(o.l === undefined ? { i: o.i } : { l: o.l }, box[2] / box[3]);
        /* the light is there before one comes: nothing has to open while the page moves */ V.glows(
          s,
          [{ box, see: [0, 0, W, H], l, t: t * 0.8 + 2 }],
          { top: Q.top ? [0, Q.top, top] : null, foot: Q.foot ? [H - Q.foot, H, foot] : null, bow: -W * 0.04 }
        );
        if (c && Q.box && o.i !== undefined && !V.cold && c.isConnected)
          wordIn1(c, Q.sec, V.WORDS[o.i].w, o.ink || (o.l === 'meet' ? W0 : inkFor(l, box, Q.box)));
        if (c) c._fps = 30;
      }
    });

    /* ==== the thirteen signs and the free place on one sheet. A sign plays while the hand is on it; when they are reached, they play one after the other ==== */
    const SG = { t: [], on: -1 };
    const PLAY = 1.45;
    V.piece('site.signs', {
      fluid: true,
      w: 1300,
      h: 80,
      dur: 3600,
      live: true,
      still: 0,
      draw(s) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          Q = seat(c, W, H, (q, sec) => {
            const a = c.getBoundingClientRect();
            q.at = $$('.signs3 .sg', sec).map(e => {
              const b = e.getBoundingClientRect();
              return [b.left - a.left, b.top - a.top, b.width];
            });
          }),
          n = now(),
          u = came(c, 0.92);
        let moving = false;
        if (!Q.at) return;
        if (u > 0 && !SG.run && !calm) {
          SG.run = true;
          for (let i = 0; i < 14; i++) SG.t[i] = n + 0.35 + i * 0.13;
        }
        Q.at.forEach(([x, y, z], i) => {
          let p = SG.t[i] ? (n - SG.t[i]) / PLAY : 0;
          if (p > 1) {
            SG.t[i] = SG.on === i ? n + 0.5 : 0;
            p = 0;
          }
          if (SG.t[i]) moving = true;
          p = clamp(p);
          const g = 1 + 0.16 * (SG.g?.[i] || 0),
            k = z * g,
            X0 = x - (k - z) / 2,
            Y0 = y - (k - z) / 2;
          if (i < 13) V.pic1(s, X.IDS[i], X0, Y0, k, K, p);
          else
            V.symbol(s, x + z / 2, y + z / 2, k * 0.46, K, {
              each: j => ({ a: 1, len: p > 0 ? 0.3 + 0.16 * Math.sin(Math.PI * clamp(p * 2.2 - j / 10)) : 0.3 })
            });
        });
        SG.g ||= Array(14).fill(0);
        SG.g = SG.g.map((v, i) => {
          const to1 = SG.on === i ? 1 : 0,
            w = v + (to1 - v) * 0.16;
          if (Math.abs(w - to1) > 0.004) moving = true;
          return w;
        });
        s.flush();
        if (c) c._fps = moving ? 60 : 8;
      }
    });
    const signsScene = (V.signsScene = (box, here) => {
      if (!box) return;
      const L = [...X.IDS.map(d => [d, T(F.disciplines[d].name)]), ['free', two('Your place', 'Ihr Platz')]],
        way = d => (here && d !== 'free' ? to('discipline', d) : to('part', d, '', 'apply'));
      box.innerHTML =
        `<canvas data-piece="site.signs" aria-hidden="true"></canvas>` +
        L.map(
          ([d, n]) =>
            `<a href="${way(d)}"${d === here ? ' aria-current="page"' : ''}><i class="sg"></i><span>${n}</span></a>`
        ).join('');
      $$('a', box).forEach((a, i) => {
        const on = () => {
            if (SG.on === i) return;
            SG.on = i;
            if (!SG.t[i] || now() < SG.t[i]) SG.t[i] = now();
            const c = $('canvas', box);
            if (c) c._fps = 60;
          },
          off = () => {
            if (SG.on === i) SG.on = -1;
          };
        a.addEventListener('pointerenter', on);
        a.addEventListener('focus', on);
        a.addEventListener('pointerleave', off);
        a.addEventListener('blur', off);
      });
    });

    /* ==== the disciplines: one figure fills the scene and opens into the next. Its name stands large under it ====
   The scroll turns them, name and figure together, exactly as far as the finger goes, one after the other. When the page rests between two of them, the one that has begun to come arrives */
    const AC = { q: V.stand && V.stand(0) };
    V.piece('site.acts', {
      fluid: true,
      w: 1100,
      h: 684,
      dur: 3600,
      live: true,
      still: 0,
      draw(s) {
        s.ground(K);
        const go = V.standing(s, AC.q, s.w, s.h, now(), calm);
        if (V.onto) V.onto._fps = go ? 60 : 30;
      }
    });
    const actsScene = (V.actsScene = sec => {
      if (!sec) return;
      const box = $('.hold', sec),
        ul = $('ul', sec),
        L = $$('li', ul),
        n = L.length,
        fig = $('.fig', sec),
        told = $('.told', sec),
        dots = $('.dots', sec),
        name = i => {
          const d = F.disciplines[L[i].dataset.d];
          return d ? two(d.name) : $('a', L[i]).textContent;
        },
        split = q =>
          q.length > 11 && q.includes(' ')
            ? (i => [q.slice(0, i), q.slice(i + 1)])(q.includes('& ') ? q.indexOf('& ') + 1 : q.indexOf(' '))
            : [q];
      let at = -1,
        hand = -1,
        far = 0,
        mx = -1,
        my = -1;
      const intro = $('.first1', told),
        lead = intro ? 1.4 : 0;
      told.insertAdjacentHTML(
        'beforeend',
        L.map(
          (l, i) =>
            `<div><p class="nm" aria-hidden="true">${split(name(i))
              .map(q => `<span><i>${esc(q)}</i></span>`)
              .join(' ')}</p></div>`
        ).join('')
      );
      const D = [...told.children].filter(e => e !== intro);
      L.forEach((li, i) => {
        const q =
            all.find(x => x.e.d === li.dataset.d && !X.past(x)) || all.find(x => x.e.d === li.dataset.d && !gone(x)),
          m = $('.more', li);
        if (q && !$('.btn', m))
          m.insertAdjacentHTML(
            'beforeend',
            `<a class="link" href="${to('event', q.e.id, q.day)}">${SC.when(q)}, ${T(q.e.name)}</a>`
          );
        D[i].append(m);
      });
      if (dots) dots.innerHTML = '<i></i>'.repeat(n);
      /* where the page of a phone stops: at the introduction and in the middle of each one's way */
      const STOPS = [...(intro ? [0] : []), ...L.map((_, i) => (i + 0.5 + lead) / (n + lead))].map(p => {
        const e = document.createElement('i');
        e.className = 'stop9';
        e.setAttribute('aria-hidden', 'true');
        sec.append(e);
        return [e, p];
      });
      const lay = () => {
        for (const [e, p] of STOPS) e.style.top = `calc((100% - ${box.clientHeight}px) * ${p.toFixed(5)})`;
        const w =
            told.clientWidth -
            parseFloat(getComputedStyle(told).paddingLeft) -
            parseFloat(getComputedStyle(told).paddingRight),
          small = phone.matches,
          W1 = L.map((_, i) => Math.max(...(small ? split(name(i)) : [name(i)]).map(q => X.measure(X.UP(q)).w)));
        told.style.setProperty(
          '--nm',
          Math.min((w / Math.max(...W1)) * 0.99, small ? 58 : clamp(box.clientHeight * 0.165, 72, 150)).toFixed(1) +
            'px'
        );
      };
      const show = i => {
          AC.q.to = i;
          for (const G of [L, dots ? [...dots.children] : []])
            G.forEach((e, j) => {
              e.classList.toggle('on', j === i);
              e.classList.toggle('past', j < i);
            });
          const a = $('a', L[i]);
          fig.href = a.href;
          if (a.dataset.i) fig.dataset.i = a.dataset.i;
        },
        turn = i => {
          if (i === at) return;
          free();
          at = i;
          V.byHand($('canvas', fig), 1250);
          clearInterval(AC.run);
          if (intro) {
            intro.classList.toggle('on', i < 0);
            intro.classList.toggle('past', i >= 0);
          }
          D.forEach((e, j) => {
            e.classList.toggle('on', j === i);
            e.classList.toggle('past', j < i);
          });
          if (i >= 0) show(i);
          else if (!calm) {
            let k = L.findIndex(e => e.classList.contains('on'));
            AC.run = setInterval(() => {
              if (document.hidden) return;
              k = (k + 1) % n;
              show(k);
            }, 2700);
          }
          if (AC.in) V.sayLogo(i < 0 ? '' : name(i));
        },
        /* ---- the finger leads. x: where the scroll stands (0: the first one, 1: the second), q: what is shown ---- */
        LD = { x: 0, q: 0, qV: 0, off: 0, still: false, last: 0, moved: -9, dir: 1, run: 0 },
        go1 = V.bez1(0.5, 0, 0.6, 1),
        out1 = V.bez1(0.32, 0.72, 0, 1),
        /* does every one of them have a button, it stays where it is while the names change */
        FADE = '.more > p, .more > .link' + (D.every(e => $('.more > .btn', e)) ? '' : ', .more > .btn'),
        W9 = D.map(e => ({
          nm: $('.nm', e),
          I: $$('.nm i', e),
          fade: $$(FADE, e)
        })),
        /* a name holds still for a good half of its way, then it makes room */
        seatOf = x => {
          const i = Math.min(n - 1, Math.floor(x));
          return i + io(seg(x - i, 0.27, 0.73));
        },
        put = (j, y, a) => {
          const w = W9[j],
            q = (y * 100).toFixed(1);
          /* a name that has gone or has not begun to come is not there at all: no dot or foot of a letter stays behind */
          w.nm.style.visibility = Math.abs(y) < 1.34 ? 'visible' : 'hidden';
          for (const e of w.I) {
            e.style.transform = y ? `translateY(${q}%)` : 'none';
            e.style.clipPath = y < 0 ? `inset(${-q}% -1em -.35em -1em)` : `inset(-.3em -1em ${y ? q + '%' : '-.35em'} -1em)`;
          }
          for (const e of w.fade) e.style.opacity = a.toFixed(3);
          w.led = true;
        },
        bare = j => {
          const w = W9[j];
          if (!w.led) return;
          w.led = false;
          w.nm.style.visibility = '';
          for (const e of w.I) e.style.transform = e.style.clipPath = '';
          for (const e of w.fade) e.style.opacity = '';
        },
        /* the mouse on the list, the keyboard and the introduction have a time of their own */
        free = () => {
          if (AC.q.k === undefined) return;
          V.standFree(AC.q, now());
          told.classList.remove('led');
          W9.forEach((w, j) => bare(j));
        },
        leads = () => {
          LD.run = 0;
          if (hand >= 0 || far < 0) return;
          const t = now(),
            d = Math.min(0.05, t - LD.last),
            rests = t - LD.moved > 0.13,
            x = clamp(LD.x + LD.off, 0, n - 1),
            Q = AC.q,
            c = $('canvas', fig);
          LD.last = t;
          if (Q.k === undefined) {
            /* something else stands there. Is it far from where the scroll is, it turns there by itself first; a change that is under way is let finish */
            const i = Math.round(seatOf(x));
            if (at < 0 || Math.abs(Q.to - i) > 1) turn(i);
            if (Q.t0 || Q.at !== Q.to) {
              if (LD.see) LD.run = requestAnimationFrame(leads);
              return;
            }
            LD.q = Q.at;
            LD.qV = 0;
            V.standLed(Q);
            told.classList.add('led');
          }
          /* the page rests: the one that has begun to come arrives, and from there it goes on when the page goes on, never back */
          if (rests && !LD.still) {
            LD.still = true;
            const i = clamp(Math.round(seatOf(x) + LD.dir * 0.32), 0, n - 1);
            LD.off = clamp(x, i - 0.26, i + 0.26) - LD.x;
          }
          /* there is time to see each of them: a quick swipe does not chase them past. Only who is far ahead is caught up with sooner */
          const goal = seatOf(clamp(LD.x + LD.off, 0, n - 1)),
            more = LD.step ? ((LD.q = LD.step.q), (LD.qV = 0), true) : V.glide(LD, 'q', goal, d, rests ? 0.22 : 0.12, Math.max(1.9, Math.abs(goal - LD.q) * 1.3), 0.002),
            q = LD.q,
            i = Math.min(n - 1, Math.floor(q + 0.002)),
            k = q - i < 0.002 ? 0 : q - i,
            main = k < 0.5 ? i : i + 1;
          Q.at = i;
          Q.next = k ? i + 1 : i;
          Q.k = k;
          W9.forEach((w, j) => {
            if (j === i) put(j, -1.35 * go1(seg(k, 0, 0.42)), 1 - seg(k, 0.02, 0.26));
            else if (k && j === i + 1) put(j, 1.35 * (1 - out1(seg(k, 0.3, 1))), seg(k, 0.52, 0.95));
            else bare(j);
          });
          if (main !== at) {
            at = main;
            show(main);
            D.forEach((e, j) => {
              e.classList.toggle('on', j === main);
              e.classList.toggle('past', j < main);
            });
            if (AC.in) V.sayLogo(name(main), true);
          }
          Q.to = main;
          if (more || !rests) {
            V.byHand(c, 250);
            c._fps = 60;
            LD.run = requestAnimationFrame(leads);
          }
        },
        inside = v => {
          if (v === AC.in) return;
          AC.in = v;
          V.sayLogo(v && at >= 0 ? name(at) : '');
        };
      if (intro) show(0);
      turn(intro ? -1 : 0);
      LIFE.after(V.fontsIn(), () => {
        lay();
        new ResizeObserver(lay).observe(box);
      });
      SC.pin({
        el: sec,
        hold: box,
        out: () => {
          inside(false);
          cancelAnimationFrame(LD.run);
          LD.run = 0;
          free();
        },
        f: (p, r) => {
          if (WH.past) return;
          const x = p * (n + lead) - lead,
            x1 = clamp(x - 0.5, 0, n - 1);
          far = x < 0 ? -1 : Math.min(n - 1, Math.floor(x));
          LD.see = r.bottom > 0 && r.top < innerHeight;
          if (x1 !== LD.x) {
            const dx = x1 - LD.x;
            LD.dir = dx > 0 ? 1 : -1;
            LD.off -= Math.sign(LD.off) * Math.min(Math.abs(LD.off), Math.abs(dx) * 0.6);
            LD.still = false;
            LD.x = x1;
            LD.moved = now();
          }
          if (hand < 0) {
            if (calm || far < 0) turn(far);
            else if (!LD.run) {
              LD.last = now();
              LD.run = requestAnimationFrame(leads);
            }
          }
          inside(r.top <= 60 && r.bottom > box.clientHeight * 0.55);
        }
      });
      /* ==== one turn of the wheel, one activity ====
         While the scene stands, the page does not run with the wheel: it goes to the next stop, softly, and the picture with it. What a trackpad still sends after the swipe belongs to that swipe. Before the first stop and after the last one the page scrolls as everywhere */
      const WH = { last: -1e4, was: [], at: -1e4, wait: 0, run: 0 },
        WAY = 1.2,
        /* a swipe that began above the scene can no longer be taken over by the browser's own way: the page is held until it is over. Where the bar for scrolling takes room this is left out, the page would jump sideways */
        page9 = document.documentElement,
        grip = on => {
          clearTimeout(WH.free);
          if (on) {
            if (innerWidth !== page9.clientWidth || (!WH.grip && page9.style.overflow)) return;
            WH.grip = true;
            page9.style.overflow = 'hidden';
            WH.free = setTimeout(() => (WH.run ? grip(true) : grip(false)), 220);
          } else if (WH.grip) {
            WH.grip = false;
            page9.style.overflow = '';
          }
        },
        placeOf = k => sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - box.clientHeight) * STOPS[k][1],
        walk = k => {
          const y0 = scrollY,
            y1 = placeOf(k),
            i = k - (intro ? 1 : 0),
            q0 = LD.q,
            t0 = now();
          hand = -1;
          WH.k = k;
          const f = () => {
            const u = clamp((now() - t0) / WAY),
              e = u * u * u * (u * (6 * u - 15) + 10);
            LD.step = i >= 0 && AC.q.k !== undefined ? { q: q0 + (i - q0) * e } : null;
            scrollTo({ top: y0 + (y1 - y0) * e, behavior: 'instant' });
            if (u < 1) {
              WH.run = requestAnimationFrame(f);
              return;
            }
            WH.run = 0;
            LD.step = null;
            LD.off = 0;
            if (i >= 0 && AC.q.k !== undefined) LD.q = i;
            const w = WH.wait;
            WH.wait = 0;
            if (w && STOPS[k + w]) walk(k + w);
          };
          WH.run = requestAnimationFrame(f);
        };
      /* Four quick swipes the same way, each within a second of the one before: somebody wants to get past. Then the picture stays as it is and the page glides on to the next part, or back to the one above. What lies between is left out, nobody sees that: the scene stands still meanwhile */
      const QUICK = { n: 0, at: -1e4, dir: 0 },
        quick = (t, dir) => {
          QUICK.n = dir === QUICK.dir && t - QUICK.at < 1050 ? QUICK.n + 1 : 1;
          QUICK.at = t;
          QUICK.dir = dir;
          return QUICK.n >= 4;
        },
        past = dir => {
          cancelAnimationFrame(WH.run);
          QUICK.n = WH.wait = 0;
          hand = -1;
          const top = sec.getBoundingClientRect().top + scrollY,
            y0 = dir > 0 ? top + sec.offsetHeight - box.clientHeight : top,
            y1 = dir > 0 ? top + sec.offsetHeight : Math.max(0, top - innerHeight),
            t0 = now();
          LD.step = { q: Math.round(LD.q) };
          WH.past = true;
          page9.style.scrollSnapType = 'none';
          const f = () => {
            const u = clamp((now() - t0) / 1.15),
              e = u * u * u * (u * (6 * u - 15) + 10);
            scrollTo({ top: y0 + (y1 - y0) * e, behavior: 'instant' });
            if (u < 1) {
              WH.run = requestAnimationFrame(f);
              return;
            }
            WH.run = 0;
            WH.past = false;
            LD.step = null;
            page9.style.scrollSnapType = '';
          };
          f();
        };
      LIFE.signal.addEventListener('abort', () => {
        cancelAnimationFrame(WH.run);
        if (WH.past) page9.style.scrollSnapType = '';
        grip(false);
      });
      /* own: it began here and can be stopped */
      const wheel = (e, own) => {
          const stop = () => (own && e.cancelable ? e.preventDefault() : grip(true));
          if (calm || phone.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
          const r = sec.getBoundingClientRect(),
            way = sec.offsetHeight - box.clientHeight,
            p = -r.top / way,
            dir = e.deltaY > 0 ? 1 : -1,
            /* when it was made, not when the page came round to it */
            t = e.timeStamp,
            size = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1),
            /* a new swipe: there was a pause, it turned round, or it grows again after it had become weak */
            anew = t - WH.last > 160 || dir !== WH.dir || (size > Math.min(...WH.was) * 1.7 + 6 && t - WH.at > 420),
            first = STOPS[0][1],
            last = STOPS.at(-1)[1];
          WH.last = t;
          WH.dir = dir;
          /* only the last few count: a swipe is quick to grow at its beginning, and that is no second one */
          WH.was = anew ? [size] : [...WH.was.slice(-5), size];
          if (!WH.run) {
            /* on the way in or out */
            if (p < 0 || p > 1 || (dir < 0 && p <= first + 0.002) || (dir > 0 && p >= last - 0.002)) {
              if (WH.held && !anew) stop();
              else WH.held = false;
              return;
            }
          }
          stop();
          /* who turns the wheel on and on goes on as well, one after the other */
          const on = !anew && size > 24 && size >= WH.top * 0.92 && t - WH.at > 1250;
          WH.top = anew ? size : Math.max(size, (WH.top || 0) * 0.995);
          const came = !WH.held;
          WH.held = true;
          if (!anew && !on && !came) return;
          WH.at = t;
          if (WH.past) return;
          if (anew && quick(t, dir)) return past(dir);
          if (WH.run) {
            WH.wait = dir;
            return;
          }
          const k = dir > 0 ? STOPS.findIndex(q => q[1] > p + 0.002) : STOPS.findLastIndex(q => q[1] < p - 0.002);
          if (k >= 0) walk(k);
        };
      sec.addEventListener('wheel', e => wheel(e, true), { passive: false, signal: LIFE.signal });
      /* the same with the finger. Only the fourth one is taken from the browser, all others scroll as everywhere */
      const TT = { y: 0, t: 0, ready: false },
        inIt = () => {
          const q = sec.getBoundingClientRect();
          return q.top <= 2 && q.bottom >= innerHeight - 2;
        },
        fourth = e => {
          if (!TT.ready || e.touches.length !== 1) return;
          const d = TT.y - e.touches[0].clientY;
          if (e.cancelable) e.preventDefault();
          if (Math.abs(d) < 8) return;
          TT.ready = false;
          if (Math.sign(d) === QUICK.dir) past(QUICK.dir);
        };
      sec.addEventListener(
        'touchstart',
        e => {
          TT.y = e.touches[0].clientY;
          TT.t = e.timeStamp;
          TT.ready = !calm && !WH.past && e.touches.length === 1 && QUICK.n >= 3 && TT.t - QUICK.at < 1050 && inIt();
        },
        { passive: true, signal: LIFE.signal }
      );
      sec.addEventListener(
        'touchend',
        e => {
          sec.removeEventListener('touchmove', fourth);
          TT.ready = false;
          const d = TT.y - e.changedTouches[0].clientY;
          if (WH.past || calm) return;
          if (Math.abs(d) < 24 || !inIt()) QUICK.n = 0;
          else {
            quick(TT.t, Math.sign(d));
            if (QUICK.n >= 3) sec.addEventListener('touchmove', fourth, { passive: false, signal: LIFE.signal });
          }
        },
        { passive: true, signal: LIFE.signal }
      );
      /* the browser tells a swipe to the part of the page in which it began, also when that has long gone */
      addEventListener('wheel', e => LD.see && !sec.contains(e.target) && !e.target.closest?.('dialog') && wheel(e, false), {
        passive: true,
        signal: LIFE.signal
      });
      L.forEach((l, i) => {
        l.addEventListener('pointermove', e => {
          if (e.pointerType !== 'mouse' || (e.clientX === mx && e.clientY === my)) return;
          mx = e.clientX;
          my = e.clientY;
          if (hand !== i) {
            hand = i;
            turn(i);
          }
        });
        l.addEventListener('focusin', e => {
          if (e.target.matches(':focus-visible')) {
            hand = i;
            turn(i);
          }
        });
      });
      ul.addEventListener('pointerleave', () => {
        hand = -1;
      });
      ul.addEventListener('focusout', () => {
        hand = -1;
      });
      addEventListener(
        'wheel',
        () => {
          hand = -1;
        },
        { passive: true }
      );
    });

    /* the mark of the festival with its year, on the last screen */
    V.piece('site.fest', {
      fluid: true,
      w: 1448,
      h: 760,
      dur: 3600,
      live: true,
      still: 9,
      draw(s, t) {
        /* it is put together once, as soon as one sees it, clock and words at the same time, and then it stands */
        const c = V.onto,
          u = calm ? 12 : came(c, 0.94),
          P = V.pieces['mark.fest'],
          g = s.ground;
        if (u <= 0) return;
        s.ground = () => {};
        try {
          P.draw(s, Math.min(9, u * 1.2), { once: true, soon: true, ink: c && c.closest('.dark') ? W0 : K });
        } finally {
          s.ground = g;
        }
        if (c) c._fps = u < 3.4 ? 60 : 1;
      }
    });

    /* ==== the hall with its two rows of pillars, from the identity. At its end a discipline plays, and whoever scrolls walks towards it until it fills the scene ==== */
    const HL = { d: 'photography', k: 0, to: 0, last: 0 },
      HALLQ = { off: 0.43, sb: 0.44, hw: 0.024, rows: [0.08, 0.78] },
      HALLP = { off: 0.43, sb: 0.6, hw: 0.03, rows: [0.08, 0.76] };
    const ease3 = x => 1 - Math.pow(1 - clamp(x), 3);
    /* first the sun stands at the end of the hall, then it opens like the shutter of a camera and the discipline plays there. Now and then it closes again */
    const shutter = u => {
      if (u < 1.7) return 0;
      const v = (u - 1.7) % 15;
      return v < 1.5 ? ease3(v / 1.5) : v < 11.6 ? 1 : v < 12.9 ? 1 - ease3((v - 11.6) / 1.3) : 0;
    };
    V.piece('site.hall', {
      few: 0.72,
      fluid: true,
      w: 1452,
      h: 460,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          id = HL.d,
          n = now(),
          dt = Math.min(0.05, n - HL.last),
          u = calm ? 9 : came(c, 2);
        HL.last = n;
        if (calm) HL.k = HL.to;
        else V.glide(HL, 'k', HL.to, dt, 0.09, 12, 0.0004);
        const far = 0.34 * Math.pow(1 - seg(u, 0, 2.8), 3),
          P = { ...(W < H * 1.25 ? HALLP : HALLQ) },
          walk = Math.min(1, lerp(-far, 1, HL.k)),
          op = Math.max(calm ? 1 : shutter(u), smooth(clamp(HL.k / 0.16))),
          T1 = t + 6;
        if (id === 'art-installations') {
          if (W >= H * 1.25) {
            P.off = 0.36;
            P.sb = 0.42;
          }
          V.fig[id](s, W, H, T1, { hall: { ...P, walk: walk * 0.86 } });
        } else {
          const q = { ...V.HALL, ...P },
            R = V.hallAt(W, H, T1, q),
            z1 = Math.max(...R.L.map(l => l[1])),
            half = ((R.L[1][0] - W / 2 - R.hw) * R.sc(z1)) / R.sc(R.Zb),
            g0 = Math.min(W, half * 2.02),
            TL =
              id === 'creative-workshops'
                ? [4, 2.25, 1, 4 / 9, 0.25].reduce((a, b) =>
                    Math.abs(Math.log((b * H) / g0)) < Math.abs(Math.log((a * H) / g0)) ? b : a
                  )
                : g0 / H,
            fw = Math.min(g0, H * TL),
            fh = fw / TL;
          V.fig['art-installations'](s, W, H, T1, {
            hall: { ...P, walk },
            end: (B, [sx, sy, sr], sun) => {
              if (op <= 0) return sun();
              const k = (B[2] - B[0]) / W,
                x0 = (B[0] + B[2]) / 2 - (fw * k) / 2,
                h = Math.min(B[3] - B[1], fh * k),
                y0 = (B[1] + B[3] - h) / 2,
                w = fw * k,
                far1 = Math.hypot(Math.max(sx - x0, x0 + w - sx), Math.max(sy - y0, y0 + h - sy)) + 2,
                r = lerp(sr, far1, op),
                all = op >= 1,
                play = () => {
                  s.rect(x0 - 1, y0 - 1, w + 2, h + 2, K);
                  s.group([k, 0, 0, k, x0, y0], () => X.figure(s, id, fw, fh, t + 1.4));
                  s.flush();
                };
              s.clip(S.rect(x0, y0 - 1, w, h + 2), () => {
                if (all) play();
                else s.clip(S.disc(sx, sy, r), play);
              });
              if (op < 0.22) {
                s.flush();
                s.group(null, sun, 1 - smooth(op / 0.22));
              }
            }
          });
        }
        if (c) c._fps = far > 0.001 || HL.k !== HL.to || (op > 0 && op < 1) ? 60 : 30;
      }
    });
    /* how far one has walked at every tenth of the scroll. Far away a step changes little, near the end it changes much: so one starts at once and walks slower and slower, and every step of the finger changes the same */
    const WALK = SC.path([0, 0.158, 0.278, 0.382, 0.478, 0.581, 0.679, 0.772, 0.863, 0.953, 1]);
    V.hallScene = (sec, d) => {
      HL.d = d;
      SC.pin({
        el: sec,
        hold: $('.hold', sec),
        f: p => {
          HL.to = WALK(p);
        }
      });
    };

    /* ==== the postcards of the identity: the card of this hour opens when one comes, and then the one under the hand. On a phone the finger leafs through them, and the fan moves along so that the open card is always seen whole ==== */
    const fan = (V.fanScene = (c, own) => {
      if (!c || c._fan) return;
      c._fan = true;
      const P = V.pieces.cards36,
        h36 = clamp(Math.floor(V.now() * 1.5), 0, 35),
        H = own ? { on: true, to: h36, p: h36, k: 0, shut: !calm } : { on: true, to: 6 },
        go = () => {
          c._o = { ...c._o, hand: H };
        };
      go();
      setTimeout(go, 1200);
      const at = e => {
        if (!V.fanAt) return H.to || 18;
        const r = c.getBoundingClientRect();
        return clamp(V.fanAt(((e.clientX - r.left) / r.width) * P.w, ((e.clientY - r.top) / r.height) * P.h), 0, 35);
      };
      let back = 0,
        x0 = 0,
        p0 = 0,
        dx = 0;
      c.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') {
          if (!H.down) return;
          H.to = clamp(p0 - ((e.clientX - x0) / innerWidth) * 30, 0, 35);
        } else H.to = at(e);
        H.on = true;
        H.shut = false;
        c._fps = 60;
        if (H.am1 !== undefined) H.am1 = 1;
        clearTimeout(back);
        if (c._o.hand !== H) go();
      }); /* the page goes by and they lie still: nobody has to leaf through all of them. Two fingers on the pad do it sideways */
      let near1 = false,
        run9 = 0;
      new IntersectionObserver(
        q => {
          near1 = q[q.length - 1].isIntersecting;
          if (near1 && !run9 && matchMedia('(max-width:900px)').matches) along();
        },
        { rootMargin: '120px 0px' }
      ).observe(c);
      if (H.shut)
        new IntersectionObserver(
          (q, o) => {
            if (!q[q.length - 1].isIntersecting) return;
            o.disconnect();
            H.shut = false;
            c._fps = 60;
          },
          { rootMargin: '0px 0px -26% 0px' }
        ).observe(c);
      c.addEventListener(
        'wheel',
        e => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
          e.preventDefault();
          H.to = clamp(H.to + e.deltaX / 46, 0, 35);
          H.shut = false;
          c._fps = 60;
          if (c._o.hand !== H) go();
        },
        { passive: false }
      );
      c.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch') return;
        H.down = true;
        x0 = e.clientX;
        p0 = H.to = clamp(H.p ?? 18, 0, 35);
        H.on = true;
        H.shut = false;
        c._fps = 60;
        clearTimeout(back);
        if (c._o.hand !== H) go();
      });
      for (const n of ['pointerup', 'pointercancel'])
        c.addEventListener(n, () => {
          if (!H.down) return;
          H.down = false;
        });
      const link = c.closest('a'),
        href = link && link.getAttribute('href');
      if (link)
        c.addEventListener('click', e => {
          const r = c.getBoundingClientRect(),
            j = H.MT ? V.cardAt(H, ((e.clientX - r.left) / r.width) * P.w, ((e.clientY - r.top) / r.height) * P.h) : -1;
          link.setAttribute('href', j < 0 ? href : href + '-' + j);
        });
      const along = () => {
        run9 = near1 ? requestAnimationFrame(along) : 0;
        if (!c._vis || H.p === undefined || !phone.matches) {
          if (dx && !phone.matches) {
            dx = 0;
            c.style.transform = '';
          }
          return;
        }
        const w = c.clientWidth,
          box = c.parentElement.clientWidth;
        /* the whole fan is in the window: nothing has to move along */
        if (w <= box) {
          if (dx) c.style.transform = '';
          dx = 0;
          return;
        }
        const
          q = (clamp(H.p, 0, 35) / 35) * 2 - 1,
          x = w / 2 + ((Math.sin(q * 22 * V.RAD) * 1400 * 1.09) / P.w) * w,
          side = 12,
          to1 = clamp(box / 2 - x - c.offsetLeft, box - w - c.offsetLeft - side, side - c.offsetLeft);
        dx = dx ? lerp(dx, to1, 0.12) : to1;
        c.style.transform = `translateX(${dx.toFixed(1)}px)`;
      };
    });

    /* ==== out of the dark foot of a photograph comes the white of the page: dark purple, purple, the two pale ones ==== */
    const PASS = {
      r: V.ramp([
        [0, '#000000'],
        [0.2, '#17142a'],
        [0.4, '#333048'],
        [0.6, '#8e7ffd'],
        [0.78, '#e4e2f6'],
        [0.9, '#ffe9e1'],
        [1, '#ffffff']
      ]),
      q: 220,
      f: t => LP.horizon(t, { y: 0.9, r: 5.2, up: 0.76 })
    };
    V.piece('site.soft', {
      fluid: true,
      w: 1452,
      h: 760,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h;
        V.glows(s, [{ box: [0, 0, W, H], see: [0, 0, W, H], l: PASS, t: calm ? 0 : t * 0.6 }], {
          foot: [H * 0.92, H, 'white']
        });
        if (V.onto) V.onto._fps = calm ? 0.2 : 30;
      }
    });

    const park0 = PAGE.park;
    PAGE.park = () => {
      park0();
      V.yearsScene($('.years1'));
    };

    /* ==== photographs one after another: the page leafs through them while it is scrolled, a name one points at comes at once ==== */
    /* own: the photographs in their own colours, as they hang in an exhibition */
    V.leafScene = (sec, R, own) => {
      if (!sec || !R.length) return;
      const hold = $('.hold', sec),
        ph = $('.ph', sec),
        ul = $('.names3', sec),
        sa = $('.sa', sec),
        foot = $('.foot', sec),
        veil = $('.veil', sec),
        n = R.length,
        /* the first one has been in sight all the way in: the second one begins to come with the first steps. Where the title stands in front of them it waits until that has gone */
        first = foot ? 2 : 0.15,
        share = foot ? n + 1.5 : n - 0.5,
        im = (q, k) => `${X.HERE}img/${q}${k}.webp`,
        from = (r, later) => X.upright(r.pic + (own ? '' : '-soft'), later);
      sec.classList.toggle('own', !!own);
      sec.style.setProperty('--n', n);
      sec.style.setProperty('--first', foot ? 1 : 0);
      ph.innerHTML = R.map(
        (r, i) =>
          `<img ${from(r, i > 0)} sizes="100vw" alt="${esc(r.alt || '')}" decoding="async">`
      ).join('');
      ul.innerHTML = R.map(r => `<li><a href="${r.href}"><b>${r.name}</b></a></li>`).join('');
      sa.innerHTML = R.map(
        r => `<div><b class="nm">${r.name}</b><p class="ld">${r.lead}</p>${r.more || ''}</div>`
      ).join('');
      const A = $$('li', ul),
        P = [...ph.children],
        G = [...sa.children],
        TX = G.map(e => [...e.children].filter(q => !q.matches('.go2'))),
        st = { veil: -1, on: -1, got: false },
        load = () => {
          if (st.got) return;
          st.got = true;
          P.forEach(X.takeUp);
        };
      const there = e => {
        if (e.dataset.src) X.takeUp(e);
        return SC.ready(e, () => LEAD.wake());
      };
      /* b has come over a as far as f. The old words have gone before the new ones come, and both go with the finger */
      const draw = (a, b, f0) => {
          const lo = Math.min(a, b),
            hi = Math.max(a, b),
            f = b >= a ? f0 : 1 - f0,
            on = f0 >= 0.5 ? b : a;
          P.forEach((e, k) => {
            const o = k === lo ? 1 : k === hi ? f : 0;
            if (e._o === o) return;
            e._o = o;
            e.style.opacity = o.toFixed(3);
            e.style.visibility = o > 0.002 ? 'visible' : 'hidden';
            if (o > 0.002) e._seen = true;
          });
          TX.forEach((L, k) => {
            const o = k !== on ? 0 : a === b ? 1 : k === a ? 1 - V.seg(f0, 0.04, 0.42) : V.seg(f0, 0.56, 0.96);
            for (const e of L) e.style.opacity = o.toFixed(3);
          });
          if (on !== st.on) {
            st.on = on;
            /* a phone keeps the one that is seen and its neighbours */
            clearTimeout(st.t8);
            st.t8 = setTimeout(() => X.few(P, k => Math.abs(k - st.on) < 2 || P[k]._o > 0), 1200);
            A.forEach((e, k) => e.classList.toggle('on', k === on));
            G.forEach((e, k) => e.classList.toggle('on', k === on));
          }
        },
        /* the photograph that is seen goes on by a little all the time. It is a little higher than the window for that (a phone: wider), and only shows more of itself */
        drift = x =>
          P.forEach((e, k) => {
            if (!e._o) return;
            const y = clamp((k - x) * 0.5, -0.5, 0.5) * 7;
            e.style.transform = phone.matches ? `translateX(${y.toFixed(3)}%)` : `translateY(${y.toFixed(3)}%)`;
          }),
        /* they go over into each other nearly all the way, so every step of the finger does something. Who stops gets a whole one */
        LEAD = SC.lead({ n, lo: 0.12, draw, drift: calm ? null : drift, can: k => there(P[k]) }),
        range = () => sec.offsetHeight - hold.clientHeight;
      sa.classList.add('led');
      SC.pin({
        el: sec,
        hold,
        f: p => {
          load();
          LEAD.to(p * share - first);
          const a = foot ? io(clamp((p * share - 0.1) / 1.05)) : 1;
          if (a !== st.veil) {
            st.veil = a;
            veil.style.opacity = a.toFixed(3);
            for (const e of [ul, sa]) {
              e.style.opacity = clamp((a - 0.35) / 0.65).toFixed(3);
              e.style.visibility = a > 0.36 ? 'visible' : 'hidden';
              e.style.transform = `translateY(${((1 - a) * 34).toFixed(1)}px)`;
            }
            if (foot) {
              foot.style.opacity = clamp(1 - a * 1.9).toFixed(3);
              foot.style.visibility = a < 0.52 ? 'visible' : 'hidden';
              foot.style.transform = `translateY(${(-a * 60).toFixed(1)}px)`;
            }
          }
        }
      });
      A.forEach((e, k) => {
        e.addEventListener('pointerenter', q => {
          if (q.pointerType === 'mouse' && !V.rolls()) LEAD.hand(k);
        });
        e.addEventListener('focusin', () => {
          if ($('a', e).matches(':focus-visible'))
            scrollTo({ top: sec.offsetTop + (range() * (k + first)) / share, behavior: 'instant' });
        });
      });
      ul.addEventListener('pointerleave', () => LEAD.hand(-1));
      if (document.readyState === 'complete') load();
      else addEventListener('load', () => setTimeout(load, 300));
      draw(0, 0, 0);
    };

    /* ==== the light of the day, as the home page opens with it and every page ends with it. The nine colours always stand in the same order; for some hours is written down where each of them begins, and between two hours the colours travel. So nothing is ever mixed into grey ==== */
    const mx1 = (a, b, t) => V.mixHex(a, b, t),
      OR = '#ff6633',
      PO1 = '#ffe9e1',
      PP1 = '#e4e2f6',
      PU1 = '#8e7ffd',
      DP1 = '#333048',
      COL = [K, '#0b0915', DP1, PU1, mx1(PU1, PP1, 0.55), PP1, PO1, mx1(PO1, OR, 0.42), OR],
      DAWN = ['#0a0912', '#19172e', '#282547', '#5a53a0', '#a79fd6', '#c8add0', '#dc9fb0', '#e89590', '#f08a72'],
      AT = {
        dawn: [0, 0.1, 0.2, 0.42, 0.62, 0.76, 0.88, 0.95, 1.01],
        morn: [-1.4, -1, -0.6, 0.18, 0.36, 0.46, 0.57, 0.74, 0.91],
        day: [-1.6, -1.2, -0.8, 0.22, 0.32, 0.4, 0.5, 0.66, 0.82],
        late: [-0.9, -0.6, -0.22, 0.2, 0.4, 0.51, 0.62, 0.78, 0.92],
        eve: [0, 0.16, 0.34, 0.52, 0.61, 0.68, 0.8, 0.885, 0.95],
        night: [0, 0.07, 0.22, 0.46, 0.6, 0.72, 0.9, 1.5, 2.1]
      },
      MORNING = { dawn: 1 },
      DARK = [K, '#0d0a1e', '#3c337c', PU1, mx1(PU1, PP1, 0.5), PP1, PO1, PO1, PO1];
    /* hour, colours, how wide the hill of light is, how high, how high the strip along the ground, how far down, how much it leans, how soon the first colours come, how much the ground fades away from the sun */
    const DAY = [
      [5.2, 'dawn', 1.1, 0.74, 0.46, 0.24, 0.3, 0.95, 0.24],
      [8, 'morn', 1.05, 0.84, 0.44, 0.25, 0.36, 0.95, 0.32],
      [12, 'day', 1.0, 0.87, 0.44, 0.28, 0.42, 0.95, 0.36],
      [14, 'day', 1.0, 0.88, 0.45, 0.28, 0.36, 0.95, 0.36],
      [16.2, 'day', 1.05, 0.97, 0.47, 0.28, 0.08, 0.95, 0.36],
      [18.2, 'late', 1.1, 1.0, 0.5, 0.28, -0.16, 0.92, 0.3],
      [20, 'eve', 1.05, 0.92, 0.47, 0.26, -0.24, 0.92, 0.18],
      [21.6, 'eve', 1.0, 0.68, 0.39, 0.22, -0.3, 0.98, 0.14],
      [23.4, 'eve', 0.95, 0.52, 0.35, 0.19, -0.28, 1.05, 0.12],
      [26.6, 'eve', 0.9, 0.46, 0.34, 0.18, 0, 1.05, 0.12],
      [28.4, 'eve', 0.95, 0.54, 0.37, 0.2, 0.26, 1.0, 0.14],
      [29.2, 'dawn', 1.1, 0.74, 0.46, 0.24, 0.3, 0.95, 0.24]
    ];
    /* over the power house the night is a night: a pale light far behind, purple round it, and black. No orange any more */
    const FOOT = [
        ...DAY.filter(q => q[0] < 21.5),
        [21.5, 'eve', 1.0, 0.7, 0.4, 0.22, -0.3, 0.98, 0.14],
        [22.5, 'night', 1.0, 0.64, 0.46, 0.4, 0, 1.05, 0.4],
        [27.9, 'night', 1.0, 0.64, 0.46, 0.4, 0, 1.05, 0.4],
        [28.9, 'dawn', 1.1, 0.74, 0.46, 0.24, 0.3, 0.95, 0.24],
        [29.2, 'dawn', 1.1, 0.74, 0.46, 0.24, 0.3, 0.95, 0.24]
      ],
      nightOf = (V.nightOf = h => {
        const q = h < 5.2 ? h + 24 : h;
        return V.smooth(clamp((q - 21.5) / 1)) * (1 - V.smooth(clamp((q - 27.9) / 1)));
      });
    const dayRamps = new Map(),
      dayRamp = (a, b, k) => {
        k = Math.round(k * 60) / 60;
        const key = a + b + k;
        let r = dayRamps.get(key);
        if (!r) {
          const d = lerp(MORNING[a] || 0, MORNING[b] || 0, k),
            z = lerp(a === 'night' ? 1 : 0, b === 'night' ? 1 : 0, k),
            of = (c, i) => {
              const q = d ? mx1(c, DAWN[i], d) : c;
              return z ? mx1(q, DARK[i], z) : q;
            };
          r = V.ramp([...COL.map((c, i) => [lerp(AT[a][i], AT[b][i], k), of(c, i)]), [2.2, of(OR, 8)]]);
          dayRamps.set(key, r);
        }
        return r;
      };
    V.dayAt = (h, D = DAY) => {
      const q = h < 5.2 ? h + 24 : h;
      let i = 0;
      while (i < D.length - 2 && D[i + 1][0] <= q) i++;
      const A = D[i],
        B = D[i + 1],
        k = V.smooth(clamp((q - A[0]) / (B[0] - A[0]))),
        n = j => lerp(A[j], B[j], k);
      return { r: dayRamp(A[1], B[1], k), w: n(2), h: n(3), s: n(4), b: n(5), lean: n(6), c: n(7), k: n(8) };
    };
    /* how far the sun has gone, from the left edge to the right one; in the night it goes back under the ground */
    V.dayX = h => {
      const q = h < 5.2 ? h + 24 : h;
      return q < 12
        ? lerp(0.02, 0.1, clamp((q - 5.2) / 6.8))
        : q < 24.4
          ? lerp(0.1, 0.92, (q - 12) / 12.4)
          : lerp(0.92, 0.02, V.smooth(clamp((q - 24.4) / 4.8)));
    };

    /* ==== the end of every page: the sky of this hour, as wide as the page and higher than the window, and the power house in its light. By day the bricks are red, towards the evening the lamps go on.
   The sky curves round the place where the sun stands now. Its foot goes through the purples into the dark ground the house stands on ==== */
    const SIDE = V.LIT12[3],
      glowNow = (V.eveNow = () => (calm ? 0.55 : 0.5 - 0.5 * Math.cos(now() * 0.52))),
      NOWH = (V.nowHour = () => X.nightSky(X.sunHour()));
    const HOUSE = { on: '' },
      loadHouse = nk => {
        const k = nk ? 'night' : 'cut';
        if (HOUSE.on === k) return;
        HOUSE.on = k;
        for (const n of [k, 'win', 'glow']) V.cut('power-' + n);
      };
    /* the house as it stands there at night: dark purple bricks, pale light in the windows. With on = 0 nobody is in it yet */
    const powerNight = (s, x, y, w, o) => {
      const I = ['night', 'win', 'glow'].map(n => V.cut('power-' + n)),
        hh = (w * 1201) / 1800,
        W1 = Math.max(2, Math.min(1800, Math.round((o.w1 || w) * (s.px || 1))));
      V.fit(I, W1);
      if (!I.every(i => i._dec && i.naturalWidth)) return false;
      if (V.cold) return true;
      s.flush();
      const H1 = Math.round((W1 * 1201) / 1800),
        key = ['n', W1, H1, o.key].join();
      if (!V.hasTray(key) && V.upload(V.onto, I.map(V.pic))) return true;
      const c = V.tray(s, key, W1, H1, g => {
        const [N, B, G] = I.map(V.pic),
          d = document.createElement('canvas'),
          e = d.getContext('2d'),
          put = (im, c1) => {
            d.width = W1;
            d.height = H1;
            e.drawImage(im, 0, 0, W1, H1);
            e.globalCompositeOperation = 'source-in';
            e.fillStyle = c1;
            e.fillRect(0, 0, W1, H1);
          };
        g.globalCompositeOperation = 'copy';
        g.globalAlpha = 1;
        g.drawImage(N, 0, 0, W1, H1);
        g.globalCompositeOperation = 'source-over';
        if (!o.on) {
          put(B, '#17132b');
          g.globalAlpha = 0.94;
          g.drawImage(d, 0, 0);
        } else {
          put(G, '#b9affc');
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = 0.34;
          g.drawImage(d, 0, 0);
        }
        d.width = d.height = 0;
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        o.veil(g, W1, H1);
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(N, 0, 0, W1, H1);
        g.fillStyle = o.fade(g, W1, H1);
        g.fillRect(0, 0, W1, H1);
        g.globalCompositeOperation = 'source-over';
      });
      if (o.give) return o.give(c, W1 / 1800);
      const a = o.a ? o.a() : 1;
      s.put(c, x, y, w, hh, a < 1 ? a : undefined, c._n);
      return true;
    };
    /* a list that ends exactly where the foot begins: its last line pours its light into the sky of the foot, as far as it is open */
    const POUR = new Float32Array(65 * 4),
      above = band => {
        const q = (band._ab ||= { t: -9, box: null }),
          n = now();
        if (n - q.t < 1) return q.box;
        q.t = n;
        const last = [...$('main').children].filter(e => !e.hidden && e.dataset.paper).pop(),
          ls = last && $$('.lines', last).pop(),
          a = ls && ls.getBoundingClientRect(),
          b = a && band.getBoundingClientRect();
        q.box =
          a &&
          !ls.classList.contains('lit3') &&
          Math.abs(b.top - a.bottom) < 3 &&
          Math.abs(a.left - b.left) < 2 &&
          Math.abs(a.width - b.width) < 3
            ? ls
            : null;
        band.classList.toggle('live', !!q.box);
        return q.box;
      };
    /* The foot is one window: the sky ends on the line on which the house stands, and right under it lie the logo and the few lines one needs. y: where that line is, view: how high the window is. It never moves while one looks at it */
    const groundOf = (c, H, end) => {
      const view = H / 1.4;
      return { y: (c._in ||= $('.in', end)).offsetTop + Math.min(14, view * 0.014), view };
    };
    /* the thirteen lamps of the house (in the measures of its picture). When somebody comes, they go on one after another; where the hand is, somebody stands with a light, and the rest of the house goes dark */
    const LAMPS = [
        [832, 684, 876, 952],
        [1012, 320, 1108, 420],
        [580, 600, 644, 836],
        [984, 704, 1016, 908],
        [1184, 552, 1288, 640],
        [720, 644, 772, 896],
        [608, 264, 876, 444],
        [1324, 652, 1404, 928],
        [652, 624, 708, 880],
        [916, 368, 952, 832],
        [780, 664, 824, 944],
        [1188, 772, 1300, 932],
        [984, 480, 1016, 684]
      ],
      LM = { a: LAMPS.map(() => 0), t: 0, last: 0, hand: null, bits: null };
    /* the page goes: their pictures go with it, now and not when the browser finds the time */
    LIFE.end(() => {
      if (LM.bits) V.mem.dropSoon(LM.bits.L.map(b => b.q));
      LM.bits = null;
    });
    /* each lamp as a picture of its own with a soft edge, so that none of them ends in a line */
    const bitsOf = (c, k) => {
      let B = LM.bits;
      if (!B || B.n !== c._n) B = LM.bits = { n: c._n, L: [] };
      if (B.L.length > 12) return B;
      /* one lamp in every picture, so that no picture comes late */ const g = 96,
        [x0, y0, x1, y1] = LAMPS[B.L.length];
      B.L.push(
        (() => {
          const X0 = Math.max(0, x0 - g),
            Y0 = Math.max(0, y0 - g),
            w = x1 - x0 + 2 * g,
            h = y1 - y0 + 2 * g,
            q = document.createElement('canvas');
          q.width = Math.ceil(w * k);
          q.height = Math.ceil(h * k);
          const m = q.getContext('2d');
          m.drawImage(c, -X0 * k, -Y0 * k);
          m.globalCompositeOperation = 'destination-in';
          for (const [a, b, z] of [
            [q.width, 0, w],
            [0, q.height, h]
          ]) {
            const l = m.createLinearGradient(0, 0, a, b);
            for (let i = 0; i <= 5; i++) {
              const e = i / 5,
                v = `rgba(0,0,0,${smooth(e).toFixed(3)})`;
              l.addColorStop((e * g) / z, v);
              l.addColorStop(1 - (e * g) / z, v);
            }
            m.fillStyle = l;
            m.fillRect(0, 0, q.width, q.height);
          }
          return { q, X0, Y0, w, h };
        })()
      );
      return B;
    };
    V.piece('site.eve', {
      fluid: true,
      w: 1452,
      h: 1100,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          band = c && c.closest && c.closest('.band');
        if (!band) return s.ground(K);
        if (!band._sky) {
          band._sky = true;
          requestAnimationFrame(() => (band.style.background = 'none'));
        }
        const low = V.lowEdge ? above(band) : null,
          pour = low ? V.lowEdge(low, POUR) : null,
          lit = !!pour && pour.k > 0,
          G = groundOf(c, H, band.parentNode),
          h = G.y / 0.975,
          small = W < 720,
          dark = band.classList.contains('dark'),
          hr = NOWH(),
          as = W / h,
          tt = calm ? 0 : t,
          n = now();
        const HL = X.sunHour(),
          nk = nightOf(HL),
          D = V.dayAt(HL, FOOT),
          up = lerp(small ? 0.76 : 0.8, small ? 0.68 : 0.665, nk),
          wd = clamp(as / 1.92, 0.42, 1),
          x0 = lerp(V.dayX(HL), small ? 0.22 : 0.17, nk),
          L = {
            r: D.r,
            q: 240,
            f: q =>
              LP.hill({
                x: x0 + (calm ? 0 : 0.012 * Math.sin(q * 0.29)),
                y: up,
                w: D.w * wd,
                h: ((D.h * up) / 0.86) * (1 + (calm ? 0 : 0.025 * Math.sin(q * 0.41))),
                s: (D.s * up) / 0.92,
                o:
                  nk > 0
                    ? [
                        nk,
                        (small ? 1.02 : 2.05) * Math.max(0.9, wd),
                        ((small ? 0.34 : 0.385) * up) / 0.66,
                        (0.33 * up) / 0.66,
                        small ? 1.18 : 1.1
                      ]
                    : null,
                b: 0.52,
                lean: D.lean + (calm ? 0 : 0.03 * Math.sin(q * 0.25)),
                a: 1.7,
                c: D.c,
                k: D.k * 0.5
              })
          };
        const d0 = (c._d0 ||= $('.day0', band));
        if (d0) {
          const f = L.f(0),
            pp = V.oneInk([0.1, 0.5, 0.9].map(u => V.sample(L.r, clamp(f(u, 0.16, as))))) === K ? 'white' : 'black';
          if (d0.dataset.paper !== pp) {
            d0.dataset.paper = pp;
            X.under();
          }
        }
        V.glows(s, [{ box: [0, 0, W, h], see: [0, 0, W, H], l: L, t: tt }], {
          top: [0, h * (dark ? 0.3 : 0.26), dark ? 'black' : 'white', lit ? POUR : null],
          foot: [h * 0.865, G.y + (small ? 12 : W * 0.024), 'black'],
          bow: W * 0.012
        });
        if (low) {
          low._poured = c;
          const t0 = (c._top0 ||= $('.top0', band)),
            tp = lit && pour.k > 0.5 ? (pour.lum > 0.62 ? 'white' : 'black') : dark ? 'black' : 'white';
          if (t0 && t0.dataset.paper !== tp) {
            t0.dataset.paper = tp;
            X.under();
          }
        }
        if (c._vis) loadHouse(nk > 0.5);
        const zone = G.view - (H - G.y),
          highOf = z => Math.min((z * 0.965) / 0.675, (W * (small ? 1.34 : 0.7)) / 1.5),
          hh = highOf(zone),
          w = hh * 1.5,
          x = small ? W - w * 0.93 : W - w * 0.965,
          y1 = G.y - hh * 0.815,
          HR = Math.round(hr * 5) / 5;
        const come = () => {
            if (calm) return 1;
            c._h0 ??= c._vis ? n : n - 9;
            return io(clamp((n - c._h0) / 0.7));
          },
          O = {
            veil: (g, W1, H1) => {
              const l = g.createLinearGradient(0, H1 * 0.7, 0, H1 * 0.835);
              for (let i = 0; i <= 6; i++) l.addColorStop(i / 6, `rgba(0,0,0,${io(i / 6).toFixed(3)})`);
              g.fillStyle = l;
              g.fillRect(0, 0, W1, H1);
            },
            fade: (g, W1, H1) => {
              /* the low wing behind the tree would hang in the sky without its other end */ const m =
                g.createLinearGradient(0, H1 * 0.585, 0, H1 * 0.64);
              m.addColorStop(0, '#000');
              m.addColorStop(1, 'rgba(0,0,0,0)');
              g.globalCompositeOperation = 'destination-out';
              g.fillStyle = m;
              g.fillRect(0, 0, W1 * 0.1465, H1 * 0.65);
              g.globalCompositeOperation = 'destination-in';
              const l = g.createLinearGradient(0, 0, W1 * 0.27, 0);
              for (let i = 0; i <= 6; i++) l.addColorStop(i / 6, `rgba(0,0,0,${io(i / 6).toFixed(3)})`);
              return l;
            }
          },
          kind = small ? 1 : 0;
        /* the house in the light of the hour, first with dark windows, then its lamps */
        const night = V.lamps(HR) > 0.02,
          dt = Math.min(0.05, Math.max(0, n - LM.last));
        LM.last = n;
        const house = (q, z = s) =>
          nk > 0.5 ? powerNight(z, x, y1, w, { ...O, ...q }) : V.power(z, HR, x, y1, w, { ...O, ...q });
        house({ key: 'foot' + kind, on: 0, a: come });
        let move = false;
        const lamps1 = give => house({ key: 'lit' + kind, on: 1, give });
        /* the house with light in it is made ready before one sees it, in a moment of its own and without drawing the sky again */ if (
          !c._vis &&
          !V.cold &&
          !calm &&
          !c._pre &&
          !c._upq &&
          [nk > 0.5 ? 'night' : 'cut', 'win', 'glow'].every(n => V.cut('power-' + n)._dec)
        )
          c._pre = requestAnimationFrame(() => {
            if (!c.isConnected || c._vis || c.width < 2) return;
            const was = V.onto;
            V.onto = null;
            try {
              house(
                { key: 'lit' + kind, on: 1, give: () => true },
                { px: s.px, mode: 'cv', k: s.k, done: true, flush() {} }
              );
            } finally {
              V.onto = was;
            }
          });
        if (c._vis && !V.cold) {
          const r = c.getBoundingClientRect(),
            seen1 = r.top + G.y < innerHeight * 1.12;
          if (!LM.t && seen1) LM.t = n;
          if (LM.t && r.bottom < -200) LM.t = 0;
          const u = LM.t ? n - LM.t : 0,
            P = LM.hand;
          LM.a = LM.a.map((a, i) => {
            const [x0, y0, x2, y2] = LAMPS[i],
              g = P
                ? Math.exp(
                    -(
                      (((P[0] - x) / w) * 1800 - (x0 + x2) / 2) ** 2 +
                      Math.max(0, Math.abs(((P[1] - y1) / hh) * 1201 - (y0 + y2) / 2) - (y2 - y0) * 0.4) ** 2
                    ) / 26000
                  )
                : night && LM.t && u > 0.35 + i * 0.13
                  ? 1
                  : 0,
              v = calm ? (night ? 1 : 0) : a + (g - a) * (1 - Math.exp(-dt * (g > a ? 9 : 5)));
            if (Math.abs(g - v) > 0.004) {
              move = true;
              return v;
            }
            return g;
          });
          if (night && LM.t && u < 2.4) move = true;
          if (LM.a.some(a => a > 0) || !(LM.bits && LM.bits.L.length > 12))
            lamps1((q, k) => {
              const all1 = LM.a.every(a => a >= 1),
                B = bitsOf(q, k);
              if (B.L.length < 13) {
                move = true;
                return true;
              }
              const m = LM.a.reduce((a, b) => a + b, 0) / 13;
              s.raw([0, 0, W, H], g => {
                g.save();
                const z = hh / 1201;
                if (all1) g.drawImage(q, x, y1, w, hh);
                else {
                  g.globalAlpha = m * m;
                  if (m > 0.02) g.drawImage(q, x, y1, w, hh);
                  B.L.forEach((b, i) => {
                    const a = LM.a[i];
                    if (a < 0.01) return;
                    g.globalAlpha = a;
                    g.drawImage(b.q, x + b.X0 * z, y1 + b.Y0 * z, b.w * z, b.h * z);
                  });
                }
                g.restore();
              });
              s.flush();
              return true;
            });
        }
        LM.box = [x, y1, w, hh];
        c._fps = calm ? 0.2 : move || (pour && pour.moving) || n - (c._h0 ?? -9) < 0.8 ? 60 : 30;
      }
    });

    /* ==== the foot of every page: the logo of the identity in one line, as wide as the page. The word after the bar changes and the marks go on by one each time; in between a light runs through the whole line ==== */
    const STEP = 1.9,
      REST = 6.2,
      LT = { i: 0, t0: 0, n: 0, was: 0, g: 0, to: 0, x: 0.5, tx: 0.5, last: 0 };
    const footSay = () => two(V.SAY, V.SAYDE),
      seatOf = s => {
        const L = V.seatFor(s, footSay(), 1);
        return { ...L, x: 0, w: V.lineW(L.h) };
      };
    const nextSay = () => {
        const n = footSay().length;
        LT.i = (LT.i + 1) % n;
        LT.n++;
        LT.t0 = now();
      },
      quint = x => 1 - Math.pow(1 - clamp(x), 5);
    /* the logo takes the colours of the evening above it: the same light at the same moment, never darker than violet */
    const DYE = [
        [0, '#8e7ffd'],
        [0.16, '#b5abfb'],
        [0.3, '#e4e2f6'],
        [0.46, '#ffe9e1'],
        [0.72, '#ff6633'],
        [1, '#ff6633']
      ],
      hue = v => {
        v = clamp(v);
        const i = Math.max(
          1,
          DYE.findIndex(q => q[0] >= v)
        );
        return V.mixHex(DYE[i - 1][1], DYE[i][1], (v - DYE[i - 1][0]) / (DYE[i][0] - DYE[i - 1][0]));
      },
      dye = s => {
        const g = SIDE.f(calm ? 0 : now() * 0.6),
          q = glowNow();
        s.raw([0, 0, s.w, s.h], x => {
          const l = x.createLinearGradient(0, 0, s.w, 0);
          for (let i = 0; i <= 20; i++)
            l.addColorStop(
              i / 20,
              hue(
                g(i / 20, 0.5, 2.4) * (0.52 + 0.62 * q) * (1 - 0.55 * LT.g) +
                  LT.g * Math.exp(-(((i / 20 - LT.x) / 0.2) ** 2))
              )
            );
          x.save();
          x.globalCompositeOperation = 'source-atop';
          x.fillStyle = l;
          x.fillRect(0, 0, s.w, s.h);
          x.restore();
        });
        s.flush();
      };
    V.piece('site.foot', {
      fluid: true,
      w: 1244,
      h: 170,
      dur: 3600,
      live: true,
      still: 0,
      draw(s) {
        const c = V.onto,
          L = seatOf(s),
          SAY = footSay(),
          n = now(),
          u = L.u,
          first = LT.i === 0,
          len = first ? REST : STEP;
        LT.t0 ||= n;
        let f = calm ? 1 : n - LT.t0;
        if (!calm && f > len) {
          nextSay();
          f = 0;
        }
        const e = LT.i === 0 ? REST : STEP,
          k = calm ? 1 : (LT.n ? quint(seg(f, 0.03, 0.95)) : 1) * (1 - in3(seg(f, e - 0.3, e))),
          step = V.tick(LT.n - 1 + (calm ? 1 : clamp(f / STEP))),
          run = LT.i === 0 && !calm ? seg(f, 1.5, 4.9) : 0;
        if (run > 0 && run < 1) V.threadLight(s, L, io(run) * 0.5 + run * 0.5, W0);
        else {
          V.symbol(s, L.x + L.h / 2, L.y + L.h / 2, L.h / 2, W0, {
            each: j => ({ a: 1, len: LT.i === 0 ? lerp(step(j), V.LEN(j), quint(seg(f, 0.1, 1.3))) : step(j) })
          });
          const wx = L.x + 5 * u,
            bx = wx + V.word(s, wx, L.y + 3 * u, 2 * u, W0) + 2 * u;
          s.rect(bx, L.y, u * 0.2, L.h, W0);
          V.lineWords(s, bx + u * 0.2, L.y, u, W0, k, SAY[LT.i]);
        }
        s.flush();
        const dt = Math.min(0.05, n - LT.last);
        LT.last = n;
        const e1 = 1 - Math.exp(-dt * 7),
          hand = Math.abs(LT.to - LT.g) + Math.abs(LT.tx - LT.x) * LT.g > 0.004;
        LT.g += (LT.to - LT.g) * e1;
        LT.x += (LT.tx - LT.x) * e1;
        dye(s);
        if (c) c._fps = calm ? 1 : hand || f < 1.4 || f > e - 0.4 || (run > 0 && run < 1) ? 60 : 10;
      }
    });
    const footLine = () => {
      const a = $('.end .name1'),
        c = a && $('canvas', a),
        band = $('.end .band');
      if (c) {
        const L = V.seatFor({ w: 1000, h: 100 }, footSay(), 1);
        c.style.aspectRatio = 1000 / (L.h * 1.04);
        let x = 0;
        const on = e => {
          if (!calm && now() - LT.t0 > 0.5) nextSay();
        };
        a.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') on();
        });
        a.addEventListener(
          'touchstart',
          e => {
            x = e.touches[0].clientX;
          },
          { passive: true }
        );
        a.addEventListener(
          'touchmove',
          e => {
            if (Math.abs(e.touches[0].clientX - x) > 34) {
              x = e.touches[0].clientX;
              on();
            }
          },
          { passive: true }
        );
      }
      /* the hand on the foot: over the house somebody goes through the rooms with a light, over the logo the light goes with it */
      if (band && c && !calm) {
        const end = band.parentNode,
          sky = $('canvas', band),
          leave = () => {
            LM.hand = null;
            LT.to = 0;
            if (sky) sky._fps = 60;
          };
        end.addEventListener(
          'pointermove',
          e => {
            if (e.pointerType !== 'mouse') return;
            const r = end.getBoundingClientRect(),
              b = LM.box,
              px = e.clientX - r.left,
              py = e.clientY - r.top,
              in1 =
                b &&
                px > b[0] + b[2] * 0.26 &&
                px < b[0] + b[2] * 0.82 &&
                py > b[1] + b[3] * 0.12 &&
                py < b[1] + b[3] * 0.8;
            if (in1 || LM.hand) {
              LM.hand = in1 ? [px, py] : null;
              sky._fps = 60;
            }
            const q = c.getBoundingClientRect(),
              on = e.clientY > q.top - 20 && e.clientY < q.bottom + 20;
            LT.to = on ? 1 : 0;
            if (on) {
              LT.tx = clamp((e.clientX - q.left) / q.width);
              if (LT.g < 0.02) LT.x = LT.tx;
            }
            if (on || LT.g > 0.01) c._fps = 60;
          },
          { passive: true }
        );
        end.addEventListener('pointerleave', leave);
      }
      if (band) {
        const last = [...$('main').children].filter(e => !e.hidden && e.dataset.paper).pop();
        if (last && last.dataset.paper === 'black' && !$(':scope>.dusk', last)) band.classList.add('dark');
      }
      /* the bar at the top takes the ink that goes with the part of the sky it stands in. Which one that is, the sky of the hour says itself (site.eve) */
      const eve = band;
      if (eve)
        eve.insertAdjacentHTML(
          'beforeend',
          '<i class="top0" data-paper="white"></i><i class="day0" data-paper="white" data-bare></i><i class="night0" data-paper="black" data-bare></i>'
        );
    };

    /* ==== the lines of the programme on every page: the line under the hand opens in the light of its hour ==== */
    const litRows = () =>
      $$('ul.rows').forEach(ul => {
        const Q = $$('li[data-e]', ul)
          .map(e => ({ e: F.events.find(q => q.id === e.dataset.e), day: e.dataset.day }))
          .filter(q => q.e);
        if (!Q.length) return;
        const box = document.createElement('div'),
          sec = ul.closest('[data-paper]'),
          white = !sec || sec.dataset.paper !== 'black';
        box.className = 'ls' + (white ? ' onwhite' : '');
        ul.replaceWith(box);
        V.dayLines(box, Q, { date: true, paper: white ? W0 : K });
      });

    /* ==== the choice: only what the site needs, or visits may be counted as well. Both answers weigh the same, and it can be changed at the foot of every page. Nothing is counted before somebody says yes, so whoever simply goes on is left in peace ==== */
    const choice = () => {
      const st = V.desk.store,
        legal = $('.end .legal'),
        end = $('.end .in'),
        atEnd = () => end && end.getBoundingClientRect().top < innerHeight,
        ask = own => {
          if ($('.choice')) return;
          const d = document.createElement('aside');
          d.className = 'choice';
          d.setAttribute('aria-label', 'Cookies');
          d.innerHTML = `<p>${two('May we count visits?', 'Dürfen wir Besuche zählen?')} <a href="${V.site.HERE}${two('privacy.html', 'de/datenschutz.html')}">${two('Privacy', 'Datenschutz')}</a></p><div><button type="button" class="btn" data-c="no">${two('No', 'Nein')}</button><button type="button" class="btn" data-c="yes">${two('Yes', 'Ja')}</button></div>`;
          /* the ticket at the foot waits until this is answered: the page knows it from here (asks9: the question stands there, asked9: it comes or goes) */
          const says = here => {
            document.body.classList.toggle('asks9', here === true);
            document.body.classList.toggle('asked9', here === false);
          };
          document.body.append(d);
          says(false);
          d.addEventListener('click', e => {
            const b = e.target.closest('[data-c]');
            if (!b) return;
            st.set('count', b.dataset.c);
            go();
          });
          const y0 = scrollY,
            go = () => {
              removeEventListener('scroll', by);
              d.classList.remove('here');
              says(false);
              setTimeout(() => {
                d.remove();
                says();
              }, 600);
            },
            by = () => {
              /* it never lies over the last lines of a page, unless somebody has called it from there */
              if ((Math.abs(scrollY - y0) > innerHeight * 1.1 || (own === true && atEnd())) && !d.matches(':focus-within')) go();
            };
          addEventListener('scroll', by, { passive: true });
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              d.classList.add('here');
              says(true);
            })
          );
        };
      if (legal) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = 'Cookies';
        b.onclick = ask;
        const u = $('.up9', legal);
        u ? u.before(b) : legal.append(b);
      }
      let had = false;
      try {
        had = !!sessionStorage.getItem('asked');
      } catch (e) {}
      if (!had && !st.get('count', '') && !/^(tickets|shop|badge)$/.test(X.page)) {
        const on = () => {
          if (scrollY < 260) return;
          removeEventListener('scroll', on);
          setTimeout(() => {
            if (atEnd()) return;
            try {
              sessionStorage.setItem('asked', '1');
            } catch (e) {}
            ask(true);
          }, 500);
        };
        addEventListener('scroll', on, { passive: true });
      }
    };

    const start0 = V.start;
    V.start = () => {
      footLine();
      start0();
      litRows();
      choice();
    };
  }
);
;window.VACV&&VACV('282326',document.currentScript);
