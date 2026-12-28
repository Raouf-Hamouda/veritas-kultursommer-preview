/* The scenes of the pages: the seal that becomes the logo, the countdown, today, the twelve lights, the spoken words,
   the way through the Park, tickets, badges and cards. The drawings themselves are in identity.js, just as they were agreed. */
VAC.part(
  'more',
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
      { S, clamp, lerp, seg, wrap } = V,
      X = V.site;
    const {
        narrow,
        phone,
        VW,
        turns,
        $,
        $$,
        two,
        esc,
        T,
        to,
        slug,
        now,
        smooth: io,
        calm,
        mar,
        HEAD,
        ink,
        again,
        pic,
        DE,
        L,
        root,
        PAGE,
        date,
        dnum,
        wday,
        pname,
        all,
        today,
        gone,
        ahead,
        hour,
        sign,
        sun,
        HERE,
        page,
        figure,
        nightSky
      } = X,
      K = '#000000',
      W0 = '#ffffff';
    V.IMG = HERE + 'img/';
    V.clockSign = `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true"><path d="${Array.from({ length: 12 }, (_, i) => V.mark(i, 50, 50, 46, 0.3, 0.09)).join('')}" fill="currentColor" stroke="none"/></svg>`;
    /* how long a drawing has been in sight: what happens once waits until somebody can see it */
    const since = () => {
      const c = V.onto;
      if (!c) return 99;
      if (!c._vis) return 0;
      return now() - (c._s0 ||= now());
    };

    /* ---- the programme of the site is the programme of the drawings: tickets, cards, posters and boards say what festival.js says ---- */
    const shape = (V.shape = (e, day) => ({
      i: F.events.indexOf(e),
      h: e.h,
      l: e.e - e.h,
      d: e.d,
      key: e.place,
      n: two(e.name),
      p: pname(e.place),
      f: two(e.length),
      day: day ? date(day) + ' ' + day.slice(0, 4) : undefined
    }));
    F.events.slice(0, 12).forEach((e, i) => {
      for (const [k, v] of Object.entries(shape(e)))
        Object.defineProperty(V.EVENTS[i], k, { value: v, writable: true, configurable: true, enumerable: true });
    });
    const LH = [10, 11.5, 14, 15.5, 17, 18, 19, 19.5, 20, 20.5, 21.25, 23],
      lightOf = (V.lightOf = h =>
        LH.reduce(
          (a, b, i) => (Math.abs(b - h) < Math.abs(LH[a] - h) ? i : a),
          0
        )); /* the light that belongs to an hour */
    const json = o => JSON.stringify(o).replace(/&/g, '&amp;').replace(/'/g, '&#39;'),
      cv = (V.cv = (piece, o, cls = '', label = '') =>
        `<canvas data-piece="${piece}"${o ? ` data-o='${json(o)}'` : ''}${cls ? ` class="${cls}"` : ''}${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}></canvas>`);
    const pointer = (box, f, out) => {
      box.addEventListener('pointermove', e => {
        const b = box.getBoundingClientRect();
        f(e.clientX - b.left, e.clientY - b.top, b, e);
      });
      box.addEventListener('pointerleave', out);
    };
    const seen = (V.seen = (e, f, m = '0px') => {
      const o = new IntersectionObserver(q => q.forEach(x => f(x.isIntersecting, x)), { rootMargin: m });
      o.observe(e);
    });

    /* ---- the logo is a clock: its longest mark points at the hour. On the page of a discipline its name stands after the line ---- */
    const marks = p => {
        let d = '';
        for (let k = 0; k < 12; k++) d += V.mark(k, 20, 20, 20, V.LEN(wrap(k - p - 1, 12)), V.TH);
        return d;
      },
      logos = [],
      sy = $('#logo');
    const split2 = word =>
        word.length > 11 && word.includes(' ')
          ? (i => [word.slice(0, i), word.slice(i + 1)])(
              word.includes('& ') ? word.indexOf('& ') + 1 : word.indexOf(' ')
            )
          : [word],
      texts = l => l.map((q, i) => `<text x="193.6" y="${l.length < 2 ? 26 : i ? 35 : 17}">${esc(q)}</text>`).join(''),
      LONG = new Map(),
      wide1 = svg => {
        const L = $$('text', svg),
          k = L.map(t => t.textContent).join('|');
        let m = LONG.get(k) || Math.max(...L.map(t => t.getComputedTextLength()));
        /* while the bar is away nothing can be measured in it: the word is measured beside it, or it would be cut off when the bar comes back */
        if (!(m > 0)) {
          const q = document.createElement('canvas').getContext('2d'),
            s = getComputedStyle(L[0]);
          q.font = '500 16.67px Sans';
          m =
            1 +
            Math.max(
              ...L.map(t => q.measureText(t.textContent).width + (parseFloat(s.letterSpacing) || 0) * t.textContent.length)
            );
        }
        else LONG.set(k, m);
        const w = 194 + m;
        svg.setAttribute('viewBox', `0 0 ${w.toFixed(1)} 40`);
        svg.style.aspectRatio = w / 40;
      };
    const BAR = 'M176.42 0h2v40h-2Z',
      setLogos = word =>
        $$('.logo svg,.name1 svg').forEach(svg => {
          const big = !!svg.closest('.name1');
          svg.innerHTML = `<g fill="currentColor"><path class="m" d=""/>${sy.children[1].outerHTML}${word && !big ? `<path d="${BAR}"/>` : sy.children[2].outerHTML}</g>`;
          svg.setAttribute('viewBox', '0 0 249.94 40');
          logos.push($('.m', svg));
          if (word && !big) {
            svg.insertAdjacentHTML('beforeend', `<g class="said" fill="currentColor">${texts(split2(word))}</g>`);
            V.fontsIn([['500 16.67px Sans']]).then(() => wide1(svg));
          }
        });
    let lp = 0,
      run0 = 0;
    const setMarks = (p, run) => {
        lp = p;
        const d = marks(p);
        /* while the hand runs only the logo turns that one sees; the others take its place at the end */
        logos.forEach(e => {
          if (!run || e._see9 !== false) e.setAttribute('d', d);
        });
      },
      runMarks = (from, goal, ms) => {
        cancelAnimationFrame(run0);
        if (calm || document.hidden) return setMarks(goal);
        const t0 = now(),
          f = () => {
            const k = clamp((now() - t0) / ms);
            setMarks(lerp(from, goal, io(k)), k < 1);
            if (k < 1) run0 = requestAnimationFrame(f);
          };
        f();
      };
    const named = {
      discipline: () => F.disciplines[slug],
      event: () => {
        const e = F.events.find(q => q.id === slug);
        return e && F.disciplines[e.d];
      },
      artists: () => F.artists[slug] && F.disciplines[F.artists[slug].d],
      exhibition: () => {
        const x = F.exhibitions.find(q => q.id === slug);
        return x && F.disciplines[x.d];
      }
    }[page]?.();
    setLogos(named ? two(named.name) : '');
    logos.forEach(e => seen(e.ownerSVGElement, on => (e._see9 = on)));
    setMarks(0);
    setTimeout(() => runMarks(hour() - 6, hour(), 1.5), 200);
    setInterval(() => {
      if (!SAY.now && Math.abs(hour() - lp) > 1 / 240 && !document.hidden) setMarks(hour());
    }, 9000);
    /* while the disciplines pass, the word after the line changes with them: it goes back into the line, the next one comes out of it, and the marks of the clock go on by one hour */
    const SAY = { want: '', now: '', busy: false, quick: false },
      HOME1 = 'Arts & Culture',
      sayNext = async () => {
        const svg = $('.head .logo svg');
        if (SAY.busy || SAY.want === SAY.now || !svg) return;
        SAY.busy = true;
        if (!$('.said', svg)) {
          $('g', svg).lastElementChild.outerHTML = `<path d="${BAR}"/>`;
          svg.insertAdjacentHTML(
            'beforeend',
            `<clipPath id="line-r"><rect x="178.4" y="-8" width="420" height="56"/></clipPath><g clip-path="url(#line-r)"><g class="said" fill="currentColor">${texts(split2(HOME1))}</g></g>`
          );
          await V.fontsIn([['500 16.67px Sans']]);
        }
        const g = $('.said', svg),
          go = (a, b, ms, e) =>
            calm
              ? 0
              : g
                  .animate(
                    [
                      { transform: `translateX(${a}px)`, opacity: a ? 0 : 1 },
                      { transform: `translateX(${b}px)`, opacity: b ? 0 : 1 }
                    ],
                    { duration: ms, easing: e, fill: 'forwards' }
                  )
                  .finished.catch(() => 0);
        while (SAY.want !== SAY.now) {
          /* the scroll leads the names: then this word keeps up with them */
          await go(0, -11.5, SAY.quick ? 70 : 200, 'cubic-bezier(.5,0,.75,.6)');
          const w = SAY.want;
          SAY.now = w;
          g.innerHTML = texts(split2(w || HOME1));
          wide1(svg);
          const n = hour();
          runMarks(lp, w ? lp + 1 : n + 12 * Math.ceil((lp - n) / 12), SAY.quick ? 0.3 : 0.8);
          await go(-11.5, 0, SAY.quick ? 160 : 520, 'cubic-bezier(.32,.72,0,1)');
        }
        SAY.busy = false;
      };
    /* the names of the disciplines are measured before anybody scrolls to them, all in one go */
    const measured = () => {
      const svg = $('.head .logo svg');
      if (!svg || !$('.scene.figs')) return;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
        W9 = [HOME1, ...Object.values(F.disciplines).map(d => two(d.name))].map(split2);
      g.setAttribute('class', 'said');
      g.setAttribute('opacity', '0');
      g.innerHTML = W9.map(texts).join('');
      svg.append(g);
      const T9 = $$('text', g).map(t => t.getComputedTextLength());
      g.remove();
      let i = 0;
      for (const l of W9) {
        const m = Math.max(...l.map(() => T9[i++]));
        if (m > 0) LONG.set(l.join('|'), m);
      }
    };
    if (!calm) V.fontsIn([['500 16.67px Sans']]).then(() => (window.requestIdleCallback || setTimeout)(measured));
    V.sayLogo = (word, quick) => {
      SAY.quick = !!quick;
      SAY.want = word || '';
      sayNext();
    };
    $$('.logo,.name1').forEach(a =>
      a.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') runMarks(hour(), hour() + 12, 1.6);
      })
    );

    /* ---- once in a visit the seal opens the site: it unrolls and becomes the logo, the tower comes down between the two words, and where it sets down the letters come up out of the ground, from the tower outwards. Then comes everything else ----
       The page brings the seal and the first light along itself (its head and its first lines, written by KULTURSOMMER_TOOLS/first_light.py), so both stand there before anything else has come. Its signs go on one after the other like the hours of a clock, and while the phone is still getting ready a soft wave runs round them. When everything is there (js/opening.js) the drawing takes it over */
    const seal = { on: false, t0: 0 },
      ring = $('.seal1');
    try {
      seal.on =
        page === 'home' &&
        root.classList.contains('opening') &&
        !calm &&
        !location.hash &&
        !document.hidden &&
        (X.opt('seal') || !sessionStorage.getItem('seal'));
      sessionStorage.setItem('seal', '1');
    } catch (e) {}
    if (seal.on) {
      const E = ['pointerdown', 'wheel', 'keydown', 'touchmove', 'scroll'],
        skip = ev => {
          /* only a hand ends it: other parts send a scroll of their own when they begin, and a phone sends one when it opens a page */
          if (ev && ev.type && (!ev.isTrusted || (ev.type === 'scroll' && scrollY < 8))) return;
          for (const e of E) removeEventListener(e, skip);
          if (!seal.on) return;
          sun.t0 = now() - 9;
          V.hasty = true;
          over();
        };
      for (const e of E) addEventListener(e, skip, { passive: true });
      seal.end = () => setTimeout(skip, 4600);
    } else root.classList.remove('opening');
    const over = () => {
      seal.on = false;
      ring?.remove();
      V.rise = null;
      V.sunIn = 1;
      root.classList.remove('opening', 'opened');
    };
    /* all twelve signs are there */
    V.sealed = () => {
      if (!seal.on || !ring) return true;
      if (!ring.classList.contains('go')) return !ring.isConnected;
      const a = $('b:last-child svg', ring).getAnimations?.()[0];
      return !a || a.playState === 'finished';
    };
    /* The seal of the page rolls out itself and becomes the logo. Every sign gets its whole way at once, as V.spool would draw it, and the screen moves it alone: whatever the scripts do meanwhile (the light, the tower), it never stops.
       Two sets lie over one another: the large signs, and small ones that take over on the way, so that the letters stay clean when they get small. The small ones have the colour the logo has at the top */
    const roll = (P, l, wait, long, ink0, ink1) => {
      const i = $('i', ring),
        b = $$('b', i);
      if (b.length !== 12 || !i.animate) return false;
      const N = 48,
        poses = Array.from({ length: N + 1 }, (_, k) => {
          const s = { w: P.W, h: Math.min(P.H, root.clientHeight), rec: [] };
          V.spool(s, k / N, l, '', { R0: Math.min(P.W, P.H) * 0.31 });
          return s.rec;
        }),
        z = i.getBoundingClientRect(),
        /* which sign of the page has the shape: seven letters, then the marks. The marks that are not there yet begin as the first one */
        from = [0, 1, 2, 3, 4, 5, 6, ...Array.from({ length: 12 }, (_, j) => (j > 3 && j < 9 ? j + 3 : 7))],
        has = k => k < 7 || (k > 10 && k < 16),
        box = b.map(e => e.getBoundingClientRect()),
        time = { duration: long * 1000, delay: wait * 1000, fill: 'both', easing: 'linear' },
        old = b.map(e => +getComputedStyle(e).opacity);
      const F1 = from.map((f, k) => {
        const [x0, y0, a0, u0, v0] = poses[0][f < 7 ? f : f + 4 - 0];
        return { f, x0, y0, a0, u0, v0, way: poses.map(q => q[k]) };
      });
      const put = (e, q, m) => {
        const r = box[q.f],
          ox = (q.x0 - r.left) * m,
          oy = (q.y0 - r.top) * m;
        e.style.cssText = `left:${q.x0 - z.left - ox}px;top:${q.y0 - z.top - oy}px;width:${r.width * m}px;height:${r.height * m}px;transform-origin:${ox}px ${oy}px;animation:none`;
        e.animate(
          q.way.map(([x, y, a, u, v]) => ({
            transform: `translate(${(x - q.x0).toFixed(2)}px,${(y - q.y0).toFixed(2)}px) rotate(${a.toFixed(4)}rad) scale(${(u / q.u0 / m).toFixed(4)},${(v / q.v0 / m).toFixed(4)}) rotate(${(-q.a0).toFixed(4)}rad)`
          })),
          time
        );
      };
      ring.classList.add('rolls');
      seal.small = [];
      seal.top = ink1;
      F1.forEach((q, k) => {
        const e = has(k) ? b[q.f] : b[q.f].cloneNode(true),
          c = b[q.f].cloneNode(true),
          g = $('svg', e),
          h = $('svg', c);
        g.style.animation = h.style.animation = 'none';
        g.style.fill = ink0;
        h.style.fill = ink1;
        h.style.transition = 'fill 0.16s';
        seal.small.push(h);
        put(e, q, 1);
        put(c, q, 0.4);
        if (!has(k)) i.append(e);
        i.append(c);
        g.animate(
          [
            { opacity: has(k) ? old[q.f] : 1, offset: 0 },
            { opacity: 1, offset: 0.12 },
            { opacity: 1, offset: 0.56 },
            { opacity: 0, offset: 0.58 },
            { opacity: 0, offset: 1 }
          ],
          time
        );
        h.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.44 },
            { opacity: 1, offset: 0.56 },
            { opacity: 1, offset: 1 }
          ],
          time
        );
      });
      return true;
    };
    /* waits: the first light still stands, and under it the drawing already has the same seal ready */
    V.opening = (s, sky, P, waits) => {
      if (!seal.on) return 1;
      const n = now();
      if (!waits && !seal.t0) {
        seal.t0 = n - 0.38;
        sun.t0 = seal.t0 + 0.45;
        seal.end();
        seal.first = true;
      }
      /* the drawn seal stands still until the one of the page has gone: a phone that is busy takes it away late, and one would see both */
      if (!waits && !seal.rolls && ring && ring.isConnected && n - seal.t0 > 0.58) {
        const d = n - seal.t0 - 0.58;
        seal.t0 += d;
        sun.t0 += d;
      }
      const t = waits ? 0.38 : n - seal.t0,
        p = seg(t, 0.6, 1.8);
      if (t > 3.4) {
        over();
        return 1;
      }
      V.sunIn = seg(t, 1.9, 2.7);
      V.rise = i => {
        const a = 2.02 + (i < 6 ? 5 - i : i - 6) * 0.07;
        return Math.pow(1 - seg(t, a, a + 0.95), 3);
      };
      if (p < 1) {
        const h = narrow.matches ? clamp(VW() * 0.08, 26, 32) : 36,
          l = { h, u: h / 4, x: P.M, y: (HEAD() - h) / 2, w: V.lineW(h) },
          col = V.mixHex((seal.ink ??= P.inkAt(0.5)), P.inkAt(38 / P.H), seg(p, 0.44, 0.56));
        if (seal.first) {
          seal.first = false;
          seal.rolls = !!ring?.isConnected && roll(P, l, 0.22, 1.2, seal.ink, P.inkAt(38 / P.H));
        }
        /* the sky at the top gets brighter while the logo arrives there */
        const top = seal.rolls && p > 0.5 && P.inkAt(38 / P.H);
        if (top && top !== seal.top) {
          seal.top = top;
          for (const e of seal.small) e.style.setProperty('fill', top);
        }
        if (!ring?.isConnected || seal.rolls ? !seal.rolls || p > 0.8 : !waits || seal.t0) {
          const h0 = s.h;
          s.h = Math.min(h0, root.clientHeight);
          V.spool(s, p, l, col, { R0: Math.min(P.W, P.H) * 0.31, end: seal.rolls });
          s.flush();
          s.h = h0;
        }
      } else if (!root.classList.contains('opened')) {
        root.classList.add('opened');
        /* the logo of the page stands there now */
        setTimeout(() => ring?.remove(), 60);
      }
      return seg(t, 1.25, 2.5);
    };

    /* ---- the countdown: one heavy mark for each month that is left, and the second runs through the fine ones ---- */
    const left = (V.left = () => {
      const [y, m, d] = (F.opens || '2027-05').split('-').map(Number),
        [a, b, c] = X.berlin().day.split('-').map(Number);
      if (d) {
        const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(a, b - 1, c)) / 864e5);
        if (n <= 60) return { n, days: true };
      }
      return { n: y * 12 + m - a * 12 - b };
    });
    V.piece('site.count', {
      fluid: true,
      w: 640,
      h: 640,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          R = Math.min(W, H) / 2 - 1,
          cx = W / 2,
          cy = H / 2,
          q = left(),
          d = new Date(),
          sec = d.getSeconds() + (calm ? 0 : d.getMilliseconds() / 1000);
        if (!o.bare) s.ground(K);
        for (let i = 0; i < 60; i++) {
          const big = i % 5 === 0,
            g = V.mark(i / 5, cx, cy, R, big ? 0.345 : 0.105, big ? 0.073 : 0.0175),
            y = Math.cos((i * Math.PI) / 30),
            lit = { l: [0, cy + R, 0, cy - R] };
          if (big) {
            const k = q.days ? q.n / 5 : q.n,
              m = i / 5;
            if (m < k) s.lit(g, lit);
            else s.flat(g, W0, null, null, 0.2);
          } else {
            const far = wrap(sec - i, 60),
              a = far < 1 ? far : Math.max(0, 1 - (far - 1) / 9);
            s.flat(g, W0, null, null, 0.26 + 0.74 * a);
          }
        }
        s.flush();
        V.numC1(s, String(q.n), cx, cy - R * 0.4, R * 0.52, W0, { w: R * 0.84 });
        const u = q.days
            ? two(q.n === 1 ? 'DAY' : 'DAYS', q.n === 1 ? 'TAG' : 'TAGE')
            : two(q.n === 1 ? 'MONTH' : 'MONTHS', q.n === 1 ? 'MONAT' : 'MONATE'),
          z = (R * 0.118) / V.cap('c');
        s.text(u, cx, cy + R * 0.37, z, { f: 'c', al: 'c', opt: true, c: W0 });
        if (V.onto) V.onto._fps = 30;
      }
    });

    /* ---- today: one band is the whole day. The sky over the power house, its lamps and the list follow the hour on it ---- */
    const D = (V.D = { h: 9, to: 9, hand: 0, t0: 0, last: 0, plays: !!F.preview || !F.days.includes(X.berlin().day) });
    V.piece('site.power', {
      w: 1800,
      h: 1201,
      dur: 3600,
      live: true,
      still: 0,
      draw(s) {
        const n = now(),
          dt = Math.min(0.06, n - D.last),
          u = since();
        D.last = n;
        if (calm) {
          if (!D.hand) D.to = D.plays ? 19.2 : hour();
          D.h = D.to;
        } else if (!D.hand && D.plays) {
          if (u > 0) {
            D.u = (D.u || 0) + dt;
            const c = D.u % 34;
            D.to = c < 30 ? 8.5 + (15.4 * c) / 30 : c < 32.6 ? 23.9 : lerp(23.9, 8.5, io((c - 32.6) / 1.4));
            D.h += (D.to - D.h) * (1 - Math.exp(-dt * 9));
          }
        } else {
          if (!D.hand) {
            const R = hour(),
              k = seg(u, 0.2, 4.2);
            D.to = k < 1 ? lerp(Math.max(0, R - 9), R, io(k)) : R;
          }
          D.h += (D.to - D.h) * (1 - Math.exp(-dt * 8));
          if (Math.abs(D.h - D.to) < 0.006) D.h = D.to;
        }
        s.sky(nightSky(D.h), { l: [0, 0, 0, 985] });
        V.power(s, D.h, 0, 0, 1800);
        showDay();
        if (V.onto) V.onto._fps = D.hand || Math.abs(D.h - D.to) > 0.003 || D.plays ? 60 : 4;
      }
    });
    let dayKey = '';
    const showDay = () => {
      const box = $('.day1');
      if (!box) return;
      const h = D.h,
        m = $('input', box),
        l = V.hhmm(h),
        e = [...$$('.tiles li', box)],
        at = e.findIndex(q => +q.dataset.e > h),
        i = at < 0 ? e.length - 1 : at;
      if (document.activeElement !== m || !D.hand) m.value = h;
      $('.mark', box).style.left = (h / 24) * 100 + '%';
      const c = $('.mark b', box);
      c.textContent = l;
      c.classList.toggle('late', h > 20);
      m.setAttribute('aria-valuetext', l);
      const key = i + ':' + (e[i] && +e[i].dataset.h <= h);
      if (key === dayKey) return;
      dayKey = key;
      const list = $('.tiles', box),
        show = +getComputedStyle(list).getPropertyValue('--n') || 6,
        y = clamp(i, 0, Math.max(0, e.length - show));
      list.style.setProperty('--y', y);
      e.forEach((q, j) => {
        q.classList.toggle('on', +q.dataset.h <= h && h < +q.dataset.e);
        q.classList.toggle('past', +q.dataset.e <= h);
        q.classList.toggle('out', j < y || j >= y + show);
      });
    };
    /* a narrow strip of light behind two lines of text: as much of the sky of that hour as one ink can be read on */
    const lumi = c => {
        const [r, g, b] = [1, 3, 5]
          .map(i => parseInt(c.slice(i, i + 2), 16) / 255)
          .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      },
      ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    V.strip = h => {
      let best = null;
      for (let n = 20; n >= 5 && !best; n--)
        for (let a = 0; a <= 20 - n; a++) {
          const L = [0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map(r => lumi(V.skyHex(h, (a + n * (1 - r)) / 20)));
          for (const [c, l] of [
            [K, 0],
            [W0, 1]
          ]) {
            const m = Math.min(...L.map(v => ratio(v, l)));
            if (m >= 5.2 && (!best || m > best.m)) best = { m, c, a: a / 20, n: n / 20 };
          }
        }
      best ||= { c: ink(h, 0.46), a: 0, n: 1 };
      return `background:linear-gradient(to top,${[0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1].map(q => V.skyHex(h, best.a + best.n * q)).join(',')});color:${best.c}`;
    };
    const skyCss = (V.skyCss = (h, up = true) =>
        `linear-gradient(${up ? 'to top' : 'to bottom'},${[0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1].map(q => V.skyHex(h, up ? q : 1 - q)).join(',')})`),
      tile = (d, h) => `<span class="tile" style="background:${skyCss(h)};color:${ink(h, 0.5)}">${sign(d)}</span>`;
    const signs14 = (V.signs14 = box => {
      if (box)
        box.innerHTML =
          X.IDS.map((d, i) => {
            const h = 9.5 + i * 1.02;
            return `<a href="${to('part', d, '', 'apply')}" style="background:${skyCss(h)};color:${ink(h, 0.5)}" aria-label="${T(F.disciplines[d].name)}" title="${T(F.disciplines[d].name)}"><i></i>${sign(d)}</a>`;
          }).join('') +
          `<a href="${to('part', 'free', '', 'apply')}" aria-label="${two('The free place', 'Der freie Platz')}" title="${two('The free place', 'Der freie Platz')}">${V.clockSign}</a>`;
    });
    const dayBand = (V.dayBand = (box, day) => {
      const Q = all.filter(q => q.day === day);
      $('h2', box).textContent = day === today ? two('Today', 'Heute') : wday(day);
      $('.tiles', box).innerHTML = Q.map(
        q =>
          `<li data-h="${q.e.h}" data-e="${q.e.e}"><a href="${to('event', q.e.id, q.day)}">${tile(q.e.d, q.e.h)}<span class="who"><b>${T(q.e.name)}</b><span>${q.e.acts?.[q.day] ? T(F.artists[q.e.acts[q.day]].name) + ', ' : ''}${esc(pname(q.e.place))}</span></span><time datetime="${q.day}T${q.e.from}">${q.e.from}</time></a></li>`
      ).join('');
      $('.date', box).textContent = day === today ? date(day) : dnum(day);
      const m = $('input', box);
      let back = 0;
      const free = () => {
        clearTimeout(back);
        back = setTimeout(() => {
          D.hand = 0;
          D.u = ((clamp(D.h, 8.5, 23.9) - 8.5) / 15.4) * 30;
          again($('.house canvas', box));
        }, 12000);
      };
      m.addEventListener('input', () => {
        D.hand = 1;
        D.to = +m.value;
        free();
        const c = $('.house canvas', box);
        if (c) {
          c._fps = 60;
          if (calm) {
            D.h = D.to;
            again(c);
          }
        }
      });
    });

    /* ---- twelve lights: an event of each hour, in the light of its hour. One strip stands open, the pointer opens another ---- */
    const LI = { p: undefined, on: false, i: 0, last: 0, at: [], t: 0 };
    let liEls = [];
    V.piece('site.lights', {
      fluid: true,
      w: 1600,
      h: 620,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          small = W < 720,
          n = now(),
          dt = Math.min(0.06, n - LI.last);
        LI.last = n;
        if (LI.p === undefined) {
          const h = hour();
          LI.p = LI.i = Math.max(
            0,
            LH.findIndex((q, i) => (LH[i + 1] || 24) > h)
          );
          LI.t = n;
        }
        if (!LI.on && n - LI.t > 3.4 && !calm) {
          LI.i = (LI.i + 1) % 12;
          LI.t = n;
        }
        LI.p = calm ? LI.i : wrap(LI.p + (wrap(LI.i - LI.p + 6, 12) - 6) * (1 - Math.exp(-dt * 6.5)), 12);
        if (Math.abs(wrap(LI.i - LI.p + 6, 12) - 6) < 0.003) LI.p = LI.i;
        const A = (LI.at = V.rowAt(W, H, LI.p)),
          E = small ? 2.3 : 3.4,
          bw = (W * (1 + E)) / ((small ? 6 : 12) + E),
          FOC = [0.7, 0.86, 0.64, 0.5, 0.5, 0.52, 0.7, 0.8, 0.3, 0.5, 0.6, 0.5],
          px = s.px || 1,
          on = v => Math.round(v * px) / px;
        for (const a of A) {
          const x0 = on(a.x),
            x1 = on(a.x + a.w),
            y0 = on(a.y),
            y1 = on(a.y + a.h),
            w = x1 - x0,
            B = Math.max(bw, w),
            bx = clamp(x0 + w / 2 - FOC[a.i] * B, x1 - B, x0);
          V.maskClip(s, S.rect(x0, y0, w, y1 - y0), () =>
            V.lampOn(s, [bx, y0, B, y1 - y0], a.i, t * 0.8 + a.i * 1.7, 0, [(x0 - bx) / B, (x1 - bx) / B])
          );
        }
        s.flush();
        showLights(A, small, bw);
      }
    });
    const showLights = (A, small, bw) => {
      if (!liEls.length) return;
      for (const a of A) {
        const e = liEls[a.i],
          k = io(clamp(a.k * 1.7 - 0.7));
        e.style.cssText = `left:${a.x.toFixed(1)}px;top:${a.y.toFixed(1)}px;width:${a.w.toFixed(1)}px;height:${a.h.toFixed(1)}px;--k:${k.toFixed(3)};--bw:${bw.toFixed(0)}px;--top:${V.LIT12[a.i].top};--low:${V.LIT12[a.i].low}`;
        e.classList.toggle('open1', a.k > 0.5);
      }
      const n = A.reduce((a, b) => (b.k > a.k ? b : a)).i,
        s = $('.lights .said1');
      if (s && +s.dataset.i !== n) {
        s.dataset.i = n;
        const e = F.events[n];
        s.href = liEls[n].href;
        s.innerHTML = `<time>${e.from}</time><span class="who"><b>${T(e.name)}</b><span>${esc(pname(e.place))}</span></span>`;
      }
    };
    const lights = box => {
      const E = F.events.slice(0, 12),
        day = e => (all.find(q => q.e === e && !X.past(q)) || all.find(q => q.e === e)).day;
      $('.strips', box).insertAdjacentHTML(
        'beforeend',
        E.map(
          (e, i) =>
            `<a href="${to('event', e.id, day(e))}" data-i="${i}" aria-label="${e.from}, ${T(e.name)}, ${esc(pname(e.place))}"><span class="h">${e.from}</span><span class="in" data-h="${e.from}"><b>${T(e.name)}</b><span>${esc(pname(e.place))}</span></span></a>`
        ).join('')
      );
      liEls = $$('.strips a', box);
      liEls.forEach((a, i) => {
        a.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') {
            LI.on = true;
            LI.i = i;
          }
        });
        a.addEventListener('focus', () => {
          LI.on = true;
          LI.i = i;
        });
        a.addEventListener('blur', () => {
          LI.on = false;
          LI.t = now();
        });
        a.addEventListener('click', e => {
          if (matchMedia('(hover:none)').matches && !a.classList.contains('open1')) {
            e.preventDefault();
            LI.i = i;
            LI.t = now() + 6;
          }
        });
      });
      $('.strips', box).addEventListener('pointerleave', () => {
        LI.on = false;
        LI.t = now();
      });
    };

    /* ---- the spoken words of the festival, each in the light of its hour. The banner starts with the word of this hour and leads where it says ---- */
    const WAY = [
        ['programme'],
        ['visit'],
        ['exhibitions'],
        ['discipline', 'culinary-arts'],
        ['discipline', 'creative-workshops'],
        ['discipline', 'music'],
        ['part'],
        ['visit'],
        ['programme'],
        ['programme'],
        ['discipline', 'dance'],
        ['visit']
      ],
      WT = 5;
    let w0 = null;
    V.piece('site.words', {
      fluid: true,
      w: 1600,
      h: 640,
      dur: 60,
      live: true,
      still: 0,
      draw(s, t, o) {
        if (V.cold) return V.pieces['hand.wall'].draw(s, 3, o);
        const T1 = V.pieces['hand.wall'].dur / 12;
        if (w0 === null) {
          const h = hour();
          let i = 11;
          V.WORDS.forEach((w, j) => {
            if (h >= 5 && Math.floor(w.h) <= h) i = j;
          });
          if (h >= 5 && h < 6) i = 0;
          w0 = calm ? i * T1 + 3 : i * T1;
          s0 = t;
        }
        const u = calm ? w0 : wrap(w0 + t - s0, T1 * 12),
          i = Math.floor(u / T1) % 12,
          a = V.onto && V.onto.closest('a');
        V.pieces['hand.wall'].draw(s, u, o);
        if (a && a.dataset.i !== String(i)) {
          a.dataset.i = i;
          a.href = to(...WAY[i]);
          a.setAttribute('aria-label', V.WORDS[i].w);
        }
      }
    });
    let s0 = 0;
    /* one word, written once when it comes into view */
    /* a word written by hand stands whole in its field. Its ink is measured once, tilted as it will stand, and then takes all the room there is */
    /* the outline of every letter as points; from them follows how much room the tilted word takes */
    const INKS = new Map(),
      SPOTS = new Map(),
      spots = ch => {
        let o = SPOTS.get(ch);
        if (o) return o;
        o = [];
        const g = V.fonts.h.g[ch],
          d = g && g[3];
        let x = 0,
          y = 0;
        if (d)
          for (const [, c, a] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
            const n = (a.match(/-?[\d.]+/g) || []).map(Number);
            if (c === 'Q')
              for (let i = 0; i < n.length; i += 4) {
                for (const t of [0.25, 0.5, 0.75, 1]) {
                  const u = 1 - t;
                  o.push([
                    u * u * x + 2 * u * t * n[i] + t * t * n[i + 2],
                    u * u * y + 2 * u * t * n[i + 1] + t * t * n[i + 3]
                  ]);
                }
                x = n[i + 2];
                y = n[i + 3];
              }
            else for (let i = 0; i < n.length; i += 2) o.push([(x = n[i]), (y = n[i + 1])]);
          }
        SPOTS.set(ch, o);
        return o;
      };
    const inkBox = (V.inkBox = (str, W, H) => {
      const key = [str, W, H].join('|');
      if (INKS.has(key)) return INKS.get(key);
      const B = V.wordBlock(str, W, H),
        k = B.z / 1000,
        cs = Math.cos(B.tilt),
        sn = Math.sin(B.tilt),
        G = V.fonts.h.g;
      let l = 1e9,
        t = 1e9,
        r = -1e9,
        f = -1e9;
      B.L.forEach((line, i) => {
        const ox = -B.w / 2 + B.X[i],
          oy = -B.h / 2 + B.z * 0.6 + B.Y[i];
        let at = -G[line[0]][1];
        for (const ch of line) {
          for (const [px, py] of spots(ch)) {
            const X = ox + (at + px) * k,
              Y = oy + py * k,
              x = cs * X - sn * Y + B.w / 2,
              y = sn * X + cs * Y + H / 2;
            if (x < l) l = x;
            if (x > r) r = x;
            if (y < t) t = y;
            if (y > f) f = y;
          }
          at += G[ch][0];
        }
      });
      const m = Math.max(W, H) * 0.003,
        b = r > l ? [l - m, t - m, r + m, f + m] : null;
      if (INKS.size > 200) INKS.clear();
      if (b) INKS.set(key, b);
      return b;
    });
    V.piece('site.hand', {
      fluid: true,
      w: 800,
      h: 260,
      dur: 3600,
      live: true,
      still: 9,
      draw(s, t, o) {
        const p = calm ? 1 : seg(since(), 0.15, 1.9),
          W = s.w,
          H = s.h,
          b = inkBox(o.w, W, H) || [0, 0, W, H],
          k = Math.min(W / (b[2] - b[0]), H / (b[3] - b[1]));
        s.group(
          [k, 0, 0, k, (o.mid ? (W - (b[2] - b[0]) * k) / 2 : 0) - b[0] * k, (H - (b[3] - b[1]) * k) / 2 - b[1] * k],
          () => V.wordIn(s, o.w, [0, 0, W, H], p, { c: o.c || K })
        );
        s.flush();
        if (p >= 1 && V.onto) V.onto._fps = 0.2;
      }
    });

    /* ---- the way through the Park: a thread on the photograph from the air, from the path to the house that is asked for ---- */
    const IN = [
        [-20, 452],
        [60, 462],
        [140, 480],
        [240, 530],
        [330, 560]
      ],
      YARD = [
        [420, 588],
        [520, 606],
        [600, 640],
        [690, 688],
        [800, 712],
        [905, 722]
      ],
      ROAD = [
        [985, 770],
        [1040, 742],
        [1075, 640],
        [1160, 585],
        [1240, 604]
      ];
    const WAYS = (V.WAYS = {
      '2': [
        [420, 580],
        [500, 600],
        [590, 626],
        [672, 642]
      ],
      '4': [
        [420, 588],
        [520, 606],
        [600, 640],
        [690, 688],
        [800, 712],
        [850, 752]
      ],
      '7': [...YARD.slice(0, 5), [905, 706], [938, 640], [950, 565], [956, 520]],
      court: [...YARD.slice(0, 5), [890, 700]],
      tower: [
        ...YARD,
        ...ROAD,
        [1330, 590],
        [1420, 640],
        [1520, 600],
        [1610, 540],
        [1650, 440],
        [1560, 372],
        [1420, 338],
        [1300, 322],
        [1222, 340]
      ],
      '13': [
        ...YARD,
        ...ROAD,
        [1330, 590],
        [1420, 640],
        [1520, 600],
        [1610, 540],
        [1650, 440],
        [1560, 372],
        [1420, 338],
        [1300, 322],
        [1180, 330],
        [1070, 300]
      ],
      '110': [...YARD, ...ROAD, [1340, 600], [1470, 650], [1590, 640], [1700, 640]],
      river: [
        [60, 468],
        [120, 520],
        [150, 610],
        [120, 720],
        [70, 830],
        [150, 900]
      ]
    });
    const POINT = (V.POINT = {
      '2': [640, 520],
      '4': [640, 800],
      '7': [1060, 420],
      '13': [880, 244],
      '110': [1742, 660],
      tower: [1214, 176],
      court: [900, 686],
      river: [104, 926]
    });
    /* the team can say where a place stands: spot = [x, y] in the picture from the air, which is 1800 wide and 986 high */
    for (const [k, p] of Object.entries(F.places)) if (Array.isArray(p.spot)) POINT[k] = p.spot;
    /* a place without a way of its own is reached over the way of its neighbour */
    const wayOf = k => {
      if (WAYS[k] && !F.places[k]?.spot) return WAYS[k];
      const [x, y] = POINT[k],
        far = q => Math.hypot(WAYS[q].at(-1)[0] - x, WAYS[q].at(-1)[1] - y),
        near = Object.keys(WAYS)
          .filter(q => q !== 'river')
          .sort((a, b) => far(a) - far(b))[0];
      return [...WAYS[near], [x, y]];
    };
    const curve = P => {
        const o = [];
        for (let i = 0; i < P.length - 1; i++) {
          const a = P[Math.max(0, i - 1)],
            b = P[i],
            c = P[i + 1],
            d = P[Math.min(P.length - 1, i + 2)];
          for (let k = 0; k < 14; k++) {
            const t = k / 14,
              u = t * t,
              w = u * t;
            o.push(
              [0, 1].map(
                j =>
                  0.5 *
                  (2 * b[j] +
                    (c[j] - a[j]) * t +
                    (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u +
                    (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w)
              )
            );
          }
        }
        o.push(P.at(-1));
        return o;
      },
      CUR = {};
    const M1 = (V.M1 = { to: F.places.tower ? 'tower' : Object.keys(POINT).find(k => F.places[k]), t0: 0, tour: false, hold: 0 }),
      go = (V.goTo = (k, tour) => {
        if (!POINT[k] || (M1.to === k && M1.t0)) return;
        M1.was = M1.to;
        M1.to = k;
        M1.t0 = 0;
        M1.tour = !!tour;
        $$('.air a[data-p],.sites a[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p === k));
        $$('.air canvas').forEach(c => {
          c._fps = 60;
          again(c);
        });
      });
    const TOUR = X.spots(['tower', '4', '2', '7', '13', 'court', '110', 'river']).filter(k => POINT[k]);
    V.piece('site.map', {
      w: 1800,
      h: 986,
      dur: 3600,
      live: true,
      still: 9,
      draw(s, t) {
        const n = now();
        s.ground(K);
        const im = V.img(V.IMG + 'aerial-soft.webp');
        V.fit([im], Math.round(1800 * (s.px || 1)));
        if (!V.there(im)) return;
        s.image(im, 0, 0, 1800, 986);
        s.flat(S.rect(0, 0, 1800, 986), '#0d0a1c', null, null, 0.22);
        s.flush();
        if (!M1.t0 && !V.cold && (!V.onto || V.onto._vis)) M1.t0 = n;
        const el = M1.t0 ? n - M1.t0 : 0,
          p = calm ? 1 : io(seg(el, 0.1, 2.6)),
          way = (CUR[M1.to] ||= curve(IN.concat(wayOf(M1.to).filter(q => q[0] > 340 || M1.to === 'river').slice(0)))),
          end = way.at(-1);
        if (M1.to === 'river') CUR.river = curve([[-20, 452], ...WAYS.river]);
        V.stitch(s, CUR[M1.to], {
          len: 34,
          gap: 15,
          w: 11,
          p,
          shadow: 1,
          scale: q => lerp(0.62, 1.25, clamp((q[1] - 440) / 330)),
          phase: -t * 0.12
        });
        s.flush();
        const k = io(seg(el, 2.1, 2.9)),
          [x, y] = POINT[M1.to];
        if (k > 0)
          for (let i = 0; i < 12; i++) s.flat(V.mark(i, x, y, 74 + 26 * (1 - k), 0.26, 0.1), W0, null, null, k);
        if (M1.tour && !M1.hold && el > 5.2 && !calm) go(TOUR[(TOUR.indexOf(M1.to) + 1) % TOUR.length], true);
        if (V.onto) V.onto._fps = el < 3.2 ? 60 : 30;
      }
    });
    const air = (V.air = (box, keys, goal) => {
      const A = (keys || Object.keys(POINT)).filter(k => POINT[k] && F.places[k]);
      box.insertAdjacentHTML(
        'beforeend',
        A.map(k => {
          const p = F.places[k],
            [x, y] = POINT[k];
          return `<a data-p="${k}" class="${p.n ? '' : 'word'}" href="${to('place', k)}" style="left:clamp(${p.n ? '24px' : 'calc(var(--m) + 34px)'},${(x / 18).toFixed(2)}%,100% - var(--m) - 14px);top:${(y / 9.86).toFixed(2)}%" aria-label="${[T(p.name), T(p.what)].filter(Boolean).join(', ')}">${p.n || `<span>${T(p.name)}</span>`}</a>`;
        }).join('')
      );
      M1.to = goal || (F.places.tower ? 'tower' : A[0]);
      M1.tour = !goal;
      $$(`[data-p="${M1.to}"]`).forEach(a => a.classList.add('on'));
      const all1 = [box, $('.sites')].filter(Boolean);
      all1.forEach(e => {
        e.addEventListener('pointerover', ev => {
          const a = ev.target.closest('[data-p]');
          if (a && ev.pointerType === 'mouse') {
            M1.hold = 1;
            go(a.dataset.p);
          }
        });
        e.addEventListener('focusin', ev => {
          const a = ev.target.closest('[data-p]');
          if (a) {
            M1.hold = 1;
            go(a.dataset.p);
          }
        });
        e.addEventListener('pointerleave', () => {
          M1.hold = 0;
          if (goal) go(goal);
          else M1.tour = true;
        });
      });
    });
    const siteList = (V.siteList = (l, keys) => {
      l.innerHTML = keys
        .map(k => {
          const p = F.places[k];
          return `<li><a data-p="${k}" href="${to('place', k)}"><b>${p.n || ''}</b><span>${p.n ? T(p.what) : T(p.name)}<span>${p.n ? T(p.name) : T(p.what)}</span></span></a></li>`;
        })
        .join('');
    });

    /* ---- every room has its light: the lamps of the twelve lights pass through the window of the page ---- */
    const RM = { i: 0, was: 0, t0: -9, hand: false },
      ROOM = (V.ROOM = {
        'exhibition-spaces': 2,
        'event-venues': 5,
        'art-studios': 3,
        'workshop-spaces': 1,
        'production-spaces': 8,
        'indoor-festivals': 10,
        'open-air-festivals': 6
      });
    V.piece('site.room', {
      fluid: true,
      w: 1600,
      h: 560,
      dur: 3600,
      live: true,
      still: 3,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          n = now(),
          lamp = (i, a) => V.lampOn(s, a, i, t * 0.8 + i * 1.7, 0);
        if (o.i !== undefined) {
          lamp(o.i, [0, 0, W, H]);
          return;
        }
        const seq = Object.values(ROOM);
        if (!RM.hand && n - RM.t0 > 3.8 && !calm) V.toRoom((seq.indexOf(RM.i) + 1) % seq.length, 0);
        const k = calm ? 1 : io(seg(n - RM.t0, 0, 1.1));
        if (k < 1) lamp(RM.was, [0, 0, W, H]);
        if (k > 0) {
          const w = W * k;
          s.flush();
          s.clip(S.rect(0, 0, w, H), () => {
            lamp(RM.i, [0, 0, W, H]);
            s.flush();
          });
        }
      }
    });
    V.toRoom = (j, hand) => {
      const i = Object.values(ROOM)[j];
      if (i === undefined || i === RM.i) return;
      RM.was = RM.i;
      RM.i = i;
      RM.t0 = now();
      RM.hand = !!hand;
      $$('[data-room]').forEach(e => e.classList.toggle('on', +e.dataset.room === j));
    };
    RM.i = RM.was = 2;

    /* ---- the badge with the name that is being written, and the ticket for the telephone ---- */
    if (V.ROLES.length < 5) V.ROLES.push(['Student', 'Studium', 11.4, '', 'S 0027']);
    V.ROLES.forEach((r, i) => {
      r[3] = '';
    });
    V.piece('site.badge', {
      w: 100,
      h: 150,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        V.pieces.pass1.draw(s, t, o);
        const nm = o.name || two('Your name', 'Ihr Name'),
          h = V.ROLES[o.i || 0][2],
          z = Math.min(7.6, 86 / Math.max(1, V.width(nm, 1, 'h'))),
          a = -0.035 * Math.min(1, z / 6);
        s.group([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 6.4, 108.6], () =>
          s.text(nm, 0, 0, z, { f: 'h', c: ink(h, 0.7), a: o.name ? 1 : 0.42 })
        );
        if (V.onto) V.onto._fps = 30;
      }
    });
    V.piece('site.pass', {
      w: 600,
      h: 1040,
      dur: 3600,
      live: true,
      still: 4,
      draw(s, t, o) {
        const e = o.e || V.EVENTS[10],
          M = 40,
          h = e.h,
          y0 = 470,
          at = y => ink(h, clamp((y - y0) / (1040 - y0)));
        s.ground(K);
        V.line(s, M, 34, 40, W0);
        s.clip(S.rect(0, 108, 600, y0 - 108), () =>
          s.group([1, 0, 0, 1, 0, 108], () => figure(s, e.d, 600, y0 - 108, t))
        );
        s.flush();
        s.sky(h, { box: [0, y0, 600, 1040 - y0] });
        s.flush();
        const H = e.time || V.hhmm(h),
          z = V.fitSize(H, 600 - 2 * M - 214, 'C'),
          ch = z * V.cap('C');
        s.text(H, M, y0 + 46 + ch, z, { f: 'C', opt: true, c: at(y0 + 60) });
        const nz = Math.min(42, (600 - 2 * M) / V.width(e.n, 1, 'm', -0.018));
        let y = y0 + 46 + ch + 66;
        s.text(e.n, M, y, nz, { f: 'm', ls: -0.018, c: at(y) });
        y += 40;
        s.text(e.day || '', M, y, 25, { f: 's', c: at(y) });
        y += 34;
        s.text(e.p, M, y, 25, { f: 's', c: at(y) });
        const q = 178,
          qx = 600 - M - q,
          qy = 1040 - M - q,
          p = q * 0.08;
        s.flat(S.rect(qx, qy, q, q), W0);
        const k = (q - 2 * p) / V.QR.n;
        s.flat(V.QR.d, K, [k, 0, 0, k, qx + p, qy + p]);
        const by = 1040 - M;
        s.text(
          o.name || two('Your name', 'Ihr Name'),
          M,
          by - 34,
          Math.min(46, 300 / Math.max(1, V.width(o.name || 'Your name', 1, 'h'))),
          { f: 'h', c: at(by - 40), a: o.name ? 1 : 0.5 }
        );
        s.text(
          two(
            o.n > 1 ? `Admits ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][o.n]}` : 'Admits one',
            o.n > 1 ? `${o.n} Personen` : 'Eine Person'
          ),
          M,
          by,
          23,
          { f: 'm', c: at(by) }
        );
        if (V.onto) V.onto._fps = 30;
      }
    });
    /* a drawing becomes a picture that can be kept */
    V.keep = (id, o, w, name) => {
      const p = V.pieces[id],
        c = document.createElement('canvas');
      c.width = w;
      c.height = Math.round((w * p.h) / p.w);
      V.render(c, { id: '__k', w: p.w, h: p.h, dur: 1, draw: s => p.draw(s, 4, o) }, 4, { seed: 5, lang: V.LANG });
      return new Promise(f =>
        c.toBlob(b => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(b);
          a.download = name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          f(c);
        }, 'image/png')
      );
    };

    /* ---- a card for one event: the round clock, the hour, the light of the hour ---- */
    V.piece('site.card', {
      w: 540,
      h: 556,
      dur: 12,
      still: 6,
      live: true,
      draw(s, t, o) {
        const e = o.e,
          i = lightOf(e.h),
          l = V.LIT12[i],
          M = 36,
          R0 = 88,
          cx = M + R0,
          c = l.top,
          k = l.low,
          u = calm ? 9 : since();
        V.lampOn(s, [0, 0, 540, i === 11 ? 634 : 556], i, (t * Math.PI) / 3 + i);
        V.round(s, cx, cx, R0, c);
        const b = io(seg(u, 0.1, 2.2)),
          h = wrap(e.h, 12),
          m0 = wrap(e.h, 1) * 360;
        s.flat(
          V.handsPath(cx, cx, R0 * 0.56, R0 * 0.37, R0 * 0.05, m0 - 360 * (1 - b), h * 30 - 30 * (1 - b)),
          c,
          null,
          'nonzero'
        );
        const cap = V.cap('c'),
          nz = Math.min(38, 468 / V.width(e.n, 1, 'm', -0.018));
        s.text(V.hhmm(e.h), 540 - M, M + 78 * cap + 2, 78, { f: 'c', al: 'r', opt: true, c: i === 10 ? K : c });
        s.text(e.n, M, 459, nz, { f: 'm', c: k, ls: -0.018, opt: true });
        V.pic1(s, e.d, M, 482, 42, k);
        s.text(e.p, M + 58, 512, 24.5, { c: k, opt: true, f: 'm' });
        if (V.onto) V.onto._fps = u < 2.4 ? 60 : 30;
      }
    });
    const card = (V.card = q =>
      `<a class="card" href="${to('event', q.e.id, q.day)}" aria-label="${q.e.from}, ${T(q.e.name)}, ${esc(pname(q.e.place))}">${cv('site.card', { e: shape(q.e, q.day) })}</a>`);

    /* ---- the week as a calendar: the hours run down, the colour of a block is the hour it takes place ---- */
    const RAMP = (() => {
      let g = null;
      return () =>
        (g ||= (() => {
          const r = V.dayRamp(10, 24, 0);
          return Array.from({ length: 29 }, (_, i) => V.sample(r, i / 28));
        })());
    })();
    V.week = box => {
      const R = RAMP(),
        grad = `linear-gradient(${R.map((c, i) => `${c} ${((i / 28) * 100).toFixed(1)}%`).join(',')})`,
        tm = h => (h - 10) / 14,
        at = h => (h < 18 ? ((h - 10) / 8) * 0.43 : 0.43 + ((h - 18) / 6) * 0.57),
        dark = h => (V.hex2lab(V.sample(V.dayRamp(10, 24, 0), clamp(tm(h))))[0] > 0.6 ? K : W0);
      box.style.setProperty('--ramp', grad);
      const day1 = F.days.includes(today) ? today : F.days[0];
      /* what runs at the same time lies on top like a card: a step to the right, and the line with the name of every card stays free */
      const col = d => {
        const Q = all.filter(q => q.day === d).sort((a, b) => a.e.h - b.e.h),
          dp = [];
        return Q.map((q, i) => {
          const run = dp.filter((_, j) => Q[j].e.e > q.e.h + 0.01);
          dp.push(run.length ? Math.max(...run) + 1 : 0);
          const nx = Q.slice(i + 1).find(r => r.e.h < q.e.e - 0.01),
            y = at(q.e.h),
            h = at(q.e.e) - y,
            y1 = tm(q.e.h),
            h1 = tm(q.e.e) - y1;
          return `<a class="blk${gone(q) ? ' gone' : ''}" data-d="${q.e.d}" href="${to('event', q.e.id, q.day)}" style="top:${(y * 100).toFixed(2)}%;height:calc(${(h * 100).toFixed(2)}% - 3px);--dp:${dp[i]};--see:${(nx ? at(nx.e.h) - y : h).toFixed(4)};--in:${((y1 / (1 - h1)) * 100).toFixed(2)}%;--sz:${(100 / h1).toFixed(1)}%;color:${dark(q.e.h + 0.3)}"><time>${q.e.from}</time><b>${T(q.e.name)}</b><span>${esc(pname(q.e.place))}</span></a>`;
        }).join('');
      };
      box.innerHTML = `<div class="tabs" role="group" aria-label="${two('Day', 'Tag')}">${F.days.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === day1}"><span>${wday(d).slice(0, DE ? 2 : 3)}</span><b>${+d.slice(8)}</b></button>`).join('')}</div><div class="cal"><ol class="hrs" aria-hidden="true">${[10, 12, 14, 16, 18, 20, 22, 24].map(h => `<li style="top:${at(h) * 100}%">${h}:00</li>`).join('')}</ol>${F.days.map(d => `<section class="col${d === day1 ? ' on' : ''}" data-day="${d}"><h3><a href="#d${d.slice(8)}"${d === today ? ' aria-current="date"' : ''}>${wday(d)}</a></h3><div class="hold">${col(d)}</div></section>`).join('')}</div>`;
      $('.tabs', box).addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        $$('.tabs button', box).forEach(q => q.setAttribute('aria-pressed', q === b));
        $$('.col', box).forEach(c => c.classList.toggle('on', c.dataset.day === b.dataset.day));
      });
    };

    /* ---- the signature at the end of every page: the name, and by hand what it is about ---- */
    V.piece('site.sign', {
      fluid: true,
      w: 1600,
      h: 560,
      dur: 3600,
      live: true,
      still: 9,
      draw(s, t, o) {
        const wide1 = s.w > root.clientWidth - 4,
          M = wide1 ? mar(s.w) : 0,
          w = s.w - 2 * M,
          p = calm ? 1 : seg(since(), 0.2, 3),
          pa = { l: [0, 0, w, 0], t: [0, 0.9] };
        s.ground(K);
        V.written(s, M, w * 0.0055, w, W0, W0, {
          hand: z => {
            if (p > 0) V.handWrite(s, 'Arts & Culture', z, p, { paint: pa, ls: 0.012 });
          }
        });
        s.flush();
        if (p >= 1 && V.onto) V.onto._fps = 0.2;
      }
    });

    /* ---- who plays: a line for every player, and behind the name a bar of light that keeps time, like the figure of music.
   The browser moves the bars by itself, the page has nothing to do for it ---- */
    V.play = (box, L) => {
      const N = 16,
        st = 375;
      box.style.setProperty('--n', L.length);
      const lit = '#ff6633,#ff6633 12%,#ffb79a 27%,#ffe9e1 42%,#e4e2f6 60%,#b9b0fa 78%,#8e7ffd 94%';
      box.style.setProperty('--ray', `url(${HERE}img/grain.png),linear-gradient(90deg,${lit})`);
      const line = q => `<b>${esc(q.b)}</b><span>${q.s}</span>`;
      box.innerHTML = L.map(q => {
        const t = q.href ? ['a', ` href="${q.href}"`] : ['div', ''];
        return `<li><i class="ray"></i><${t[0]} class="t"${t[1]}>${line(q)}</${t[0]}><i class="over" aria-hidden="true"><span class="t">${line(q)}</span></i>${q.buy ? `<a class="do btn" href="${q.buy}" aria-label="Ticket: ${esc(q.b)}">Ticket</a>` : ''}</li>`;
      }).join('');
      const A = [];
      $$('li', box).forEach((li, i) => {
        const lv = Array.from({ length: N + 1 }, (_, j) => {
            const v = V.musicAt((j % N) * 0.375 + 0.12)[(i * 5 + 2) % 12];
            return clamp((v - 0.2) * 1.18, 0.05, 0.96);
          }),
          at = f => lv.map((v, j) => ({ transform: f(v), easing: 'cubic-bezier(.19,1,.22,1)' })),
          o = { duration: N * st, iterations: Infinity },
          [a, b, c] = [$('.ray', li), $('.over', li), $('.over .t', li)];
        if (calm) {
          a.style.transform = `scaleX(${lv[0]})`;
          b.style.transform = `translateX(${(lv[0] - 1) * 100}%)`;
          c.style.transform = `translateX(${(1 - lv[0]) * 100}%)`;
          return;
        }
        A.push(
          a.animate(
            at(v => `scaleX(${v.toFixed(4)})`),
            o
          ),
          b.animate(
            at(v => `translateX(${((v - 1) * 100).toFixed(3)}%)`),
            o
          ),
          c.animate(
            at(v => `translateX(${((1 - v) * 100).toFixed(3)}%)`),
            o
          )
        );
      });
      A.forEach(a => a.pause());
      seen(box, on => A.forEach(a => (on ? a.play() : a.pause())));
    };
    const players = (V.players = a =>
      (a.players || []).map(([name, what, more]) => ({
        b: name ? two(name) : two(what),
        s: name ? T(what) : more ? T(more) : ''
      })));

    /* ---- the film ---- */
    const film = box => {
      const v = $('video', box),
        b = $('button', box),
        tall = phone.matches,
        name = `${HERE}film/${tall ? 'tall' : 'wide'}`,
        /* the newer form of the film is lighter and its light has finer steps. Who cannot play it gets the other one */
        fine = !!v.canPlayType('video/mp4; codecs="hvc1.2.4.L120.B0"'),
        say = on => {
          box.classList.toggle('plays', on);
          b.textContent = on ? two('Pause', 'Anhalten') : two('Play the film', 'Film abspielen');
        };
      v.poster = name + '.jpg';
      box.classList.toggle('tall', tall);
      let off = calm;
      const play = () => {
        if (!v.src) {
          v.src = name + (fine ? '-h.mp4' : '.mp4');
          if (fine)
            v.addEventListener(
              'error',
              () => {
                v.src = name + '.mp4';
                if (!off) play();
              },
              { once: true }
            );
        }
        v.play().then(
          () => say(true),
          () => say(false)
        );
      };
      b.onclick = v.onclick = () => {
        if (v.paused) {
          off = false;
          play();
        } else {
          off = true;
          v.pause();
          say(false);
        }
      };
      seen(
        v,
        on => {
          if (off) return;
          if (on) play();
          else {
            v.pause();
          }
        },
        '-12% 0px'
      );
      say(false);
    };

    /* ---- the place that is free: the clock of the festival with room in the middle, and by hand what could stand there ---- */
    const YOU = two(
      ['your film', 'your song', 'your photographs', 'your dance', 'your recipe', 'your book', 'your idea'],
      ['Ihr Film', 'Ihr Lied', 'Ihre Fotos', 'Ihr Tanz', 'Ihr Rezept', 'Ihr Buch', 'Ihre Idee']
    );
    V.piece('site.free', {
      fluid: true,
      w: 640,
      h: 640,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          R = Math.min(W, H) * 0.43,
          cx = W / 2,
          cy = H / 2,
          u = calm ? 2 : since(),
          n = 3.4,
          i = Math.floor(u / n),
          q = u - i * n,
          w = YOU[i % YOU.length];
        s.ground(K);
        for (let k = 0; k < 12; k++) {
          const g = Math.max(0, Math.cos((k / 12 - u / 12) * Math.PI * 2)) ** 3;
          s.lit(V.mark(k, cx, cy, R, 0.235, 0.082), { l: [0, cy + R, 0, cy - R], a: 0.3 + 0.7 * g });
        }
        s.flush();
        const a = 1 - seg(q, n - 0.35, n - 0.05),
          b = R * 1.36;
        if (a > 0) {
          s.group(
            null,
            () => V.wordIn(s, w, [cx - b / 2, cy - R * 0.36, b, R * 0.72], seg(q, 0.1, 1.3), { c: W0, center: 1 }),
            a
          );
          s.flush();
        }
        if (V.onto) V.onto._fps = q < 1.4 || q > n - 0.5 ? 60 : 30;
      }
    });

    /* ---- a sheaf of postcards: the pointer leafs through it ---- */
    const fan = box => {
      const c = $('canvas', box),
        H = { on: false, to: 0 };
      const set = () => {
        if (c._o) c._o.hand = H;
        else setTimeout(set, 200);
      };
      set();
      pointer(
        box,
        (x, y, b) => {
          H.on = true;
          H.to = clamp((x / b.width - 0.06) / 0.88) * 35;
        },
        () => {
          H.on = false;
        }
      );
    };

    /* ==== what the pages do with it ==== */
    const was = { ...PAGE },
      /* the strap of a bag carries the name of its discipline: on German pages in German (FILM is the same word) */
      bagOf = (V.bagOf = d => d + (d === 'film' ? '' : two('', '-de'))),
      bagRow = (V.bagRow = ids =>
        (F.shop.some(q => q.id === 'bag') ? ids : [])
          .map(
            d =>
              `<a href="${to('shop')}?bag-${d}" class="bag"><img src="${HERE}img/bag/${bagOf(d)}.webp" width="720" height="1100" alt="${two('Black bag', 'Schwarze Tasche')}, ${T(F.disciplines[d].name)}" loading="lazy" decoding="async"></a>`
          )
          .join(''));
    PAGE.home = () => {
      was.home();
      const q = left(),
        c = $('.moon1');
      if (c) {
        if (q.n <= 0) c.remove();
        else
          $('canvas', c).setAttribute(
            'aria-label',
            q.days
              ? two(`${q.n} day${q.n > 1 ? 's' : ''} to the first edition`, `Noch ${q.n} Tag${q.n > 1 ? 'e' : ''} bis zur ersten Ausgabe`)
              : two(`${q.n} month${q.n > 1 ? 's' : ''} to the first edition`, `Noch ${q.n} Monat${q.n > 1 ? 'e' : ''} bis zur ersten Ausgabe`)
          );
      }
    };
    const pro = PAGE.programme;
    PAGE.programme = () => {
      pro();
      if (F.examples) $('.bar2 .hint').textContent = X.hint();
      const views = $('.views'),
        box = $('.days'),
        week = $('.week'),
        cards = $('.cards');
      let day = F.days.includes(today) ? today : F.days[0],
        only = '';
      const fill = () => {
        const q = all.filter(x => x.day === day && (!only || x.e.d === only));
        $('.deck', cards).innerHTML =
          q.map(card).join('') ||
          `<p class="none say">${two('Nothing in this discipline on this day.', 'An diesem Tag gibt es in dieser Sparte nichts.')}</p>`;
        if (X.isReady()) V.mount($('.deck', cards));
      };
      V.week(week);
      cards.innerHTML = `<div class="tabs" role="group" aria-label="${two('Day', 'Tag')}">${F.days.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === day}"><span>${wday(d).slice(0, DE ? 2 : 3)}</span><b>${+d.slice(8)}</b></button>`).join('')}</div><div class="deck"></div>`;
      const show = v => {
        box.hidden = v !== 'list';
        week.hidden = v !== 'week';
        cards.hidden = v !== 'cards';
        $$('button', views).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
        if (v === 'cards') fill();
        try {
          localStorage.setItem('view', v);
        } catch (e) {}
      };
      views.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (b) show(b.dataset.v);
      });
      cards.addEventListener('click', e => {
        const b = e.target.closest('.tabs button');
        if (!b) return;
        day = b.dataset.day;
        $$('.tabs button', cards).forEach(q => q.setAttribute('aria-pressed', q === b));
        fill();
      });
      week.addEventListener('click', e => {
        if (e.target.closest('h3 a')) show('list');
      });
      $('.sift').addEventListener('click', () => {
        only = $('.sift [aria-pressed=true]').dataset.d || '';
        $$('.blk', week).forEach(b => b.classList.toggle('dim', !!only && b.dataset.d !== only));
        if (!cards.hidden) fill();
      });
      let v = X.opt('view');
      try {
        v ||= localStorage.getItem('view');
      } catch (e) {}
      show(['list', 'week', 'cards'].includes(v) ? v : 'week');
      if (slug) $('.sift').dispatchEvent(new Event('click'));
    };
    const ev0 = PAGE.event;
    PAGE.event = () => {
      ev0();
      const e = F.events.find(q => q.id === slug) || F.events[9] || F.events[0],
        i = F.events.indexOf(e),
        box = $('.sheet1');
      box.innerHTML =
        i < 12
          ? cv('event.' + i, null, '', `${two('The poster', 'Das Plakat')}: ${two(e.name)}`)
          : cv('poster.' + e.d, null, '', two(e.name));
      const w = $('.way1'),
        day = F.days.filter(d => e.on.includes(+d.slice(8))),
        on = day.includes(X.asked) ? X.asked : day.find(d => d >= today) || day.at(-1),
        A = F.artists[X.actOf(e, on)],
        pl = $('.players');
      if (A?.players) {
        $('h2', pl).textContent = two(A.name);
        V.play($('.play', pl), players(A));
      } else pl.remove();
      if (POINT[e.place]) {
        air($('.air'), Object.keys(POINT), e.place);
        $('.cap', w).innerHTML =
          `<span>${T(e.note)}</span><a class="link" href="${to('place', e.place)}">${T(F.places[e.place].name)}</a>`;
      } else {
        $('.air', w).outerHTML = pic(F.places[e.place].pic, two(F.places[e.place].lead), '100vw', '', V.files);
        $('.cap', w).innerHTML =
          `<span>${T(e.note)}</span><a class="link" href="${to('place', e.place)}">${T(F.places[e.place].name)}</a>`;
      }
    };
    const di0 = PAGE.discipline;
    PAGE.discipline = () => {
      di0();
      const d = F.disciplines[slug] ? slug : X.IDS[0];
      $('.sheet1').innerHTML = cv(
        'poster.' + d,
        null,
        '',
        `${two('The poster', 'Das Plakat')}: ${two(F.disciplines[d].name)}`
      );
      if (d === 'music') {
        const l = all.filter(x => x.e.d === d),
          box = $('.rows'),
          ul = document.createElement('ul');
        ul.className = 'play';
        box.replaceWith(ul);
        V.play(
          ul,
          l.map(x => ({
            b: x.e.acts?.[x.day] ? two(F.artists[x.e.acts[x.day]].name) : two(x.e.name),
            s: `${wday(x.day)} ${dnum(x.day)}, ${x.e.from}`,
            href: to('event', x.e.id, x.day),
            buy: x.e.free || gone(x) ? '' : to('tickets', x.e.id, x.day, 'reserve')
          }))
        );
      }
      if (!F.shop.some(q => q.id === 'bag')) $('.bag1').remove();
      else $('.bag1').innerHTML =
        `<a href="${to('shop')}?bag-${d}"><img src="${HERE}img/bag/${bagOf(d)}.webp" width="720" height="1100" alt="${two('Black bag', 'Schwarze Tasche')}, ${T(F.disciplines[d].name)}" loading="lazy" decoding="async"></a>`;
    };
    PAGE.visit = () => {
      siteList($('.sites'), X.spots(['4', '2', '7', '13', '110']));
      air($('.air'), null, '');
    };
    const pl0 = PAGE.place;
    PAGE.place = () => {
      pl0();
      const id = F.places[slug] ? slug : X.spots(['4'])[0],
        box = $('.air'),
        q = all.find(x => x.e.place === id);
      $('.duo .room').innerHTML = cv('site.room', { i: q ? lightOf(q.e.h) : 3 });
      siteList(
        $('.sites'),
        X.spots(['4', '2', '7', '13', '110', 'tower', 'court', 'river'])
          .filter(q => q !== id)
          .slice(0, 6)
      );
      air(box, null, POINT[id] ? id : '');
    };
    const sp0 = PAGE.space;
    PAGE.space = () => {
      sp0();
      const id = F.spaces[slug] ? slug : Object.keys(F.spaces)[0];
      $('.duo .room').innerHTML = cv('site.room', { i: ROOM[id] ?? 2 });
    };
    PAGE.spaces = () => {
      const E = Object.entries(F.spaces),
        box = $('.rooms1');
      $('.names', box).innerHTML = E.map(
        ([k, s]) => `<li><a href="${to('space', k)}"><b>${T(s.name)}</b></a></li>`
      ).join('');
      $('.frame', box).innerHTML = E.map(([k, s]) => pic(s.pic, two(s.lead), '(max-width:860px) 100vw,66vw')).join('');
      X.turns(box);
      siteList($('.sites'), X.spots(['4', '2', '7', '14', '110', 'court'], true));
      air($('.air'), X.spots(['4', '2', '7', '110', 'court'], true), '');
    };
    /* the Park opens under its tower: the sky of this hour, the hands at the time it is. After dark it keeps the last light behind the tower */
    /* where a written line really ends */
    const endOf = e => {
      const r = document.createRange(),
        w = document.createTreeWalker(e, 4);
      let n,
        m = 0;
      while ((n = w.nextNode())) {
        r.selectNodeContents(n);
        m = Math.max(m, r.getBoundingClientRect().right);
      }
      return m;
    };
    V.piece('site.tower', {
      fluid: true,
      w: 1440,
      h: 684,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          c1 = V.onto,
          H1 = s.h,
          H = Math.min(H1, c1 && c1.parentNode ? (c1._h0 ||= c1.parentNode.offsetHeight || H1) : H1),
          q = X.hour(),
          el = calm ? 9 : now() - (this.t0 ||= now()),
          h = calm ? q : V.lerp(q - 3.2, q, io(seg(el, 0.1, 2.8))),
          hh0 = V.wrap(h, 24),
          sky = hh0 > 21.25 || hh0 < 4.9 ? 21.25 : X.nightSky(hh0),
          tt = c1 && c1.parentNode ? c1.parentNode.querySelector('.title') : null,
          /* where the name needs the width, the tower stands above it */ small =
            W < 720 ||
            (!!tt && [...tt.children].some(e => endOf(e) > W - X.mar(W) - Math.min(H * 1.01, W * 0.553) * 0.5 - 18)),
          low = tt
            ? Math.round(
                tt.getBoundingClientRect().bottom -
                  c1.parentNode.getBoundingClientRect().top -
                  (W < 720 ? Math.min(W * 0.2, 96) : tt.offsetHeight) -
                  26
              )
            : H * 0.74,
          base = small ? low : H + (H1 - H) * 0.46,
          hh = small ? base - X.HEAD() - 14 : Math.min(H * 1.01, W * 0.553, base - X.HEAD() - 10),
          w = (hh * 700) / 1225,
          x = W - X.mar(W) - w * 0.93,
          up = (1 - io(seg(el, 0.1, 1.5))) * hh * 0.5;
        V.glows(s, [{ box: [0, 0, W, H], see: [0, 0, W, H1], l: V.skyLight(sky, 0, 1), t: 0 }], {
          foot: [H * 0.97, H1, 'white'],
          bow: -W * 0.012
        });
        s.sk = { h: sky, y0: 0, y1: H };
        {
          const g0 = small ? 15 : V.clamp(H * 0.06, 24, 56),
            day = V.clamp((V.hex2lab(V.skyHex(sky, 0.5))[0] - 0.2) / 0.55),
            a = x + (w * 57) / 700,
            b = x + (w * 651) / 700,
            dx = -g0 * 3.2,
            kk = io(seg(el, 1.1, 1.9));
          if (kk > 0) {
            s.raw(
              [a + dx - 30, base - 8, b + 30, base + g0 + 6],
              g => {
                const l = g.createLinearGradient(0, base, 0, base + g0),
                  c = (q, v) => `rgba(${q},${v * kk})`;
                l.addColorStop(0, c('61,53,128', 0.44 * day + 0.2));
                l.addColorStop(0.35, c('142,127,253', 0.26 * day + 0.1));
                l.addColorStop(1, 'rgba(142,127,253,0)');
                g.fillStyle = l;
                for (const e of [0, 2.5, 5]) {
                  g.globalAlpha = 0.42;
                  g.beginPath();
                  g.moveTo(a + e * 0.3, base - 1);
                  g.lineTo(b - e * 0.3, base - 1);
                  g.lineTo(b + dx + e, base + g0);
                  g.lineTo(a + dx - e, base + g0);
                  g.fill();
                }
                g.globalAlpha = 1;
              },
              V.sig(a, b, base, g0, day, kk)
            );
            s.flush();
          }
        }
        if (V.towerSky(s, sky, x, base + up, hh, { clock: 0 })) {
          const k = hh / 1225,
            dark = V.clamp(1 - (V.hex2lab(V.skyHex(sky, 0.5))[0] - 0.2) / 0.55);
          V.clockFace(s, x + 335.8 * k, base + up - hh + 530 * k, k, V.wrap(h, 24), dark);
          s.flush();
        }
        X.skyHead(sky, H);
        if (V.onto) V.onto._fps = el < 3.2 ? 60 : 2;
      }
    });
    PAGE.park = () => {};
    const ar0 = PAGE.artists;
    PAGE.artists = () => {
      ar0();
      const a = F.artists[slug],
        pl = $('.players');
      if (!pl) return;
      if (a?.players && V.strung) {
        pl.innerHTML = '<div class="str2"><canvas aria-hidden="true"></canvas><ul></ul></div>';
        V.strung(pl.firstChild, a);
      } else pl.remove();
    };

    /* ---- looking for something: every event, exhibition, place and page ---- */
    const finder = () => {
      const d = document.createElement('dialog');
      d.className = 'finder';
      /* the first press on Escape closes: Chrome would only empty the field */ d.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
          e.preventDefault();
          d.dispatchEvent(new Event('cancel', { cancelable: true })) && d.close();
        }
      });
      d.setAttribute('aria-label', two('Search', 'Suche'));
      const G = two([
        [
          [
            'Tickets',
            'tickets',
            'price prices cost pay payment buy apple google wallet paypal card pass reduced free gift present voucher children'
          ],
          ['Students and schools', 'students', 'discount half price reduced university academy class teacher pupil'],
          ['Badge', 'badge', 'wallet crew volunteer help name'],
          ['Shop', 'shop', 'bag poster postcard pin programme merchandise order'],
          [
            'Visit',
            'visit',
            'address directions route map train bicycle car parking elbe river berlin hamburg wittenberge stay sleep hotel'
          ],
          ['Take part, open call', 'part', 'apply application artist musician band idea join hall'],
          ['Rent a space', 'spaces', 'hire hall studio location shoot film event party workshop'],
          ['The Park, its story', 'park', 'history factory singer veritas sewing machine tower industry'],
          ['Press', 'press', 'download logo picture photo media journalist contact'],
          ['Artists', 'artists', 'band choir group who plays'],
          ['Exhibitions', 'exhibitions', 'photography pictures opening hours'],
          ['Programme', 'programme', 'calendar week dates day today']
        ],
        [
          [
            'Tickets',
            'tickets',
            'preis preise kosten eintritt zahlen bezahlen kaufen apple google wallet paypal karte pass ermäßigt frei geschenk gutschein kinder'
          ],
          [
            'Studierende und Schulen',
            'students',
            'rabatt ermäßigung halber preis universität hochschule klasse lehrerin lehrer schüler ausbildung'
          ],
          ['Ausweis', 'badge', 'wallet crew helfen ehrenamt name'],
          ['Shop', 'shop', 'tasche plakat postkarte anstecker programm bestellen'],
          [
            'Besuch',
            'visit',
            'adresse anfahrt route karte zug bahn fahrrad auto parken elbe fluss berlin hamburg wittenberge übernachten hotel'
          ],
          ['Mitmachen, Open Call', 'part', 'bewerben bewerbung künstlerin künstler musik band idee halle'],
          ['Räume mieten', 'spaces', 'mieten halle atelier studio location dreh film veranstaltung feier werkstatt'],
          ['Der Park und seine Geschichte', 'park', 'geschichte fabrik singer veritas nähmaschine turm industrie'],
          ['Presse', 'press', 'download logo bild foto medien kontakt'],
          ['Mitwirkende', 'artists', 'band chor gruppe wer spielt'],
          ['Ausstellungen', 'exhibitions', 'fotografie bilder öffnungszeiten'],
          ['Programm', 'programme', 'kalender woche termine tag heute']
        ]
      ]);
      const N = s =>
          s
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, ''),
        I = [
          ...F.events.map(e => {
            const q = all.find(x => x.e === e && !X.past(x)) || all.find(x => x.e === e);
            return {
              t: two(e.name),
              s: `${date(q.day)}, ${e.from}`,
              u: to('event', e.id, q.day),
              k: [two(e.lead), two(F.disciplines[e.d].name), pname(e.place), two(e.text[0])].join(' ')
            };
          }),
          ...F.exhibitions.map(x => ({
            t: two(x.name),
            s: two('Exhibition', 'Ausstellung'),
            u: to('exhibition', x.id),
            k: two(x.lead) + ' ' + two(F.disciplines[x.d].name)
          })),
          ...Object.entries(F.disciplines).map(([k, q]) => ({
            t: two(q.name),
            s: two('Discipline', 'Sparte'),
            u: to('discipline', k),
            k: two(q.lead)
          })),
          ...Object.entries(F.places).map(([k, p]) => ({
            t: two(p.name),
            s: two(p.what),
            u: to('place', k),
            k: two(p.lead)
          })),
          ...Object.entries(F.spaces).map(([k, p]) => ({
            t: two(p.name),
            s: two('To rent', 'Zu mieten'),
            u: to('space', k),
            k: two(p.lead) + ' ' + two(p.uses)
          })),
          ...G.map(([t, k, w]) => ({ t, s: two('Page', 'Seite'), u: to(k), k: w })),
          /* the pages that were added in the back office */
          ...(F.more || []).map(p => ({ t: two(p.name), s: two('Page', 'Seite'), u: X.HERE + two(p.to), k: two(p.about) }))
        ].map(q => ({ ...q, a: N(q.t), b: N(q.k) }));
      d.innerHTML = `<div class="bar"><label class="vh" for="q1">${two('Search', 'Suche')}</label><input id="q1" type="search" autocomplete="off" enterkeyhint="search" placeholder="${two('Search', 'Suche')}"><button type="button">${two('Close', 'Schließen')}</button></div><ul></ul>`;
      document.body.append(d);
      const f = $('input', d),
        l = $('ul', d),
        fill = () => {
          const v = N(f.value.trim()),
            r = !v
              ? G.slice(0, 6).map(([t, k]) => ({ t, s: '', u: to(k) }))
              : I.map(q => ({
                  q,
                  w: q.a.startsWith(v) ? 3 : q.a.includes(v) ? 2 : v.length > 2 && q.b.includes(v) ? 1 : 0
                }))
                  .filter(x => x.w)
                  .sort((a, b) => b.w - a.w)
                  .slice(0, 8)
                  .map(x => x.q);
          l.innerHTML =
            r.map(q => `<li><a href="${q.u}"><b>${esc(q.t)}</b><span>${esc(q.s)}</span></a></li>`).join('') ||
            `<li class="no">${two('Nothing found. Try a day, a building or a discipline.', 'Nichts gefunden. Versuchen Sie es mit einem Tag, einem Gebäude oder einer Sparte.')}</li>`;
        };
      f.addEventListener('input', fill);
      f.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const a = $('a', l);
          if (a) V.visit(a.href);
        }
      });
      $('button', d).onclick = () => d.close();
      d.addEventListener('click', e => {
        if (e.target === d) d.close();
      });
      return () => {
        d.showModal();
        f.value = '';
        fill();
        f.focus();
      };
    };
    let findIt = null;
    $$('.find').forEach(b =>
      b.addEventListener('click', () => {
        (findIt ||= finder())();
        const s = $('.sheet');
        if (s && s.open) setTimeout(() => V.menu.shut(true), 460);
      })
    );
  }
);
;window.VACV&&VACV('282236',document.currentScript);
