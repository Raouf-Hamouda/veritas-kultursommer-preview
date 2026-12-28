/* VERITAS Kultursommer: what the pages do, and the light on them.
   How light is drawn stands in light.js, what the pages show in data/festival.js. */
VAC.part(
  'site',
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
      DR = window.DRAWN,
      F = window.FESTIVAL,
      { S, clamp, lerp, seg, ease, wrap } = V,
      fig = V.fig,
      K = '#000000',
      W0 = '#ffffff';
    const root = document.documentElement,
      DE = root.lang === 'de',
      L = DE ? 1 : 0,
      HERE = V.HERE;
    V.LANG = root.lang;
    const $ = (q, e = document) => e.querySelector(q),
      $$ = (q, e = document) => [...e.querySelectorAll(q)],
      two = (a, b) => (b === undefined ? (Array.isArray(a) ? a[L] : a) : DE ? b : a);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
      T = a => esc(two(a));
    const calm = /[?&]calm=1/.test(location.search),
      now = () => performance.now() / 1000,
      io = x => {
        x = clamp(x);
        return x * x * x * (x * (x * 6 - 15) + 10);
      };
    if (calm) root.classList.add('calm');
    const narrow = matchMedia('(max-width:860px)'),
      phone = matchMedia('(max-width:719px)'),
      VW = () => root.clientWidth;
    const mar = W => clamp(W * 0.05, 22, 104),
      HEAD = () => (narrow.matches ? 64 : 76);
    let ready = false;
    const again = c => {
      if (ready && c) V.redraw(c);
    };

    /* ---- addresses: the same word in both languages leads to the same thing ---- */
    const PATH = {
      home: ['', 'de/'],
      programme: ['programme/', 'de/programm/'],
      event: ['event/', 'de/veranstaltung/'],
      exhibitions: ['exhibitions/', 'de/ausstellungen/'],
      exhibition: ['exhibition/', 'de/ausstellung/'],
      discipline: ['discipline/', 'de/sparte/'],
      artists: ['artists/', 'de/mitwirkende/'],
      tickets: ['tickets/', 'de/tickets/'],
      visit: ['visit/', 'de/besuch/'],
      part: ['take-part/', 'de/mitmachen/'],
      spaces: ['spaces/', 'de/raeume/'],
      space: ['space/', 'de/raum/'],
      place: ['place/', 'de/ort/'],
      park: ['park/', 'de/park/'],
      press: ['press/', 'de/presse/'],
      badge: ['badge/', 'de/ausweis/'],
      shop: ['shop/', 'de/shop/'],
      students: ['students/', 'de/studierende/']
    };
    const to = (kind, id, day, hash) =>
      HERE + PATH[kind][L] + (id ? '?' + id + (day ? '&' + day : '') : '') + (hash ? '#' + hash : '');
    const Q = location.search
        .slice(1)
        .split('&')
        .filter(Boolean)
        .map(q => {
          try {
            return decodeURIComponent(q);
          } catch (e) {
            return q;
          }
        }),
      opt = k => (Q.find(q => q.startsWith(k + '=')) || '').slice(k.length + 1),
      /* the name of a thing: letters, digits and - . Words like "constructor" are names of nothing here */
      slug = Q.find(q => /^[a-z0-9-]+$/i.test(q) && !/^\d{4}-/.test(q) && !(q in {})) || '',
      asked = Q.find(q => /^\d{4}-\d\d-\d\d$/.test(q));

    /* ---- days and hours, as the clock tower shows them ---- */
    const hm = t => {
        const [a, b] = t.split(':');
        return +a + b / 60;
      },
      WD = DE
        ? ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
        : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      MO = DE
        ? [
            'Januar',
            'Februar',
            'März',
            'April',
            'Mai',
            'Juni',
            'Juli',
            'August',
            'September',
            'Oktober',
            'November',
            'Dezember'
          ]
        : [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December'
          ];
    const dt = day => new Date(day + 'T12:00:00Z'),
      wday = day => WD[dt(day).getUTCDay()],
      dnum = day =>
        DE ? `${+day.slice(8)}. ${MO[+day.slice(5, 7) - 1]}` : `${+day.slice(8)} ${MO[+day.slice(5, 7) - 1]}`,
      date = day => (DE ? `${wday(day)}, ${dnum(day)}` : `${wday(day)} ${dnum(day)}`);
    const clock = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Berlin',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }),
      berlin = () => {
        const p = {};
        for (const q of clock.formatToParts(new Date())) p[q.type] = q.value;
        return { day: `${p.year}-${p.month}-${p.day}`, h: +p.hour + p.minute / 60 + p.second / 3600 };
      };
    let tick = -9,
      real = 0;
    const hour = () => {
      if (opt('at')) return +opt('at');
      if (now() - tick > 5) {
        tick = now();
        real = berlin().h;
      }
      return real;
    }; /* ?at=19.2 shows the page at another hour */
    /* the light goes by the real sun over Wittenberge: in December it is night at half past five, in June at half past ten. The programme goes by the clock. What comes back is the hour of a day in May that has the same light */
    const sunDay = () => {
      const d = new Date(),
        R1 = Math.PI / 180,
        { cos, sin, tan, acos } = Math,
        n =
          (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5,
        g = ((2 * Math.PI) / 365) * (n + 0.5),
        eq =
          229.18 * (0.000075 + 0.001868 * cos(g) - 0.032077 * sin(g) - 0.014615 * cos(2 * g) - 0.040849 * sin(2 * g)),
        dec =
          0.006918 -
          0.399912 * cos(g) +
          0.070257 * sin(g) -
          0.006758 * cos(2 * g) +
          0.000907 * sin(2 * g) -
          0.002697 * cos(3 * g) +
          0.00148 * sin(3 * g),
        la = 52.99 * R1,
        ha = acos(Math.max(-1, Math.min(1, cos(90.833 * R1) / (cos(la) * cos(dec)) - tan(la) * tan(dec)))) / R1,
        noon = 12 - (4 * 11.75 + eq) / 60,
        off = (((berlin().h - (d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600)) % 24) + 24) % 24,
        z = Math.round(off * 2) / 2;
      return [noon - ha / 15 + z, noon + ha / 15 + z];
    };
    let sunK = null;
    const sunHour = () => {
      const h = hour();
      if (opt('at')) return h;
      const [a, b] = (sunK ||= sunDay()),
        N = 24 - b + a;
      if (h >= a && h <= b) return 5 + ((h - a) / (b - a)) * 16.2;
      const t = (h < a ? h + 24 : h) - b,
        r = N - t,
        q = t < 1.6 ? 21.2 + t : r < 1.6 ? 29 - r : 22.8 + ((t - 1.6) / Math.max(0.1, N - 3.2)) * 4.6;
      return q % 24;
    };
    const today = F.preview || berlin().day;
    /* off: switched off in the back office. It stays in data/festival.js and is not shown */
    for (const list of ['events', 'exhibitions', 'shop']) F[list] = F[list].filter(x => !x.off);
    F.events.forEach(e => {
      e.h = hm(e.from);
      e.e = hm(e.to);
    });
    const all = F.days.flatMap(day =>
      F.events
        .filter(e => e.on.includes(+day.slice(8)))
        .sort((a, b) => a.h - b.h)
        .map(e => ({ e, day }))
    );
    /* past: by the clock. gone: what is no longer on offer. As long as the site is a preview, nothing of the week is over: the festival has not begun */
    const past = q => q.day < today || (q.day === today && q.e.e <= hour()),
      gone = q => !F.preview && past(q),
      ahead = () => {
        const l = all.filter(q => !past(q));
        return l.length ? l : all;
      },
      until = e => (e.to === '24:00' ? two('until midnight', 'bis Mitternacht') : two('until ', 'bis ') + e.to),
      actOf = (e, day) => e.acts?.[day] || e.by,
      pname = p => (F.places[p].what && F.places[p].n ? `${two(F.places[p].name)}` : two(F.places[p].name));
    /* a list of places as the pages know them, without the ones that are gone and with the ones that came later.
       rent: only what can be rented. New buildings with a number stand after the other numbers */
    const KNOWN = ['2', '4', '7', '13', '14', '110', 'tower', 'court', 'river'],
      spots = (list, rent) => {
        const later = Object.keys(F.places).filter(k => !KNOWN.includes(k) && (!rent || F.places[k].spaces?.length)),
          words = list.findIndex(k => !/^\d/.test(k)),
          at = words < 0 ? list.length : words,
          all = [...list.slice(0, at), ...later, ...list.slice(at)].filter(k => F.places[k]);
        return all.length ? all : Object.keys(F.places).slice(0, 1);
      };
    const night = h => h >= 21 || h < 5.2,
      nightSky = h => {
        h = wrap(h, 24.0001);
        return h < 22.1 ? h : h < 22.6 ? lerp(22.1, 23.45, io((h - 22.1) / 0.5)) : lerp(23.45, 23.98, (h - 22.6) / 1.4);
      };
    const ink = (h, q) => (V.hex2lab(V.skyHex(h, clamp(q)))[0] > 0.62 ? K : W0);

    /* ---- small parts of a page ---- */
    const sign = d => `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true"><path d="${DR.signs[d]}"/></svg>`;
    const deed = q =>
      q.e.free
        ? `<p class="do">${two('Free entry', 'Eintritt frei')}</p>`
        : gone(q)
          ? `<p class="do">${two('Over', 'Vorbei')}</p>`
          : `<a class="do btn" href="${to('tickets', q.e.id, q.day, 'reserve')}" aria-label="Ticket: ${T(q.e.name)}, ${date(q.day)}">Ticket</a>`;
    const nb = s => s.replace(/(\d\.?) (?=\p{L})/gu, '$1\u00a0'),
      sday = day => (narrow.matches ? wday(day).slice(0, DE ? 2 : 3) + (DE ? '. ' : ' ') + dnum(day) : date(day));
    const row = (q, o = {}) =>
      `<li class="row${gone(q) ? ' gone' : ''}" data-d="${q.e.d}" data-e="${q.e.id}" data-day="${q.day}"><a class="at" href="${to('event', q.e.id, q.day)}"><time datetime="${q.day}T${q.e.from}">${q.e.from}</time><span class="who"><b>${T(q.e.name)}</b><span>${q.e.acts?.[q.day] ? T(F.artists[q.e.acts[q.day]].name) + ', ' : ''}${esc(pname(q.e.place))}${o.date ? ', ' + nb(sday(q.day)) : ''}</span></span></a>${sign(q.e.d)}${deed(q)}</li>`;
    const SIZE = F.pictures; /* every photograph is shown whole: its own width and height */
    const pic = (n, alt, sizes = '100vw', kind = '', files = V.widths) =>
      `<span class="lamp ${kind}" style="aspect-ratio:${(SIZE[n] || [3, 2]).join('/')}"><img src="${HERE}img/${n}-800.webp" srcset="${files(`${HERE}img/${n}`)}" sizes="${sizes}" alt="${esc(alt || '')}" loading="lazy" decoding="async"><img class="lit" src="${HERE}img/${n}-soft-800.webp" srcset="${files(`${HERE}img/${n}-soft`)}" sizes="${sizes}" alt="" loading="lazy" decoding="async"></span>`;
    /* a photograph that fills an upright phone shows less than half of its width there. Such a phone takes the upright cut of it: the same points, without the sides that nobody sees. When the phone is turned, the whole photograph comes */
    const STANDS = matchMedia('(max-width:719px) and (max-aspect-ratio:7/10)'),
      cutOf = n => {
        const f = `${HERE}img/${n}`;
        return STANDS.matches ? { src: f + '-up.webp', set: '' } : { src: f + '.webp', set: V.widths(f) };
      },
      /* what stands in the tag. later: the file is named, and only taken up when it is wanted */
      upright = (n, later) => {
        const q = cutOf(n);
        return `data-up="${n}" ${later ? 'data-' : ''}src="${q.src}"${q.set ? ` ${later ? 'data-set' : 'srcset'}="${q.set}"` : ''}`;
      };
    STANDS.addEventListener(
      'change',
      () => {
        for (const m of $$('img[data-up]')) {
          const q = cutOf(m.dataset.up),
            down = !!m.dataset.src;
          m.dataset.src = q.src;
          if (q.set) m.dataset.set = q.set;
          else delete m.dataset.set;
          if (down) continue;
          m.removeAttribute('srcset');
          m._ok = m._asks = m._waits = false;
          takeUp(m);
        }
      },
      { signal: LIFE.signal }
    );
    const hint = () =>
      F.examples ? two('Examples, until the programme is fixed', 'Beispiele, bis das Programm steht') : '';
    const put = (q, h) => {
        const e = $(q);
        if (e) {
          if (h === '' || h === undefined || h === null) e.remove();
          else e.innerHTML = h;
        }
        return e;
      },
      facts = L =>
        L.filter(q => q && q[1])
          .map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`)
          .join('');
    const headDay = (day, n, extra = '') =>
      `<div class="dayhead" id="d${day.slice(8)}"><h2 class="say">${date(day)}</h2><p class="soft">${extra || n + ' ' + (n === 1 ? two('event', 'Veranstaltung') : two('events', 'Veranstaltungen'))}</p></div>`;

    /* ---- titles, cut to the margins: one line if the letters stay large, otherwise as the / says ---- */
    const pen = document.createElement('canvas').getContext('2d'),
      size = {},
      UP = s => s.toLocaleUpperCase(DE ? 'de' : 'en'),
      wid = s => {
        pen.font = '400 200px VAC';
        return pen.measureText(s).width / 200;
      };
    const measure = (V.measure = l =>
      (size[l] ??= (() => {
        pen.font = '400 200px VAC';
        const m = pen.measureText(l);
        return {
          l: m.actualBoundingBoxLeft / 200,
          w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200,
          up: Math.max(0, m.actualBoundingBoxAscent / 200 - 0.7),
          down: Math.max(0, m.actualBoundingBoxDescent / 200)
        };
      })()));
    const setTitle = el => {
      const box = el.closest('.side') || el.closest('.open,.inside'),
        side = box.classList.contains('side'),
        W = box.clientWidth,
        w = side ? W - (narrow.matches ? 2 * mar(VW()) : 0) : W - 2 * mar(W),
        small = phone.matches,
        txt = UP(el.dataset.set || el.textContent.trim());
      el.dataset.set ||= el.textContent.trim();
      const one = txt.replace(/-\//g, '').replace(/\//g, ' '),
        max = side ? 1e4 : (box.clientHeight * (+el.dataset.k || 0.29)) / 0.7,
        low = small && box.clientHeight < 400 && !!box.querySelector('.arc'),
        cut = txt.includes('/') && !low && (small || (w / measure(one).w) * 0.7 < (side ? 118 : 64)),
        lines = cut ? txt.split('/') : [one],
        gap = small ? 13 : 20,
        room = (max * (cut ? 1.5 : 1)) / lines.length;
      if (!el.hasAttribute('aria-label'))
        el.setAttribute('aria-label', el.dataset.name || one.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()));
      el.classList.add('set');
      const was = el.children.length;
      el.innerHTML = lines
        .map((l, i) => {
          const m = measure(l),
            z = Math.min(w / m.w, cut ? 1e9 : room);
          return `<span aria-hidden="true" style="font-size:${z.toFixed(2)}px;margin-left:${m.l.toFixed(4)}em;padding-top:${m.up.toFixed(3)}em;${el.closest('.inside,.side') ? `padding-bottom:${m.down.toFixed(3)}em;` : ''}${i ? `margin-top:${gap}px;` : ''}${was ? 'animation:none' : ''}">${esc(l)}</span>`;
        })
        .join(' ');
      box.style.setProperty('--foot', el.offsetHeight + 'px');
    };
    /* the name of the festival in three lines, each cut to the same width */
    const cut = (e = document) =>
      $$('.cut', e).forEach(q => {
        const W = q.clientWidth;
        $$('span', q).forEach(l => {
          const m = measure(UP(l.textContent.trim())),
            z = W / m.w;
          l.style.cssText = `font-size:${z.toFixed(2)}px;margin-left:${m.l.toFixed(4)}em;padding:${m.up.toFixed(3)}em 0 ${m.down.toFixed(3)}em`;
        });
      });
    /* the first letter of a title stands exactly on the margin */
    const flush = (e = document) =>
      $$('.big,.list a,.now time,.row time,.year b,.sites b', e).forEach(q => {
        const c = UP(q.textContent.trim())[0];
        if (c) q.style.marginLeft = measure(c).l.toFixed(4) + 'em';
      });

    /* one long word never leaves the margin: then its letters are a little smaller */
    const fit = (e = document) =>
      $$('.big,.list a,.beside a', e).forEach(q => {
        q.style.fontSize = '';
        const s = getComputedStyle(q),
          z = parseFloat(s.fontSize),
          col = q.parentElement.closest('.list,.col1,.hd1'),
          room = (col && (col.matches('.list') ? q.parentElement : col).clientWidth) || VW() - 2 * mar(VW()),
          t = UP(q.textContent.trim()),
          w = Math.max(...(s.whiteSpace === 'nowrap' ? [t] : t.split(/\s+|\u00ad/)).map(x => measure(x).w)) * z;
        if (room > 0 && w > room) q.style.fontSize = (((z * room) / w) * 0.996).toFixed(2) + 'px';
      });

    /* ==== the light ==== */
    /* the free place: the twelve marks of the clock, lit one after the other */
    const dial = (s, x, y, R, t, col, on = 0) => {
      for (let k = 0; k < 12; k++) {
        const g = Math.max(0, Math.cos((k / 12 - t / 6) * Math.PI * 2)) ** 3,
          d = V.mark(k, x, y, R, 0.24, 0.085);
        if (col) s.flat(d, col(y - Math.cos((k * Math.PI) / 6) * R), null, null, lerp(0.4 + 0.6 * g, 1, on));
        else s.lit(d, { l: [0, y + R, 0, y - R], a: 0.34 + 0.66 * g });
      }
    };
    const IDS = Object.keys(F.disciplines),
      figure = (V.figure = (s, d, w, h, t) => {
        if (d === 'fashion' && w > h * 1.9) {
          const n = Math.max(1, Math.round(w / h / 1.5)),
            q = w / n;
          for (let i = 0; i < n; i++) s.group([1, 0, 0, 1, i * q, 0], () => fig.fashion(s, q, h * 1.5, t + i * 1.9));
          return;
        }
        if (fig[d]) return fig[d](s, w, h, t, {});
        dial(s, w / 2, h / 2, Math.min(w, h) * 0.36, t);
      });
    const bar = $('.head'),
      meta = $('meta[name=theme-color]'),
      far = (a, b) =>
        [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0);
    /* newer iPhones take the colour of the page itself for the strip with the clock and for the edge below. Every part of the page paints its own ground, so nothing else changes.
       But a browser paints the whole page anew each time this colour changes. So a small step waits until the page stands still, and a great one until it no longer flies */
    let tint0 = '',
      tint1 = '',
      tintT = 0;
    const tintNow = () => {
        tintT = 0;
        if (tint1 === tint0) return;
        const small = far(tint0, tint1) < 110;
        if (V.rolls() && small) return void (tintT = setTimeout(tintNow, 160));
        if (meta && meta.content !== tint1) meta.content = tint1;
        if (narrow.matches && tint0 && V.rolls() && V.pace() > 0.9) return void (tintT = setTimeout(tintNow, 90));
        tint0 = tint1;
        if (narrow.matches) root.style.backgroundColor = tint0;
      },
      /* once: without waiting, for a light that comes up while the page stands still */
      tint = (c, once) => {
        if (!c) return;
        tint1 = c;
        if (once) clearTimeout(tintT);
        if (!tint0 || once) tintNow();
        else if (c !== tint0 && !tintT) tintT = setTimeout(tintNow, 120);
      };
    /* the strip over a light, behind the clock of a phone or behind the menu of the shop, takes its colour from here, at once or in dur seconds. It cannot fade by itself: Safari leaves a fade of --top9 at its first picture */
    const strip = (e, c, dur = 0, wait = 0) => {
      const a = e._c9,
        t0 = now() + wait,
        go = () => {
          const k = a && dur && !calm ? clamp((now() - t0) / dur) : 1;
          e._c9 = k < 1 ? V.mixHex(a, c, k) : c;
          e.style.setProperty('--top9', e._c9);
          e._r9 = k < 1 ? requestAnimationFrame(go) : 0;
        };
      if (e._r9) cancelAnimationFrame(e._r9);
      go();
    };
    let top = '',
      topInk = '',
      late = 0;
    const soon = () => {
      if (!late)
        late = setTimeout(() => {
          late = 0;
          if (!bar.classList.contains('on')) tint(top);
        }, 260);
    };
    /* what stands at the upper edge of a page that begins with a light */
    const topIs = c => {
      if (!c || c === top) return;
      top = c;
      soon();
    };
    const skyHead = (V.skyHead = (h, H) => {
      const c = ink(h, 38 / H);
      if (c !== topInk) {
        topInk = c;
        root.style.setProperty('--sky', c);
        root.style.setProperty('--sky-off', c === K ? '#fff' : '#000');
      }
      topIs(V.skyHex(h, 0));
    });
    /* the colour of the first line of a photograph as it stands under a veil of black: the strip above it takes it on. Only what one sees of it counts: it is wider and higher than the window. Safari draws a photograph a little differently once a script has looked into it, so there it is a copy; Chrome would load the next size of it for a copy, so there it is the photograph itself */
    const firstLine = (m, veil, tell) => {
      if (!m) return;
      const look = async () => {
        try {
          const i = V.apple ? await createImageBitmap(await (await fetch(m.currentSrc)).blob()) : m,
            w = i.naturalWidth || i.width,
            h = i.naturalHeight || i.height,
            g = Object.assign(document.createElement('canvas'), { width: 24, height: 2 }).getContext('2d'),
            n = [0, 0, 0],
            r = m.getBoundingClientRect(),
            k = Math.max(r.width / w, r.height / h);
          if (!m.isConnected || !(k > 0)) return;
          g.drawImage(
            i,
            (w - r.width / k) / 2 + Math.max(0, -r.left) / k,
            (h - r.height / k) / 2 + Math.max(0, -r.top - scrollY) / k,
            Math.min(innerWidth, r.width) / k,
            8 / k,
            0,
            0,
            24,
            2
          );
          i.close?.();
          g.getImageData(0, 0, 24, 2).data.forEach((v, j) => j % 4 < 3 && (n[j % 4] += v / 48));
          tell('#' + n.map(v => Math.round(v * (1 - veil)).toString(16).padStart(2, '0')).join(''));
        } catch (e) {}
      };
      if (m.complete && m.naturalWidth) look();
      else m.addEventListener('load', look, { once: true });
    };

    /* ---- the hour the opening of the home page shows. The opening itself is in js/opening.js ---- */
    const sun = { h: 12, hand: null, t0: 0, last: 0, from: 12 };
    V.sunNow = () => (sun.t0 ? sun.h : hour());
    const onAt = (h, day) => {
      const l = all.filter(q => q.day === day && q.e.h <= h && h < q.e.e);
      return l.length ? l.reduce((a, b) => (b.e.h >= a.e.h ? b : a)) : null;
    };

    /* ---- the week as a wall of windows. A window is as wide as the event is long ---- */
    const lanes = L => {
      const end = [],
        q = [];
      for (const { e } of L) {
        let i = end.findIndex(v => v <= e.h + 0.01);
        if (i < 0) {
          i = end.length;
          end.push(0);
        }
        end[i] = e.e;
        q.push(i);
      }
      return [q, end.length || 1];
    };
    const wall = { only: '', at: [] };
    const weekPlan = (W, H, foot) => {
      const M = mar(W),
        small = W < 720,
        x0 = M + (small ? 34 : clamp(W * 0.083, 96, 150)),
        x1 = W - M,
        X = h => lerp(x0, x1, (h - 10) / 14),
        y0 = HEAD() + (small ? 30 : 46),
        y1 = H - foot - (small ? 26 : 44),
        gap = small ? 6 : 9,
        g = small ? 2 : 3;
      const rows = F.days.map(day => {
          const L = all.filter(q => q.day === day),
            [q, n] = lanes(L);
          return { day, L, q, n, u: 1 + (n - 1) * 0.62 };
        }),
        u = (y1 - y0 - gap * (rows.length - 1)) / rows.reduce((a, r) => a + r.u, 0),
        at = [];
      let y = y0;
      rows.forEach((r, j) => {
        r.y = y;
        r.h = r.u * u;
        const lh = (r.h - g * (r.n - 1)) / r.n;
        r.L.forEach((q, i) =>
          at.push({ q, j, x: X(q.e.h), y: y + r.q[i] * (lh + g), w: X(q.e.e) - X(q.e.h) - g, h: lh })
        );
        y += r.h + gap;
      });
      return { M, small, rows, at, X, y0, y1, x0, x1 };
    };
    V.piece('site.week', {
      fluid: true,
      w: 1440,
      h: 700,
      dur: 3600,
      live: true,
      still: 6,
      rest: () => true,
      draw(s) {
        const h = nightSky(hour()),
          W = s.w,
          H = s.h,
          P = weekPlan(W, H, H - $('.open .title').offsetTop);
        s.sky(h);
        P.at.forEach(r => {
          const d = S.rect(r.x, r.y, r.w, r.h),
            hit = !wall.only || wall.only === r.q.e.d;
          if (!hit) {
            s.flat(d, ink(h, r.y / H), null, null, 0.16);
            return;
          }
          s.flat(d, K);
          s.clip(d, () =>
            s.group([1, 0, 0, 1, r.x, r.y], () =>
              figure(s, r.q.e.d, r.w, r.h, 6 + F.events.indexOf(r.q.e) * 2.3 + r.j * 1.7)
            )
          );
        });
        const n = hour();
        if (n >= 10)
          s.flat(S.rect(P.X(n) - 1, P.y0 - (P.small ? 8 : 12), 2, P.y1 - P.y0 + (P.small ? 12 : 22)), ink(h, P.y0 / H));
        skyHead(h, H);
        showWall(P, h, W, H);
      }
    });
    /* one window with its figure moving: on the wall for what is on now, and beside the line under the pointer */
    V.piece('site.live', {
      fluid: true,
      w: 150,
      h: 64,
      dur: 3600,
      live: true,
      still: 6,
      draw(s, t, o) {
        s.ground(K);
        figure(s, o.d || 'music', s.w, s.h, t + (o.off || 0));
      }
    });
    const showWall = (P, h, W, H) => {
      const box = $('.wall');
      if (!box) return;
      const key = W + 'x' + H;
      box.style.setProperty('--wz', (P.small ? 13 : clamp(W * 0.0118, 15, 20)) + 'px');
      if (wall.key !== key) {
        wall.key = key;
        const z = P.small ? 13 : 17;
        box.innerHTML =
          P.rows
            .map(
              r =>
                `<a class="day${r.day === today ? ' on' : ''}" href="#d${r.day.slice(8)}" style="transform:translate(${P.M}px,${r.y + Math.min(r.h, P.small ? 44 : 60) / 2 - z * 0.5}px);color:${ink(h, (r.y + r.h / 2) / H)}">${P.small ? wday(r.day).slice(0, 2) : wday(r.day)}</a>`
            )
            .join('') +
          Array.from({ length: P.small ? 4 : 8 }, (_, i) => {
            const n = 10 + i * (P.small ? 4 : 2);
            return n > 24
              ? ''
              : `<span class="hour" style="transform:translate(${P.X(n)}px,${P.y0 - (P.small ? 22 : 34)}px)${n === 24 ? ' translateX(-100%)' : ''};color:${ink(h, (HEAD() + 20) / H)}">${n}</span>`;
          }).join('') +
          P.at
            .map((r, i) => {
              const live = r.q.day === today && r.q.e.h <= hour() && hour() < r.q.e.e;
              return `<a class="win1" tabindex="-1" aria-hidden="true" data-i="${i}" data-d="${r.q.e.d}" href="${to('event', r.q.e.id, r.q.day)}" style="transform:translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px);width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px">${live ? `<canvas data-piece="site.live" data-o='{"d":"${r.q.e.d}","off":${F.events.indexOf(r.q.e) * 2.3}}'></canvas>` : ''}</a>`;
            })
            .join('') +
          '<p class="tag"></p>';
        wall.at = P.at;
        $$('a:not([tabindex])', box).forEach(a => (a.tabIndex = -1));
        if (ready) V.mount(box);
      }
      $$('.win1', box).forEach(e => {
        e.style.opacity = !wall.only || wall.only === e.dataset.d ? 1 : 0;
      });
    };

    /* ---- one event: its figure is the round window that stands at its hour on the clock ---- */
    let cur = null;
    V.piece('site.event', {
      fluid: true,
      w: 1440,
      h: 520,
      dur: 3600,
      live: true,
      still: 4,
      draw(s, t) {
        const { e } = cur,
          W = s.w,
          H = s.h,
          small = W < 720,
          pad = small ? 58 : clamp(H * 0.16, 58, 66),
          h = e.h,
          at = y => ink(h, (y - pad) / (H - pad));
        s.sky(h, { l: [0, pad, 0, H] });
        const R = small
            ? Math.min(W / 2 - 14, (H - pad) / 2 - 12)
            : Math.min((H - pad) / 2 - clamp(H * 0.03, 9, 20), W * 0.215),
          cx = W / 2,
          cy = pad + (H - pad) / 2 - (small ? 0 : 4),
          a = ((h % 12) * Math.PI) / 6,
          r = R * 0.535,
          dx = cx + Math.sin(a) * R * 0.455,
          dy = cy - Math.cos(a) * R * 0.455,
          z = R * 0.25,
          tw = measure(e.from).w * z,
          tx = cx - Math.sin(a) * R * 0.5,
          ty = cy + Math.cos(a) * R * 0.46;
        for (let i = 0; i < 12; i++) {
          const g = (i * Math.PI) / 6,
            sg = Math.sin(g),
            cg = Math.cos(g),
            d = Math.min(
              ...[0.73, 0.8, 0.87, 0.94, 1].map(v => Math.hypot(cx + sg * R * v - dx, cy - cg * R * v - dy))
            );
          if (d < r + R * 0.062) continue;
          if (
            small &&
            Math.abs(cx + sg * R * 0.86 - tx) < tw / 2 + R * 0.165 &&
            Math.abs(cy - cg * R * 0.86 - ty) < z * 0.35 + R * 0.14
          )
            continue;
          s.flat(V.mark(i, cx, cy, R, 0.27, 0.1), at(cy - cg * R * 0.865));
        }
        s.flat(S.disc(dx, dy, r), K);
        s.clip(S.disc(dx, dy, r), () => s.group([1, 0, 0, 1, dx - r, dy - r], () => figure(s, e.d, 2 * r, 2 * r, t)));
        skyHead(h, H);
        showDial(W, H, R, cx, cy, tx, ty, z, small, at, pad);
      }
    });
    let dk = '';
    const showDial = (W, H, R, cx, cy, tx, ty, z, small, at, pad) => {
      const key = [W, H, cur.day].join();
      if (key === dk) return;
      dk = key;
      const M = mar(W),
        [a, b] = $$('.event .when'),
        d = $('.event .dial');
      d.hidden = !small;
      a.hidden = b.hidden = small;
      if (small) {
        d.style.cssText = `left:${tx}px;top:${ty}px;font-size:${z}px;--on3:${at(ty)}`;
        return;
      }
      const w = W / 2 - R - M - clamp(W * 0.025, 24, 44),
        f = $('b', a),
        g = $('b', b),
        m = measure(UP(f.textContent)),
        n = measure(UP(g.textContent)),
        q = Math.min(w / m.w, w / n.w, (H * 0.44) / 0.7),
        y = cy - q * 0.35;
      f.style.cssText = `font-size:${q}px;margin-left:${m.l}em`;
      g.style.cssText = `font-size:${q}px`;
      a.style.cssText = `left:${M}px;top:${y}px`;
      b.style.cssText = `left:${W - M - n.w * q}px;top:${y}px`;
      g.style.marginLeft = n.l + 'em';
      for (const e of [a, b]) {
        e.style.setProperty('--on', at(cy));
        e.style.setProperty('--on2', at(cy + q * 0.35 + 34));
      }
    };

    /* ---- a discipline fills the window ---- */
    V.piece('site.fig', {
      fluid: true,
      w: 1440,
      h: 560,
      dur: 3600,
      live: true,
      still: 4,
      draw(s, t, o) {
        s.ground(K);
        figure(s, o.d || 'photography', s.w, s.h, t);
      }
    });
    /* ---- the people of the festival: a window for each, with what they do ---- */
    V.piece('site.many', {
      fluid: true,
      w: 1440,
      h: 420,
      dur: 3600,
      live: true,
      still: 6,
      draw(s, t) {
        const A = Object.values(F.artists),
          W = s.w,
          H = s.h,
          n = W < 720 ? 4 : A.length,
          m = Math.ceil(A.length / n),
          g = W < 720 ? 6 : 10,
          w = (W - g * (n - 1)) / n,
          h = (H - g * (m - 1)) / m;
        s.ground(K);
        A.forEach((a, i) => {
          const j = Math.floor(i / n),
            k = j < m - 1 ? n : A.length - n * (m - 1),
            w = (W - g * (k - 1)) / k,
            x = (i % n) * (w + g),
            y = j * (h + g);
          s.clip(S.rect(x, y, w, h), () => s.group([1, 0, 0, 1, x, y], () => figure(s, a.d, w, h, t + i * 1.7)));
          s.flush();
        });
        if (V.onto) V.onto._fps = 30;
      }
    });
    /* ---- the sky of one hour ---- */
    V.piece('site.sky', {
      fluid: true,
      w: 1440,
      h: 700,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const h = o.now ? nightSky(hour()) : (o.h ?? 20.7);
        s.sky(h);
        if (!o.quiet) skyHead(h, s.h);
      }
    });
    /* ---- the window beside a list. The next figure opens out of the middle of the last one ---- */
    const win = { d: IDS[0], was: IDS[0], t0: -9 };
    V.piece('site.win', {
      fluid: true,
      w: 560,
      h: 620,
      dur: 3600,
      live: true,
      still: 6,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          k = calm ? 1 : seg(now() - win.t0, 0, 0.8),
          g = 8;
        s.rect(0, 0, W, H, K);
        if (k < 1) {
          figure(s, win.was, W, H, t);
          s.flush();
        }
        if (k > 0) {
          const q = io(k),
            y0 = lerp(H / 2, 0, q),
            y1 = lerp(H / 2, H, q);
          if (k < 1) s.rect(0, y0 - g, W, y1 - y0 + 2 * g, K);
          s.clip(S.rect(0, y0, W, y1 - y0), () => {
            figure(s, win.d, W, H, t);
            s.flush();
          });
        }
      }
    });

    /* ==== what each page fills in ==== */
    const PAGE = {
      home() {},

      programme() {
        const pick = d => {
          wall.only = d;
          $$('.sift button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.d || '') === d));
          let first = true;
          const part = (day, was) => {
            const L = all.filter(q => q.day === day && (!d || q.e.d === d) && gone(q) === was);
            if (!L.length) return '';
            const n = L.length,
              ex = first && F.examples ? esc(hint()) : '',
              twice = was && all.some(q => q.day === day && !gone(q));
            first = false;
            return `<section${was ? ' class="past"' : ''}>${twice ? headDay(day, n).replace(/ id="[^"]*"/, '') : headDay(day, n, ex)}<ul class="rows">${L.map(q => row(q)).join('')}</ul></section>`;
          };
          $('.days').innerHTML =
            [
              ...F.days.filter(q => q >= today).map(q => part(q, false)),
              ...F.days.filter(q => q <= today).map(q => part(q, true))
            ].join('') ||
            `<p class="none say">${two('Nothing in this discipline yet. More follows.', 'In dieser Sparte gibt es noch nichts. Weiteres folgt.')}</p>`;
          const a = $('.days .past');
          if (a)
            a.insertAdjacentHTML(
              'beforebegin',
              `<h2 class="big earlier">${two('Earlier this week', 'Schon vorbei')}</h2>`
            );
          flush($('.days'));
          again($('canvas.sky'));
        };
        $('.sift').innerHTML =
          `<button class="every" type="button" aria-pressed="true">${two('All', 'Alle')}</button>` +
          IDS.map(
            d =>
              `<button type="button" data-d="${d}" aria-pressed="false" aria-label="${T(F.disciplines[d].name)}" title="${T(F.disciplines[d].name)}">${sign(d)}</button>`
          ).join('');
        $('.sift').addEventListener('click', e => {
          const b = e.target.closest('button');
          if (!b) return;
          const d = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.d || '';
          pick(d);
          history.replaceState(null, '', location.pathname + (d ? '?' + d : ''));
          const y = $('.days').getBoundingClientRect().top - bar.offsetHeight - $('.sift').offsetHeight;
          if (y < -40) scrollTo({ top: scrollY + y, behavior: 'instant' });
        });
        const box = $('.wall'),
          tag = () => $('.tag', box);
        box.addEventListener('pointerover', e => {
          const a = e.target.closest('.win1');
          $$('.hov', box).forEach(q => q.classList.remove('hov'));
          if (!a || e.pointerType !== 'mouse') return tag()?.classList.remove('on');
          const r = wall.at[a.dataset.i],
            t = tag();
          a.classList.add('hov');
          t.textContent = `${r.q.e.from} ${two(r.q.e.name)}, ${pname(r.q.e.place)}`;
          t.classList.add('on');
          const x = clamp(r.x, 0, box.clientWidth - t.offsetWidth - mar(box.clientWidth)),
            y = r.y - t.offsetHeight - 6;
          t.style.transform = `translate(${x}px,${y}px)`;
          if (!$('canvas', a)) {
            a.innerHTML = `<canvas data-piece="site.live" data-o='{"d":"${r.q.e.d}","off":${F.events.indexOf(r.q.e) * 2.3}}'></canvas>`;
            V.mount(a);
          }
        });
        box.addEventListener('pointerleave', () => {
          tag()?.classList.remove('on');
          $$('.hov', box).forEach(q => q.classList.remove('hov'));
        });
        pick(IDS.includes(slug) ? slug : '');
      },

      event() {
        const e = F.events.find(q => q.id === slug) || F.events[9] || F.events[0],
          D = F.days.filter(d => e.on.includes(+d.slice(8))),
          day = D.includes(asked) ? asked : D.find(d => d >= today) || D.at(-1),
          p = F.places[e.place],
          q = { e, day },
          by = actOf(e, day),
          A = e.acts && F.artists[by],
          lead = A?.lead || e.lead;
        cur = q;
        head(two(e.name), `${two(lead)}. ${date(day)}, ${e.from}, ${pname(e.place)}.`);
        title(e);
        const [a, b] = $$('.event .when');
        $('b', a).textContent = e.from;
        $('span', a).textContent = `${wday(day)}, ${until(e)}`;
        $('b', b).textContent = dnum(day);
        $('span', b).textContent = pname(e.place);
        $('.dial').textContent = e.from;
        put('.about .say', T(lead));
        put('.about .words1', (A ? [A.text, ...e.text] : e.text).map(t => `<p>${T(t)}</p>`).join(''));
        const oth = D.filter(d => d !== day);
        put(
          '.facts',
          facts([
            [two('When', 'Wann'), nb(`${date(day)}, ${e.from}`)],
            [two('Where', 'Wo'), `<a href="${to('place', e.place)}">${esc(pname(e.place))}</a>`],
            [two('Doors', 'Einlass'), e.doors],
            [two('Length', 'Dauer'), T(e.length)],
            [two('Language', 'Sprache'), /^(Music|Dance)$/.test(e.lang[0]) ? '' : T(e.lang)],
            [two('With', 'Mit'), by && `<a href="${to('artists', by)}">${T(F.artists[by].name)}</a>`],
            [two('Also on', 'Auch am'), oth.map(d => `<a href="${to('event', e.id, d)}">${nb(dnum(d))}</a>`).join(', ')]
          ])
        );
        put(
          '.about .acts',
          (e.free
            ? `<p class="sub">${two('Free entry. Just come by.', 'Eintritt frei. Kommen Sie einfach vorbei.')}</p>`
            : gone(q)
              ? `<p class="sub">${two('This one is over.', 'Schon vorbei.')}</p>`
              : `<a class="btn" href="${to('tickets', e.id, day, 'reserve')}">Ticket</a>`) +
            `<button class="link" type="button" data-cal>${two('Add to calendar', 'In den Kalender')}</button><button class="link" type="button" data-share>${two('Share', 'Teilen')}</button>`
        );
        put('.hint', esc(hint()));
        if (!e.free && !gone(q)) {
          const t = $('.head .btn');
          t.textContent = 'Ticket';
          t.href = to('tickets', e.id, day, 'reserve');
          t.setAttribute('aria-label', `Ticket: ${two(e.name)}, ${date(day)}`);
        }
        $('[data-cal]').onclick = () => calendar(q);
        $('[data-share]').onclick = ev => share(ev.currentTarget, `${two(e.name)}, ${date(day)}, ${e.from}`);
        const later = all.filter(x => x.day === day && x.e.h > e.h),
          next = all.find(x => x.day > day),
          more = (
            later.length
              ? later
              : next
                ? all.filter(x => x.day === next.day)
                : all.filter(x => x.day === day && x.e.h < e.h)
          ).slice(0, 3);
        $('.other h2').textContent = later.length
          ? two('Later that day', 'Später am Tag')
          : next
            ? date(next.day)
            : two('Earlier that day', 'Früher am Tag');
        $('.other .rows').innerHTML = more.map(x => row(x)).join('');
      },

      exhibitions() {
        $('.shows').innerHTML = shows();
        put('.hint', esc(hint()));
        $('.other .rows').innerHTML = all
          .filter(q => ['photography', 'fine-arts', 'art-installations'].includes(q.e.d) && !gone(q))
          .slice(0, 4)
          .map(q => row(q, { date: 1 }))
          .join('');
      },

      exhibition() {
        const x = F.exhibitions.find(q => q.id === slug) || F.exhibitions[0],
          a = x.by && F.artists[x.by];
        head(two(x.name), two(x.lead) + '.');
        title(x);
        duo(x.pic, two(x.lead));
        $('.duo .room canvas').dataset.o = JSON.stringify({ d: x.d });
        put('.about .say', T(x.lead));
        put('.about .words1', x.text.map(t => `<p>${T(t)}</p>`).join(''));
        put('.hint', esc(hint()));
        put(
          '.facts',
          facts([
            [two('Open', 'Geöffnet'), T(x.hours)],
            [two('Where', 'Wo'), `<a href="${to('place', x.place)}">${esc(pname(x.place))}</a>`],
            [two('Entry', 'Eintritt'), x.free ? two('Free', 'Frei') : 'Ticket'],
            [two('By', 'Von'), a && `<a href="${to('artists', x.by)}">${T(a.name)}</a>`]
          ])
        );
        const P = x.pics.filter(([n]) => n !== x.pic);
        if (P.length) $('.pics').innerHTML = whole(P);
        else $('.pics').remove();
        const e = all.filter(q => q.e.show === x.id || q.e.d === x.d).slice(0, 2);
        if (e.length) $('.other .rows').innerHTML = e.map(q => row(q, { date: 1 })).join('');
        else $('.other').remove();
      },

      discipline() {
        const d = F.disciplines[slug] ? slug : IDS[0],
          q = F.disciplines[d],
          i = IDS.indexOf(d);
        head(two(q.name), two(q.lead));
        title(q);
        $('.inside canvas').dataset.o = JSON.stringify({ d });
        $('.lead').innerHTML = T(q.lead);
        $('.lead+p').innerHTML = T(q.text);
        put('.hint', esc(hint()));
        const ex = F.exhibitions.filter(x => x.d === d),
          l = all.filter(x => x.e.d === d);
        $('.ex').innerHTML = ex.map(show1).join('');
        if (!ex.length) $('.ex').remove();
        $('.rows').innerHTML = [...l.filter(x => !gone(x)), ...l.filter(gone)].map(x => row(x, { date: 1 })).join('');
        $('[data-apply]').href = to('part', d, '', 'apply');
        const n = (i + 1) % 13,
          p = (i + 12) % 13,
          ln = k => `<a href="${to('discipline', IDS[k])}">${T(F.disciplines[IDS[k]].name)}</a>`;
        $('.beside').innerHTML = `<li>${ln(p)}</li><li>${ln(n)}</li>`;
        const nav = $(
          `.head nav a[data-k="${['photography', 'fine-arts', 'art-installations'].includes(d) ? 'exhibitions' : 'programme'}"]`
        );
        if (nav) nav.setAttribute('aria-current', 'true');
      },

      artists() {
        const a = F.artists[slug];
        $('.many').hidden = !!a;
        $('.single').hidden = !a;
        if (!a) {
          $('.single').remove();
          return;
        }
        $('.many').remove();
        $('.cast1').remove();
        head(two(a.name), two(a.text));
        title(a);
        $('.inside canvas').dataset.o = JSON.stringify({ d: a.d });
        $('.lead').innerHTML = T(a.text);
        put('.single .hint', esc(hint()));
        /* their picture, when there is one: beside the words, an upright one is narrower */
        if (a.pic) {
          const [w, h] = SIZE[a.pic] || [3, 2],
            box = $('.single .about');
          box.classList.add('seen1');
          box.classList.toggle('tall1', h > w);
          box.insertAdjacentHTML(
            'beforeend',
            `<figure class="see1">${pic(a.pic, two(a.name), '(max-width:860px) 100vw,50vw', '', V.files)}</figure>`
          );
        }
        const l = all.filter(q => actOf(q.e, q.day) === slug),
          x = F.exhibitions.filter(q => q.by === slug);
        $('.ex').innerHTML = x.map(show1).join('');
        if (!x.length) $('.ex').remove();
        if (l.length) $('.rows').innerHTML = l.map(q => row(q, { date: 1 })).join('');
        else $('.rows').remove();
      },

      place() {
        const id = F.places[slug] ? slug : spots(['4'])[0],
          p = F.places[id],
          AROUND = { 2: 'ivy', 14: 'window', 110: 'ivy', court: 'red', river: 'roofs' };
        head([two(p.name), two(p.what)].filter(Boolean).join(', '), two(p.lead));
        title(p);
        duo(p.pic, two(p.lead));
        put('.about .say', T(p.lead));
        put('.about .words1', `<p>${T(p.text)}</p>`);
        const rents = (p.spaces || []).filter(s => F.spaces[s]);
        if (rents.length) {
          put(
            '.facts',
            facts([
              [
                two('You can rent it as', 'Zu mieten als'),
                rents.map(s => `<a href="${to('space', s)}">${T(F.spaces[s].name)}</a>`).join(', ')
              ]
            ])
          );
          $('[data-rent]').href = to('spaces', id, '', 'rent');
        } else {
          $('.facts').remove();
          $('.about .acts').remove();
        }
        const more = p.pics.filter(([n]) => n !== p.pic);
        gallery(more.length ? more : [[AROUND[id] || 'roofs', '']]);
        const l = all.filter(q => q.e.place === id && !gone(q)),
          x = F.exhibitions.filter(q => q.place === id);
        if (l.length)
          $('.other .rows').innerHTML = l
            .slice(0, 6)
            .map(q => row(q, { date: 1 }))
            .join('');
        else $('.other').remove();
      },
      space() {
        const id = F.spaces[slug] ? slug : Object.keys(F.spaces)[0],
          s = F.spaces[id];
        head(two(s.name), two(s.lead) + '.');
        title(s);
        duo(s.pic, two(s.lead));
        put('.about .say', T(s.lead));
        put('.about .words1', `<p>${T(s.text)}</p>`);
        put(
          '.facts',
          facts(
            [
              [two('Good for', 'Geeignet für'), T(s.uses)],
              [
                two('Places', 'Orte'),
                s.fit
                  .filter(p => F.places[p])
                  .map(p => `<a href="${to('place', p)}">${T(F.places[p].name)}</a>`)
                  .join(', ')
              ]
            ].filter(q => q[1])
          )
        );
        gallery((s.pics.length ? s.pics : ['roofs']).map(n => [n, CAP[n] || '']));
      }
    };
    const names = box => {
      $('.names', box).innerHTML = F.exhibitions
        .map(
          x =>
            `<li><a href="${to('exhibition', x.id)}"><b>${T(x.name)}</b><span>${T(F.disciplines[x.d].name)}, ${esc(pname(x.place))}<br>${T(x.hours)}</span></a></li>`
        )
        .join('');
      $('.frame', box).innerHTML = F.exhibitions
        .map(x => pic(x.pic, two(x.lead), '(max-width:860px) 100vw,66vw'))
        .join('');
      turns(box);
    };
    const show1 = x => {
      const [a, b] = SIZE[x.pic] || [3, 2],
        u = to('exhibition', x.id);
      return `<section class="pair black show1" style="--r:${(a / b).toFixed(4)}" data-paper="black"><div class="col1"><h2 class="big"><a href="${u}">${T(x.name)}</a></h2><p class="say">${T(x.lead)}</p><dl class="facts">${facts(
        [
          [two('Open', 'Geöffnet'), T(x.hours)],
          [two('Where', 'Wo'), `<a href="${to('place', x.place)}">${esc(pname(x.place))}</a>`],
          [two('Discipline', 'Sparte'), T(F.disciplines[x.d].name)]
        ]
      )}</dl><p class="low1"><a class="link" href="${u}">${two('About this exhibition', 'Mehr zur Ausstellung')}</a></p></div><a class="see1" href="${u}" tabindex="-1" aria-hidden="true">${pic(x.pic, '', '(max-width:860px) 100vw,66vw', '', V.files)}</a></section>`;
    };
    const shows = () => F.exhibitions.map(show1).join('');
    const duo = (n, alt) => {
        const e = $('.duo');
        e.style.setProperty('--r', (SIZE[n] || [3, 2]).reduce((a, b) => a / b).toFixed(4));
        $('.pic', e).innerHTML = e.classList.contains('top1')
          ? `<span class="lamp" style="aspect-ratio:${(SIZE[n] || [3, 2]).join('/')}"><img ${upright(n)} sizes="100vw" alt="${esc(alt || '')}" decoding="async"><img class="lit" ${upright(n + '-soft')} sizes="100vw" alt="" decoding="async"></span>`
          : pic(n, alt, '100vw');
        /* under the bar lies a veil (css/flow.css) */
        firstLine($('.top1 .lit', e.parentNode), 0.62, c => {
          e._tint = () => (scrollY < 30 ? c : '');
          under();
        });
      },
      CAP = {
        red: ['The red windows', 'Die roten Fenster'],
        window: ['The tower from a window', 'Der Turm, vom Fenster aus gesehen'],
        wood: ['The wooden floor', 'Der Holzboden'],
        long: ['The white hall', 'Die weiße Halle'],
        wide: ['The second floor of Building 13', 'Der zweite Stock von Gebäude 13'],
        steel: ['The steel hall', 'Die Stahlhalle'],
        canteen: ['The old canteen', 'Die alte Kantine'],
        blue: ['The blue door', 'Die blaue Tür'],
        power: ['The power house', 'Das Kraftwerk'],
        ivy: ['The overgrown yard', 'Der verwilderte Hof'],
        letters: ['The letters on the roof', 'Die Buchstaben auf dem Dach'],
        sun: ['The fourth floor of Building 7', 'Der vierte Stock von Gebäude 7'],
        white: ['The white hall', 'Die weiße Halle'],
        court: ['The stair in the courtyard', 'Die Treppe im Hof'],
        roofs: ['The factory from a roof', 'Die Fabrik, von einem Dach aus gesehen'],
        aerial: ['The Park from the air', 'Der Park aus der Luft']
      },
      gallery = L => {
        const box = $('.about'),
          f = $('.frame', box),
          n = $('.names', box);
        f.style.setProperty('--r', (SIZE[L[0][0]] || [3, 2]).reduce((a, b) => a / b).toFixed(4));
        box.style.setProperty('--r', (SIZE[L[0][0]] || [3, 2]).reduce((a, b) => a / b).toFixed(4));
        f.innerHTML = L.map(([k, c]) => pic(k, two(c || CAP[k] || ''), '(max-width:860px) 100vw,66vw')).join('');
        n.innerHTML = L.map(([k, c]) => `<li><button type="button"><b>${T(c || CAP[k] || '')}</b></button></li>`).join(
          ''
        );
        turns(box);
      },
      whole = L =>
        L.map(
          ([n, c], i) =>
            `<figure class="shot ${L.length === 1 ? 'w12' : L.length === 3 ? 'w4' : 'w6'}">${pic(n, two(c || ''), L.length === 3 ? '(max-width:860px) 100vw,33vw' : '(max-width:860px) 100vw,50vw', '', V.files)}${c ? `<figcaption class="cap">${T(c)}</figcaption>` : ''}</figure>`
        ).join('');
    const head = (t, d) => {
        document.title = `${t}, VERITAS Arts & Culture`;
        const m = $('meta[name=description]');
        if (m) m.content = d;
      },
      title = q => {
        const h = $('h1.title');
        h.dataset.set = two(q.set || q.name);
        h.dataset.name = two(q.name);
      };
    /* ---- the calendar of the visitor, and passing it on. Without an event it is the festival pass: all its days, without an hour ---- */
    const calendar = q => {
      const { e, day } = q || { e: { id: 'pass', name: F.pass.name }, day: F.days[0] },
        z = t => t.replace(':', '') + '00',
        d = day.replace(/-/g, ''),
        after = day => new Date(dt(day).getTime() + 864e5).toISOString().slice(0, 10).replace(/-/g, ''),
        end = e.to === '24:00' ? [after(day), '000000'] : q && [d, z(e.to)],
        c = s => String(s).replace(/([,;\\])/g, '\\$1'),
        txt = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//VERITAS Arts and Culture//EN',
          'BEGIN:VEVENT',
          `UID:${e.id}-${day}@veritas-park.eu`,
          `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
          ...(q
            ? [`DTSTART;TZID=Europe/Berlin:${d}T${z(e.from)}`, `DTEND;TZID=Europe/Berlin:${end[0]}T${end[1]}`]
            : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${after(F.days.at(-1))}`]),
          `SUMMARY:${c(two(e.name) + ', VERITAS Kultursommer')}`,
          `LOCATION:${c((q ? pname(e.place) + ', ' : '') + 'VERITAS Park, Bad Wilsnacker Straße 48, 19322 Wittenberge')}`,
          `URL:${q ? to('event', e.id, day) : to('programme')}`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
      a.download = `${e.id}-${day}.ics`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    const copy = (V.copy = async txt => {
      try {
        await navigator.clipboard.writeText(txt);
      } catch (e) {
        const a = document.createElement('textarea');
        a.value = txt;
        a.style.cssText = 'position:fixed;top:0;opacity:0';
        document.body.append(a);
        a.select();
        document.execCommand('copy');
        a.remove();
      }
    });
    const share = async (b, t) => {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) {
        try {
          await navigator.share({ title: t, url: location.href });
        } catch (e) {}
        return;
      }
      await copy(location.href);
      const was = b.textContent;
      b.textContent = two('Link copied', 'Link kopiert');
      setTimeout(() => {
        b.textContent = was;
      }, 2200);
    };

    V.go = u => {
      location.href = u;
    };

    /* ---- photographs that lie one upon the other ----
       Unpacked each of them weighs 7 MB, and Safari keeps every one it has shown. So a phone puts down those that were seen and are not next. The file stays with the browser and is unpacked again when it is their turn */
    const picsIn = e => (e.localName === 'img' ? [e] : $$('img', e)),
      sources = m => (m.parentNode?.localName === 'picture' ? $$('source', m.parentNode) : []),
      putDown = e => {
        for (const m of picsIn(e)) {
          if (!m.hasAttribute('src')) continue;
          for (const q of sources(m)) {
            q.dataset.set = q.srcset;
            q.removeAttribute('srcset');
          }
          m.dataset.set = m.getAttribute('srcset') || '';
          m.dataset.src = m.getAttribute('src');
          m.removeAttribute('srcset');
          m.removeAttribute('src');
          m._ok = m._asks = m._waits = false;
        }
        e._seen = false;
      },
      takeUp = e => {
        for (const m of picsIn(e)) {
          if (!m.dataset.src) continue;
          for (const q of sources(m))
            if (q.dataset.set) {
              q.srcset = q.dataset.set;
              delete q.dataset.set;
            }
          if (m.dataset.set) m.srcset = m.dataset.set;
          m.src = m.dataset.src;
          delete m.dataset.set;
          delete m.dataset.src;
        }
      },
      few = (L, next) => {
        if (V.mem.phone) L.forEach((e, j) => (next(j) ? takeUp(e) : e._seen && putDown(e)));
      };

    /* ---- a list with its window: the line that is being read is the one in the window ---- */
    const lists = () => {
      const box = $('.fields:not(.led9) .list');
      if (!box) return;
      const items = $$('li', box),
        said = $('.win p'),
        imgs = $$('.win .frame img');
      let hand = false,
        at = -1,
        t8 = 0;
      const turn = i => {
        if (i === at || !items[i]) return;
        items.forEach((l, j) => l.classList.toggle('on', j === i));
        if (said) said.innerHTML = $('p', items[i])?.innerHTML || '';
        if (imgs.length) {
          if (imgs[i]) {
            takeUp(imgs[i]);
            imgs[i]._seen = true;
          }
          clearTimeout(t8);
          t8 = setTimeout(() => few(imgs, j => Math.abs(j - at) < 2), 1200);
          imgs.forEach((e, j) => {
            e.classList.toggle('was', j === at);
            e.classList.toggle('on', j === i);
          });
        } else {
          win.was = at < 0 ? items[i].dataset.d : win.d;
          win.d = items[i].dataset.d;
          win.t0 = at < 0 ? -9 : now();
          if (calm) again($('.win canvas'));
        }
        at = i;
      };
      items.forEach((l, i) => {
        const a = $('a,button', l);
        if (a.tagName === 'BUTTON')
          a.addEventListener('click', () => {
            const p = box.closest('.pin');
            turn(i);
            if (p && !narrow.matches) {
              const r = p.getBoundingClientRect();
              scrollTo({
                top: scrollY + r.top - HEAD() + ((i + 0.5) / items.length) * (r.height - innerHeight + HEAD()),
                behavior: calm ? 'auto' : 'smooth'
              });
            }
          });
        a.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') {
            hand = true;
            turn(i);
          }
        });
        a.addEventListener('focus', () => {
          if (a.matches(':focus-visible')) {
            hand = true;
            turn(i);
          }
        });
        a.addEventListener('blur', () => {
          hand = false;
        });
      });
      box.addEventListener('pointerleave', () => {
        hand = false;
      });
      turn(0);
      reading = () => {
        if (hand) return;
        const b = box.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        const pin = box.closest('.pin');
        if (pin && !narrow.matches) {
          const r = pin.getBoundingClientRect(),
            n = items.length;
          return turn(
            clamp(Math.floor(((HEAD() - r.top) / Math.max(1, r.height - innerHeight + HEAD())) * n), 0, n - 1)
          );
        }
        if (!narrow.matches) {
          const top = HEAD() + 8,
            n = items.length;
          return turn(
            Math.min(n - 1, Math.floor(clamp((top - b.top) / Math.max(1, top + b.height - innerHeight * 0.5)) * n))
          );
        }
        const y = $('.win').getBoundingClientRect().bottom + 70;
        let n = 0,
          m = 1e9;
        items.forEach((l, i) => {
          const d = Math.abs(l.getBoundingClientRect().top + 24 - y);
          if (d < m) {
            m = d;
            n = i;
          }
        });
        turn(n);
      };
    };
    let reading = () => {};

    /* ---- the figure of the line under the pointer ---- */
    const peek = () => {
      const e = document.createElement('div');
      e.className = 'peek';
      e.setAttribute('aria-hidden', 'true');
      e.innerHTML = `<canvas data-piece="site.live" data-o='{"d":"music"}'></canvas>`;
      let c = null,
        was = null;
      document.addEventListener(
        'pointerover',
        ev => {
          const r = ev.pointerType === 'mouse' && innerWidth > 1100 ? ev.target.closest('.row') : null;
          if (r === was) return;
          was = r;
          if (!r) return e.classList.remove('on');
          const s = $('.sign', r).getBoundingClientRect(),
            b = r.getBoundingClientRect(),
            h = Math.min(b.height - 22, 84),
            w = h * 2.3;
          if (!c) {
            document.body.append(e);
            c = $('canvas', e);
          }
          e.classList.remove('on');
          e.style.cssText = `width:${w}px;height:${h}px;left:${s.left + s.width / 2 - w / 2}px;top:${b.top + scrollY + (b.height - h) / 2}px`;
          if (!c.dataset.on) V.mount(e);
          if (c._o) c._o.d = r.dataset.d;
          requestAnimationFrame(() => e.classList.add('on'));
        },
        { signal: LIFE.signal }
      );
    };

    /* ---- photographs: daylight passes over them when they come into view ---- */
    const lamps = () => {
      const o = new IntersectionObserver(
        es =>
          es.forEach(e => {
            if (!e.isIntersecting) return;
            const l = e.target,
              i = $('img', l),
              lit = $('.lit', l),
              go = () => {
                l.classList.add('day');
                /* on a phone nobody points at it: once the evening light has come, the plain photograph under it is never seen again */
                if (V.mem.phone && lit && lit !== i)
                  setTimeout(() => {
                    if (!lit.complete || !lit.naturalWidth) return;
                    lit.alt = i.alt;
                    i.alt = '';
                    putDown(i);
                  }, 2600);
              };
            o.unobserve(l);
            if (i.complete) go();
            else i.addEventListener('load', go, { once: true });
          }),
        { threshold: 0.3 }
      );
      $$('.lamp:not(.stay)').forEach(l => o.observe(l));
    };

    /* ---- a list beside a photograph: the line that is chosen is the one in the picture. By itself it goes on ---- */
    const turns = (box, sec = 5.2) => {
      const a = $$('.names li', box),
        p = $$('.frame>*', box);
      let i = -1,
        want = -1,
        hand = false,
        vis = false,
        t = 0,
        t8 = 0;
      /* in a frame the photograph in its evening light covers the plain one from the start. A phone does not take the one that nobody ever sees */
      if (V.mem.phone)
        for (const e of p) {
          const m = $('img:not(.lit)', e),
            l = $('.lit', e);
          if (!m || !l) continue;
          l.alt = m.alt;
          m.remove();
        }
      const show = j => {
          if (j === i) return;
          p.forEach((e, n) => {
            e.classList.toggle('was', n === i);
            e.classList.toggle('on', n === j);
            if (n === j) {
              e.classList.remove('day');
              setTimeout(() => e.classList.add('day'), 60);
            }
          });
          i = j;
          if (!p[j]) return;
          p[j]._seen = true;
          clearTimeout(t8);
          t8 = setTimeout(() => few(p, n => n === i || n === want || n === (i + 1) % p.length), 1200);
        },
        set = j => {
          want = j;
          a.forEach((e, n) => e.classList.toggle('on', n === j));
          const m = V.mem.phone && i >= 0 && j !== i && p[j] && $('img', p[j]);
          if (!m || !m.dataset.src || !m.decode) return show(j);
          /* it was put down and is unpacked again: the one before stays until it is there */
          takeUp(p[j]);
          const go = () => {
            if (want === j) show(j);
          };
          m.decode().then(go, go);
          setTimeout(go, 2500);
        },
        next = () => {
          clearTimeout(t);
          if (vis && !hand && !calm && a.length > 1)
            t = setTimeout(() => {
              set((i + 1) % a.length);
              next();
            }, sec * 1000);
        };
      p.forEach(e => e.classList.add('stay'));
      a.forEach((e, n) => {
        e.addEventListener('pointerenter', q => {
          if (q.pointerType === 'mouse') {
            hand = true;
            clearTimeout(t);
            set(n);
          }
        });
        e.addEventListener('focusin', () => {
          hand = true;
          clearTimeout(t);
          set(n);
        });
        e.addEventListener('focusout', () => {
          hand = false;
          next();
        });
      });
      $('.names', box).addEventListener('pointerleave', () => {
        hand = false;
        next();
      });
      set(0);
      new IntersectionObserver(
        q => {
          vis = q[0].isIntersecting;
          next();
        },
        { threshold: 0.25 }
      ).observe(box);
    };
    /* ---- a heading comes up from its own foot when it is reached, like the title of a page ---- */
    const tall1 = matchMedia('(max-width:719px),(max-width:1100px) and (orientation:portrait)');
    const rises = () => {
      if (calm) return;
      const o = new IntersectionObserver(
        q =>
          q.forEach(e => {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              o.unobserve(e.target);
            }
          }),
        { rootMargin: '0px 0px -6% 0px' }
      );
      $$('main .big,main .cut').forEach(h => {
        if (h.closest('.box,.now,dialog') || !h.textContent.trim()) return;
        for (const l of h.matches('.cut') ? $$('span', h) : [h]) l.innerHTML = `<i class="up">${l.innerHTML}</i>`;
        h.classList.add('rise');
        o.observe(h);
      });
    };

    /* a number or a word that changes while one scrolls: the letters change, the piece of text stays the same. A new piece of text makes the browser look through the whole page again */
    V.setText = (e, v) => {
      const t = e.firstChild;
      if (t && t.nodeType === 3 && !t.nextSibling && v) {
        if (t.data !== v) t.data = v;
      } else e.textContent = v;
    };
    /* an open box is told to the page from here, for the same reason (box9) */
    const boxes = () => {
      const o = !!$('dialog[open]');
      if (root.classList.contains('box9') !== o) root.classList.toggle('box9', o);
    };
    new MutationObserver(boxes).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    boxes();
    /* one line of a list is lit, the others step back. The list carries that itself (has9): asked in the style sheet, with :has(), the browser looked through the whole page again at every small change anywhere on it */
    const litLists = () => {
      const mark = e => {
        const on = !!e.querySelector('.on');
        if (e.classList.contains('has9') !== on) e.classList.toggle('has9', on);
      };
      $$('.list,.names').forEach(e => {
        mark(e);
        new MutationObserver(() => mark(e)).observe(e, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ['class']
        });
      });
    };

    /* ---- the bar takes the colour of what is under it ---- */
    /* the innermost ground that lies under the middle of the bar. Over the sky of a page, and in a scene that stays, the bar only stands there; elsewhere it goes away on the way down and comes back on the way up */
    let q0 = 0,
      was1 = scrollY,
      run1 = 0,
      off1 = false,
      stay1 = 0;
    const under = () => {
        q0 = 0;
        const y = Math.max(0, scrollY),
          d = y - was1;
        was1 = y;
        run1 = d > 0 ? Math.max(0, run1) + d : d < 0 ? Math.min(0, run1) + d : run1;
        let p = 'white',
          el = null;
        const at = HEAD() * 0.5;
        for (const e of $$('[data-paper]')) {
          const r = e.getBoundingClientRect();
          if (r.top <= at && r.bottom > at) {
            p = e.dataset.paper;
            el = e;
          }
        }
        const hold = el && $('.hold', el.closest('.scene') || el),
          h = hold && hold.getBoundingClientRect(),
          held = !!h && Math.abs(h.top) < 2 && h.bottom > HEAD(),
          sky = p === 'sky' && y < 30;
        if (p === 'sky' && !sky) p = el.dataset.then || (night(hour()) ? 'black' : 'white');
        if (y < 30 || (held && !el.hasAttribute('data-free')) || run1 < -14) off1 = false;
        else if (run1 > 26) off1 = true;
        if (y >= 30 && performance.now() < stay1) {
          off1 = true;
          run1 = 0;
        }
        /* on a phone the bar never lies over the logo and the house of the foot */ if (
          y >= 30 &&
          el &&
          el.hasAttribute('data-nobar') &&
          tall1.matches
        ) {
          off1 = true;
          run1 = 0;
        }
        /* only what is really different is written: a class that is written again makes the browser look at the whole page again */
        const is = (e, n, on) => {
          if (e.classList.contains(n) !== !!on) e.classList.toggle(n, !!on);
        };
        is(bar, 'away', off1);
        is(root, 'away', off1);
        if (off1) is(root, 'went', true);
        const veil = !sky && !held && y >= 30 && !(el && el.hasAttribute('data-bare')),
          solid = !!el && el.hasAttribute('data-solid');
        is(bar, 'veil', veil);
        is(bar, 'solid', solid);
        is(bar, 'on', !sky);
        is(bar, 'dark', p === 'black');
        const tn = el && (el._tint ? el._tint() : el.dataset.tint);
        /* the ground of the bar is only mixed while one sees it */
        let gr = '';
        if (tn && !sky) {
          const v = parseInt(tn.slice(1), 16);
          gr = `${v >> 16} ${(v >> 8) & 255} ${v & 255}`;
        }
        if (bar._gr !== gr && (veil || solid || !gr || !narrow.matches)) {
          bar._gr = gr;
          if (gr) bar.style.setProperty('--gr', gr);
          else bar.style.removeProperty('--gr');
        }
        /* the light of the opening tells its colour with its first picture. Until then the ground stays as it is: white would flash behind the clock of a phone */
        const quiet = el ? el.matches('.first') : V.opens(),
          tc = sky ? top : tn || (quiet ? '' : p === 'black' ? '#000000' : '#ffffff');
        tint(tc);
        if (LETS.length) letsGo();
        reading();
      },
      /* the page tells of a step before anything of this picture is changed: whoever measures now gets the places as they are. A moment later the browser would have to work out the whole page once more for it */
      first1 = f => {
        let t = -1,
          q = 0;
        return () => {
          const n = document.timeline ? document.timeline.currentTime : null;
          if (n !== null && n !== t) {
            t = n;
            f();
          } else if (!q)
            q = requestAnimationFrame(() => {
              q = 0;
              f();
            });
        };
      },
      roll = first1(under);
    V.firstThing = first1;
    V.under =
      under; /* a finger that goes sideways. As soon as its way is clear it belongs to the thing it lies on, and the page holds still until it goes; up and down stays the page. A finger never goes quite straight, so a little up and down is allowed. o: from (may it begin here), down, start, move, drop (it was the page), end (with the speed in points a thousandth of a second) */
    V.wipe = (el, o) => {
      let g = null,
        slid = -1e9;
      const mine = e => g && [...e.changedTouches].find(t => t.identifier === g.id),
        go1 = (g, t, e) => {
          g.px = t.clientX;
          g.py = t.clientY;
          g.L.push([e.timeStamp, g.px, g.py]);
          if (g.L.length > 7) g.L.shift();
        };
      el.addEventListener(
        'touchstart',
        e => {
          if (e.touches.length > 1) {
            if (g) {
              const q = g;
              g = null;
              q.on ? o.end?.(q, 0, 0) : o.drop?.(q);
            }
            return;
          }
          const t = e.touches[0];
          if (o.from && !o.from(e, t)) return;
          g = {
            id: t.identifier,
            x: t.clientX,
            y: t.clientY,
            px: t.clientX,
            py: t.clientY,
            on: false,
            L: [[e.timeStamp, t.clientX, t.clientY]],
            e: e.target
          };
          o.down?.(g);
        },
        { passive: true }
      );
      el.addEventListener(
        'touchmove',
        e => {
          const t = mine(e);
          if (!t) return;
          const dx = t.clientX - g.x,
            dy = t.clientY - g.y;
          if (!g.on) {
            if (Math.hypot(dx, dy) < 5) return;
            if (!e.cancelable || Math.abs(dx) < Math.abs(dy) * (g.lean || 0.85)) {
              const q = g;
              g = null;
              o.drop?.(q);
              return;
            }
            g.on = true;
            g.dx = dx;
            g.dy = dy;
            o.start?.(g);
          }
          if (e.cancelable) e.preventDefault();
          go1(g, t, e);
          o.move?.(g);
        },
        { passive: false }
      );
      const off = e => {
        const t = mine(e);
        if (!t) return;
        const q = g;
        g = null;
        if (!q.on) return e.type === 'touchend' ? o.tap?.(q) : o.drop?.(q);
        slid = e.timeStamp;
        const L = q.L.filter(p => e.timeStamp - p[0] < 110),
          a = L[0],
          b = L[L.length - 1],
          dt = a && b ? b[0] - a[0] : 0,
          ok = dt > 7;
        o.end?.(q, ok ? (b[1] - a[1]) / dt : 0, ok ? (b[2] - a[2]) / dt : 0);
      };
      el.addEventListener('touchend', off, { passive: true });
      el.addEventListener('touchcancel', off, { passive: true });
      /* what was wiped is not pressed as well */
      el.addEventListener(
        'click',
        e => {
          if (e.timeStamp - slid < 420) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );
    };
    /* a newer iPhone paints a band at the edge of the screen as soon as something that can be pinned touches that edge, and keeps it as long as the thing can be seen. So a bar that stays at the top can only stay once it is in the upper part of the window, and when it has scrolled away it cannot be seen */ const LETS =
      [];
    V.lets = L => {
      if (!narrow.matches) return;
      for (const e of L) {
        if (!e || LETS.some(q => q.e === e)) continue;
        const s = document.createElement('i');
        s.className = 'let9';
        s.setAttribute('aria-hidden', 'true');
        e.before(s);
        LETS.push({ e, s, m: 0 });
      }
      letsGo();
    };
    const letsGo = () => {
      for (const q of LETS) {
        if (!q.e.isConnected) continue;
        const m =
          q.s.getBoundingClientRect().top > innerHeight * 0.62
            ? 1
            : q.e.parentElement.getBoundingClientRect().bottom < -40
              ? 2
              : 0;
        if (m === q.m) continue;
        q.m = m;
        q.e.classList.toggle('low9', m === 1);
        q.e.style.visibility = m === 2 ? 'hidden' : '';
      }
    };
    V.headBack = () => {
      run1 = -40;
      under();
    };
    V.jump = (y, at) => {
      stay1 = performance.now() + 1100;
      under();
      scrollTo({ top: Math.max(31, y), behavior: at || calm ? 'instant' : 'smooth' });
    };
    addEventListener('scroll', roll, { passive: true });
    /* on some phones the keys take half of the window, and the page gets another height with it: a field that was in sight stays in sight. The bar of the browser is lower than any keys, so nothing moves when it comes and goes */
    let W1 = 0,
      H1 = innerHeight,
      keys0 = 0,
      hush = 0,
      atKeys = true;
    const now0 = () => performance.now(),
      filled = () => {
        const e = document.activeElement;
        return e && e.matches('input,textarea,select') ? e : null;
      };
    addEventListener('resize', () => {
      roll();
      if (VW() !== W1) {
        W1 = VW();
        $$('h1.title').forEach(setTitle);
        fit();
        cut();
        wall.key = '';
        $$('canvas.sky').forEach(again);
      }
      hush = now0() + 500;
      clearTimeout(keys0);
      keys0 = setTimeout(() => {
        const e = filled(),
          d = Math.abs(innerHeight - H1);
        H1 = innerHeight;
        if (!e || !atKeys || d < 130) return;
        const r = e.getBoundingClientRect();
        if (r.top < HEAD() + 6 || r.bottom > innerHeight - 6) e.scrollIntoView({ block: 'center', behavior: 'instant' });
      }, 160);
    });
    addEventListener('focusin', () => (atKeys = true));
    addEventListener(
      'scroll',
      () => {
        const e = now0() > hush && filled();
        if (!e) return;
        const r = e.getBoundingClientRect();
        atKeys = r.bottom > HEAD() && r.top < innerHeight;
      },
      { passive: true }
    );

    /* the other language opens the same thing */
    /* the language somebody chooses is kept */ document.addEventListener(
      'click',
      e => {
        const a = e.target.closest?.('a.tongue');
        if (a)
          try {
            localStorage.setItem(
              'lang',
              a.hreflang || a.lang || (document.documentElement.lang === 'de' ? 'en' : 'de')
            );
          } catch (q) {}
      },
      { capture: true, signal: LIFE.signal }
    );
    $$('a.tongue').forEach(a => {
      a.href += slug || asked ? '?' + [slug, asked].filter(Boolean).join('&') : '';
    });

    /* ---- begin. more.js adds its pages and then calls start ---- */
    const page = document.body.dataset.page;
    V.site = {
      sunHour,
      show1,
      SIZE,
      narrow,
      phone,
      VW,
      turns,
      few,
      takeUp,
      putDown,
      upright,
      names,
      $,
      $$,
      two,
      esc,
      T,
      to,
      slug,
      asked,
      opt,
      now,
      smooth: io,
      calm,
      mar,
      HEAD,
      ink,
      IDS,
      UP,
      again,
      pic,
      lamps,
      row,
      sign,
      deed,
      facts,
      put,
      head,
      title,
      headDay,
      hint,
      flush,
      fit,
      setTitle,
      date,
      dnum,
      wday,
      dt,
      pname,
      spots,
      all,
      today,
      gone,
      past,
      ahead,
      until,
      hour,
      berlin,
      night,
      nightSky,
      onAt,
      sun,
      page,
      HERE,
      L,
      DE,
      root,
      PAGE,
      shows,
      copy,
      measure,
      cut,
      actOf,
      figure,
      dial,
      skyHead,
      share,
      calendar,
      tint,
      strip,
      topIs,
      firstLine,
      under,
      wall,
      isReady: () => ready
    };
    V.now = hour;
    V.start = () => {
      $$('.until').forEach(e => {
        e.hidden = !F.examples;
      }); /* once the real programme is in, the lines about waiting for it are hidden */
      /* a part "From the programme" (added in the back office) says which events it wants. One line for each, with its next day; of a single day all of them */
      $$('ul.rows[data-list]').forEach(ul => {
        const o = JSON.parse(ul.dataset.list),
          of = o.of || [],
          fits = {
            all: () => true,
            d: q => of.includes(q.e.d),
            place: q => of.includes(q.e.place),
            pick: q => of.includes(q.e.id),
            day: q => of.includes(q.day)
          }[o.by],
          L = all.filter(q => fits(q) && !gone(q)),
          one = o.by === 'day' ? L : L.filter((q, i) => L.findIndex(x => x.e === q.e) === i);
        if (one.length) ul.innerHTML = one.map(q => row(q, { date: 1 })).join('');
        else if (!ul.closest('[data-vk-own]')) ul.closest('section').remove();
      });
      if ($('.sites[data-sites]')) {
        V.siteList($('.sites[data-sites]'), spots(['4', '2', '7', '13', '110']));
        V.air($('.own9 .air'));
      }
      if (PAGE[page]) PAGE[page]();
      lists();
      peek();
      lamps();
      rises();
      litLists();
      V.lets($$('.tools,.sift,.hd7,.held>.win,.cast1>canvas'));
      /* what is far away needs no sheet of its own on the graphics card: only the parts of the page near the window have the mark .nr, and only with it will-change (in the css) */
      const nearby = new IntersectionObserver(
        es => es.forEach(e => e.target.classList.toggle('nr', e.isIntersecting)),
        { rootMargin: '80% 0px' }
      );
      $$('main > *').forEach(e => nearby.observe(e));
      const inked = () => {
          $$('h1.title').forEach(setTitle);
          W1 = VW();
          flush();
          fit();
          cut();
        },
        VACF = ['200px VAC', 'KULTRSOMEÄÖÜ'];
      V.began = LIFE.after(V.fontsIn([VACF]), () => {
        inked();
        /* the letters are still on their way, or got lost: when they are there, what was measured without them is measured again */
        if (!V.wrote(VACF)) {
          const again = () => {
              for (const k of Object.keys(size)) size[k] = undefined;
              inked();
              V.redrawAll();
            },
            ask = n =>
              document.fonts
                .load(...VACF)
                .then(L => {
                  if (!L.length || !V.wrote(VACF)) throw 0;
                })
                .catch(async () => {
                  const f = new FontFace('VAC', `url(${V.HERE}fonts/VACCapitals-Bold.woff2)`);
                  await f.load();
                  document.fonts.add(f);
                })
                .then(again, () => n < 5 && setTimeout(ask, 2500 * n, n + 1));
          LIFE.after(null, () => ask(1));
        }
        if (V.begin) V.begin();
        V.mount($('main'));
        V.mount($('footer') || document.body);
        ready = true;
        $$('canvas.sky').forEach(c => {
          if (c.dataset.piece === 'site.week') V.mount($('.wall'));
        });
        under();
        root.classList.add('ready');
        if (location.hash.length > 1) {
          const e = document.getElementById(location.hash.slice(1));
          if (e) e.scrollIntoView({ behavior: 'instant' });
        }
      });
    };

    /* ==== the bar at the side of the window ==== Some systems draw it in grey and take the space from the page. There the page takes the whole window, as everywhere else, and a thin line shows where one is. It can be taken with the mouse */
    {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;top:-99px;width:50px;height:50px;overflow:scroll';
      document.body.append(d);
      const wide = d.offsetWidth - d.clientWidth;
      d.remove();
      if (wide > 2) {
        root.classList.add('bars');
        const b = document.createElement('i');
        b.className = 'bar9';
        b.setAttribute('aria-hidden', 'true');
        document.body.append(b);
        let off = 0,
          q = 0,
          h = 0,
          grab = null;
        const lay = () => {
            q = 0;
            const H = root.scrollHeight,
              v = innerHeight;
            b.hidden = H <= v + 2;
            if (b.hidden) return;
            h = Math.max(40, (v * v) / H - 8);
            b.style.height = h.toFixed(1) + 'px';
            b.style.transform = `translateY(${(4 + (v - h - 8) * clamp(scrollY / (H - v))).toFixed(1)}px)`;
          },
          show = () => {
            if (!q) q = requestAnimationFrame(lay);
            b.classList.add('on');
            clearTimeout(off);
            off = setTimeout(() => {
              if (!grab) b.classList.remove('on');
            }, 1000);
          };
        addEventListener('scroll', show, { passive: true });
        addEventListener('resize', show);
        addEventListener(
          'pointermove',
          e => {
            if (grab)
              scrollTo({
                top: grab.y + ((e.clientY - grab.p) / (innerHeight - h - 8)) * (root.scrollHeight - innerHeight),
                behavior: 'instant'
              });
            else if (e.pointerType === 'mouse' && e.clientX > innerWidth - 20) show();
          },
          { passive: true }
        );
        b.addEventListener('pointerdown', e => {
          e.preventDefault();
          grab = { p: e.clientY, y: scrollY };
          b.setPointerCapture(e.pointerId);
          b.classList.add('held');
        });
        for (const n of ['pointerup', 'pointercancel'])
          b.addEventListener(n, () => {
            grab = null;
            b.classList.remove('held');
            show();
          });
      }
    }

    /* ==== a panel goes the way it came ==== The same in every browser, also with Escape. Who opens it again on its way turns it round */
    const PD = HTMLDialogElement.prototype,
      shut0 = (PD.shut0 ||= PD.close),
      open0 = (PD.open0 ||= PD.showModal),
      soft1 = d => !calm && d.matches('.finder,.buy');
    PD.showModal = function () {
      if (this._go1) {
        clearTimeout(this._go1);
        this._go1 = 0;
        this.classList.remove('going');
        if (this.open) return;
      }
      if (soft1(this) && !this._esc1) {
        this._esc1 = true;
        this.addEventListener('cancel', e => {
          if (e.target === this && !e.defaultPrevented) {
            e.preventDefault();
            this.close();
          }
        });
      }
      open0.call(this);
    };
    PD.close = function (v) {
      if (!this.open || !soft1(this)) return shut0.call(this, v);
      if (this._go1) return;
      this.classList.add('going');
      this._go1 = setTimeout(() => {
        this._go1 = 0;
        this.classList.remove('going');
        if (this.open) shut0.call(this, v);
      }, 360);
    };

    /* ==== what is pressed gives way ==== Everywhere by the same depth, a few points, whatever its size, and it comes back when it is let go. A finger that only wants to scroll presses nothing */
    if (!calm && Element.prototype.animate) {
      let P = null;
      const OUT = 'cubic-bezier(.19,1,.22,1)',
        at = e => getComputedStyle(e).scale,
        down = () => {
          if (!P || P.a) return;
          clearTimeout(P.t);
          P.a = P.e.animate([{ scale: 1 }, { scale: P.k }], { duration: 120, easing: OUT, fill: 'forwards' });
        },
        up = tap => {
          const p = P;
          if (!p) return;
          clearTimeout(p.t);
          if (!p.a && tap) down();
          P = null;
          if (!p.a) return;
          const back = () => {
            const from = at(p.e);
            p.a.cancel();
            p.e.animate([{ scale: from }, { scale: 1 }], { duration: 320, easing: OUT });
          };
          p.a.currentTime < 90 && tap ? setTimeout(back, 90) : back();
        };
      addEventListener(
        'pointerdown',
        e => {
          if (e.button || !e.target.closest) return;
          up();
          const q = e.target.closest('a,button,summary');
          if (!q || q.disabled || q.closest('.head,.bar9') || q.matches('.thing9,.thing9 *')) return;
          const r = q.getBoundingClientRect(),
            z = Math.max(r.width, r.height);
          if (z < 8) return;
          P = { e: q, k: Math.max(0.955, 1 - 6 / z), x: e.clientX, y: e.clientY, a: null, t: 0 };
          if (e.pointerType === 'mouse') down();
          else P.t = setTimeout(down, 60);
        },
        { passive: true }
      );
      addEventListener(
        'pointermove',
        e => {
          if (P && Math.hypot(e.clientX - P.x, e.clientY - P.y) > 9) up();
        },
        { passive: true }
      );
      addEventListener('pointerup', () => up(true), { passive: true });
      for (const n of ['pointercancel', 'blur', 'pagehide']) addEventListener(n, () => up());
    }
  }
);
;window.VACV&&VACV('282326',document.currentScript);
