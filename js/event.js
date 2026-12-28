/* One event. The page opens in the light of its hour, with what one would say there, written by hand, and under it everything one has to know: its name, when and where it is, what it costs.
   The light opens out of the one that was seen last, as if the day went on to this hour. It follows the hand a little, goes on under the window and comes to rest in the white of the page.
   Who plays stands on strings: the lines of the list are fastened at both ends, and whoever crosses one plucks it. */
VAC.part(
  'event',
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
      { clamp, lerp, seg } = V,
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
        HEAD,
        all,
        today,
        pname,
        date,
        wday,
        PAGE,
        HERE,
        hint,
        slug,
        asked,
        until,
        actOf
      } = X,
      io = X.smooth,
      { FX, FY, since, cost } = SC,
      TAU = Math.PI * 2;

    /* ==== the opening ==== */
    /* NIGHT: where the name stands in white, the light goes down into the night before it. DUSK: under the words of the menu it is a little darker */
    const NIGHT = { 7: [0.58, 0.87], 8: [0.56, 0.86] },
      DUSK = { 6: 1, 8: 1, 10: 1 },
      HAND = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, at: 0 };
    const still = () =>
      Math.abs(HAND.tx - HAND.x) + Math.abs(HAND.ty - HAND.y) + Math.abs(HAND.vx) + Math.abs(HAND.vy) < 0.002;
    /* the light follows the hand like something heavy that hangs in the air */
    const swing = () => {
      const n = now();
      let d = Math.min(0.12, n - (HAND.at || n));
      HAND.at = n;
      for (; d > 1e-4; d -= 0.006) {
        const q = Math.min(d, 0.006);
        HAND.vx += ((HAND.tx - HAND.x) * 26 - HAND.vx * 9.4) * q;
        HAND.vy += ((HAND.ty - HAND.y) * 26 - HAND.vy * 9.4) * q;
        HAND.x += HAND.vx * q;
        HAND.y += HAND.vy * q;
      }
    };
    /* the measures of the opening, taken once for every size of the window: where the light stands, where the word stands, and the ink that can be read there */
    const plan = (c, sec, l, o, W) => {
      const a = sec.getBoundingClientRect(),
        t = $('.title', sec).getBoundingClientRect(),
        f = $('.fact1', sec),
        h0 = sec.clientHeight,
        h1 = h0 - f.offsetHeight,
        m = mar(W),
        s = phone.matches,
        bar = HEAD(),
        top = t.top - a.top,
        free = top - bar - (s ? 14 : 22),
        low = o.l === 9;
      const hh = s
          ? Math.min(low ? 104 : 120, free * 0.72)
          : Math.min(low ? clamp(W * 0.104, 92, 190) : clamp(W * 0.13, 110, 250), free * (low ? 0.62 : 0.7)),
        wd = s ? W * (o.l === 7 || o.l === 10 ? 0.56 : o.l === 8 ? 0.54 : 0.68) : W * 0.41,
        y = low ? bar + 4 : bar + (free - hh) * (s ? (o.l === 8 ? 0.05 : 0.34) : 0.46),
        word = [m, y, s ? Math.min(wd, 300) : wd, hh],
        as = W / h1;
      const ink =
          l.ink ||
          V.inkUnder(
            { l },
            as,
            [m / W, top / h1],
            [1 - m / W, (h0 - parseFloat(getComputedStyle($('.ft1', sec)).bottom)) / h1]
          ).c,
        say =
          l.say ||
          V.inkUnder({ l }, as, [m / W + 0.02, y / h1 + 0.03], [(m + word[2] * 0.86) / W, (y + hh) / h1 - 0.03]).c,
        head = l.ink || (low ? W0 : V.inkUnder({ l }, as, [0, 0], [1, bar / h1]).c),
        R = X.root.style;
      sec.style.setProperty('--on', ink);
      sec.style.setProperty('--off', ink === K ? W0 : K);
      R.setProperty('--sky', head);
      R.setProperty('--sky-off', head === K ? '#fff' : '#000');
      sec.dataset.then = head === K ? 'white' : 'black';
      X.topIs(DUSK[o.l] ? K : V.sample(l.r, clamp(l.f(2)(0.5, 0.012, as))));
      X.under();
      return { h0, h1, word, say };
    };
    V.piece('site.event', {
      fluid: true,
      w: 1600,
      h: 1100,
      dur: 3600,
      live: true,
      still: 3,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          sec = c && c.closest('.open');
        if (!sec) return;
        const small = W < 720,
          l = V.hourLamp(o.l, small),
          key = W + 'x' + H;
        if (c._pk !== key) {
          c._pk = key;
          c._pl = plan(c, sec, l, o, W);
        }
        const { h0, h1, word, say } = c._pl,
          bar = HEAD();
        const u = calm || V.cold ? 9 : since(),
          k = io(seg(u, 0.04, 1.3)),
          old = V.hourLamp(o.p, small),
          T1 = t * 0.8 + 2;
        if (!calm) swing();
        const box = [HAND.x * W * 0.06, HAND.y * h1 * 0.06, W, h1],
          see = [0, 0, W, H];
        /* how much of the evening has come already */
        const part = (q, a, b) => lerp(q[o.p] ? a : b, q[o.l] ? a : b, k),
          night = NIGHT[k < 0.5 ? o.p : o.l] || NIGHT[o.l] || NIGHT[o.p],
          dusk = part(DUSK, 1, 0),
          dim = night && [h1 * night[0], h1 * night[1], part(NIGHT, 1, 0)];
        V.glows(
          s,
          [
            k < 1
              ? {
                  box,
                  see,
                  l: old,
                  t: T1,
                  next: { l, t: T1, box, at: [FX[o.l] * W, FY[o.l] * h1], k, soft: 0.62, flare: 0.14 }
                }
              : { box, see, l, t: T1 }
          ],
          {
            top: dusk > 0.01 ? [-bar * 1.5 - (1 - dusk) * bar * 2, bar * 2.1 - (1 - dusk) * bar * 2.2, 'black'] : null,
            dim,
            foot: [h0 - (small ? 4 : 12), H - 3, 'white'],
            bow: W * 0.022
          }
        );
        const str = V.WORDS[o.i].w,
          b = V.inkBox(str, word[2], word[3]) || [0, 0, word[2], word[3]],
          z = Math.min(word[2] / (b[2] - b[0]), word[3] / (b[3] - b[1]));
        if (word[3] > 34) {
          s.group([z, 0, 0, z, word[0] - b[0] * z, word[1] + (word[3] - (b[3] - b[1]) * z) / 2 - b[1] * z], () =>
            V.wordIn(s, str, [0, 0, word[2], word[3]], seg(u, 0.6, 2.4), { c: say })
          );
          s.flush();
        }
        c._fps = u < 2.6 || !still() ? 60 : 30;
      }
    });
    const handOn = sec => {
      if (calm || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      const c = $('canvas.sky', sec),
        go = (x, y) => {
          HAND.tx = x;
          HAND.ty = y;
          HAND.at ||= now();
          if (still()) HAND.at = now();
          c._fps = 60;
        };
      sec.addEventListener(
        'pointermove',
        e => {
          if (e.pointerType !== 'mouse' || V.rolls()) return;
          const r = sec.getBoundingClientRect();
          go((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
        },
        { passive: true }
      );
      sec.addEventListener('pointerleave', () => go(0, 0));
    };

    /* ==== who plays ==== */
    /* a string swings in six ways at once: the whole of it, its halves, its thirds. Every way is worked out exactly, so it stays quiet however long a picture takes */
    const N = 6,
      STEPS = 96,
      SHAPE = Array.from({ length: N }, (_, n) =>
        Float32Array.from({ length: STEPS + 1 }, (_, i) => Math.sin(((n + 1) * Math.PI * i) / STEPS))
      );
    const strings = box => {
      const c = $('canvas', box),
        li = $$('li', box),
        g = c.getContext('2d'),
        A = li.map((e, i) => ({
          q: new Float32Array(N),
          v: new Float32Array(N),
          f: 3.1 + i * 0.42,
          p: 0.5,
          y: 0,
          b: $('b', e),
          s: $('span', e),
          on: false
        }));
      let W = 0,
        H = 0,
        D = 1,
        m = 0,
        raf = 0,
        last = 0,
        my = -1,
        rule = box.closest('.black') ? '#4a4560' : '#cdc9da';
      const size = () => {
        const r = box.getBoundingClientRect();
        W = r.width;
        H = r.height;
        m = mar(W);
        D = Math.min(2, devicePixelRatio || 1);
        c.width = Math.round(W * D);
        c.height = Math.round((H + 40) * D);
        li.forEach((e, i) => {
          const q = e.getBoundingClientRect();
          A[i].y = Math.round(q.bottom - r.top) - 0.5;
          A[i].x0 = (A[i].b.offsetLeft + A[i].b.offsetWidth * 0.5 - m) / (W - 2 * m);
          A[i].x1 = (A[i].s.offsetLeft + A[i].s.offsetWidth * 0.5 - m) / (W - 2 * m);
        });
        paint();
      };
      const at = (a, x) => {
        let y = 0;
        for (let n = 0; n < N; n++) y += a.q[n] * Math.sin((n + 1) * Math.PI * clamp(x));
        return y;
      };
      const paint = () => {
        g.setTransform(D, 0, 0, D, 0, 0);
        g.clearRect(0, 0, W, H + 40);
        const w = W - 2 * m;
        for (const a of A) {
          let e = 0;
          for (let n = 0; n < N; n++) e += a.q[n] ** 2 + (a.v[n] / (TAU * a.f * (n + 1))) ** 2;
          e = clamp(Math.sqrt(e) / 9);
          g.beginPath();
          if (e < 0.004) {
            g.moveTo(m, a.y);
            g.lineTo(W - m, a.y);
          } else
            for (let i = 0; i <= STEPS; i++) {
              let y = 0;
              for (let n = 0; n < N; n++) y += a.q[n] * SHAPE[n][i];
              i ? g.lineTo(m + (w * i) / STEPS, a.y + y) : g.moveTo(m, a.y);
            }
          g.lineWidth = 1;
          g.strokeStyle = rule;
          g.stroke();
          if (e >= 0.004) {
            const x = g.createLinearGradient(m, 0, W - m, 0),
              p = clamp(a.p, 0.08, 0.92);
            x.addColorStop(0, '#8e7ffd');
            x.addColorStop(p * 0.55, '#c0b6fc');
            x.addColorStop(p, '#ff6633');
            x.addColorStop(p + (1 - p) * 0.45, '#ffb295');
            x.addColorStop(1, '#8e7ffd');
            g.strokeStyle = x;
            g.globalAlpha = clamp(e * 5);
            g.lineWidth = 1 + 4.2 * Math.sqrt(e);
            g.stroke();
            g.globalAlpha = 1;
          }
          /* what stands on the string goes with it */
          const go = e >= 0.004;
          if (go || a.on) {
            a.on = go;
            a.b.style.transform = go ? `translateY(${(at(a, a.x0) * 0.7).toFixed(2)}px)` : '';
            a.s.style.transform = go ? `translateY(${(at(a, a.x1) * 0.7).toFixed(2)}px)` : '';
          }
        }
      };
      const step = n => {
        raf = 0;
        const d = clamp((n - last) / 1000, 0, 0.12);
        last = n;
        let live = false;
        for (const a of A)
          for (let i = 0; i < N; i++) {
            const w = TAU * a.f * (i + 1),
              k = 1.15 + 0.75 * i,
              e = Math.exp(-k * d),
              co = Math.cos(w * d),
              si = Math.sin(w * d),
              q = a.q[i],
              v = a.v[i];
            a.q[i] = e * (q * co + (v / w) * si);
            a.v[i] = e * (v * co - q * w * si);
            if (Math.abs(a.q[i]) + Math.abs(a.v[i]) / w > 0.03) live = true;
            else a.q[i] = a.v[i] = 0;
          }
        paint();
        if (live) raf = requestAnimationFrame(step);
        else V.lift(c, false), V.lift(box, false);
      };
      const pluck = (i, p, a) => {
        const s = A[i];
        if (!s || calm) return;
        s.p = p;
        for (let n = 0; n < N; n++)
          s.v[n] += a * TAU * s.f * Math.sin((n + 1) * Math.PI * clamp(p, 0.04, 0.96)) * Math.pow(n + 1, -0.35);
        if (!raf) {
          V.lift(c);
          V.lift(box);
          last = performance.now();
          raf = requestAnimationFrame(step);
        }
      };
      box.addEventListener(
        'pointermove',
        e => {
          if (e.pointerType !== 'mouse') return;
          const r = c.getBoundingClientRect(),
            y = e.clientY - r.top,
            p = (e.clientX - r.left - m) / (W - 2 * m);
          if (my >= 0)
            A.forEach((a, i) => {
              if ((my - a.y) * (y - a.y) <= 0 && my !== y)
                pluck(i, p, clamp(3 + Math.abs(y - my) * 0.34, 3, 11) * (y > my ? 1 : -1));
            });
          my = y;
        },
        { passive: true }
      );
      box.addEventListener('pointerleave', () => {
        my = -1;
      });
      box.addEventListener(
        'pointerdown',
        e => {
          const q = e.target.closest('li'),
            r = c.getBoundingClientRect();
          if (q) pluck(li.indexOf(q), (e.clientX - r.left - m) / (W - 2 * m), 9);
        },
        { passive: true }
      );
      LIFE.after(V.fontsIn([['400 40px VAC', 'AZ']]), () => {
        size();
        new ResizeObserver(size).observe(box);
      });
      const eye = new IntersectionObserver(
        q => {
          if (!q[0].isIntersecting) return;
          eye.disconnect();
          A.forEach((a, i) => setTimeout(() => pluck(i, 0.22, 8), 260 + i * 105));
        },
        { threshold: 0.45 }
      );
      eye.observe(box);
      return { pluck, A };
    };
    V.strung = (box, a) => {
      $('ul', box).innerHTML = a.players
        .map(
          ([name, what, more]) =>
            `<li><b>${T(name || what)}</b><span>${name ? T(what) : more ? T(more) : ''}</span></li>`
        )
        .join('');
      return strings(box);
    };

    /* ==== the page ==== */
    const LAST = 'light'; /* the light that was seen last, for as long as the window is open */
    const photo = (n, alt) => {
      const night = n === 'power-night',
        [w, h] = night ? [1800, 1201] : F.pictures[n] || [1600, 1067],
        s = night ? 1000 : 800,
        f = `${HERE}img/${n}`;
      return `<img src="${f}-${s}.webp" srcset="${night ? V.widths(f, 1000, 1800) : V.widths(f)}" sizes="(max-width:860px) 100vw,58vw" width="${w}" height="${h}" style="aspect-ratio:${w}/${h};object-fit:cover" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    };
    PAGE.event = () => {
      const e = F.events.find(q => q.id === slug) || F.events[9] || F.events[0],
        D = F.days.filter(d => e.on.includes(+d.slice(8))),
        day = D.includes(asked) ? asked : D.find(d => d >= today) || D.at(-1),
        q = { e, day },
        by = actOf(e, day),
        A = by && F.artists[by],
        own = e.acts && A,
        over = X.gone(q),
        p = F.places[e.place],
        l = V.lightOf(e.h),
        cap = v => v.replace(/^./, c => c.toUpperCase());
      X.head(two(e.name), `${two(own?.lead || e.lead)}. ${date(day)}, ${e.from}, ${pname(e.place)}.`);
      X.title(e);
      /* the opening */
      const top = $('.ev1'),
        buy = to('tickets', e.id, day, 'reserve'),
        named = `Ticket: ${T(e.name)}, ${date(day)}, ${e.from}`;
      let was = -1;
      try {
        was = +(sessionStorage.getItem(LAST) ?? -1);
        sessionStorage.setItem(LAST, l);
      } catch (x) {}
      if (!(was >= 0 && was < 12) || was === l) was = (l + 11) % 12;
      $('.sky', top).dataset.o = JSON.stringify({ l, p: was, i: V.sayOf(e) });
      const f = $('.fact1', top);
      $('time', f).textContent = e.from;
      $('time', f).dateTime = `${day}T${e.from}`;
      $('b', f).textContent = date(day);
      $('p span', f).textContent = `${own ? two(A.name) + ', ' : ''}${pname(e.place)}, ${until(e)}`;
      $('.by1', f).innerHTML = over
        ? `<span class="eu">${two('This one is over', 'Schon vorbei')}</span>`
        : e.free
          ? `<span class="eu">${cost(e)}</span><button type="button" class="btn" data-cal>${two('Add to calendar', 'In den Kalender')}</button>`
          : `<span class="eu">${cost(e)}</span><a class="btn" href="${buy}" aria-label="${named}">Ticket</a>`;
      if (!e.free && !over) {
        const t = $('.head .btn');
        t.textContent = 'Ticket';
        t.href = buy;
        t.setAttribute('aria-label', named);
      }
      handOn(top);
      /* what happens there */
      const w = $('.what2'),
        own1 = D.filter(d => d !== day && (F.preview || d >= today)),
        shots = Object.fromEntries(Object.values(F.places).flatMap(v => v.pics)),
        im = own?.pic || e.img || p.pic; /* an evening with its own artist shows their picture */
      $('.say', w).innerHTML = T(own?.lead || e.lead);
      $('.words1', w).innerHTML = (own ? [A.text, e.text[0]] : e.text).map(t => `<p>${T(t)}</p>`).join('');
      $('.ph2', w).classList.toggle('eve', im === 'power-night' && l < 11);
      $('.ph2', w).classList.toggle('late', im === 'power-night' && l === 11);
      $('.ph2', w).innerHTML = photo(im, two(own?.pic ? A.name : e.alt || shots[im] || p.what));
      const lang = /^(Music|Dance)$/.test(e.lang[0]) ? '' : T(e.lang);
      $('.facts', w).innerHTML = [
        [two('Doors open', 'Einlass'), e.doors],
        [two('Length', 'Dauer'), T(e.length)],
        [two('Language', 'Sprache'), lang],
        [two('Discipline', 'Sparte'), `<a href="${to('discipline', e.d)}">${T(F.disciplines[e.d].name)}</a>`],
        [two('With', 'Mit'), by && `<a href="${to('artists', by)}">${T(A.name)}</a>`],
        [
          two('Also on', 'Auch am'),
          own1
            .map(
              d =>
                `<a href="${to('event', e.id, d)}" aria-label="${date(d)}">${wday(d).slice(0, two(3, 2))}\u00a0${+d.slice(8)}</a>`
            )
            .join(', ')
        ]
      ]
        .filter(x => x[1])
        .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
        .join('');
      $('.hint', w).textContent = hint();
      $$('[data-cal]').forEach(b => {
        b.onclick = () => X.calendar(q);
      });
      $('[data-share]').onclick = v => X.share(v.currentTarget, `${two(e.name)}, ${date(day)}, ${e.from}`);
      /* who plays */
      const pl = $('.who2');
      if (own && A.players) {
        $('h2 b', pl).textContent = two(A.name);
        $('h2 span', pl).textContent = two(A.short);
        $('.hd3 .link', pl).href = to('artists', by);
        V.strung($('.str2', pl), A);
      } else pl.remove();
      /* where it is */
      const wh = $('.where2');
      $('h2 b', wh).textContent = two(p.n ? p.what : p.name);
      $('.say', wh).innerHTML = T(p.lead);
      $('.pl b', wh).innerHTML = T(e.note);
      $('.pl', wh).href = to('place', e.place);
      $('.pl span', wh).textContent = cap(
        `${p.n ? two(p.name) + ', ' : ''}${two('doors open at ', 'Einlass ab ')}${e.doors}${two('', ' Uhr')}`
      );
      V.air($('.air', wh), Object.keys(V.POINT), V.POINT[e.place] ? e.place : 'tower');
      /* the rest of the day */
      const sec = $('.rest2');
      if (all.some(x => x.day === day && x.e !== e))
        V.dayScene(sec, { day, skip: e, after: e.h, title: two(`Also on ${wday(day)}`, `Auch am ${wday(day)}`) });
      else sec.remove();
    };
  }
);
;window.VACV&&VACV('281922',document.currentScript);
