/* The week as a table: the hours run down, the seven days across, and every row has the same height.
   A day on which something takes place is a window in the table. Behind all the windows lies one light: along the row and up the day it is brightest where somebody points, and at rest over the event that comes next. */
VAC.part(
  'week',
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
      { clamp, lerp } = V,
      LP = V.LAMP,
      sin = Math.sin;
    const { $, $$, two, esc, T, to, now, calm, narrow, mar, all, today, gone, hour, pname, date, wday } = X,
      { cost } = SC;
    const ev = q => to('event', q.e.id, q.day),
      buy = q => to('tickets', q.e.id, q.day, 'reserve'),
      act = q => (q.e.acts?.[q.day] ? F.artists[q.e.acts[q.day]] : null);

    /* ==== the light. x and y: where its sun stands in the wall of windows, on the way to where it is asked to be ==== */
    const S = { x: 0, y: 0, vx: 0, vy: 0, toX: 0.5, toY: 0.5, last: 0, w: 0.42, set: false },
      WALL = V.ramp([
        [0, '#6a5ae6'],
        [0.16, '#8375f8'],
        [0.3, '#a196fd'],
        [0.46, '#cdc7fb'],
        [0.57, '#ece9f8'],
        [0.66, '#fff0ea'],
        [0.76, '#ffcfbe'],
        [0.88, '#ff8b66'],
        [1, '#ff6633']
      ]);
    V.piece('site.plan7', {
      fluid: true,
      w: 640,
      h: 620,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          n = now(),
          dt = Math.min(0.034, n - S.last);
        S.last = n;
        let mv = false;
        if (calm || !S.set) {
          S.x = S.toX;
          S.y = S.toY;
          S.vx = S.vy = 0;
          S.set = true;
        } else if (!V.cold)
          for (const [k, v, g] of [
            ['x', 'vx', 'toX'],
            ['y', 'vy', 'toY']
          ]) {
            const w = S.slow ? 3 : 8.5,
              d = S[g] - S[k];
            S[v] += (d * w * w - 2 * w * S[v]) * dt;
            S[k] += S[v] * dt;
            if (Math.abs(d) < 0.0006 && Math.abs(S[v]) < 0.003) {
              S[k] = S[g];
              S[v] = 0;
            } else mv = true;
          }
        if (!mv) S.slow = 0;
        const q = calm ? 0 : t,
          x = S.x + 0.008 * sin(q * 0.31),
          y = S.y;
        V.glows(
          s,
          [
            {
              box: [0, 0, W, H],
              see: [0, 0, W, H],
              l: {
                r: WALL,
                q: 240,
                f: q =>
                  LP.hill({
                    x,
                    y,
                    w: S.w * (1 + 0.05 * sin(q * 0.37)),
                    h: 1.02,
                    s: 0.2 + 0.015 * sin(q * 0.43),
                    b: 0.86,
                    lean: 0.05 * sin(q * 0.23),
                    a: 1.6,
                    c: 0.86,
                    k: 0.34
                  })
              },
              t: q
            }
          ],
          {}
        );
        if (c) c._fps = mv ? 60 : 12;
      }
    });

    V.weekWall = host => {
      const days = F.days,
        E = [...new Map(all.map(q => [q.e.id, q.e])).values()].sort((a, b) => a.h - b.h),
        n = E.length,
        Q = E.map(e => days.map(d => all.find(q => q.e === e && q.day === d) || null)),
        cut = two(3, 2);
      let d1 = '',
        day1 = -1,
        over = -1,
        sel = [0, 0],
        hand = false,
        G = null;
      const verb = q => (gone(q) ? two('Over', 'Vorbei') : q.e.free ? two('More', 'Mehr') : 'Ticket'),
        who = q => {
          const a = act(q);
          return `${a ? esc(two(a.name)) + ', ' : ''}${esc(pname(q.e.place))}`;
        },
        soonOf = i => {
          const k = Q[i].findIndex(q => q && !X.past(q) && fits(i, days.indexOf(q.day)));
          return k >= 0 ? k : Q[i].findIndex((q, j) => q && fits(i, j));
        },
        fits = (i, j) => (!d1 || E[i].d === d1) && (day1 < 0 || j === day1);
      const cell = (q, j) =>
        !q
          ? '<span class="c7" role="cell"></span>'
          : `<span class="c7 lit${gone(q) ? ' was' : ''}" role="cell" data-j="${j}" style="--j:${j}"><a href="${gone(q) || q.e.free ? ev(q) : buy(q)}" tabindex="-1" aria-label="${verb(q)}: ${T(q.e.name)}, ${date(q.day)}, ${q.e.from}"><b>${verb(q)}</b></a></span>`;
      host.innerHTML = `<div class="plan7" role="table" aria-label="${two('The week', 'Die Woche')}"><canvas data-piece="site.plan7" aria-hidden="true"></canvas><div class="hd7" role="row"><span class="ln7"><span class="t7" role="columnheader"><i class="vh">${two('Time', 'Zeit')}</i></span><span class="n7" role="columnheader"><i class="vh">${two('Event', 'Veranstaltung')}</i></span><span class="p7" role="columnheader"><i class="vh">${two('Place', 'Ort')}</i></span><span class="e7" role="columnheader"><i class="vh">${two('Price', 'Preis')}</i></span></span>${days.map((d, j) => `<span class="h7${!F.preview && d < today ? ' was' : ''}" role="columnheader"><button type="button" data-j="${j}" aria-pressed="false" aria-label="${date(d)}${d === today ? two(', today', ', heute') : ''}"><span>${wday(d).slice(0, cut)}</span><b>${+d.slice(8)}</b></button></span>`).join('')}</div>${E.map(
        (e, i) => {
          const k = soonOf(i),
            q = Q[i][k];
          return `<div class="r7" role="row" data-i="${i}" style="--i:${i}"><span class="ln7"><span class="t7" role="cell"><time>${e.from}</time></span><span class="n7" role="rowheader"><a href="${ev(q)}">${T(e.name)}</a></span><span class="p7" role="cell"><span>${who(q)}</span></span><span class="e7" role="cell"><span>${e.free ? `<u class="w1">${cost(e)}</u><u class="s1">${two('Free', 'Frei')}</u>` : cost(e)}</span></span></span>${Q[i].map(cell).join('')}</div>`;
        }
      ).join('')}</div>`;
      V.lets?.($$('.tools,.hd7', host.parentElement));
      const box = $('.plan7', host),
        cv = $('canvas', box),
        R = $$('.r7', box),
        C = R.map(r => {
          const m = {};
          $$('.c7.lit', r).forEach(c => {
            m[c.dataset.j] = c;
          });
          return m;
        }),
        N = $$('.h7', box),
        P = R.map(r => $('.p7>span', r)),
        names = R.map(r => $('.n7 a', r)),
        sm = () => narrow.matches;
      /* measures: every row is as high as every other, and all of them stand in one window. The names are as large as the row allows */
      const plan = () => {
        const W = box.clientWidth,
          H = innerHeight,
          m = mar(W),
          s = sm(),
          tools = $('.tools', host.parentElement)?.offsetHeight || 62,
          wide = l => Math.max(...l.map(e => e.offsetWidth)),
          nw = Math.max(...E.map(e => X.measure(X.UP(two(e.name))).w)),
          tw = X.measure('23:00').w;
        box.classList.toggle('small', s);
        box.classList.remove('lean');
        let hd, rh, nf, ct, cn, cp, ce, x0;
        const ew = wide($$('.e7>span', box));
        if (s) {
          hd = 58;
          rh = 78;
          ct = 54;
          ce = ew + 12;
          nf = Math.min(23, (W - 2 * m - ct - ce) / nw);
          cn = cp = x0 = 0;
        } else {
          hd = Math.round(clamp(H * 0.088, 58, 92));
          rh = Math.floor(clamp((H - tools - hd - 46) / n, 40, 70));
          nf = Math.min(rh * 0.53, W * 0.0205, 35);
          const g = clamp(W * 0.022, 20, 46);
          ct = tw * nf * 0.92 + g;
          cn = nw * nf + g;
          cp = wide(P) + g;
          ce = ew + g;
          const left = l => m + ct + cn + (l ? 0 : cp) + ce;
          const lean = (W - m - left(false)) / 7 < 58;
          box.classList.toggle('lean', lean);
          if (lean) cp = 0;
          x0 = Math.round(left(lean));
        }
        const cd = s ? W / 7 : (W - m - x0) / 7,
          ch = s ? 36 : rh;
        for (const [k, v] of Object.entries({ hd, rh, ct, cn, cp, ce, cd, x0, nf, ch, t7: tools }))
          box.style.setProperty('--' + k, (typeof v === 'number' ? v.toFixed(2) : v) + 'px');
        const cw = W - x0,
          all1 = n * rh;
        S.w = s ? 0.22 : clamp((cd * 2.1) / all1, 0.24, 0.5);
        G = {
          W,
          s,
          cd,
          cw,
          X: j => (s ? (j + 0.5) / 7 : ((j + 0.5) * cd) / cw),
          Y: i => (s ? i * rh + rh - ch / 2 - 1 : (i + 0.5) * rh) / all1,
          x0
        };
      };
      /* what is chosen stands in black, its window is the brightest, and the word in it says what a press does */
      const paint = () => {
        const [i0, j0] = sel,
          day = over >= 0 ? over : day1;
        box.classList.toggle('hand', hand && over < 0);
        R.forEach((r, i) => {
          const off = (!!d1 && E[i].d !== d1) || (day >= 0 && !Q[i][day]);
          r.classList.toggle('on', i === i0);
          r.classList.toggle('off', off);
          for (const j in C[i]) {
            const c = C[i][j];
            c.classList.toggle('on', i === i0 && +j === j0);
            c.classList.toggle('dim', off || (day >= 0 && +j !== day));
          }
          const k = i === i0 ? j0 : day >= 0 && Q[i][day] ? day : soonOf(i),
            q = Q[i][k];
          if (q) {
            const w = who(q);
            if (P[i]._w !== w) {
              P[i]._w = w;
              P[i].innerHTML = w;
            }
            const h = ev(q);
            if (names[i].getAttribute('href') !== h) names[i].setAttribute('href', h);
          }
        });
        N.forEach((h, j) => {
          h.classList.toggle('on', day >= 0 ? j === day : j === j0);
          $('button', h).setAttribute('aria-pressed', j === day1);
        });
      };
      const aim = (i, j, x) => {
        if (!G) return;
        S.toX = x ?? G.X(j);
        S.toY = G.Y(i);
        if (calm) S.set = false;
        cv._fps = 60;
        if (calm) X.again(cv);
        if (sel[0] !== i || sel[1] !== j) {
          sel = [i, j];
          paint();
        }
      };
      const next = () => {
          let first = null;
          for (let j = 0; j < 7; j++)
            for (let i = 0; i < n; i++) {
              const q = Q[i][j];
              if (!q || !fits(i, j)) continue;
              first ||= [i, j];
              if (!X.past(q) && (q.day > today || q.e.h > hour())) return [i, j];
            }
          return first || [0, Math.max(0, days.indexOf(today))];
        },
        rest = () => {
          hand = false;
          over = -1;
          const [i, j] = next();
          aim(i, j);
          paint();
        };
      const nearIn = (i, j) => {
        let k = -1;
        for (const q in C[i]) if (fits(i, +q) && (k < 0 || Math.abs(q - j) < Math.abs(k - j))) k = +q;
        return k;
      };
      box.addEventListener('pointermove', p => {
        if (p.pointerType !== 'mouse' || !G || V.rolls()) return;
        const h = p.target.closest('.h7'),
          r = p.target.closest('.r7');
        if (h) {
          const j = N.indexOf(h);
          if (over !== j) {
            over = j;
            hand = true;
            const i = Q.findIndex((q, i) => q[j] && (!d1 || E[i].d === d1) && !gone(q[j])),
              k = i >= 0 ? i : Q.findIndex(q => q[j]);
            sel = [k, j];
            S.toX = G.X(j);
            S.toY = G.Y(Math.max(0, k));
            cv._fps = 60;
            paint();
          }
          return;
        }
        if (!r) return;
        const i = +r.dataset.i,
          px = p.clientX - box.getBoundingClientRect().left - G.x0,
          j0 = G.s ? Math.floor(px / G.cd) : Math.min(6, Math.floor(px / G.cd)),
          c = p.target.closest('.c7'),
          was = over;
        over = -1;
        const j = c ? nearIn(i, j0) : soonOf(i);
        if (j < 0) {
          if (was >= 0) paint();
          return;
        }
        const h0 = hand;
        hand = true;
        aim(i, j, c ? clamp(px / G.cw, 0.04, 0.97) : undefined);
        if (!h0 || was >= 0) paint();
      });
      box.addEventListener('pointerleave', p => {
        if (p.pointerType === 'mouse') rest();
      });
      box.addEventListener('focusin', p => {
        const r = p.target.closest('.r7');
        if (r && p.target.matches(':focus-visible')) {
          const i = +r.dataset.i,
            j = soonOf(i);
          hand = true;
          if (j >= 0) aim(i, j);
          paint();
        }
      });
      box.addEventListener('click', p => {
        const b = p.target.closest('.h7 button');
        if (b) {
          const j = +b.dataset.j;
          day1 = day1 === j ? -1 : j;
          over = -1;
          hand = false;
          const [i, k] = next();
          sel = [-1, -1];
          aim(i, k);
          paint();
          return;
        }
        const r = p.target.closest('.r7');
        if (r && !p.target.closest('a')) names[+r.dataset.i].click();
      });
      const fresh = () => {
        if (host.hidden || !box.clientWidth) return;
        plan();
        const [i, j] = sel;
        if (j >= 0) {
          S.toX = G.X(j);
          S.toY = G.Y(i);
        }
        X.again(cv);
      };
      /* the windows go on one after the other, from the morning to the night, as soon as the table is there */
      sel = next();
      plan();
      paint();
      {
        const [i, j] = sel;
        S.toX = G.X(j);
        S.toY = G.Y(i);
        if (calm) {
          S.set = false;
          box.classList.add('seen');
        } else {
          S.x = G.X(0);
          S.y = 0;
          S.vx = S.vy = 0;
          S.set = true;
          const go = [S.toX, S.toY];
          S.toX = S.x;
          S.toY = S.y;
          const o = new IntersectionObserver(
            q => {
              if (!q.some(e => e.isIntersecting)) return;
              o.disconnect();
              S.slow = 1;
              if (!hand) [S.toX, S.toY] = go;
              cv._fps = 60;
              box.classList.add('seen');
            },
            { rootMargin: '0px 0px -22% 0px' }
          );
          o.observe(box);
        }
      }
      let key = '';
      const again = () => {
        const k = box.clientWidth + 'x' + innerHeight;
        if (k !== key && box.clientWidth) {
          const w = key.split('x')[0];
          if (w === String(box.clientWidth) && sm()) return;
          key = k;
          fresh();
        }
      };
      new ResizeObserver(again).observe(host);
      addEventListener('resize', again);
      LIFE.after(document.fonts.ready, () => setTimeout(fresh, 60));
      if (X.isReady()) V.mount(host);
      return {
        sift(q) {
          if (q === d1) return;
          d1 = q;
          const [i, j] = next();
          sel = [-1, -1];
          aim(i, j);
          paint();
        },
        fresh
      };
    };
  }
);
;window.VACV&&VACV('250921',document.currentScript);
