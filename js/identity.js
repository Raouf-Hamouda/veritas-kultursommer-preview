/* The drawings of the brand book, taken over as they were agreed: lights, clocks, tickets, badges, cards, posters, handwriting. */
/* ---- logo.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, ease, seg } = V;
  V.symbol = (s, cx, cy, R, col, o = {}) => {
    for (let k = 0; k < 12; k++) {
      const e = o.each ? o.each(k) : 1;
      if (!e) continue;
      const q = typeof e === 'number' ? { a: e } : e;
      const d = V.mark(k, cx, cy, R * (q.r || 1), (q.len || V.LEN(k)) * (q.g === undefined ? 1 : q.g));
      if (o.paint) s.lit(d, o.paint(k));
      else s.flat(d, q.c || col, null, null, q.a);
    }
  };
  V.WORD = { w: 317.62, h: 62.43, top: 1.36, base: 61.05 };
  V.word = (s, x, base, cap, col, o = {}) => {
    const k = cap / (V.WORD.base - V.WORD.top);
    V.logo.word.forEach((d, i) => {
      const e = o.each ? o.each(i) : null;
      if (e === 0) return;
      const m = [k, 0, 0, k, x + (e?.x || 0), base - V.WORD.base * k + (e?.y || 0)];
      if (o.paint) s.lit(d, o.paint(i, k, m), m);
      else s.flat(d, col, m, 'nonzero', e?.a);
    });
    return V.WORD.w * k;
  };
  V.wordW = cap => (cap / (V.WORD.base - V.WORD.top)) * V.WORD.w;
  V.WY = 0.5;
  V.line = (s, x, y, h, col, o = {}) => {
    const u = h / 4,
      R = h / 2,
      w0 = o.words || ['Arts &', 'Culture'],
      cap = 2 * u;
    V.symbol(s, x + R, y + R, R, col, { each: o.sym, paint: o.symPaint });
    const wx = x + 5 * u,
      ww = V.word(s, wx, y + 3 * u, cap, col, { each: o.let, paint: o.wordPaint }),
      bx = wx + ww + 2 * u,
      bar = u * 0.2;
    if (o.bar !== 0) s.rect(bx, y + (o.barY || 0) * h, bar, h * (o.bar === undefined ? 1 : o.bar), col);
    const sz = 1.667 * u,
      tx = bx + bar + 1.5 * u,
      c2 = o.c2 || col;
    if (w0.length === 1)
      s.text(w0[0], tx, y + 2 * u + (V.fonts.m.cap / 2000) * cap, cap, {
        f: 'm',
        c: c2,
        ls: -0.012,
        each: o.wl && (i => o.wl(0, i)),
        a: o.wa
      });
    else {
      s.text(w0[0], tx, y + V.WY * u + (V.fonts.m.cap / 1000) * sz, sz, {
        f: 'm',
        c: c2,
        ls: -0.012,
        each: o.wl && (i => o.wl(0, i)),
        a: o.wa
      });
      s.text(w0[1], tx, y + (3 + V.WY) * u, sz, {
        f: 'm',
        c: c2,
        ls: -0.012,
        each: o.wl && (i => o.wl(1, i)),
        a: o.wa
      });
    }
    return tx + Math.max(...w0.map(t => V.width(t, sz, 'm', -0.012))) - x;
  };
  V.lineW = (h, w0 = ['Arts &', 'Culture']) => {
    const u = h / 4;
    return (
      5 * u + V.wordW(2 * u) + 2 * u + 0.2 * u + 1.5 * u + Math.max(...w0.map(t => V.width(t, 1.667 * u, 'm', -0.012)))
    );
  };
  V.dialText = { en: 'ARTS&CULTURE', de: 'KUNST&KULTUR', fest: 'KULTURSOMMER' };
  const veritasRing = [9, 10, 11, 0, 1, 2, 3];
  V.dial = (s, cx, cy, R, col, o = {}) => {
    const str = o.text || V.dialText.en,
      h = o.h || 0.3,
      cap = V.cap('C'),
      size = (h * R) / cap;
    for (let k = 0; k < 12; k++) {
      const e = o.each ? o.each(k) : 1;
      if (e === 0) continue;
      const q = typeof e === 'number' ? { a: e } : e,
        ch = str[k];
      if (!ch) continue;
      const g = V.fonts.C.g[ch],
        a = k * 30 * RAD + (q.rot || 0),
        rr = R * (q.r || 1),
        z = size * (q.z || 1),
        kk = z / 1000,
        amp = ch === '&';
      const wsc = amp ? 0.86 : 1,
        mx = ((g[1] + g[2]) / 2) * kk * wsc,
        c = Math.cos(a),
        si = Math.sin(a),
        by = -(rr - cap * z) + (amp ? -size * 0.055 : 0);
      const m = [
        c * kk * wsc,
        si * kk * wsc,
        -si * kk * wsc,
        c * kk * wsc,
        cx + c * -mx - si * by,
        cy + si * -mx + c * by
      ];
      if (o.paint) {
        const p = o.paint(k, a);
        s.lit(V.tf(g[3], ...m), p);
      } else s.flat(g[3], q.c || col, m, null, q.a);
    }
    if (o.name !== 0) {
      const w = R * (o.nameW || 1.06),
        cp = (w / V.WORD.w) * (V.WORD.base - V.WORD.top);
      V.word(s, cx - w / 2, cy + cp / 2, cp, o.nameC || col, { each: o.nameEach });
    }
  };
  V.round = (s, cx, cy, R, col, o = {}) => {
    const k = R / 148;
    for (let i = 0; i < 7; i++) {
      const e = o.each ? o.each(veritasRing[i]) : 1;
      if (e === 0) continue;
      const m = [k, 0, 0, k, cx - 148 * k, cy - 148.005 * k];
      if (o.paint) s.lit(V.logo.ring[i].d, o.paint(veritasRing[i], k), m);
      else s.flat(V.logo.ring[i].d, col, m, null, typeof e === 'number' ? e : e.a);
    }
    for (let h = 4; h < 9; h++) {
      const e = o.each ? o.each(h) : 1;
      if (e === 0) continue;
      const len = [0.355, 0.355, 0.355, 0.355, 0.355, 0.355, 0.355][h - 4],
        d = V.mark(h, cx, cy, R, len, 0.074);
      if (o.paint) s.lit(d, o.paint(h, 1, true));
      else s.flat(d, col, null, null, typeof e === 'number' ? e : e.a);
    }
  };
  V.hour = (s, cx, cy, R, h, col, o = {}) => {
    const a = (h % 12) * 30,
      th = o.th || 0.1;
    for (let k = 0; k < 12; k++) {
      const d = Math.abs(((k * 30 - a + 540) % 360) - 180);
      if (d < 14) continue;
      s.flat(V.mark(k, cx, cy, R, o.len || 0.27, th), col, null, null, o.dim);
    }
    const r = (a - 90) * RAD,
      c = Math.cos(r),
      n = Math.sin(r);
    s.flat(S.bar(cx + c * R, cy + n * R, cx - c * R * 0.1, cy - n * R * 0.1, R * th * 1.0), o.hc || col);
  };
  V.written = (s, x, y, w, col, c2, o = {}) => {
    const cap = (w / V.WORD.w) * (V.WORD.base - V.WORD.top);
    V.word(s, x, y + cap, cap, col, { each: o.let });
    const T = 'Arts & Culture',
      z = V.fitSize(T, w * 0.985, 'h', 0.012),
      a = -0.052;
    s.group([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + w * 0.012, y + cap + z * 0.86], () => {
      if (o.hand) o.hand(z);
      else {
        s.text(T, 0, 0, z, {
          f: 'h',
          c: c2 || col,
          opt: true,
          ls: 0.012,
          paint: c2 === 'light' ? { l: [0, 0, w, 0], t: [0, 0.9] } : undefined
        });
        if (c2 === 'light') s.flush();
      }
    });
    return cap + z * 1.02;
  };
})();
/* ---- figures.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V;
  const F = V.fig;
  for (const d of V.DISC)
    V.piece('fig.' + d.id, {
      w: 1000,
      h: 1000,
      dur: 24,
      still:
        {
          dance: 0,
          theatre: 5,
          sports: 1.1,
          music: 0.3,
          film: 0.4,
          literature: 0,
          'health-wellness': 1.5,
          'creative-workshops': 0
        }[d.id] || 0,
      draw(s, t, o) {
        s.ground('#000');
        F[d.id](s, 1000, 1000, t, o);
      }
    });
})();
/* ---- pieces.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap, smooth } = V,
    F = V.fig,
    W = 1000,
    A = 1414,
    M = 40;
  const PLACE = {
    Riverside: 'Am Fluss',
    'Clock tower': 'Uhrenturm',
    Courtyard: 'Hof',
    'Building 2': 'Gebäude 2',
    'Building 4': 'Gebäude 4',
    'Building 7': 'Gebäude 7',
    'Building 13': 'Gebäude 13'
  };
  const two = (en, de) => (V.LANG === 'de' && de !== undefined ? de : en);
  V.EVENTS = [
    [
      10,
      1,
      'Morning yoga',
      'Morgenyoga',
      'health-wellness',
      'Riverside',
      '60 minutes, all levels',
      '60 Minuten, für alle'
    ],
    [
      11.5,
      1.5,
      'Guided tour',
      'Führung',
      'art-installations',
      'Clock tower',
      '90 minutes, German and English',
      '90 Minuten, Deutsch und Englisch'
    ],
    [
      14,
      1.25,
      'Workshop',
      'Workshop',
      'creative-workshops',
      'Building 7',
      '75 minutes, from 8 years',
      '75 Minuten, ab 8 Jahren'
    ],
    [15.5, 1, 'Reading', 'Lesung', 'literature', 'Building 13', '60 minutes, in German', '60 Minuten, auf Deutsch'],
    [
      17,
      0.75,
      'Open training',
      'Offenes Training',
      'sports',
      'Courtyard',
      '45 minutes, free entry',
      '45 Minuten, Eintritt frei'
    ],
    [
      18,
      4,
      'Exhibition opening',
      'Vernissage',
      'photography',
      'Building 4',
      'Free entry, open until 22:00',
      'Eintritt frei, bis 22:00 geöffnet'
    ],
    [19, 1.5, 'Tasting', 'Verkostung', 'culinary-arts', 'Courtyard'],
    [19.5, 1.25, 'Fashion show', 'Modenschau', 'fashion', 'Building 7'],
    [20, 2, 'Film night', 'Filmnacht', 'film', 'Building 4'],
    [20.5, 2, 'Concert', 'Konzert', 'music', 'Building 2'],
    [
      21.25,
      1.5,
      'Dance evening',
      'Tanzabend',
      'dance',
      'Building 4',
      '90 minutes, live music',
      '90 Minuten, Livemusik'
    ],
    [23, 1, 'Closing night', 'Finale', 'theatre', 'Building 2', 'Until midnight', 'Bis Mitternacht']
  ].map(([h, l, n, nd, d, p, f, fd], i) => ({
    i,
    h,
    l,
    d,
    key: p,
    get n() {
      return two(n, nd);
    },
    get p() {
      return two(p, PLACE[p]);
    },
    get f() {
      return two(f, fd);
    }
  }));
  const LS = -0.012,
    inkW = (l, z = 1) => V.ink(l, z, 'm', LS).w,
    LH = 62,
    GAP = 46,
    AIR = 34,
    AT = () =>
      two('Summer Culture Festival at VERITAS Park, Wittenberge', 'VERITAS Kultursommer im VERITAS Park, Wittenberge');
  V.month = () => two('May 2027', 'Mai 2027');
  V.footZ = l => (W - 2 * M) / inkW(l || AT());
  V.footH = o => LH + GAP + V.footZ(o && o.line) * V.cap('m') + AIR;
  const foot = (s, o = {}) => {
    const c = o.c || '#fff',
      y = (o.y || A - M) - LH,
      l = o.line || AT(),
      z = V.footZ(l),
      d = o.date || V.month();
    s.text(l, M, y - GAP, z, { f: 'm', c, ls: LS, opt: true });
    V.line(s, M, y, LH, c);
    s.text(d, W - M, y + LH * 0.75, Math.min(z, (W - 2 * M - V.lineW(LH) - 50) / inkW(d)), {
      f: 'm',
      c,
      ls: LS,
      opt: true,
      al: 'r'
    });
  };
  V.foot = foot;
  const NAME = () => two(['SUMMER', 'CULTURE', 'FESTIVAL'], ['KULTUR', 'SOMMER', 'FESTIVAL']);
  V.nameAt = o => {
    const k = o.W / 1000,
      w = o.w || 0.5 * o.W - o.M - 25 * k,
      x2 = 0.505 * o.W,
      zz = NAME().map(l => V.fitSize(l, w)),
      g = 13 * k,
      tot = zz.reduce((a, z) => a + z * V.cap('C') + g, -g),
      end = o.H - o.M - LH * k - GAP * k;
    return { k, w, x2, zz, g, end, top: end - tot };
  };
  V.footName = (s, o) => {
    const q = V.nameAt(o),
      C = typeof o.c === 'function' ? o.c : () => o.c || '#fff',
      L = o.facts,
      z = (o.W - o.M - q.x2) / Math.max(...L.map(l => V.ink(l, 1, 'm', -0.015).w)),
      h = LH * q.k,
      ly = o.H - o.M - h,
      u = h / 4,
      sz = 1.667 * u;
    let y = q.top;
    NAME().forEach((l, i) => {
      const c = C(y + (q.zz[i] * V.cap('C')) / 2);
      y += q.zz[i] * V.cap('C');
      s.text(
        l,
        o.M,
        y,
        q.zz[i],
        o.paint ? { f: 'C', opt: true, paint: o.paint(q.top, q.end) } : { f: 'C', opt: true, c }
      );
      s.text(L[i], q.x2, y, z, { f: 'm', c, ls: -0.015, opt: true });
      y += q.g;
    });
    s.flush();
    const c = C(ly + h / 2);
    V.line(s, o.M, ly, h, c);
    if (o.note)
      o.note.forEach((l, i) =>
        s.text(l, q.x2, ly + (i ? (3 + V.WY) * u : V.WY * u + V.cap('m') * sz), sz, { f: 'm', c, ls: LS, opt: true })
      );
    return q;
  };
  V.monthAt = () => [V.month(), 'VERITAS Park', 'Wittenberge'];
  V.facts = e =>
    (e.day
      ? e.day + (e.h !== undefined && e.withHour ? ', ' + V.hhmm(e.h) : '')
      : V.LANG === 'de'
        ? 'Mai 2027'
        : 'May 2027') + (e.p ? ', ' + e.p : '');
  V.PART = 112;
  const MARKS = [
      [c => S.disc(c, 0, 21), 42],
      [c => [0, 1, 2].map(i => S.rect(c - 21 + i * 16, -21 + i * 7, 10, 42 - i * 14)).join(''), 42],
      null,
      [
        c =>
          S.poly([
            [c, -23],
            [c + 24, 19],
            [c - 24, 19]
          ]),
        48
      ],
      [c => S.band(c, 0, 10, 21, -Math.PI * 0.75, Math.PI * 0.75), 40]
    ],
    NAMES = () =>
      V.LANG === 'de'
        ? [['Partner', 'eins'], ['Partner', 'zwei'], ['PARTNER DREI'], ['Partner', 'vier'], ['Partner', 'fünf']]
        : [['Partner', 'one'], ['Partner', 'two'], ['PARTNER THREE'], ['Partner', 'four'], ['Partner', 'five']];
  V.partners = (s, y, w = W, h = V.PART, n = 5) => {
    s.rect(0, y, w, h, '#fff');
    const cy = y + h / 2,
      z = 25,
      k = NAMES()
        .slice(0, n)
        .map((L, i) => {
          const m = MARKS[i],
            tw = L.length === 1 ? V.width(L[0], 33, 'C') : Math.max(...L.map(l => V.width(l, z, 'b', -0.02)));
          return { L, m, w: (m ? m[1] + 12 : 0) + tw };
        }),
      sum = k.reduce((q, v) => q + v.w, 0),
      gap = n > 1 ? (w - 2 * M - sum) / (n - 1) : 0;
    let x = M;
    k.forEach(q => {
      let u = x;
      if (q.m) {
        s.flat(q.m[0](0), '#000', [1, 0, 0, 1, x + q.m[1] / 2, cy]);
        u += q.m[1] + 12;
      }
      if (q.L.length === 1) s.text(q.L[0], u, cy + (33 * V.cap('C')) / 2, 33, { f: 'C', c: '#000' });
      else q.L.forEach((l, i) => s.text(l, u, cy - 5 + i * z * 0.98 + 1, z, { f: 'b', c: '#000', ls: -0.02 }));
      x += q.w + gap;
    });
  };
  V.partFoot = (s, o) => {
    if (!o.partners) return A;
    V.partners(s, A - V.PART, W, V.PART, Math.min(5, o.partners === true ? 5 : o.partners));
    return A - V.PART;
  };
  const TWO = { 'creative-workshops': ['CREATIVE', 'WORKSHOPS'], 'health-wellness': ['HEALTH &', 'WELLNESS'] };
  for (const d of V.DISC)
    V.piece('poster.' + d.id, {
      dur: 24,
      still: V.pieces['fig.' + d.id].still,
      draw(s, t, o) {
        s.ground('#000');
        const B = V.partFoot(s, o),
          Q = o.e && V.breakTitle(o.e.n, W - 2 * M, B * 0.42, 360, 20),
          L = Q
            ? Q.T
            : V.LANG === 'de'
              ? d.id === 'fine-arts'
                ? ['BILDENDE', 'KUNST']
                : [d.en.toUpperCase()]
              : TWO[d.id] || [d.en.toUpperCase()],
          base = B - M - V.footH() - (Q ? Math.max(0, Q.low - AIR + 18) : 0),
          gap = Q ? Q.gap : 20,
          cap = L.reduce((q, l) => q + Math.min(V.fitSize(l, W - 2 * M) * V.cap('C'), 360) + gap, -gap),
          top = base - cap - Math.max(34, Q ? Q.rise + 16 : 0);
        s.clip(S.rect(0, 0, W, top), () => F[d.id](s, W, top, t, o));
        s.caps(L, M, base, W - 2 * M, { c: '#fff', gap, max: 360 });
        foot(s, { y: B - M, date: o.e ? V.facts(o.e) : undefined });
      }
    });
})();
/* ---- posters.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig,
    W = 1000,
    A = 1414,
    M = 40,
    foot = V.foot,
    WHERE = ['May 2027', 'VERITAS Park, Wittenberge'];
  const tilt = (s, a, x, y, fn) => s.group([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y], fn);
  V.tilt = tilt;
  const inkOn = (s, h, y, y0 = 0, y1 = s.h) =>
    V.hex2lab(V.skyHex(h, clamp((y - y0) / (y1 - y0)), s.k))[0] > 0.62 ? '#000' : '#fff';
  V.inkOn = inkOn;
  V.titleInk = (s, h, y, y0 = 0, y1 = s.h) => (V.isDay(h) ? '#000' : inkOn(s, h, y, y0, y1));
  const isDay = h => {
    h = wrap(h, 24);
    return h >= 5.8 && h < 17.6;
  };
  V.isDay = isDay;
  const HZ = new Map();
  V.horizon = (h, k = 0) => {
    h = wrap(h, 24);
    if (h >= 6.9 && h < 19.2) return -1;
    const key = Math.round(h * 60) + k * 10000;
    let v = HZ.get(key);
    if (v === undefined) {
      v = 2;
      for (let i = 0; i <= 64; i++)
        if (V.hex2lab(V.skyHex(h, i / 64, k))[0] > 0.69) {
          v = i / 64;
          break;
        }
      HZ.set(key, v);
    }
    return v;
  };
  V.skyInk = (s, y) => {
    const q = s.sk;
    return !q ? '#fff' : (y - q.y0) / (q.y1 - q.y0) < V.horizon(q.h, s.k) ? '#fff' : '#000';
  };
  const closeTo = (a, b) => Math.max(0, 1 - Math.abs(wrap(a - b + 6, 12) - 6));
  V.festDial = (s, h, cx, cy, R, r, o = {}) => {
    const day = isDay(h),
      k = o.k || (day ? '#000' : '#fff'),
      now = wrap(h, 12);
    s.lit(S.disc(cx, cy, r), { r: h, l: [0, cy + r, 0, cy - r], via: o.via });
    s.flush();
    V.dial(s, cx, cy, R, k, {
      text: o.text || V.dialText.fest,
      name: 0,
      h: 0.305,
      each: i => {
        const d = closeTo(now, i);
        return {
          r: 1 + 0.03 * d,
          z: 1 + 0.1 * d,
          c: o.k || !s.sk ? undefined : V.skyInk(s, cy - Math.cos(i * 30 * RAD) * R * 0.85)
        };
      }
    });
  };
  const LIST = (V.LISTC = [
      'PHOTOGRAPHY',
      'FINE ARTS',
      'ART INSTALLATIONS',
      'MUSIC',
      'DANCE',
      'FASHION',
      'LITERATURE',
      'CULINARY ARTS',
      'FILM',
      'THEATRE',
      'CREATIVE WORKSHOPS',
      'SPORTS',
      'HEALTH & WELLNESS'
    ]),
    LH = 2828,
    LM = 60;
  const listFoot = (s, y, c = '#fff') => {
    s.text('Summer Culture Festival', LM, y, 27, { f: 'm', c });
    s.text('May 2027, VERITAS Park, Wittenberge', W - LM, y, 27, { f: 'm', c, al: 'r' });
  };
  V.piece('list.night', {
    w: W,
    h: LH,
    dur: 16,
    still: 0,
    draw(s, t) {
      s.ground('#000');
      const b = LH - 170,
        w = W - 2 * LM,
        sum = LIST.reduce((q, l) => q + V.fitSize(l, w) * V.cap('C'), 0),
        gap = (b - 250 - sum) / 12,
        top = 250;
      s.caps(LIST, LM, b, w, {
        gap,
        paint: { l: [0, b, 0, top], via: Array.from({ length: 13 }, (_, i) => [i / 12, V.tri(i / 12 + t / 8)]) }
      });
      s.flush();
      V.line(s, LM, LM, 84, '#fff');
      s.text('2027', W - LM, 134, 150, { f: 'h', al: 'r', c: '#fff' });
      listFoot(s, LH - LM);
    }
  });
  V.piece('list.day', {
    w: W,
    h: LH,
    dur: 48,
    still: 37,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : wrap(t / 2, 24),
        w = W - 2 * LM,
        sum = LIST.reduce((q, l) => q + V.fitSize(l, w) * V.cap('C'), 0),
        gap = (LH - 170 - 250 - sum) / 12;
      s.sky(h);
      let y = LH - 170;
      for (let i = LIST.length - 1; i >= 0; i--) {
        const z = V.fitSize(LIST[i], w),
          c = z * V.cap('C');
        s.text(LIST[i], LM, y, z, { f: 'C', opt: true, c: inkOn(s, h, y - c / 2) });
        y -= c + gap;
      }
      const c = inkOn(s, h, 100);
      V.line(s, LM, LM, 84, c);
      s.text('2027', W - LM, 134, 150, { f: 'h', al: 'r', c });
      listFoot(s, LH - LM, inkOn(s, h, 2760));
    }
  });
  const imgs = (V.imgs = {});
  /* Safari keeps what it has unpacked for a picture as long as the picture holds its file. The drawings use a copy of their own, so on a phone everything lay there twice, all through a visit. Now the picture lets go of its file as soon as the copy is made. It still says how large it is */
  const hollow = i => {
      const L = { src: i.src, width: i.naturalWidth, height: i.naturalHeight, naturalWidth: i.naturalWidth, naturalHeight: i.naturalHeight, complete: true };
      i._file = L.src;
      i.onload = i.onerror = null;
      i.removeAttribute('src');
      for (const k in L) Object.defineProperty(i, k, { value: L[k] });
      /* the packed file stays at hand, so that nothing has to come over the air again */
      fetch(L.src, { cache: 'force-cache' })
        .then(r => (r.ok ? r.blob() : 0))
        .then(b => b && (i._file = URL.createObjectURL(b)))
        .catch(() => {});
    },
    shut = i => {
      const b = i._b;
      i._b = null;
      if (b) b.close ? b.close() : V.mem.drop(b);
    },
    /* the copy, W points wide when the drawing needs it smaller than the file is */
    copy = (i, q) => {
      const w = i.naturalWidth,
        W = i._w1;
      if (!W || W * 1.25 >= w) return createImageBitmap(q);
      const c = document.createElement('canvas');
      c.width = W;
      c.height = Math.round((W * i.naturalHeight) / w);
      c.getContext('2d').drawImage(q, 0, 0, c.width, c.height);
      return c;
    };
  /* a picture whose packed file is at hand can be given back at any time */
  const again9 = i => i._file || i._pack,
    /* Chrome unpacks a packed file aside, without holding the page up */
    open9 = i => {
      const w = i.naturalWidth,
        W = i._w1;
      return !W || !w || W * 1.25 >= w
        ? createImageBitmap(i._pack)
        : createImageBitmap(i._pack, { resizeWidth: W, resizeHeight: Math.round((W * i.naturalHeight) / w), resizeQuality: 'low' });
    };
  /* unpacked beside the page, then copied. A picture that has let go of its file has a helper for this, and the helper is emptied at once */
  V.unpack = i => {
    if (i._comes) return i._comes;
    if (i._pack)
      return (i._comes = open9(i).then(
        b => {
          i._comes = null;
          shut(i);
          i._b = b;
          i._dec = true;
          i._used = performance.now();
        },
        e => {
          i._comes = null;
          throw e;
        }
      ));
    const q = i._file ? new Image() : i;
    if (q !== i) {
      q.decoding = 'async';
      q.src = i._file;
    }
    return (i._comes = q
      .decode()
      .then(() => copy(i, q))
      .then(
        b => {
          i._comes = null;
          shut(i);
          i._b = b;
          i._dec = true;
          i._used = performance.now();
          if (q !== i) q.removeAttribute('src');
          else if (V.mem.phone && V.aside) hollow(i);
        },
        e => {
          i._comes = null;
          throw e;
        }
      ));
  };
  /* it was given back and is wanted again. The drawing that asks is made once more when it has come */
  const recall = i => {
    if (V.onto) i._for.add(V.onto);
    if (!i._comes)
      V.unpack(i).then(
        () => V.came(i),
        () => setTimeout(() => !i._dec && i._for.size && recall(i), 1500)
      );
  };
  V.img = src => {
    const i0 = imgs[src];
    if (i0) {
      if (V.onto) {
        i0._at.add(V.onto._warm || V.onto);
        if (!i0._dec) i0._for.add(V.onto);
      }
      if (!i0._dec && again9(i0)) recall(i0);
      return i0;
    }
    const i = new Image(),
      n = src
        .split('/')
        .pop()
        .replace(/\.\w+$/, '');
    i.decoding = 'async';
    i._for = new Set(V.onto ? [V.onto] : []);
    i._at = new Set(V.onto ? [V.onto._warm || V.onto] : []);
    let miss = 0;
    /* on the way with a weak signal a picture can get lost: it is asked for again, a few times and always a little later */
    i.onerror = () => {
      if (miss++ < 5) setTimeout(() => (i.src = i.src), 1500 * miss * miss);
    };
    i.onload = () => {
      const f = () => {
          i._dec = true;
          i._used = performance.now();
          V.came(i);
          if (miss) {
            V.mem.trim();
            V.redrawAll();
          }
        },
        g = () => {
          i.decode ? i.decode().then(f, f) : f();
        };
      if (!window.createImageBitmap || !/^https?:/.test(i.src)) return g();
      /* Safari and Firefox let the whole page wait while a file is unpacked into a bitmap, 25 to 60 thousandths of a second each. There the picture is unpacked aside and then only copied */ if (
        V.aside &&
        i.decode
      )
        return V.unpack(i).then(f).catch(g);
      fetch(i.src)
        .then(r => {
          if (!r.ok) throw 0;
          return r.blob();
        })
        .then(q => createImageBitmap(q).then(b => ((i._pack = q), b)))
        .then(b => {
          i._b = b;
          f();
        })
        .catch(g);
    };
    i.src = (V.PHOTOS && V.PHOTOS[n]) || src;
    return (imgs[src] = i);
  };
  /* a picture is there when it is unpacked. Painted a moment earlier, while it is being unpacked, it comes out empty in Safari, and a sheet that is kept would stay empty */
  V.there = i => !!(i.complete && i.naturalWidth && i._dec);
  /* what is painted of a picture: the decoded one, made beside the page, so that the first time it is painted holds nothing up. Where a browser cannot do that, the picture itself */
  V.pic = i => {
    if (!i || !i._b) return i;
    i._used = performance.now();
    return i._b;
  };
  /* what one sees first of a page is always ready: its pictures stay as long as the page is open. When one comes back to the page later, they are unpacked before it is shown (stay.js), and those of the place where one was */
  const LOOKS = new Map(),
    /* the scene counts, not the drawing: a drawing that stays while one scrolls has moved along with it */
    opens = c =>
      c.isConnected &&
      (c._first ??= (c.closest('main > *') || c).getBoundingClientRect().top + scrollY < innerHeight / 2);
  V.looks = id => {
    const L = Object.values(imgs).filter(again9),
      by = f => L.filter(i => [...i._at].some(f));
    LOOKS.set(id, [by(opens), by(c => c.isConnected && V.nears(c))]);
  };
  V.ready = (id, there) => {
    const [top, place] = LOOKS.get(id) || [[], []],
      L = new Set(there ? [...top, ...place] : top),
      W = [];
    for (const i of L) {
      i._hold = performance.now() + 3000;
      if (!i._dec) W.push(V.unpack(i).catch(() => {}));
    }
    return W.length ? Promise.race([Promise.all(W), new Promise(f => setTimeout(f, 400))]) : null;
  };
  /* the unpacked pictures that nobody paints any more are given back. The files stay, and are unpacked again when they are wanted */
  const noPics = (but = 0) => {
    const n = performance.now();
    for (const i of Object.values(imgs)) {
      if (!i._b) continue;
      const near = [...i._at].some(c => c.isConnected && V.nears(c)),
        idle = n - (i._used || 0);
      /* a picture without its file stays as long as one of its drawings is near the screen: it may be asked for at any moment */
      if (near ? again9(i) || idle < 2 * but : idle < but) continue;
      if (again9(i) && (n < (i._hold || 0) || [...i._at].some(opens))) continue;
      shut(i);
      i._at.clear();
      if (again9(i)) i._dec = false;
    }
  };
  /* a drawing says how many points wide it needs these pictures. On a phone the copy is then kept in that size: the power house weighs a fourth */
  V.fit = (L, want) => {
    if (V.cold) return;
    const n = performance.now();
    for (const i of L) {
      const b = i._b,
        w = i.naturalWidth;
      if (!w) continue;
      /* two drawings may want the same picture in two sizes: the larger one counts as long as it is asked for */
      const W = Math.min(w, n - (i._wide || -1e9) < 6000 ? Math.max(want, i._w1 || 0) : want);
      if (want >= (i._w1 || 0) || W === Math.min(w, want)) i._wide = n;
      i._w1 = W;
      if (!b) continue;
      if (b.width < W - 1 && b.width < w) {
        /* the drawing has grown: once more from the file */
        if (again9(i)) {
          i._dec = false;
          recall(i);
        } else shut(i);
      } else if (b.width > W * 1.25) {
        const c = copy(i, b);
        if (c.getContext) {
          shut(i);
          i._b = c;
        }
      }
    }
  };
  V.mem.free('pictures', () => noPics());
  V.mem.tidy('pictures', noPics);
  V.IMG = 'img/';
  let shots = 0;
  const grey = new Map(),
    noGrey = () => {
      V.mem.dropSoon(grey.values());
      grey.clear();
    },
    /* the one that was not needed for the longest time goes first */
    keepGrey = (key, c) => {
      grey.set(key, c);
      let b = 0;
      for (const q of grey.values()) b += q.width * q.height * 4;
      for (const [k, q] of grey) {
        if (q === c || (grey.size <= 40 && !(V.mem.phone && b > 14e6))) break;
        grey.delete(k);
        b -= q.width * q.height * 4;
        V.mem.dropSoon([q]);
      }
    };
  V.mem.free('photographs', noGrey);
  V.photoLight = (s, src, x, y, w, h, ramp, o = {}) => {
    const im = V.img(V.IMG + src + (o.map ? '-map.webp' : '.jpg'));
    if (!im.complete || !im.naturalWidth || (s.mode !== 'svg' && !im._dec)) return false;
    if (s.mode === 'svg') {
      s.image(im, x, y, w, h, o);
      return true;
    }
    const key = [src, w | 0, h | 0, o.x ?? 0.5, o.y ?? 0.5, o.zoom || 1, o.g || 1, o.lift || 0].join('|');
    let c = grey.get(key);
    if (c) {
      grey.delete(key);
      grey.set(key, c);
    }
    /* a photograph that is already kept as a light map: nothing has to be read back, so nothing waits */
    if (!c && o.map) {
      const W1 = Math.min(1600, Math.round(w * 1.4)),
        H1 = Math.round((W1 * h) / w);
      c = document.createElement('canvas');
      c.width = W1;
      c.height = H1;
      const g = c.getContext('2d');
      g.drawImage(V.pic(im), 0, 0, W1, H1);
      for (const [how, f] of [
        ['multiply', '#ff0000'],
        ['lighter', '#000280']
      ]) {
        g.globalCompositeOperation = how;
        g.fillStyle = f;
        g.fillRect(0, 0, W1, H1);
      }
      keepGrey(key, c);
    }
    /* while the page prepares itself: one photograph at a time */
    if (!c && V.prep) {
      if (V.prep.done) {
        V.prep.more = true;
        return false;
      }
      V.prep.done = true;
    }
    if (!c) {
      const W1 = Math.min(1600, Math.round(w * 1.4)),
        H1 = Math.round((W1 * h) / w);
      c = document.createElement('canvas');
      c.width = W1;
      c.height = H1;
      const g = c.getContext('2d', { willReadFrequently: true }),
        iw = im.naturalWidth,
        ih = im.naturalHeight,
        z = Math.max(W1 / iw, H1 / ih) * (o.zoom || 1),
        sw = W1 / z,
        sh = H1 / z;
      g.drawImage(V.pic(im), (iw - sw) * (o.x ?? 0.5), (ih - sh) * (o.y ?? 0.5), sw, sh, 0, 0, W1, H1);
      const d = g.getImageData(0, 0, W1, H1),
        a = d.data,
        hist = new Uint32Array(256),
        lum = new Uint32Array(1024),
        e = new Uint32Array(a.buffer),
        n = e.length;
      let many = 0;
      for (let i = 0; i < n; i += 3) {
        const v = e[i];
        hist[((v & 255) * 77 + ((v >> 8) & 255) * 151 + ((v >> 16) & 255) * 28) >> 8]++;
        many++;
      }
      let lo = 0,
        hi = 255,
        q = 0;
      while ((q += hist[lo]) < many * 0.01) lo++;
      q = 0;
      while ((q += hist[hi]) < many * 0.008) hi--;
      /* one table for all points: a photograph is ready in a few milliseconds */
      for (let i = 0; i < 1024; i++)
        lum[i] =
          0xff800200 +
          Math.round(lerp(o.lift || 0, 1, Math.pow(clamp(((i / 1023) * 255 - lo) / (hi - lo)), o.g || 1)) * 255);
      for (let i = 0; i < n; i++) {
        const v = e[i];
        e[i] = lum[(((v & 255) * 77 + ((v >> 8) & 255) * 151 + ((v >> 16) & 255) * 28) >> 6) & 1023];
      }
      g.putImageData(d, 0, 0);
      keepGrey(key, c);
    }
    s.flush();
    s.own(
      [x, y, x + w, y + h],
      ramp,
      () => ({
        sg: V.sig(c._n || (c._n = ++shots), x, y, w, h),
        pat: { c, sx: w / c.width, sy: h / c.height, x, y },
        fn: m => {
          m.imageSmoothingQuality = 'high';
          m.drawImage(c, x, y, w, h);
        }
      }),
      true
    );
    s.flush();
    return true;
  };
  V.photoRamp = (k = 0) => {
    const L = V.light(k),
      m = V.mixHex;
    return (
      L.R.photo ||
      (L.R.photo = V.ramp([
        [0, '#000000'],
        [0.16, m('#000000', L.c.d, 0.8)],
        [0.34, m(L.c.d, L.c.b, 0.45)],
        [0.52, L.c.b],
        [0.68, L.w.b],
        [0.84, m(L.w.b, L.w.p, 0.6)],
        [1, L.w.p]
      ]))
    );
  };
  V.towerSky = (s, h, x, base, height, o = {}) => {
    const im = V.img(V.IMG + 'tower-cut.webp');
    if (!im.complete || !im.naturalWidth || (s.mode !== 'svg' && !im._dec)) return false;
    const w = (height * im.naturalWidth) / im.naturalHeight;
    if (!V.tinted(s, im, x, base - height, w, height, h, { keep: 0.62 })) return false;
    const night = clamp(1 - (V.hex2lab(V.skyHex(h, 0.5, s.k))[0] - 0.2) / 0.55);
    if (o.clock !== 0) {
      const k = height / 1225;
      V.clockFace(s, x + 335.8 * k, base - height + 530 * k, k, h, night);
    }
    return true;
  };
  V.clockFace = (s, cx, cy, k, h, night) => {
    const hand = (a, L, wd, col, dx, dy, al) => {
      const c = Math.sin(a),
        n = -Math.cos(a),
        P = (r, q) => [cx + dx + c * r * k - n * q * k, cy + dy + n * r * k + c * q * k];
      s.flat(
        S.poly([
          P(-26, 5),
          P(L * 0.55, wd),
          P(L * 0.92, 2.2),
          P(L, 0),
          P(L * 0.92, -2.2),
          P(L * 0.55, -wd),
          P(-26, -5)
        ]),
        col,
        null,
        null,
        al
      );
    };
    const A = (h % 12) * 30 * RAD,
      B = (h % 1) * 360 * RAD,
      col = V.mixHex('#d5dcdf', '#8f86d8', night * 0.55),
      sh = '#140708';
    for (const [a, L, w] of [
      [A, 116, 13.5],
      [B, 176, 11.5]
    ])
      hand(a, L, w, sh, -13 * k, 15 * k, 0.5);
    hand(A, 116, 13.5, col, 0, 0);
    hand(B, 176, 11.5, col, 0, 0);
    s.flat(S.disc(cx, cy, 13 * k), V.mixHex('#eef1f2', '#a49ce8', night * 0.55));
    s.flat(S.disc(cx, cy, 5 * k), '#6b6f72');
  };
})();
/* ---- print.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig,
    foot = V.foot,
    tilt = V.tilt;
  const days = {};
  V.dayRamp = (h0, h1, k = 0) => {
    const key = [h0, h1, k].join();
    if (days[key]) return days[key];
    const L = V.light(k),
      n = 28,
      st = [];
    for (let i = 0; i <= n; i++) {
      const h = lerp(h0, h1, i / n);
      st.push([i / n, V.hex2lab(V.sample(L.skyAt(Math.min(h, 23.999)), h > 20 ? 0.56 + (h - 20) * 0.075 : 0.56))]);
    }
    return (days[key] = V.ramp(st));
  };
  const inkAt = (r, t) => (V.hex2lab(V.sample(r, t))[0] > 0.68 ? '#000' : '#fff');
  V.picto = (s, id, x, y, z, c, a) => s.flat(V.pictos[id].d, c, [z / 100, 0, 0, z / 100, x, y], 'nonzero', a);
  const WEEK = (() => {
    const R = V.rnd(11),
      D = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const P = [
      [
        [10, 1.5, 0],
        [14, 3, 2],
        [18, 1.5, 3],
        [20, 2.3, 8]
      ],
      [
        [11.5, 1.5, 1],
        [15.5, 1.5, 3],
        [17, 2, 4],
        [20.5, 2, 9]
      ],
      [
        [10, 1.5, 0],
        [13, 2.5, 2],
        [16, 1.5, 4],
        [19, 2, 6]
      ],
      [
        [11.5, 1.5, 1],
        [14, 3, 2],
        [18, 2, 5],
        [21.25, 1.75, 10]
      ],
      [
        [10, 1.5, 0],
        [12.5, 2, 6],
        [15.5, 1.5, 3],
        [18, 1.25, 5],
        [19.5, 1.5, 7],
        [21.25, 2, 9]
      ],
      [
        [10, 1.25, 0],
        [11.5, 1.75, 1],
        [14, 1.25, 2],
        [15.5, 1.25, 3],
        [16.75, 1.15, 4],
        [18, 1.3, 5],
        [19.5, 1.5, 7],
        [21.25, 1.6, 10],
        [23, 1, 11]
      ],
      [
        [10, 1.5, 0],
        [12, 2.5, 6],
        [15, 2, 3],
        [17.5, 1.5, 4],
        [20, 2.5, 8]
      ]
    ];
    return D.map((d, i) => ({ d, e: P[i].map(([h, l, k]) => ({ h, l, e: V.EVENTS[k] })) }));
  })();
  V.piece('prog.week', {
    w: 2000,
    h: 1240,
    dur: 20,
    still: 20,
    draw(s, t) {
      const W = 2000,
        H = 1240,
        M = 48;
      s.ground('#000');
      const x0 = M + 92,
        y0 = 150,
        y1 = H - 60,
        h0 = 10,
        h1 = 24,
        Y = h => lerp(y0, y1, (h - h0) / (h1 - h0)),
        cw = (W - M - x0 + 14) / 7,
        r = V.dayRamp(h0, h1, s.k),
        T = h => (h - h0) / (h1 - h0);
      for (let h = h0; h <= 24; h += 2) {
        s.text(V.hhmm(h % 24), M, Y(h) + (h === 24 ? 0 : 24), 27, { f: 'm', c: '#fff' });
        s.rect(x0, Y(h), W - M - x0, 1.2, '#4a4a55');
      }
      WEEK.forEach((d, i) => {
        const x = x0 + i * cw;
        s.text(d.d, x + 2, 104, 40, { f: 'c', c: '#fff' });
        d.e.forEach((e, j) => {
          const p = ease.out(seg(t, 0.15 + i * 0.12 + j * 0.09, 1.1 + i * 0.12 + j * 0.09));
          if (p <= 0) return;
          const a = Y(e.h) + 3,
            b = lerp(a, Y(Math.min(24, e.h + e.l)) - 3, p);
          s.lit(S.rect(x, a, cw - 14, b - a), { r, l: [0, y0, 0, y1] });
        });
      });
      s.flush();
      WEEK.forEach((d, i) => {
        const x = x0 + i * cw;
        d.e.forEach((e, j) => {
          const p = seg(t, 0.7 + i * 0.12 + j * 0.09, 1.3 + i * 0.12 + j * 0.09);
          if (p <= 0) return;
          const a = Y(e.h) + 3,
            c = e.h >= 22 ? '#fff' : inkAt(r, T(e.h + 0.35));
          s.text(V.hhmm(e.h), x + 14, a + 33, 25, { f: 'b', c, a: p });
          s.text(e.e.n, x + 14, a + 63, 25, { f: 'm', c, ls: -0.012, a: p });
        });
      });
    }
  });
})();
/* ---- site.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig,
    foot = V.foot,
    tilt = V.tilt;
  V.lightLine = (h, k) => {
    for (let i = 0; i <= 240; i++) if (V.hex2lab(V.skyHex(h, i / 240, k))[0] > 0.57) return i / 240;
    return 1;
  };
  V.twoInks = (s, draw) => {
    const { h, y0, y1 } = s.sk,
      y = V.lightLine(h, s.k),
      Y = lerp(y0, y1, y),
      F = 4e3;
    if (y > 0) s.clip(S.rect(-F, -F, 3 * F, Y + F), () => draw('#ffffff'));
    if (y < 1) s.clip(S.rect(-F, Y, 3 * F, 3 * F), () => draw('#000000'));
  };
  const lum = c => {
    const n = parseInt(c.slice(1), 16),
      q = v => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
    return 0.2126 * q(n >> 16) + 0.7152 * q((n >> 8) & 255) + 0.0722 * q(n & 255);
  };
  V.oneInk = L => {
    const q = L.map(lum);
    return (Math.min(...q) + 0.05) / 0.05 >= 1.05 / (Math.max(...q) + 0.05) ? '#000000' : '#ffffff';
  };
  V.piece('banner.fest', {
    w: 600,
    h: 2400,
    dur: 48,
    still: 41,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : wrap(t / 2, 24),
        W = 600,
        H = 2400,
        M = 40,
        lh = (W - 2 * M) / V.lineW(1),
        yb = H - M - lh - 62,
        L = 'KULTURSOMMER',
        z = V.fitSize(L, yb - 612),
        cap = z * V.cap('C');
      s.sky(h);
      V.festDial(s, h, 300, 300, 256, 152);
      V.twoInks(s, c => {
        s.group([0, -1, 1, 0, M + cap, yb], () => s.text(L, 0, 0, z, { f: 'C', opt: true, c }));
        s.group([0, -1, 1, 0, W - M, yb], () => s.text('2027', 0, 0, 226, { f: 'h', c }));
        V.line(s, M, H - M - lh, lh, c);
      });
    }
  });
  V.nextEvents = (h, n) => {
    const E = V.EVENTS,
      i = E.findIndex(e => e.h + 1 > h);
    return (i < 0 ? E : [...E.slice(i), ...E]).slice(0, n);
  };
  V.rowEvent = (s, e, x, y, w, q, o = {}) => {
    const on = o.h >= e.h && o.h < e.h + 1,
      tx = x + q + q * 0.25,
      ink = V.oneInk([0.2, 0.35, 0.5, 0.65, 0.8].map(v => V.skyHex(e.h, v, s.k))),
      p = q * 0.64;
    s.lit(S.rect(x, y, q, q), { r: e.h, l: [0, y, 0, y + q] });
    s.flush();
    V.picto(s, e.d, x + (q - p) / 2, y + (q - p) / 2, p, ink);
    s.text(e.n, tx, y + q * 0.44, q * 0.345, { f: 'm', c: '#fff', ls: -0.015 });
    s.text(on ? e.p + ', now' : e.p, tx, y + q * 0.83, q * 0.26, { c: '#cfcbe6' });
    s.text(V.hhmm(e.h), x + w, y + q * 0.47, q * 0.44, { f: 'C', al: 'r', c: '#fff' });
    V.hour(s, x + w - q * 0.165, y + q * 0.78, q * 0.165, e.h, '#fff', { th: 0.15, len: 0.3 });
    if (!o.last) s.rect(tx, y + q + q * 0.1, x + w - tx, Math.max(1.5, q * 0.014), '#4a4560');
  };
  V.piece('board', {
    w: 900,
    h: 2400,
    dur: 24,
    live: true,
    still: 0,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : o.run ? wrap(9 + t * 0.7, 24) : V.now(),
        W = 900,
        H = 2400,
        M = 54;
      s.ground('#000');
      s.sky(h, { box: [0, 0, W, 900] });
      V.festDial(s, h, W / 2, 450, 398, 236);
      const a = (h % 12) * 30 * RAD,
        m = (h % 1) * 360 * RAD,
        ink = V.oneInk([0.12, 0.3, 0.5, 0.7, 0.88].map(q => V.skyHex(h, q, s.k))),
        hd = (an, l, w) =>
          s.flat(
            S.bar(450 - Math.sin(an) * 40, 450 + Math.cos(an) * 40, 450 + Math.sin(an) * l, 450 - Math.cos(an) * l, w),
            ink
          );
      hd(a, 138, 26);
      hd(m, 214, 15);
      s.caps(['TODAY'], M, 900 + 60 + 190, W - 2 * M, { c: '#fff', max: 190 });
      V.nextEvents(h, 6).forEach((e, i) => V.rowEvent(s, e, M, 1224 + i * 172, W - 2 * M, 141, { h, last: i === 5 }));
      V.line(s, M, H - M - 62, 62, '#fff');
      s.text(V.hhmm(h), W - M, H - M - 12, 60, { f: 'C', al: 'r', c: '#fff' });
    }
  });
  const PW = 1080,
    PH = 1350;
  V.piece('post.count', {
    w: PW,
    h: PH,
    dur: 4,
    still: 2.4,
    draw(s, t, o) {
      const i = o.i || 0,
        ch = 'KULTURSOMMER'[i],
        left = 12 - i,
        h = lerp(5.5, 21.5, i / 11),
        p = ease.out(seg(t, 0, 0.9));
      s.sky(h);
      const c = V.isDay(h) ? '#000' : '#fff',
        g = V.fonts.C.g[ch],
        wd = (g[2] - g[1]) / 1000,
        z = Math.min(820 / wd, 980 / V.cap('C')),
        cap = z * V.cap('C'),
        cx = PW / 2,
        by = 620 + cap / 2;
      const rot = (1 - p) * -0.52;
      s.group([Math.cos(rot), Math.sin(rot), -Math.sin(rot), Math.cos(rot), cx, 3000], () =>
        s.text(ch, 0, by - 3000, z, {
          f: 'C',
          al: 'c',
          opt: true,
          paint: { r: h, l: [0, by - 3000, 0, by - 3000 - cap] }
        })
      );
      s.flush();
      V.line(s, 48, PH - 48 - 62, 62, V.inkOn(s, h, 1270), { sym: k => ({ a: 1, len: k === i ? 1.02 : V.LEN(0) }) });
      /* the mark of its clock that is long counts the letters */ s.text(
        left === 1 ? 'One day' : left + ' days',
        PW - 48,
        PH - 56,
        92,
        { f: 'h', al: 'r', c: V.inkOn(s, h, 1280) }
      );
    }
  });
  V.piece('story.now', {
    w: 1080,
    h: 1920,
    dur: 48,
    still: 41,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : wrap(t / 2, 24),
        M = 60,
        W = 1080,
        H = 1920,
        LG = 84,
        C = V.cap('C'),
        Q = V.hourLight(h),
        hhmm = V.hhmm(Math.floor(h * 60) / 60).split(':'),
        z = V.fitSize('00:00', W - 2 * M),
        cap = z * C,
        foot = H - M - LG - M,
        tz = V.fitSize('WITTENBERGE', W - 2 * M) * C,
        y0 = M + cap,
        y1 = foot - tz,
        r = Math.min((W - 2 * M) / 2, (y1 - y0) / 2 - M),
        cy = (y0 + y1) / 2,
        ink = [0, 1].map(i => V.ink(hhmm[i], z, 'C')),
        l = M + ink[0].w,
        q = W - M - ink[1].w,
        c = Q.ink((M + cap / 2) / H);
      s.lit(S.rect(0, 0, W, H), { r: Q.sky, l: [0, H, 0, 0] });
      s.lit(S.disc(W / 2, cy, r), { r: Q.sun, l: [0, cy + r, 0, cy - r] });
      s.flush();
      /* the hours stand on the left margin, the minutes on the right one, the colon in the middle between them */ s.text(
        hhmm[0],
        M,
        M + cap,
        z,
        { f: 'C', opt: true, c }
      );
      s.text(':', (l + q) / 2, M + cap, z, { f: 'C', al: 'c', opt: true, c });
      s.text(hhmm[1], W - M, M + cap, z, { f: 'C', al: 'r', opt: true, c });
      s.caps(['WITTENBERGE'], M, foot, W - 2 * M, { c: Q.ink((foot - tz / 2) / H) });
      const y = H - M - LG,
        k = Q.ink((y + LG / 2) / H);
      V.line(s, M, y, LG, k);
      s.text('The light of this hour', W - M, y + LG / 2 + (36 * V.cap('m')) / 2, 36, {
        f: 'm',
        al: 'r',
        opt: true,
        c: k
      });
    }
  });
})();
/* ---- hand.js ---- */
(() => {
  const V = window.VAC,
    { lerp, clamp, seg, ease } = V;
  const W = {
    A: [
      [
        [80, 10],
        [140, -200],
        [195, -400],
        [250, -450],
        [330, -350],
        [450, -170],
        [580, -5]
      ],
      [
        [35, -145],
        [200, -160],
        [400, -180],
        [545, -185]
      ]
    ],
    r: [
      [
        [60, -345],
        [118, -200],
        [160, -40],
        [172, 30]
      ],
      [
        [165, -60],
        [172, -200],
        [203, -325],
        [262, -400],
        [330, -412],
        [395, -380]
      ]
    ],
    t: [
      [
        [145, -585],
        [170, -350],
        [200, -150],
        [225, 15]
      ],
      [
        [-20, -250],
        [120, -290],
        [250, -310],
        [450, -320]
      ]
    ],
    s: [
      [
        [320, -335],
        [240, -380],
        [150, -385],
        [80, -340],
        [75, -280],
        [130, -210],
        [220, -150],
        [310, -80],
        [345, 0],
        [310, 55],
        [240, 68],
        [160, 30],
        [128, -40],
        [150, -100]
      ]
    ],
    '&': [
      [
        [405, -10],
        [330, -90],
        [240, -180],
        [150, -262],
        [118, -340],
        [130, -430],
        [200, -478],
        [290, -460],
        [342, -380],
        [310, -300],
        [220, -240],
        [130, -190],
        [105, -120],
        [140, -55],
        [220, -35],
        [300, -75],
        [355, -140],
        [385, -205]
      ]
    ],
    C: [
      [
        [330, -440],
        [270, -470],
        [190, -452],
        [110, -370],
        [70, -250],
        [90, -150],
        [160, -80],
        [260, -45],
        [370, -45],
        [470, -75],
        [540, -140],
        [550, -210],
        [515, -245]
      ]
    ],
    u: [
      [
        [105, -350],
        [90, -200],
        [100, -90],
        [150, -10],
        [215, 10],
        [290, -20],
        [350, -100],
        [385, -220],
        [385, -340]
      ]
    ],
    l: [
      [
        [70, -570],
        [95, -380],
        [125, -150],
        [135, -15]
      ]
    ],
    e: [
      [
        [45, -165],
        [200, -170],
        [370, -190],
        [425, -240],
        [400, -310],
        [310, -335],
        [200, -310],
        [120, -230],
        [110, -120],
        [160, -40],
        [270, -5],
        [380, -30],
        [485, -95]
      ]
    ],
    0: [
      [
        [260, -400],
        [110, -350],
        [62, -210],
        [110, -70],
        [260, -22],
        [430, -85],
        [485, -210],
        [420, -345],
        [255, -400]
      ]
    ],
    1: [
      [
        [20, -285],
        [110, -350],
        [210, -430],
        [268, -400],
        [290, -250],
        [300, -50]
      ]
    ],
    2: [
      [
        [75, -410],
        [130, -480],
        [210, -495],
        [300, -460],
        [332, -370],
        [290, -260],
        [190, -140],
        [85, -40],
        [220, -32],
        [425, -8]
      ]
    ],
    3: [
      [
        [25, -430],
        [100, -480],
        [220, -500],
        [330, -430],
        [310, -330],
        [190, -280],
        [330, -250],
        [430, -150],
        [400, -50],
        [280, -22],
        [150, -60],
        [110, -115]
      ]
    ],
    7: [
      [
        [5, -455],
        [170, -455],
        [290, -430],
        [330, -330],
        [325, -150],
        [315, 0]
      ],
      [
        [65, -245],
        [280, -240],
        [510, -225]
      ]
    ],
    8: [
      [
        [400, -400],
        [300, -470],
        [170, -450],
        [110, -370],
        [170, -290],
        [300, -260],
        [420, -200],
        [450, -130],
        [380, -30],
        [250, -20],
        [120, -60],
        [90, -160],
        [150, -250],
        [300, -290],
        [390, -340],
        [400, -400]
      ]
    ],
    9: [
      [
        [430, -400],
        [300, -450],
        [130, -420],
        [30, -310],
        [80, -230],
        [180, -222],
        [310, -300],
        [400, -400],
        [395, -250],
        [375, -50],
        [370, 60]
      ]
    ],
    a: [
      [
        [440, -300],
        [400, -365],
        [330, -385],
        [230, -330],
        [130, -230],
        [70, -120],
        [95, -55],
        [170, -50],
        [270, -110],
        [350, -220],
        [395, -300]
      ],
      [
        [385, -270],
        [382, -150],
        [415, -65],
        [480, -45],
        [555, -78]
      ]
    ],
    b: [
      [
        [50, -580],
        [80, -400],
        [100, -200],
        [112, -95]
      ],
      [
        [118, -200],
        [190, -330],
        [310, -375],
        [420, -310],
        [457, -210],
        [410, -110],
        [320, -68],
        [220, -100],
        [130, -165]
      ]
    ],
    c: [
      [
        [315, -300],
        [260, -350],
        [190, -355],
        [110, -300],
        [72, -190],
        [100, -80],
        [190, -20],
        [290, -40],
        [350, -78]
      ]
    ],
    d: [
      [
        [395, -310],
        [300, -330],
        [190, -310],
        [105, -235],
        [85, -140],
        [130, -45],
        [210, -15],
        [310, -50],
        [390, -150],
        [425, -250]
      ],
      [
        [438, -545],
        [432, -400],
        [435, -250],
        [460, -140],
        [520, -80],
        [580, -70],
        [640, -92]
      ]
    ],
    g: [
      [
        [430, -310],
        [300, -335],
        [180, -290],
        [85, -205],
        [58, -130],
        [95, -60],
        [180, -48],
        [300, -90],
        [400, -190],
        [460, -290]
      ],
      [
        [485, -360],
        [480, -200],
        [475, -50],
        [450, 100],
        [390, 220],
        [310, 256],
        [230, 235],
        [160, 145]
      ]
    ],
    h: [
      [
        [72, -490],
        [100, -300],
        [115, -120],
        [122, 15]
      ],
      [
        [130, -20],
        [180, -140],
        [260, -245],
        [350, -285],
        [420, -220],
        [450, -110],
        [464, 5]
      ]
    ],
    i: [
      [
        [94, -355],
        [105, -180],
        [115, 5]
      ],
      [
        [80, -550],
        [140, -548]
      ]
    ],
    j: [
      [
        [125, -345],
        [160, -180],
        [175, 0],
        [160, 130],
        [90, 208],
        [0, 180],
        [-105, 95]
      ],
      [
        [110, -511],
        [170, -509]
      ]
    ],
    k: [
      [
        [86, -505],
        [102, -300],
        [112, -120],
        [118, 5]
      ],
      [
        [365, -385],
        [310, -290],
        [230, -210],
        [185, -150],
        [200, -95],
        [300, -25],
        [400, 20],
        [505, 42]
      ]
    ],
    m: [
      [
        [75, -305],
        [105, -180],
        [125, -60],
        [134, 25]
      ],
      [
        [145, -60],
        [170, -190],
        [215, -290],
        [265, -318],
        [320, -270],
        [360, -150],
        [386, -5]
      ],
      [
        [390, -60],
        [420, -180],
        [470, -265],
        [535, -292],
        [590, -230],
        [615, -100],
        [637, 45]
      ]
    ],
    n: [
      [
        [85, -405],
        [105, -250],
        [118, -110],
        [126, -25]
      ],
      [
        [135, -90],
        [170, -240],
        [220, -350],
        [280, -385],
        [340, -310],
        [385, -170],
        [416, -25]
      ]
    ],
    o: [
      [
        [25, -260],
        [130, -320],
        [270, -352],
        [390, -300],
        [445, -180],
        [400, -60],
        [270, -3],
        [150, -50],
        [98, -160],
        [130, -270],
        [230, -342]
      ]
    ],
    p: [
      [
        [45, -345],
        [90, -130],
        [125, 60],
        [150, 200],
        [166, 300]
      ],
      [
        [105, -270],
        [165, -365],
        [255, -392],
        [370, -335],
        [428, -210],
        [390, -80],
        [270, -5],
        [145, -10]
      ]
    ],
    w: [
      [
        [72, -435],
        [70, -270],
        [110, -110],
        [180, -20],
        [250, 2],
        [330, -30],
        [400, -130],
        [425, -250],
        [425, -335]
      ],
      [
        [420, -300],
        [415, -180],
        [450, -70],
        [540, -15],
        [640, -50],
        [710, -160],
        [700, -270],
        [660, -350]
      ]
    ],
    y: [
      [
        [55, -375],
        [75, -250],
        [130, -120],
        [210, -45],
        [290, -45],
        [360, -100],
        [400, -210],
        [415, -310]
      ],
      [
        [420, -300],
        [405, -140],
        [395, 20],
        [395, 180],
        [405, 340]
      ]
    ],
    z: [
      [
        [25, -385],
        [150, -420],
        [260, -425],
        [305, -370],
        [280, -290],
        [210, -210],
        [140, -142],
        [240, -158],
        [340, -130],
        [410, -50],
        [415, 40],
        [350, 140],
        [240, 190],
        [130, 150],
        [60, 70],
        [66, -8]
      ]
    ],
    v: [
      [
        [85, -400],
        [95, -270],
        [150, -140],
        [240, -50],
        [300, -70],
        [330, -200],
        [352, -395]
      ]
    ],
    f: [
      [
        [245, -665],
        [180, -600],
        [155, -450],
        [150, -250],
        [155, 0],
        [172, 190]
      ],
      [
        [5, -310],
        [130, -315],
        [355, -350]
      ]
    ],
    M: [
      [
        [90, -15],
        [82, -180],
        [105, -320],
        [160, -405],
        [225, -320],
        [290, -200],
        [350, -160],
        [420, -220],
        [480, -330],
        [530, -385],
        [575, -300],
        [620, -160],
        [658, -35]
      ]
    ],
    N: [
      [
        [110, -35],
        [102, -200],
        [100, -395]
      ],
      [
        [105, -400],
        [200, -330],
        [310, -210],
        [420, -110],
        [520, -80]
      ],
      [
        [530, -85],
        [570, -160],
        [575, -280],
        [555, -400],
        [518, -475]
      ]
    ]
  };
  W['ö'] = [
    ...W.o,
    [
      [160, -514],
      [217, -512]
    ],
    [
      [330, -514],
      [387, -512]
    ]
  ];
  const curve = P => {
    let d = `M${P[0][0]} ${P[0][1]}`,
      L = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i - 1] || P[i],
        b = P[i],
        c = P[i + 1],
        e = P[i + 2] || c;
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
      L += Math.hypot(c[0] - b[0], c[1] - b[1]) * 1.045;
    }
    return { d, L };
  };
  const PEN = (V.PEN = {});
  for (const k in W) PEN[k] = W[k].map(curve);
  V.handWrite = (s, str, size, p, o = {}) => {
    const F = V.fonts.h,
      k = size / 1000,
      ls = (o.ls || 0) * 1000;
    if (p >= 1) {
      s.text(str, 0, 0, size, { f: 'h', opt: true, ls: o.ls || 0, c: o.c, paint: o.paint });
      if (o.paint) s.flush();
      return;
    }
    let x = -F.g[str[0]][1],
      jobs = [],
      T = 0;
    for (const ch of str) {
      const g = F.g[ch];
      if (g[3] && PEN[ch])
        for (const q of PEN[ch]) {
          jobs.push({ g, x, q, a: T, b: T + q.L });
          T += q.L + 70;
        }
      else if (g[3]) {
        jobs.push({ g, x, a: T, b: T + 500 });
        T += 560;
      }
      x += g[0] + ls;
    }
    const now = p * T;
    const by = new Map();
    for (const j of jobs)
      if (now > j.a) {
        if (!by.has(j.x)) by.set(j.x, []);
        by.get(j.x).push(j);
      }
    for (const [x, J] of by) {
      const m = [k, 0, 0, k, x * k, 0],
        g = J[0].g,
        whole = !jobs.some(j => j.x === x && now < j.b),
        part = q => {
          const r = V.S.rect((x + g[1]) * k, -900 * k, (g[2] - g[1]) * q * k, 1300 * k);
          o.paint ? s.lit(r, o.paint) : s.flat(r, o.c);
        };
      s.clip(
        g[3],
        () => {
          if (whole) return part(1);
          for (const j of J) {
            const q = clamp((now - j.a) / (j.b - j.a));
            j.q ? pen(s, j.q, q, m, o) : part(q);
          }
        },
        m
      );
    }
  };
  const tracks = new Map();
  const pen = (s, c, q, m, o) => {
    if (s.mode === 'svg') {
      const d = V.tf(c.d, ...m),
        w = (126 * m[0]).toFixed(2),
        dash = `stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${(c.L * q * m[0]).toFixed(1)} 100000"`;
      if (q <= 0) return;
      if (o.paint) {
        s.lit(d, o.paint);
        s.svg.push(s.svg.pop().replace(/fill="(url\([^)]*\)|#[0-9a-f]+)"/, `fill="none" stroke="$1" ${dash}`));
      } else s.svg.push(`<path d="${d}" fill="none" stroke="${o.c}" ${dash}/>`);
      return;
    }
    const key = c.d + m.join(),
      W1 = 126 * m[0];
    let D = tracks.get(key);
    if (!D) {
      D = new Path2D();
      D.addPath(new Path2D(c.d), new DOMMatrix(m));
      const b = V.boxOf(c.d);
      D.bb = [b[0] * m[0] + m[4], b[1] * m[3] + m[5], b[2] * m[0] + m[4], b[3] * m[3] + m[5]];
      if (tracks.size > 400) tracks.clear();
      tracks.set(key, D);
    }
    const st = { cap: 'round', join: 'round', dash: [c.L * q * m[0], 1e6] };
    o.paint ? s.lit(D, o.paint, null, W1, st) : s.line(D, o.c, W1, null, st.dash, st);
  };
  const { S } = V,
    WHITE = '#fff';
  V.writtenSize = w => V.fitSize('Arts & Culture', w * 0.985, 'h', 0.012);
  V.piece('written.write', {
    w: 1600,
    h: 900,
    dur: 8,
    still: 5,
    draw(s, t, o) {
      const bg = o.bg || '#000',
        col = o.ink || (bg === '#fff' ? '#000' : WHITE);
      if (o.sky !== undefined) s.sky(o.sky);
      else if (bg !== 'none') s.ground(bg);
      const w = 900,
        H = (w / V.WORD.w) * 59.69 + V.writtenSize(w) * 1.02,
        a = ease.out(seg(t, 0.1, 1)),
        p = t < 7 ? seg(t, 0.9, 3.9) : 1 - ease.io(seg(t, 7.1, 7.9));
      const pa = col === WHITE && o.sky === undefined ? { l: [0, 0, w, 0], t: [0, 0.9] } : null,
        hc = o.sky !== undefined ? '#000' : col;
      /* on a sky the hand is black: it stands in the pale light */ V.written(
        s,
        (1600 - w) / 2,
        (900 - H) / 2,
        w,
        col,
        col,
        {
          hand: z => {
            if (p > 0) V.handWrite(s, 'Arts & Culture', z, p, pa ? { paint: pa, ls: 0.012 } : { c: hc, ls: 0.012 });
          }
        }
      );
    }
  });
})();
/* ---- special.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap, smooth } = V;
  V.cut = n => V.img(V.IMG + n + '.webp');
  /* before anybody sees a drawing, its photographs go to the card one after the other, each in a moment of its own; then the drawing is made once more, whole. True as long as they are on their way */
  V.upload = (c, L) => {
    if (!c || V.soft) return false;
    /* one of them is being unpacked at this very moment, for another drawing: this one waits for it */
    const busy = L.filter(q => q._busy);
    if (busy.length) {
      busy.forEach(q => q._busy.add(c));
      return true;
    }
    if (c._vis || (c._up || 0) >= L.length) return false;
    if (!c._upq) {
      const go = () => {
        c._upq = 0;
        if (!c.isConnected || c.width < 2) return;
        /* it has come into view meanwhile: then it is drawn whole at once */
        if (c._vis) return V.redraw(c);
        const i = c._up || 0,
          q = L[i],
          on = () => {
            c._upq = 0;
            c._up = i + 1;
            if (c._up < L.length) c._upq = requestAnimationFrame(go);
            else if (c.isConnected) V.redraw(c);
          };
        /* on a phone a picture that was given back is unpacked again beside the page */
        if (V.mem.phone && q.decode && window.createImageBitmap) {
          c._upq = 1;
          q._busy = new Set();
          V.unpack(q)
            .catch(() => {})
            .then(() => {
              const W = q._busy;
              q._busy = null;
              on();
              W.forEach(w => w !== c && w.isConnected && V.redraw(w));
            });
          return;
        }
        /* it was replaced meanwhile: then the drawing is made with the new one */
        if (q.width === 0) return V.redraw(c);
        (V._drop ||= document.createElement('canvas')).getContext('2d').drawImage(q, 0, 0, 2, 2);
        on();
      };
      c._upq = requestAnimationFrame(go);
    }
    return true;
  };
  /* a photograph in the light of an hour, W1 by H1 points large. It is made once and kept */
  V.tint = (s, im, W1, H1, hour, o = {}) =>
    V.tray(s, ['t', im.src.slice(-40), W1, H1, hour, o.keep, s.k, o.key || ''].join(), W1, H1, g => {
      g.globalCompositeOperation = 'copy';
      g.drawImage(V.pic(im), 0, 0, W1, H1);
      const lum = V.hex2lab(V.skyHex(hour, 0.5, s.k))[0],
        night = clamp(1 - (lum - 0.2) / 0.55);
      if (night > 0) {
        g.globalCompositeOperation = 'color';
        g.globalAlpha = 0.62 * night;
        g.fillStyle = V.light(s.k).c.b;
        g.fillRect(0, 0, W1, H1);
        g.globalAlpha = 1;
      }
      g.globalCompositeOperation = 'multiply';
      const t = g.createLinearGradient(0, 0, 0, H1);
      for (let i = 0; i <= 8; i++)
        t.addColorStop(
          i / 8,
          V.mixHex(V.skyHex(hour, clamp((i / 8) * 0.4 + 0.5), s.k), '#ffffff', lerp(o.keep ?? 0.66, 0.06, night))
        );
      g.fillStyle = t;
      g.fillRect(0, 0, W1, H1);
      if (night > 0) {
        g.fillStyle = V.mixHex('#ffffff', V.light(s.k).c.d, night * 0.8);
        g.fillRect(0, 0, W1, H1);
      }
      if (o.veil) {
        g.globalCompositeOperation = 'source-over';
        o.veil(g, W1, H1);
      }
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(V.pic(im), 0, 0, W1, H1);
      g.globalCompositeOperation = 'source-over';
    }, im.src + W1);
  V.tinted = (s, im, x, y, w, h, hour, o = {}) => {
    if (!im.complete || !im.naturalWidth) return false;
    if (s.mode === 'svg') {
      s.image(im, x, y, w, h);
      return true;
    }
    if (!im._dec) return false;
    s.flush();
    hour = Math.round(hour * 100) / 100;
    const iw = im.naturalWidth,
      W1 = Math.max(2, Math.min(iw, Math.round(w * (s.px || 1)))),
      H1 = Math.max(2, Math.round((W1 * h) / w)),
      c = V.tint(s, im, W1, H1, hour, o);
    s.put(c, x, y, w, h, undefined, c._n);
    return true;
  };
  V.lamps = h => {
    h = wrap(h, 24);
    return h < 1 ? 1 - seg(h, 0, 0.5) : seg(h, 16.4, 18);
  };
  V.lampAt = (v, h, k) => {
    const { w, c } = V.light(k),
      H = wrap(h, 24) < 1 ? 24 : wrap(h, 24),
      q = H < 20 ? lerp(-0.34, 0, seg(H, 17, 20)) : lerp(0, 0.86, seg(H, 20.2, 23.6)),
      x = Math.max(0, v * 1.04 + q),
      S_ = [
        [0, w.b],
        [0.36, w.b],
        [0.5, w.p],
        [0.58, c.p],
        [0.78, c.b],
        [1.3, c.b],
        [2, c.b]
      ];
    let j = 0;
    while (j < S_.length - 2 && x > S_[j + 1][0]) j++;
    return V.mixHex(S_[j][1], S_[j + 1][1], clamp((x - S_[j][0]) / (S_[j + 1][0] - S_[j][0])));
  };
  V.power = (s, h, x, y, w, o = {}) => {
    const P3 = ['cut', 'win', 'glow'].map(n => V.cut('power-' + n)),
      hh = (w * 1201) / 1800;
    if (s.mode === 'svg') {
      s.image(P3[0], x, y, w, hh);
      return;
    }
    const W1 = Math.max(2, Math.min(1800, Math.round((o.w1 || w) * (s.px || 1))));
    V.fit(P3, W1);
    if (!P3.every(i => i._dec && i.naturalWidth)) return false;
    if (V.cold) return true;
    s.flush();
    h = Math.round(h * 100) / 100;
    const [A, B, G] = P3.map(V.pic),
      H1 = Math.round((W1 * 1201) / 1800),
      mk = n => {
        const c = V[n] || (V[n] = document.createElement('canvas'));
        if (c.width !== W1 || c.height !== H1) {
          c.width = W1;
          c.height = H1;
        }
        return c;
      },
      k = W1 / 1800,
      lum = V.hex2lab(V.skyHex(h, 0.42, s.k))[0],
      night = clamp(1 - (lum - 0.22) / 0.5),
      L = V.light(s.k),
      on = o.on ?? V.lamps(h),
      key = ['p', W1, H1, h, s.k, o.key || ''].join();
    if (!V.hasTray(key) && V.upload(V.onto, [A, B, G])) return true;
    const c = V.tray(s, key, W1, H1, g => {
        const d = mk('_pb'),
          e = d.getContext('2d');
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'copy';
        g.drawImage(A, 0, 0, W1, H1);
        g.globalCompositeOperation = 'color';
        g.globalAlpha = 0.5 * night;
        g.fillStyle = L.c.b;
        g.fillRect(0, 0, W1, H1);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'multiply';
        const t = g.createLinearGradient(0, 0, 0, H1);
        for (let i = 0; i <= 6; i++)
          t.addColorStop(i / 6, V.mixHex(V.skyHex(h, 0.35 + (i / 6) * 0.45, s.k), '#ffffff', lerp(0.62, 0.1, night)));
        g.fillStyle = t;
        g.fillRect(0, 0, W1, H1);
        if (night > 0.02) {
          g.fillStyle = V.mixHex('#ffffff', L.c.d, night * 0.52);
          g.fillRect(0, 0, W1, H1);
        }
        if (on > 0.01) {
          const fill = (img, a, op) => {
            e.globalCompositeOperation = 'copy';
            e.drawImage(img, 0, 0, W1, H1);
            e.globalCompositeOperation = img === B ? 'multiply' : 'source-in';
            const parts = [
              [0, 0, 1800, 1201, null],
              [560, 560, 340, 420, [736, 652, 610, 930]],
              [1180, 760, 230, 200, [1290, 806, 1270, 926]]
            ];
            parts.forEach(([px, py, pw, ph, q], i) => {
              if (img === G && i) return;
              if (q) {
                const u = e.createLinearGradient(q[0] * k, q[1] * k, q[2] * k, q[3] * k);
                for (let j = 0; j <= 6; j++) u.addColorStop(j / 6, V.lampAt(1 - j / 6, h, s.k));
                e.fillStyle = u;
              } else e.fillStyle = V.lampAt(0, h, s.k);
              if (img === B && i) {
                e.globalCompositeOperation = 'source-over';
              }
              e.fillRect(px * k, py * k, pw * k, ph * k);
            });
            e.globalCompositeOperation = 'destination-in';
            e.drawImage(img, 0, 0, W1, H1);
            g.globalCompositeOperation = op;
            g.globalAlpha = a;
            g.drawImage(d, 0, 0);
            g.globalAlpha = 1;
          };
          fill(B, on, 'source-over');
          g.globalCompositeOperation = 'multiply';
          g.globalAlpha = on * 0.42;
          g.drawImage(B, 0, 0, W1, H1);
          g.globalAlpha = 1;
          fill(B, on * 0.22, 'lighter');
          fill(G, on * (0.25 + 0.7 * night), 'lighter');
        }
        d.width = d.height = 0;
        if (o.veil) {
          g.globalCompositeOperation = 'source-over';
          g.globalAlpha = 1;
          o.veil(g, W1, H1);
        }
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(A, 0, 0, W1, H1);
        if (o.fade) {
          g.fillStyle = o.fade(g, W1, H1);
          g.fillRect(0, 0, W1, H1);
        }
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
      }),
      a = o.a ? o.a() : 1;
    if (o.give) return o.give(c, k);
    s.put(c, x, y, w, hh, a < 1 ? a : undefined, c._n);
    return true;
  };
  V.piece('power.live', {
    w: 1800,
    h: 1201,
    dur: 44,
    live: true,
    still: 0,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : 20.4;
      s.sky(h, { l: [0, 0, 0, 985] });
      V.power(s, h, 0, 0, 1800);
    }
  });
  const THREAD = [
    [-20, 452],
    [60, 462],
    [140, 480],
    [240, 530],
    [330, 560],
    [420, 588],
    [520, 606],
    [600, 640],
    [690, 688],
    [800, 712],
    [905, 722],
    [985, 770],
    [1040, 742],
    [1075, 640],
    [1160, 585],
    [1240, 604]
  ];
  const spline = P => {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i - 1] || P[i],
        b = P[i],
        c = P[i + 1],
        d = P[i + 2] || c;
      for (let j = 0; j < 16; j++) {
        const t = j / 16,
          t2 = t * t,
          t3 = t2 * t;
        out.push(
          [0, 1].map(
            k =>
              0.5 *
              (2 * b[k] +
                (c[k] - a[k]) * t +
                (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 +
                (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)
          )
        );
      }
    }
    out.push(P[P.length - 1]);
    return out;
  };
  V.stitch = (s, pts, o) => {
    const D = [0];
    for (let i = 1; i < pts.length; i++)
      D.push(D[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = D[D.length - 1],
      at = d => {
        d = clamp(d, 0, T);
        let i = 1;
        while (i < D.length - 1 && D[i] < d) i++;
        const k = (d - D[i - 1]) / (D[i] - D[i - 1] || 1);
        return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
      };
    let d = 0,
      i = 0,
      dark = '';
    const lim = T * (o.p ?? 1),
      lit = [];
    while (d < lim) {
      const q = typeof o.scale === 'function' ? o.scale(at(d)) : 1,
        l = o.len * q,
        e = Math.min(d + l, lim),
        a = at(d),
        b = at(e),
        w = o.w * q;
      if (o.shadow) dark += S.bar(a[0] + w * 0.4, a[1] + w * 0.7, b[0] + w * 0.4, b[1] + w * 0.7, w);
      s.jobs = s.jobs || [];
      const c = V.tri(i / 12 + (o.phase || 0));
      lit.push([S.bar(a[0], a[1], b[0], b[1], w), { r: 'beam', l: [a[0], a[1], b[0], b[1]], t: [c, clamp(c + 0.06)] }]);
      d = e + o.gap * q;
      i++;
    }
    if (dark) s.flat(dark, '#000', null, null, 0.5);
    for (const q of lit) s.lit(...q);
    s.flush();
  };
  V.piece('seam.map', {
    w: 1800,
    h: 986,
    dur: 14,
    still: 9,
    draw(s, t, o) {
      s.ground('#000');
      V.photoLight(s, 'aerial', 0, 0, 1800, 986, V.nightRamp(s.k), { g: 1.25 });
      V.stitch(s, spline(THREAD), {
        len: 34,
        gap: 15,
        w: 11,
        p: o.p ?? ease.io(seg(t, 0.5, 8)),
        shadow: 1,
        scale: p => lerp(0.62, 1.25, clamp((p[1] - 440) / 330)),
        phase: -t * 0.12
      });
    }
  });
  V.nightRamp = (k = 0) => {
    const L = V.light(k),
      m = V.mixHex;
    return (
      L.R.night ||
      (L.R.night = V.ramp([
        [0, '#000000'],
        [0.3, m('#000000', L.c.d, 0.75)],
        [0.62, m(L.c.d, L.c.m, 0.5)],
        [0.86, m(L.c.m, L.c.p, 0.35)],
        [1, L.c.p]
      ]))
    );
  };
  V.piece('seam.line', {
    w: 2400,
    h: 60,
    dur: 12,
    draw(s, t, o) {
      const pts = [
        [0, 30],
        [2400, 30]
      ];
      V.stitch(s, pts, { len: 56, gap: 26, w: 9, phase: -t * 0.2 });
    }
  });
  V.piece('phone.now', {
    w: 900,
    h: 1850,
    dur: 48,
    still: 41,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : wrap(t / 2, 24),
        M = 54,
        W = 900,
        H = 1850,
        top = 1016;
      s.sky(h, { box: [0, 0, W, top] });
      s.rect(0, top, W, H - top, '#000');
      V.festDial(s, h, W / 2, 560, 372, 220);
      const c0 = V.inkOn(s, h, 100, 0, top);
      V.line(s, M, 70, 56, c0);
      s.text(V.hhmm(h), W - M, 116, 58, { f: 'C', al: 'r', c: c0 });
      V.nextEvents(h, 5).forEach((e, j) =>
        V.rowEvent(s, e, M, top + 40 + j * 156, W - 2 * M, 128, { h, last: j === 4 })
      );
    }
  });
})();
/* ---- objects.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, wrap, smooth } = V,
    F = V.fig;
  V.wallClock = (s, cx, cy, R, h, o = {}) => {
    const a = (h % 12) * 30 * RAD,
      m = (h % 1) * 360 * RAD,
      q = 0.56,
      r = R * 0.3,
      dx = cx + Math.sin(a) * R * q,
      dy = cy - Math.cos(a) * R * q;
    for (let i = 0; i < 12; i++) {
      const g = i * 30 * RAD,
        d = Math.min(
          ...[0.8, 0.88, 0.94].map(v => Math.hypot(cx + Math.sin(g) * R * v - dx, cy - Math.cos(g) * R * v - dy))
        );
      s.flat(V.mark(i, cx, cy, R * 0.94, 0.17, 0.062), '#fff', null, null, clamp((d - r) / (R * 0.05)));
    }
    s.lit(S.disc(dx, dy, r), { r: h, l: [0, dy + r, 0, dy - r] });
    s.flush();
    const c = Math.sin(m),
      n = -Math.cos(m);
    s.flat(S.bar(cx - c * R * 0.12, cy - n * R * 0.12, cx + c * R * 0.8, cy + n * R * 0.8, R * 0.05), '#fff');
  };
  V.piece('clock.live', {
    w: 1500,
    h: 1500,
    dur: 86400,
    live: true,
    still: 0,
    draw(s, t, o) {
      const im = V.cut('obj-clock');
      s.ground('#dcd9ea');
      if (s.mode === 'svg' ? im.naturalWidth : V.there(im)) s.image(im, 0, 0, 1500, 1500);
      const h = o.hour !== undefined ? o.hour : V.now();
      V.wallClock(s, V.CLOCK.x, V.CLOCK.y, V.CLOCK.r, h);
    }
  });
  V.CLOCK = { x: 750, y: 723, r: 500 };
})();
/* ---- motion.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap, smooth } = V,
    WHITE = '#fff';
  const WB = [
      [0, 55.96],
      [60.9, 99.02],
      [107.31, 153.11],
      [159.97, 174.21],
      [179.79, 226.78],
      [217.89, 273.84],
      [275.15, 317.62]
    ],
    RB = [
      [-24.5, 24.63],
      [-17.9, 15.57],
      [-16.88, 23.33],
      [-6.31, 6.2],
      [-26.13, 14.92],
      [-28.69, 20.44],
      [-18.29, 18.18]
    ],
    CAP = 59.69,
    RC = 52.4;
  const letter = (s, i, x, y, a, c, col, al) => {
    const k = c / CAP,
      m = (WB[i][0] + WB[i][1]) / 2,
      co = Math.cos(a) * k,
      si = Math.sin(a) * k;
    if (s.rec) return void s.rec.push([x, y, a, c, c]);
    s.flat(V.logo.word[i], col, [co, si, -si, co, x - m * co + 61.05 * si, y - m * si - 61.05 * co], 'nonzero', al);
  };
  const LW = h => V.lineW(h);
  const seat = (s, k = 0.74) => {
    let h = (s.w * k) / LW(1);
    h = Math.min(h, s.h * 0.34);
    const w = LW(h);
    return { h, u: h / 4, x: (s.w - w) / 2, y: (s.h - h) / 2, w };
  };
  const ground = (s, o) => {
    if (o.sky !== undefined) s.sky(o.sky);
    else if (o.bg !== 'none') s.ground(o.bg || '#000');
    return o.ink || (o.bg === '#fff' ? '#000' : WHITE);
  };
  V.spool = (s, p, L, col, o = {}) => {
    const { h, u, x, y } = L,
      cx0 = s.w / 2,
      cy0 = s.h / 2,
      R0 = o.R0 || Math.min(s.w, s.h) * 0.36,
      wind = ease.io(seg(p, 0, 0.2)),
      run = seg(p, 0.2, 0.82),
      rn = run * 0.72 + smooth(run) * 0.28,
      e = smooth(run),
      R = lerp(R0, h / 2, e),
      xf = x + h / 2,
      cx = lerp(cx0, xf, e),
      cy = lerp(cy0, y + h / 2, e),
      k = R / 148,
      rot = (-90 * wind + 210 * rn) * RAD,
      wx = x + 5 * u,
      kw = (2 * u) / CAP,
      cr = RC * k,
      base = R - cr;
    /* o.end: only the line and the two words at its end, the signs roll by themselves (js/more.js) */
    for (let i = 0; i < 7 && !o.end; i++) {
      const a = (i - 3) * 30 * RAD + rot,
        m = ((RB[i][0] + RB[i][1]) / 2) * k;
      if (a <= 1e-6 || run <= 0) {
        const c = Math.cos(a),
          n = Math.sin(a);
        letter(s, i, cx + c * m + n * base, cy + n * m - c * base, a, cr, col);
      } else {
        const z = smooth(seg(rn, (6 - i) / 7, 1)),
          mid = wx + ((WB[i][0] + WB[i][1]) / 2) * kw;
        letter(s, i, cx + lerp(m + a * base, mid - xf, z), lerp(cy - base, y + 3 * u, z), 0, lerp(cr, 2 * u, z), col);
      }
    }
    for (let j = 0; j < 12 && !o.end; j++) {
      const li = [9, 10, 11, 0, 1, 2, 3].indexOf(j),
        fin = (j + 4) % 12,
        a = j * 30 * RAD + rot;
      let g = 1;
      if (li >= 0)
        g =
          run > 0
            ? ease.out(clamp(((li - 3) * 30 * RAD + rot - 78 * RAD) / (46 * RAD))) * smooth(seg(run, 0.12, 0.4))
            : 0;
      if (li >= 0) g = Math.max(g, oq(seg(p, 0.79, 1)));
      if (g <= 0 && !s.rec) continue;
      const f = smooth(run),
        len = lerp(0.355, V.LEN(fin), f) * g,
        th = lerp(0.074, V.TH, f),
        A = a - Math.PI / 2,
        c = Math.cos(A),
        n = Math.sin(A);
      if (s.rec) s.rec.push([cx + c * R, cy + n * R, A, R * len, R * th]);
      else s.flat(S.bar(cx + c * R, cy + n * R, cx + c * R * (1 - len), cy + n * R * (1 - len), R * th), col);
    }
    if (s.rec) return;
    const q = ease.out(seg(p, 0.82, 0.92)),
      wv = ease.out(seg(p, 0.87, 1)),
      bx = wx + V.WORD.w * kw + 2 * u,
      bar = u * 0.2;
    if (q > 0) s.rect(bx, y + ((1 - q) * h) / 2, bar, h * q, col);
    if (wv > 0) V.lineWords(s, bx + bar, y, u, col, wv, o.words);
  };
  V.lineWords = (s, bx, y, u, col, k, words) => {
    const w = words || ['Arts &', 'Culture'],
      z = 1.667 * u,
      x = bx + 1.5 * u - (1 - k) * 1.15 * u,
      a = smooth(clamp(k * 1.6));
    if (k <= 0) return;
    s.clip(S.rect(bx, y - u, 30 * u, 6 * u), () =>
      w.forEach((l, j) =>
        s.text(
          l,
          x,
          w.length === 1 ? y + 2 * u + (V.cap('m') * z) / 2 : j ? y + (3 + V.WY) * u : y + V.WY * u + V.cap('m') * z,
          z,
          { f: 'm', c: col, ls: -0.012, a }
        )
      )
    );
  };
  const there = (t, a, b, c, d) => (t < a ? 0 : t < b ? seg(t, a, b) : t < c ? 1 : t < d ? 1 - seg(t, c, d) : 0);
  V.piece('seal.line', {
    w: 1600,
    h: 900,
    dur: 10,
    still: 2.4,
    draw(s, t, o) {
      const col = ground(s, o);
      V.spool(s, there(t, 0.7, 4.1, 7.6, 9.6), seat(s), col, o);
    }
  });
  const oq = x => 1 - Math.pow(1 - clamp(x), 5),
    bez = (a, b, c, d) => x => {
      x = clamp(x);
      let lo = 0,
        hi = 1,
        t = x;
      for (let i = 0; i < 18; i++) {
        const u = 1 - t,
          X = 3 * a * t * u * u + 3 * c * t * t * u + t * t * t;
        if (X < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
      const u = 1 - t;
      return 3 * b * t * u * u + 3 * d * t * t * u + t * t * t;
    },
    glide = bez(0.6, 0, 0.16, 1),
    walk = bez(0.46, 0, 0.24, 1);
  const T0 = { clock: [0, 1.02], step: 0.042, one: 0.56, walk: [0.66, 2.16], say: [1.82, 2.86], gap: 0.09 };
  const KU = 2 / CAP,
    X3 = 4 - V.LEN(3),
    XB = 5 + V.WORD.w * KU + 2.1,
    WALK = t => lerp(X3, XB, walk(seg(t, ...T0.walk))),
    UP = X => smooth(seg(X, X3 + 0.02, 4.42)),
    TALL = X =>
      X < 5.1 ? lerp(V.LEN(3), 1.24, smooth(seg(X, X3 + 0.1, 5.1))) : lerp(1.24, 2, smooth(seg(X, 5.1, XB - 0.1)));
  V.thread = (s, t, L, col, o = {}) => {
    const { h, x, y } = L,
      u = h / 4,
      R = h / 2,
      cx = x + R,
      ax = y + R,
      kw = KU * u,
      wx = x + 5 * u,
      bx = x + (XB - 0.1) * u,
      th = u * 0.2,
      turn0 = -30 * RAD * (1 - oq(t / 1.25));
    for (let k = 0; k < 12; k++) {
      const g = oq((t - k * T0.step) / T0.one);
      if (g <= 0) continue;
      const a = (k * 30 - 90) * RAD + turn0,
        c = Math.cos(a),
        n = Math.sin(a),
        l = V.LEN(k) * g;
      s.flat(S.bar(cx + c * R, ax + n * R, cx + c * R * (1 - l), ax + n * R * (1 - l), R * V.TH), col);
    }
    if (t <= T0.walk[0]) return;
    const X = WALK(t),
      up = UP(X),
      edge = X >= XB - 1e-4 ? 1e9 : x + (X - 0.3) * u,
      m = [kw, 0, 0, kw, wx, y + 3 * u - 61.05 * kw];
    for (let i = 0; i < 7; i++) {
      const l = wx + WB[i][0] * kw,
        r = wx + WB[i][1] * kw;
      if (edge <= l) break;
      if (edge >= r) s.flat(V.logo.word[i], col, m);
      else s.clip(S.rect(l - u, y - u, edge - l + u, 6 * u), () => s.flat(V.logo.word[i], col, m));
    }
    if (up >= 0.9999 && X >= XB - 1e-4) s.rect(bx, y, th, h, col);
    else {
      const a = (-Math.PI / 2) * up,
        q = TALL(X) * u,
        mx = x + X * u,
        c = Math.cos(a) * q,
        n = Math.sin(a) * q;
      s.flat(S.bar(mx - c, ax - n, mx + c, ax + n, lerp(R * V.TH, th, up)), col);
    }
    const w = o.words || ['Arts &', 'Culture'],
      z = 1.667 * u,
      tx = bx + 1.7 * u;
    w.forEach((l, j) => {
      const a0 = T0.say[0] + j * T0.gap,
        k = oq((t - a0) / (T0.say[1] - T0.say[0]));
      if (k <= 0) return;
      const px = tx - (1 - k) * 1.5 * u;
      s.clip(S.rect(x + X * u + th / 2, y - u, V.width(l, z, 'm', -0.012) + 6 * u, 6 * u), () =>
        s.text(
          l,
          px,
          w.length === 1 ? y + 2 * u + (V.cap('m') * z) / 2 : j ? y + (3 + V.WY) * u : y + V.WY * u + V.cap('m') * z,
          z,
          { f: 'm', c: col, ls: -0.012, a: smooth(seg(t, a0, a0 + 0.3)) }
        )
      );
    });
  };
  V.threadLight = (s, L, q, col) => {
    const { w, c } = V.light(s.k),
      dark = col !== '#000',
      I = dark ? '#ffffff' : '#000000',
      key = '_tl' + s.k + dark,
      r =
        V[key] ||
        (V[key] = V.ramp(
          dark
            ? [
                [0, I],
                [0.14, I],
                [0.37, w.b],
                [0.5, w.p],
                [0.63, c.b],
                [0.86, I],
                [1, I]
              ]
            : [
                [0, I],
                [0.14, I],
                [0.37, w.b],
                [0.63, c.b],
                [0.86, I],
                [1, I]
              ]
        )),
      m = L.x + L.w * lerp(-0.62, 1.62, q),
      d = L.w * 0.62;
    V.lineLit(s, L.x, L.y, L.h, { r, l: [m - d, 0, m + d, 0], t: [0, 1] });
  };
  V.threadAt = t =>
    t < 0.3
      ? 0
      : t < 3.4
        ? t - 0.3
        : t < 7
          ? 9
          : t < 8.5
            ? Math.max(1.02, 3.02 - (t - 7) * 1.38)
            : t < 9.2
              ? 1.02
              : Math.max(0, 1.02 - (t - 9.2) * 1.45);
  V.piece('line.spool', {
    w: 1600,
    h: 900,
    dur: 10.4,
    still: 5,
    draw(s, t, o) {
      const col = ground(s, o),
        L = seat(s, o.fill || 0.74),
        q = seg(t, 3.7, 6.3);
      if (q > 0 && q < 1 && o.sky === undefined) V.threadLight(s, L, ease.io(q) * 0.5 + q * 0.5, col);
      else V.thread(s, V.threadAt(t), L, col, o);
    }
  });
  V.tick = t => {
    const n = Math.floor(t),
      q = glide(seg(t - n, 0.04, 0.74));
    return k => {
      const a = wrap(k - n, 12),
        b = wrap(k - n - 1, 12);
      return V.LEN(lerp(a, b, q));
    };
  };
  V.piece('line.clock', {
    w: 1600,
    h: 900,
    dur: 18,
    still: 0,
    draw(s, t, o) {
      const col = ground(s, o),
        L = seat(s),
        f = V.tick(t / 1.5);
      V.line(s, L.x, L.y, L.h, col, { sym: k => ({ a: 1, len: f(k) }) });
    }
  });
  V.piece('line.light', {
    w: 1600,
    h: 900,
    dur: 9,
    still: 3.6,
    draw(s, t, o) {
      s.ground(o.bg || '#000');
      const L = seat(s),
        W = L.w,
        x0 = L.x - W * 0.02,
        x1 = L.x + W * 1.02,
        p = {
          l: [x0, 0, x1, 0],
          via: Array.from({ length: 25 }, (_, i) => [i / 24, V.tri((i / 24) * 1.1 - t / 4.5 + 2)])
        };
      V.lineLit(s, L.x, L.y, L.h, p);
    }
  });
  V.lineLit = (s, x, y, h, p) => {
    const u = h / 4,
      R = h / 2,
      kw = (2 * u) / CAP,
      wx = x + 5 * u;
    for (let k = 0; k < 12; k++) s.lit(V.mark(k, x + R, y + R, R), p);
    const m = [kw, 0, 0, kw, wx, y + 3 * u - 61.05 * kw];
    V.logo.word.forEach(d => s.lit(V.tf(d, kw, 0, 0, kw, m[4], m[5]), p));
    const bx = wx + V.WORD.w * kw + 2 * u;
    s.lit(S.rect(bx, y, u * 0.2, h), p);
    const z = 1.667 * u,
      tx = bx + 1.7 * u;
    s.text('Arts &', tx, y + V.WY * u + V.cap('m') * z, z, { f: 'm', ls: -0.012, paint: p });
    s.text('Culture', tx, y + (3 + V.WY) * u, z, { f: 'm', ls: -0.012, paint: p });
    s.flush();
  };
  const says = l => [
    ['Arts &', 'Culture'],
    ...V.DISC.map(d => (d[l].includes('&') ? [d[l].split('&')[0] + '&', d[l].split('& ')[1]] : d[l].split(' ')))
  ];
  V.SAY = says('en');
  V.SAYDE = says('de');
  V.seatFor = (s, L, k = 0.86) => {
    const w1 = Math.max(...L.flat().map(l => V.width(l, 1.667, 'm', -0.012))),
      W = V.lineW(4, ['']) + w1 - V.width('', 1.667, 'm', -0.012),
      h = ((s.w * k) / W) * 4;
    return { h, u: h / 4, x: (s.w - s.w * k) / 2, y: (s.h - h) / 2, w: s.w * k };
  };
  V.piece('line.words', {
    w: 1600,
    h: 900,
    dur: V.SAY.length * 1.7,
    still: 0.8,
    draw(s, t, o) {
      const SAY = V.LANG === 'de' ? V.SAYDE : V.SAY,
        col = ground(s, o),
        L = V.seatFor(s, SAY),
        n = SAY.length,
        i = Math.floor(t / 1.7) % n,
        q = t / 1.7 - Math.floor(t / 1.7),
        k = oq(seg(q, 0.02, 0.5)) * (1 - ease.in(seg(q, 0.84, 1))),
        u = L.u,
        wx = L.x + 5 * u,
        ww = V.word(s, wx, L.y + 3 * u, 2 * u, col),
        bx = wx + ww + 2 * u;
      V.symbol(s, L.x + L.h / 2, L.y + L.h / 2, L.h / 2, col, { each: j => ({ a: 1, len: V.tick(t / 1.7)(j) }) });
      s.rect(bx, L.y, u * 0.2, L.h, col);
      V.lineWords(s, bx + u * 0.2, L.y, u, col, k, SAY[i]);
    }
  });
  V.piece('line.load', {
    w: 1600,
    h: 900,
    dur: 5,
    still: 2,
    draw(s, t, o) {
      const col = ground(s, o),
        L = seat(s),
        p = seg(t, 0.3, 3.4) * 12;
      V.line(s, L.x, L.y, L.h, col, { sym: k => ({ a: 1, g: Math.max(0.16, oq(clamp(p - k))) }) });
    }
  });
  V.towerUp = (s, x, y, W, col, p, o = {}) => {
    const u = W / 4,
      R = W / 2,
      cap = 2 * u,
      ww = V.wordW(cap),
      top = y + W + u,
      foot = top + ww,
      k = cap / CAP,
      M = [0, -1, 1, 0, x + u, foot];
    s.group(M, () => {
      V.logo.word.forEach((d, i) => {
        const q = ease.back(seg(p, i * 0.075, i * 0.075 + 0.2));
        if (q <= 0) return;
        s.clip(S.rect(WB[i][0] * k - 0.5 * u, -u, ww, 6 * u), () =>
          s.flat(d, col, [k, 0, 0, k, (q - 1) * (WB[i][1] - WB[i][0]) * k * 1.15, cap - 61.05 * k])
        );
      });
      const z = u / 0.72,
        wv = ease.out(seg(p, 0.42, 0.8)),
        T = 'Arts & Culture',
        wt = V.width(T, z, 'm');
      if (wv > 0)
        s.clip(S.rect(-2, cap + 0.4 * u, wt * 1.05, 2.4 * u), () =>
          s.text(T, -(1 - wv) * wt * 1.05, cap + 1.62 * u, z, { f: 'm', c: col, opt: true })
        );
    });
    V.symbol(s, x + R, y + R, R, col, {
      each: j => {
        const g = ease.back(seg(p, 0.62 + j * 0.024, 0.74 + j * 0.024));
        return g > 0 ? { a: 1, g } : 0;
      }
    });
    return foot;
  };
  V.piece('tower.sky', {
    w: 1080,
    h: 1920,
    dur: 12,
    still: 7,
    draw(s, t, o) {
      const h = lerp(19.9, 22.2, ease.io(seg(t, 0, 9)));
      s.sky(h);
      V.towerSky(s, h, 330, s.h, 1430);
      V.towerUp(s, 60, 60, 190, WHITE, seg(t, 0.8, 4.6));
    }
  });
})();
/* ---- book.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap, smooth } = V,
    F = V.fig;
  const mar = W => Math.round(clamp(W * 0.028, 20, 48));
  V.mar = mar;
  V.piece('seal.turn', {
    w: 1000,
    h: 1000,
    dur: 24,
    still: 1,
    draw(s, t, o) {
      if (o.bg) s.ground(o.bg);
      else s.sky(o.sky ?? 22.8);
      const n = Math.floor(t),
        q = ease.spring(seg(t - n, 0, 0.55)),
        a = (n + q) * 30 * RAD,
        all = c => {
          s.group([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 500, 500], () => V.round(s, 0, 0, 400, c));
          const z = V.fitSize('ARTS &', 300),
            z2 = V.fitSize('CULTURE', 300);
          s.text('ARTS &', 350, 490, z, { f: 'C', opt: true, c });
          s.text('CULTURE', 350, 490 + 24 + z2 * V.cap('C'), z2, { f: 'C', opt: true, c });
        };
      all(o.ink || '#fff');
    }
  });
  V.sub = (s, id, x, y, w, t, o = {}) => {
    const p = V.pieces[id],
      k = w / p.w,
      W = s.w,
      H = s.h,
      px = s.px;
    s.clip(S.rect(x, y, w, p.h * k), () =>
      s.group([k, 0, 0, k, x, y], () => {
        s.w = p.w;
        s.h = p.h;
        if (px) s.px = px * k;
        p.draw(s, t, { ...p.o, ...o });
        s.flush();
      })
    );
    s.w = W;
    s.h = H;
    s.px = px;
    return p.h * k;
  };
  V.piece('photo.set', {
    w: 1500,
    h: 1414,
    dur: 1,
    draw(s) {
      s.ground('#fff');
      const g = 26,
        R = V.photoRamp(s.k);
      V.photoLight(s, 'hall-long', 0, 0, 1500, 900, R, {});
      V.photoLight(s, 'ivy', 0, 900 + g, 737, 488, R, {});
      V.photoLight(s, 'window-tower', 763, 900 + g, 737, 488, R, {});
      V.line(s, 48, 900 - 48 - 60, 60, '#fff');
      s.text('From May 2027', 1500 - 48, 900 - 48 - 16, 30, { f: 'm', al: 'r', c: '#fff' });
    }
  });
  V.piece('story.logo', {
    w: 1080,
    h: 1920,
    dur: 10,
    still: 6,
    draw(s, t, o) {
      const h = lerp(18.4, 21.4, ease.io(seg(t, 0, 7)));
      s.sky(h);
      const p = V.threadAt(t * 1.04),
        k = 0.86,
        lh = (s.w * k) / V.lineW(1);
      V.thread(
        s,
        p,
        { h: lh, u: lh / 4, x: (s.w - s.w * k) / 2, y: (s.h - lh) / 2, w: s.w * k },
        V.titleInk(s, h, 960)
      );
    }
  });
})();
/* ---- web.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig;
  V.isNight = h => {
    h = wrap(h, 24);
    return h >= 21 || h < 5.2;
  };
  const nightSky = (V.nightSky = h =>
    h >= 24
      ? 23.98
      : h < 22.1
        ? h
        : h < 22.6
          ? lerp(22.1, 23.45, ease.io((h - 22.1) / 0.5))
          : lerp(23.45, 23.98, (h - 22.6) / 1.4));
})();
/* ---- web2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig;
  V.isFree = e => /free|frei/i.test(e.f || '');
})();
/* ---- more.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig;
  const SIZE = [
    s => {
      s.lit(S.rect(0, 0, 1000, 1000), { r: 'cool', l: [0, 0, 0, 1000], t: [0.0, 0.16] });
      s.flush();
      const w = 250,
        h = w * 1.414,
        m = 24,
        x = 500 - w / 2 - m,
        y = 500 - h / 2 - m,
        W = w + 2 * m,
        H = h + 2 * m,
        r = 7.2,
        nx = Math.round(W / 21),
        ny = Math.round(H / 21);
      let d = S.rect(x, y, W, H);
      s.flat(d, '#fff');
      const holes = [];
      for (let i = 0; i <= nx; i++) for (const Y of [y, y + H]) holes.push(S.disc(x + (i * W) / nx, Y, r));
      for (let i = 1; i < ny; i++) for (const X of [x, x + W]) holes.push(S.disc(X, y + (i * H) / ny, r));
      s.lit(holes.join(''), { r: 'cool', l: [0, 0, 0, 1000], t: [0.0, 0.16] });
      s.flush();
      V.sub(s, 'poster.festival', x + m, y + m, w, 41, { hour: 20.5 });
    },
    s => V.sub(s, 'poster.festival', -585 * 4.2, -118 * 4.2, 4200, 41, { hour: 20.5 }),
    s => {
      const k = 40000 / 600;
      V.sub(s, 'banner.fest', -(407.5 - 7.5) * k, -(192.5 - 7.5) * k, 40000, 41, { hour: 20.5 });
    }
  ];
  V.piece('light.size', {
    w: 1000,
    h: 1000,
    dur: 1,
    draw(s, t, o) {
      SIZE[o.i || 0](s);
    }
  });
  const NAV = [
      ['Programme', 'Programm'],
      ['Exhibitions', 'Ausstellungen'],
      ['Visit', 'Besuch'],
      ['Take part', 'Mitmachen'],
      ['Spaces', 'Räume']
    ],
    two = (en, de) => (V.LANG === 'de' ? de : en);
  const inside = (s, id, w, h, t, o) => {
    const W = s.w,
      H = s.h;
    s.w = w;
    s.h = h;
    V.pieces[id].draw(s, t, o);
    s.flush();
    s.w = W;
    s.h = H;
  };
  V.onAt = h => {
    h = wrap(h, 24);
    const on = V.EVENTS.filter(e => h >= e.h && h < e.h + e.l).pop();
    return on ? [on, true] : [V.EVENTS.find(e => e.h > h) || V.EVENTS[0], false];
  };
  const row = (s, h, y, H, small) => {
    const [e, on] = V.onAt(h),
      W = s.w,
      M = V.mar(W),
      nt = V.isNight(h),
      ink = nt ? '#fff' : '#000',
      soft = nt ? '#b8b4cc' : '#55516a',
      cy = y + H / 2;
    s.rect(0, y, W, H, nt ? '#000' : '#fff');
    const z = small ? 34 : 60,
      T = V.hhmm(h >= 24 ? 0 : h);
    s.text(T, M, cy + (z * V.cap('C')) / 2, z, { f: 'C', c: ink });
    const x = M + (small ? 104 : 230),
      q = small ? 19 : 26;
    s.text(e.n, x, cy - q * 0.2, q, { f: 'b', c: ink, ls: -0.015 });
    s.text(
      (on ? two('On now: ', 'Läuft jetzt: ') : two('Next: ', 'Als Nächstes: ') + V.hhmm(e.h) + ', ') + e.p,
      x,
      cy + q * 0.95,
      small ? 14 : 18,
      { c: soft, ls: -0.005 }
    );
    const l = V.isFree(e) ? two('Free entry', 'Eintritt frei') : 'Ticket',
      bw = V.width(l, small ? 14 : 18, 'b') + (small ? 28 : 44),
      bh = small ? 40 : 52;
    if (!small) {
      s.rect(W - M - bw, cy - bh / 2, bw, bh, ink);
      s.text(l, W - M - bw / 2, cy + (small ? 5 : 6.5), small ? 14 : 18, { f: 'b', al: 'c', c: nt ? '#000' : '#fff' });
    }
  };
  V.piece('web.shot', {
    w: 1440,
    h: 900,
    dur: 44,
    live: true,
    still: 41,
    draw(s, t, o) {
      const h = o.hour ?? V.oneHour(),
        top = 776,
        M = V.mar(1440),
        ink = V.titleInk({ h: top, k: s.k }, V.nightSky(h), 40, 0, top);
      inside(s, 'web.open', 1440, top, t, { hour: h });
      V.line(s, M, 22, 32, ink);
      let x = 1440 - M;
      const w = V.width('Tickets', 17, 'b') + 36;
      s.rect(x - w, 16, w, 44, ink);
      s.text('Tickets', x - w / 2, 44, 17, { f: 'b', al: 'c', c: ink === '#000' ? '#fff' : '#000' });
      x -= w + 28;
      s.text(V.LANG === 'de' ? 'EN' : 'DE', x, 44, 17, { f: 'm', al: 'r', c: ink });
      x -= 52;
      [...NAV].reverse().forEach(l => {
        const n = two(...l),
          q = V.width(n, 17, 'm', -0.006);
        s.text(n, x, 44, 17, { f: 'm', al: 'r', c: ink, ls: -0.006 });
        x -= q + 28;
      });
      row(s, h, top, 124);
    }
  });
})();
/* ---- first.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap, tri } = V,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI;
  const SZ = 540,
    PT = 91,
    MD = 85,
    X = i => 27 + i * PT,
    Y = X,
    CAP = V.cap('m');
  const Z = { t: 9.2, s: 18.4, m: 36.8, T: 55.2, U: 73.6, V: 110.4 };
  const P = V.pair(0),
    mx = V.mixHex,
    K = '#000000',
    W = '#ffffff';
  const io = x => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const outq = x => 1 - Math.pow(1 - clamp(x), 3.2);
  V.G1 = { SZ, PT, MD, X, Y, CAP, Z, io, outq };
  const F = (V.f1 = {});
  const LEAP = [
    [0.0, -10, 110, 110, -100, -100, 60, 60, -80, -80, 44.0],
    [0.18, -10, 108.5, 107.5, -98.5, -98, 57, 55, -77, -75, 45.0],
    [0.36, -9, 112, 113, -102, -103, 63, 62, -83, -82, 43.8],
    [0.47, -5, 126, 138, -119, -132, 77, 78, -92, -92, 39.6],
    [0.55, -2, 127, 170, -124, -168, 90, 94, -98, -100, 0],
    [0.64, 0, 111, 181, -110, -181, 101, 109, -104, -112, 0],
    [0.735, 0, 117, 178, -116, -178, 97, 101, -101, -104, 0],
    [0.82, -4, 138, 160, -134, -156, 84, 82, -93, -94, 0],
    [0.905, -8, 124, 128, -115, -120, 70, 67, -86, -87, 40.6]
  ];
  const legH = p => 20 * Math.max(-cos(p[2] * RAD) - cos(p[3] * RAD), -cos(p[4] * RAD) - cos(p[5] * RAD));
  const KEY = LEAP.map(p => {
    const q = p.slice();
    if (!q[10]) q[10] = legH(q) + 1.4;
    return q;
  });
  const leapAt = (u, c) => {
    u = wrap(u, 1);
    const n = KEY.length;
    let i = n - 1;
    for (let j = 0; j < n; j++) if (u >= KEY[j][0]) i = j;
    const T = j => KEY[wrap(j, n)][0] + Math.floor(j / n),
      v = j => KEY[wrap(j, n)][c],
      h = T(i + 1) - T(i),
      x = (u - T(i)) / h,
      m0 = ((v(i + 1) - v(i - 1)) / (T(i + 1) - T(i - 1))) * h,
      m1 = ((v(i + 2) - v(i)) / (T(i + 2) - T(i))) * h,
      a = x * x * x,
      b = x * x;
    return (2 * a - 3 * b + 1) * v(i) + (a - 2 * b + x) * m0 + (-2 * a + 3 * b) * v(i + 1) + (a - b) * m1;
  };
  V.leaper = (u, U, x, floor) => {
    const d = (p, a, L) => [p[0] + sin(a * RAD) * L * U, p[1] - cos(a * RAD) * L * U],
      g = (c, lag = 0) => leapAt(u - lag, c),
      tr = g(1),
      hip = [x, floor - g(10) * U],
      sh = d(hip, tr, 24),
      hd = d(hip, tr + (g(1, 0.02) - tr) * 0.6, 43.75),
      L = [];
    const limb = (o, a, b, l) => {
      const k = d(o, a, l),
        e = d(k, b, l);
      L.push([o, k, e]);
    };
    limb(hip, g(2), g(3, 0.006), 20);
    limb(hip, g(4), g(5, 0.006), 20);
    limb(sh, g(6, 0.012), g(7, 0.03), 12.5);
    limb(sh, g(8, 0.012), g(9, 0.03), 12.5);
    return { hip, sh, hd, nk: d(hip, tr, 27.5), L, U };
  };
  const ttl = (V.ttl1 = (s, x, top, L, z, c, lead) => {
    const ld = lead || Math.round((z * 0.94) / 13) * 13;
    L.forEach((l, i) => s.text(l, x, top + CAP * z + i * ld, z, { f: 'm', c, ls: -0.034, opt: true }));
    return top + (L.length - 1) * ld + CAP * z;
  });
  const txt = (V.txt1 = (s, x, base, L, z, c, o = {}) =>
    L.forEach((l, i) =>
      s.text(l, x, base + i * (o.lead || (z > 12 ? 26 : 13)), z, { f: o.b ? 'm' : 's', c, opt: true, a: o.a })
    ));
  const logo = (V.logo1 = (s, c, o = {}) => V.line(s, o.x ?? 27, (o.y ?? 814) - (o.h ?? 24), o.h ?? 24, c));
  const two = V.two,
    title = () => two(['Summer Culture', 'Festival 2027'], ['VERITAS', 'Kultursommer 2027']),
    /* the German name is longer: three lines, ending where the two would end */ tall = () =>
      two(title(), ['VERITAS', 'Kultursommer', '2027']),
    up = y => two(y, y - 52);
  const fest = () => two('Summer Culture Festival 2027', 'VERITAS Kultursommer 2027'),
    place = () => 'VERITAS Park, Wittenberge',
    month = () => two('May 2027', 'Mai 2027');
  const NAMES = () =>
    V.DISC.map(d =>
      two(d.EN.replace(/ ([A-Z])/g, (_, c) => ' ' + c.toLowerCase()).replace('& Wellness', '& wellness'), d.de)
    );
  V.names1 = NAMES;
  const inkAt = (h, y, H = 841) => (V.hex2lab(V.skyHex(h, clamp(y / H)))[0] > 0.57 ? K : W);
  V.inkAt1 = inkAt;
  const facts2 = (s, c1, c2) => {
    txt(s, 27, 723, [month()], Z.s, c1, { b: 1 });
    txt(s, 27, 749, [place()], Z.s, c2);
    txt(s, X(3), 723, [two('First edition', 'Erste Ausgabe')], Z.s, c1, { b: 1 });
    txt(s, X(3), 749, [two('Photography first', 'Im Zeichen der Fotografie')], Z.s, c2);
  };
  V.turned = (h, m) => {
    const d = Math.abs(wrap(h, 24) - 12.7),
      k = V.smooth(clamp((4 - d) / 2.6)),
      v = m ?? 0.5 - 0.29 * k;
    return v > 0.495
      ? undefined
      : [
          [0, 0],
          [0.5, v],
          [0.8, 0.5 + (v - 0.5) * 0.3 + 0.22],
          [1, 1]
        ];
  };
  const LOOK = (() => {
    const O = '#ff6633',
      PO = '#ffe9e1',
      PP = '#e4e2f6',
      P = '#8e7ffd',
      D = '#333048',
      m = V.mixHex,
      R = V.ramp,
      L = {
        6: [
          [
            [0, PO],
            [0.16, PO],
            [0.46, PP],
            [0.88, P],
            [1, m(P, D, 0.1)]
          ],
          [
            [0, O],
            [0.42, O],
            [0.86, PO],
            [1, PO]
          ]
        ],
        8: [
          [
            [0, m(PO, O, 0.3)],
            [0.2, PO],
            [0.62, PP],
            [1, m(PP, P, 0.22)]
          ],
          [
            [0, P],
            [0.12, P],
            [0.42, PP],
            [0.6, PO],
            [0.9, O],
            [1, O]
          ]
        ],
        12: [
          [
            [0, O],
            [0.74, O],
            [1, m(O, PO, 0.62)]
          ],
          [
            [0, m(PP, P, 0.55)],
            [0.34, PP],
            [0.66, PO],
            [1, m(PO, '#ffffff', 0.6)]
          ]
        ],
        16: [
          [
            [0, O],
            [0.24, O],
            [0.62, PO],
            [1, PO]
          ],
          [
            [0, PO],
            [0.16, PP],
            [0.62, P],
            [1, P]
          ]
        ],
        19: [
          [
            [0, O],
            [0.07, O],
            [0.17, PO],
            [0.25, PP],
            [0.44, P],
            [0.62, P],
            [0.86, m(P, D, 0.68)],
            [1, D]
          ],
          [
            [0, PO],
            [0.12, PO],
            [0.52, O],
            [1, O]
          ]
        ]
      };
    for (const h in L) L[h] = L[h].map(x => R(x));
    return L;
  })();
  {
    const N = 64,
      bank = new Map(),
      LINE = V.ramp([
        [0, '#ff6633'],
        [0.2, '#ffe9e1'],
        [0.4, '#e4e2f6'],
        [0.6, '#8e7ffd'],
        [0.8, '#333048'],
        [1, '#000000']
      ]),
      Lab = Array.from({ length: 401 }, (_, i) => V.hex2lab(V.sample(LINE, i / 400)));
    const HOURS = {
      5: [
        [
          [0, 0.13],
          [0.12, 0.24],
          [0.34, 0.42],
          [0.62, 0.7],
          [0.86, 0.94],
          [1, 1]
        ],
        [
          [0, 0.92],
          [0.24, 0.8],
          [0.5, 0.6],
          [0.76, 0.4],
          [1, 0.16]
        ]
      ],
      6: [
        [
          [0, 0.2],
          [0.16, 0.2],
          [0.46, 0.4],
          [0.88, 0.6],
          [1, 0.62]
        ],
        [
          [0, 0],
          [0.42, 0],
          [0.86, 0.2],
          [1, 0.2]
        ]
      ],
      6.7: [
        [
          [0, 0.17],
          [0.18, 0.2],
          [0.52, 0.4],
          [0.92, 0.54],
          [1, 0.56]
        ],
        [
          [0, 0],
          [0.28, 0],
          [0.7, 0.17],
          [1, 0.2]
        ]
      ],
      7.3: [
        [
          [0, 0.15],
          [0.19, 0.2],
          [0.57, 0.4],
          [1, 0.49]
        ],
        [
          [0, 0.52],
          [0.18, 0.46],
          [0.44, 0.28],
          [0.6, 0.16],
          [0.84, 0],
          [1, 0]
        ]
      ],
      8: [
        [
          [0, 0.14],
          [0.2, 0.2],
          [0.62, 0.4],
          [1, 0.444]
        ],
        [
          [0, 0.6],
          [0.12, 0.6],
          [0.42, 0.4],
          [0.6, 0.2],
          [0.9, 0],
          [1, 0]
        ]
      ],
      10.7: [
        [
          [0, 0.02],
          [0.35, 0.06],
          [0.75, 0.17],
          [1, 0.24]
        ],
        [
          [0, 0.6],
          [0.3, 0.6],
          [0.62, 0.4],
          [0.8, 0.2],
          [0.97, 0.04],
          [1, 0.02]
        ]
      ],
      11.25: [
        [
          [0, 0],
          [0.5, 0.01],
          [0.8, 0.05],
          [1, 0.15]
        ],
        [
          [0, 0.58],
          [0.2, 0.52],
          [0.5, 0.4],
          [0.78, 0.22],
          [1, 0.2]
        ]
      ],
      12: [
        [
          [0, 0],
          [0.74, 0],
          [1, 0.124]
        ],
        [
          [0, 0.51],
          [0.34, 0.4],
          [0.66, 0.2],
          [1, 0.2]
        ]
      ],
      14: [
        [
          [0, 0],
          [0.45, 0],
          [0.85, 0.17],
          [1, 0.2]
        ],
        [
          [0, 0.2],
          [0.2, 0.3],
          [0.5, 0.42],
          [0.85, 0.58],
          [1, 0.6]
        ]
      ],
      16: [
        [
          [0, 0],
          [0.24, 0],
          [0.62, 0.2],
          [1, 0.2]
        ],
        [
          [0, 0.2],
          [0.16, 0.4],
          [0.62, 0.6],
          [1, 0.6]
        ]
      ],
      16.75: [
        [
          [0, 0],
          [0.21, 0],
          [0.53, 0.2],
          [0.86, 0.3],
          [1, 0.34]
        ],
        [
          [0, 0.2],
          [0.14, 0.4],
          [0.56, 0.6],
          [1, 0.64]
        ]
      ],
      17.25: [
        [
          [0, 0],
          [0.15, 0],
          [0.42, 0.2],
          [0.7, 0.4],
          [1, 0.52]
        ],
        [
          [0, 0.6],
          [0.15, 0.58],
          [0.42, 0.4],
          [0.62, 0.2],
          [0.9, 0],
          [1, 0]
        ]
      ],
      19: [
        [
          [0, 0],
          [0.07, 0],
          [0.17, 0.2],
          [0.25, 0.4],
          [0.44, 0.6],
          [0.62, 0.6],
          [0.86, 0.736],
          [1, 0.8]
        ],
        [
          [0, 0.2],
          [0.12, 0.2],
          [0.52, 0],
          [1, 0]
        ]
      ]
    };
    const on = (A, p) => {
        for (let i = 0; i < A.length - 1; i++)
          if (p <= A[i + 1][0]) {
            const [a, u] = A[i],
              [b, v] = A[i + 1];
            return b === a ? v : u + ((v - u) * (p - a)) / (b - a);
          }
        return A[A.length - 1][1];
      },
      all = f => Array.from({ length: N + 1 }, (_, i) => f(i / N));
    const plain = h => {
      const r = V.light(0).skyAt(h),
        via = V.turned(h);
      return [all(p => V.hex2lab(V.sample(r, 1 - p))), all(p => V.hex2lab(V.sample(r, via ? on(via, p) : p)))];
    };
    const LabN = new Float64Array(1203);
    Lab.forEach((q, i) => LabN.set(q, i * 3));
    const far = (i, x, y, z) => {
        const j = i * 3,
          p = LabN[j] - x,
          q = LabN[j + 1] - y,
          r = LabN[j + 2] - z;
        return p * p + q * q + r * r;
      },
      near = c => {
        /* first in steps of eight, then point by point round every place that could be the nearest */ const x = c[0],
          y = c[1],
          z = c[2],
          R = [];
        let b = 9,
          n = 0;
        for (let i = 0; i <= 400; i += 8) R.push(far(i, x, y, z));
        const m = Math.sqrt(Math.min(...R)) + 0.012;
        R.forEach((d, k) => {
          if (Math.sqrt(d) > m + 0.02) return;
          for (let i = Math.max(0, k * 8 - 7), e = Math.min(400, k * 8 + 7); i <= e; i++) {
            const v = far(i, x, y, z);
            if (v < b) {
              b = v;
              n = i;
            }
          }
        });
        return n / 400;
      },
      col = u => {
        const x = clamp(u) * 400,
          i = Math.min(399, x | 0),
          f = x - i;
        return [0, 1, 2].map(q => lerp(Lab[i][q], Lab[i + 1][q], f));
      };
    const at = {},
      key = h => at[h] || (at[h] = HOURS[h] ? HOURS[h].map(A => all(p => on(A, p))) : plain(h).map(A => A.map(near))),
      KEYS = [5, 6, 6.7, 7.3, 8, 10.7, 11.25, 12, 14, 16, 16.75, 17.25, 19, 20.5],
      WH = V.hex2lab('#ffffff');
    V.hourLight = h => {
      h = Math.round(wrap(h, 24) * 60) / 60;
      let v = bank.get(h);
      if (v) return v;
      let L;
      if (h < 5 || h >= 20.5) L = plain(h);
      else {
        let i = 0;
        while (h >= KEYS[i + 1]) i++;
        const A = key(KEYS[i]),
          B = key(KEYS[i + 1]),
          k = V.smooth((h - KEYS[i]) / (KEYS[i + 1] - KEYS[i]));
        L = [0, 1].map(j => A[j].map((u, n) => col(lerp(u, B[j][n], k))));
        /* about seven and about five the sun changes sides: its light slides through the disc, up in the morning, down in the afternoon, so the sun never fades */ const f =
            KEYS[i],
          g = KEYS[i + 1];
        if (f === 6.7 || f === 16.75)
          L[1] = all(p => {
            const q = f === 6.7 ? p - k : p + k;
            return col(q < 0 ? on(HOURS[g][1], q + 1) : q > 1 ? on(HOURS[g][1], q - 1) : on(HOURS[f][1], q));
          });
        /* dawn keeps its own colours until the sun is up; at noon the head of the sun is almost white */
        if (h < 6) {
          const d = plain(h);
          [0.95, 0.3].forEach((l, j) => {
            const q = V.smooth(clamp((h - 5) / l));
            if (q < 1) L[j] = L[j].map((c, n) => c.map((x, m) => lerp(d[j][n][m], x, q)));
          });
        }
        const w = 1 - clamp(Math.abs(h - 12) / 1.2);
        if (w > 0)
          L[1] = L[1].map((c, n) => {
            const e = 0.6 * V.smooth(w) * clamp((n / N - 0.66) / 0.34);
            return c.map((x, m) => lerp(x, WH[m], e));
          });
      }
      const ramp = a => {
          const n = V.light(0).skyAt(12).length / 3,
            o = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) {
            const t = (i / (n - 1)) * N,
              j = Math.min(N - 1, t | 0),
              f = t - j;
            for (let q = 0; q < 3; q++) o[i * 3 + q] = lerp(a[j][q], a[j + 1][q], f);
          }
          return o;
        },
        sky = ramp(L[0]);
      v = { sky, sun: ramp(L[1]), ink: y => (V.hex2lab(V.sample(sky, 1 - y))[0] > 0.57 ? '#000000' : '#ffffff') };
      if (bank.size > 300) bank.clear();
      bank.set(h, v);
      return v;
    };
  }
  V.piece('fest.disc', {
    w: 594,
    h: 841,
    dur: 3600,
    still: 0,
    draw(s, t, o) {
      const day = o.day !== undefined,
        own = o.hour !== undefined && LOOK[o.hour],
        h = o.hour !== undefined ? o.hour : day ? wrap(o.day + t / 2, 24) : 20.5 + 1.0 * sin((t * TAU) / 24),
        cx = 342.5,
        cy = 433.5,
        r = 224.5;
      if (own) {
        s.lit(S.rect(0, 0, 594, 841), { r: own[0], l: [0, 841, 0, 0] });
        s.lit(S.disc(cx, cy, r), { r: own[1], l: [0, cy + r, 0, cy - r] });
      } else {
        s.sky(h);
        s.lit(S.disc(cx, cy, r), { r: h, l: [0, cy + r, 0, cy - r], via: V.turned(h, o.m) });
      }
      s.flush();
      /* one rule for every hour: the disc wears the sky of the hour, turned upside down. It was black by day until 22 Dec, 16:00 */ const c =
        y =>
          own
            ? V.hex2lab(V.sample(own[0], 1 - y / 841))[0] > 0.57
              ? '#000000'
              : '#ffffff'
            : day
              ? V.inkMix1(h, y / 841)
              : inkAt(h, y);
      ttl(s, 27, 27, tall(), Z.T, c(60));
      NAMES().forEach((n, i) => s.text(n, X(5), 27 + CAP * Z.t + i * 13, Z.t, { f: 's', c: c(90) }));
      facts2(s, c(720), c(745));
      logo(s, c(802));
    }
  });
  V.hands1 = (s, cx, cy, L, h, c, o = {}) => {
    const w = o.w || L * 0.0944,
      Sh = o.S || L * 0.6,
      a = wrap(h, 1) * 360,
      b = wrap(h, 12) * 30,
      m = S.poly,
      dir = (q, l) => [cx + sin(q * RAD) * l, cy - cos(q * RAD) * l],
      A = dir(a, L),
      B = dir(b, Sh),
      d = wrap(b - a, 360),
      half = ((d > 180 ? 360 - d : d) / 2) * RAD;
    let p = S.bar(cx, cy, A[0], A[1], w) + S.bar(cx, cy, B[0], B[1], w);
    if (half > 0.16 && half < 1.5) {
      const mid = (d > 180 ? b + (360 - d) / 2 : a + d / 2) * RAD,
        q = Math.min(w / 2 / sin(half), w * 2.1),
        n = (g, z) => [cx + (z * cos(g * RAD) * w) / 2, cy + (z * sin(g * RAD) * w) / 2],
        tip = [cx - sin(mid) * q, cy + cos(mid) * q],
        s1 = d > 180 ? 1 : -1;
      p += m([[cx, cy], n(a, s1), tip, n(b, -s1)]);
    } else p += S.disc(cx, cy, w / 2);
    if (o.lit) s.lit(p, o.lit);
    else s.flat(p, c, null, 'nonzero');
  };
})();
/* ---- first2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap, tri } = V,
    { X, Y, CAP, Z, io, outq } = V.G1,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff';
  const two = V.two,
    ttl = V.ttl1,
    txt = V.txt1,
    logo = V.logo1,
    inkAt = V.inkAt1,
    P = V.pair(0),
    mx = V.mixHex;
  const bez = (V.bez1 = (a, b, c, d) => x => {
    x = clamp(x);
    if (x === 0 || x === 1) return x;
    let lo = 0,
      hi = 1,
      t = x;
    for (let i = 0; i < 20; i++) {
      const u = 1 - t,
        q = 3 * a * t * u * u + 3 * c * t * t * u + t * t * t;
      if (q < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    const u = 1 - t;
    return 3 * b * t * u * u + 3 * d * t * t * u + t * t * t;
  });
  const TURN = bez(0.66, 0, 0.16, 1),
    OUT = x => 1 - Math.pow(1 - clamp(x), 5),
    month = () => two('May 2027', 'Mai 2027'),
    place = 'VERITAS Park, Wittenberge';
  const inkMix = (h, q) => {
    const L = V.hex2lab(V.skyHex(h, q))[0];
    return mx(W, K, smooth((L - 0.54) / 0.06));
  };
  V.inkMix1 = inkMix;
  const RINGK = [9, 10, 11, 0, 1, 2, 3],
    markAt = (V.markAt1 = (s, t, cx, cy, R, c, hc, hr = 1) => {
      const e = k => {
        const i = RINGK.indexOf(k),
          at = i >= 0 ? 0.1 + i * 0.075 : 0.72 + (k - 4) * 0.06;
        return smooth(seg(t, at, at + 0.34));
      };
      V.round(s, cx, cy, R, c, { each: e });
      const q = TURN(seg(t, 1.05, 2.9)),
        a = smooth(seg(t, 0.95, 1.15));
      if (a > 0)
        s.group(
          [1, 0, 0, 1, 0, 0],
          () =>
            V.hands1(s, cx, cy, R * 0.54, q >= 1 ? hr : hr - 1 + q * 0.99999, hc || c, {
              S: R * 0.335,
              w: R * 0.0405,
              v: Math.max(0.001, smooth(seg(q, 0.9, 1)))
            }),
          a
        );
    });
  const ring = (V.ring1 = (s, cx, cy, R, o = {}) => {
    const lit = o.lit ?? 12;
    let on = '',
      dim = '';
    for (let i = 0; i < 60; i++) {
      const big = i % 5 === 0,
        w = ((big ? 11 : 2.6) / 150) * R,
        len = ((big ? 52 : 16) / 150) * R * (o.big || 1),
        a = (i * 6 - 90) * RAD,
        c = cos(a),
        n = sin(a),
        d = S.bar(cx + c * R, cy + n * R, cx + c * (R - len), cy + n * (R - len), w),
        f = clamp(lit - (big ? i / 5 : i / 5));
      if (f >= 1) on += d;
      else if (f <= 0) dim += d;
      else {
        s.flat(d, o.c, null, null, lerp(o.off ?? 0.22, 1, f));
      }
    }
    if (on) s.flat(on, o.c);
    if (dim) s.flat(dim, o.c, null, null, o.off ?? 0.22);
  });
  const numC = (V.numC1 = (s, str, cx, top, hgt, c, o = {}) => {
    const g = [...String(str)].map(ch => V.boxOf(V.fonts.c.g[ch][3])),
      y0 = Math.min(...g.map(b => b[1])),
      y1 = Math.max(...g.map(b => b[3])),
      z = Math.min((hgt / (y1 - y0)) * 1000, (o.w || 1e9) / V.ink(str, 1, 'c').w);
    s.text(str, cx, top + (hgt - ((y1 - y0) * z) / 1000) / 2 - (y0 * z) / 1000, z, {
      f: 'c',
      al: 'c',
      opt: true,
      c,
      a: o.a
    });
    return z;
  });
  const COUNT = [12, 9, 6, 5, 4, 3, 2, 1];
  V.piece('count', {
    w: 1080,
    h: 1080,
    dur: 3600,
    still: 0,
    draw(s, t, o) {
      const T = 1.9,
        L = o.n ? [o.n] : COUNT,
        n = Math.floor(t / T) + (o.n ? 0 : 3),
        a = L[wrap(n, L.length)],
        b = L[wrap(n + 1, L.length)],
        q = o.n ? 0 : TURN(seg(t / T - Math.floor(t / T), 0.55, 1));
      s.sky(18.2);
      ring(s, 540, 470, 400, { c: K, lit: lerp(a, b, q) });
      const put = (v, al, dy) => {
        if (al <= 0.01) return;
        numC(s, String(v), 540, 306, 236, K, { a: al, w: 330 });
        const un = two(v === 1 ? 'MONTH' : 'MONTHS', v === 1 ? 'MONAT' : 'MONATE');
        s.text(un, 540, 632, 48 / V.cap('c'), {
          f: 'c',
          al: 'c',
          opt: true,
          c: K,
          a: v === 1 || b === 1 || a === 1 ? al : 1
        });
      };
      if (a === 1 || b === 1) {
        put(a, 1 - smooth(q * 2), 0);
        put(b, smooth(q * 2 - 1), 0);
      } else {
        put(a, 1 - smooth(q * 2), 0);
        if (q > 0.5) put(b, smooth(q * 2 - 1), 0);
      }
      s.text(two('to the first edition', 'bis zur ersten Ausgabe'), 70, 1010, 50, {
        f: 'm',
        opt: true,
        c: K,
        ls: -0.01
      });
      const h = 46;
      V.line(s, 1010 - V.lineW(h), 1010 - 42, h, K);
    }
  });
})();
/* ---- picA.js ---- */
(() => {
  const V = window.VAC;
  V.PICA = {
    'art-installations': [
      'M2.5 52.5a37.5 37.5 0 1 0 75.0 0a37.5 37.5 0 1 0 -75.0 0Z',
      'M2.5 92.5H97.5',
      'M90 55V62.5',
      'M90 67.5V87.5'
    ],
    'creative-workshops': [
      'M72.5 8.5L38.75 67',
      'M27.5 8.5L61.25 67',
      'M20.0 77.8a12.5 12.5 0 1 0 25.0 0a12.5 12.5 0 1 0 -25.0 0Z',
      'M55.0 77.8a12.5 12.5 0 1 0 25.0 0a12.5 12.5 0 1 0 -25.0 0Z'
    ],
    'culinary-arts': [
      'M12.5 72.5A37.5 37.5 0 0 1 87.5 72.5',
      'M2.5 80H97.5',
      'M42.5 22.5H57.5',
      'M31.57 59.59A22.5 22.5 0 0 1 44.18 50.77'
    ],
    'dance': [
      'M50 7.5V17.5',
      'M50 22.5V52.5',
      'M46.46 23.96L28.79 6.29',
      'M54.33 30.00L75.98 42.50',
      'M50 57.5V95',
      'M45.67 57.50L13.19 76.25'
    ],
    'fashion': [
      'M50 32.5V25A7.5 7.5 0 1 0 42.5 17.5',
      'M50 32.5L10 55.6V67.5H90V55.6Z',
      'M5 87.5H15',
      'M22.5 87.5H32.5',
      'M40 87.5H50',
      'M57.5 87.5H67.5',
      'M75 87.5H85',
      'M92.5 87.5H97.5'
    ],
    'film': [
      'M5 17.5H95V90H5Z',
      'M5 37.5H95',
      'M21.25 37.5L32.8 17.5',
      'M44.25 37.5L55.8 17.5',
      'M67.25 37.5L78.8 17.5',
      'M17.5 55H52.5',
      'M17.5 70H37.5'
    ],
    'fine-arts': [
      'M50 0V10',
      'M20 12.5H80V62.5H20Z',
      'M35 67.5L17.5 97.8',
      'M65 67.5L82.5 97.8',
      'M50 67.5V97.5',
      'M42.5 48L57.5 22'
    ],
    'health-wellness': [
      'M30 47.5v-5c0 -4 5 -4 5 -7.5s-5 -3.5 -5 -7.5v-5',
      'M47.5 42.5v-5c0 -4 5 -4 5 -7.5s-5 -3.5 -5 -7.5v-5',
      'M65 47.5v-5c0 -4 5 -4 5 -7.5s-5 -3.5 -5 -7.5v-5',
      'M2.5 65c8 -11 15.75 -11 23.75 0s15.75 11 23.75 0s15.75 -11 23.75 0s15.75 11 23.75 0',
      'M2.5 85c8 -11 15.75 -11 23.75 0s15.75 11 23.75 0s15.75 -11 23.75 0s15.75 11 23.75 0'
    ],
    'literature': [
      'M2.5 92.5H97.5',
      'M12.5 92.5V30H27.5V92.5',
      'M27.5 92.5V12.5H45V92.5',
      'M32.5 27.5H40',
      'M76.25 88.75L48.75 41.12L61.74 33.62L89.24 81.25Z'
    ],
    'music': [
      'M2.5 50a47.5 47.5 0 1 0 95.0 0a47.5 47.5 0 1 0 -95.0 0Z',
      'M41.25 50a8.75 8.75 0 1 0 17.5 0a8.75 8.75 0 1 0 -17.5 0Z',
      'M23.44 42.88A27.5 27.5 0 0 1 42.88 23.44',
      'M76.56 57.12A27.5 27.5 0 0 1 57.12 76.56'
    ],
    'photography': [
      'M2.5 27.5H97.5V87.5H2.5Z',
      'M30 27.5V15H52.5V27.5',
      'M75 40H87.5',
      'M45.00 47.50L45.00 40.00',
      'M52.07 50.43L57.37 45.13',
      'M55.00 57.50L62.50 57.50',
      'M52.07 64.57L57.37 69.87',
      'M45.00 67.50L45.00 75.00',
      'M37.93 64.57L32.63 69.87',
      'M35.00 57.50L27.50 57.50',
      'M37.93 50.43L32.63 45.13'
    ],
    'sports': [
      'M12.5 37.5a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z',
      'M30 21.7V53.3',
      'M45 21.7V53.3',
      'M21.7 30H53.3',
      'M21.7 45H53.3',
      'M55.2 55.2L97.5 97.5',
      'M77.5 15a7.5 7.5 0 1 0 15.0 0a7.5 7.5 0 1 0 -15.0 0Z'
    ],
    'theatre': [
      'M2.5 97.5V7.5H97.5V97.5',
      'M42.5 7.5A40 40 0 0 1 2.5 47.5',
      'M57.5 7.5A40 40 0 0 0 97.5 47.5',
      'M50 45V52.5',
      'M50 57.5V80',
      'M22.5 87.5H77.5'
    ],
    'information': ['M5 50a45 45 0 1 0 90 0a45 45 0 1 0 -90 0Z', 'M50 25V32.5', 'M50 40V75'],
    'programme': [
      'M10 20H90V90H10Z',
      'M10 37.5H90',
      'M30 10V25',
      'M70 10V25',
      'M25 52.5H35',
      'M45 52.5H55',
      'M65 52.5H75',
      'M25 70H35',
      'M45 70H55'
    ],
    'ticket': [
      'M5 25H95V42.5A7.5 7.5 0 0 0 95 57.5V75H5V57.5A7.5 7.5 0 0 0 5 42.5Z',
      'M67.5 32.5V40',
      'M67.5 46.25V53.75',
      'M67.5 60V67.5'
    ],
    'time': ['M5 50a45 45 0 1 0 90 0a45 45 0 1 0 -90 0Z', 'M50 52.5V20', 'M50.00 50.00L71.65 62.50'],
    'art_studios': ['M2.5 45L50 17.6L97.5 45', 'M15 42.5V97.5H85V42.5', 'M35 85L50 59', 'M52.5 85L60 72'],
    'event_venues': [
      'M2.5 97.5V2.5H97.5V97.5',
      'M50 15V25',
      'M50 32.5V55',
      'M22.5 62.5H77.5',
      'M20 77.5V90',
      'M35 77.5V90',
      'M50 77.5V90',
      'M65 77.5V90',
      'M80 77.5V90'
    ],
    'exhibition': [
      'M2.5 5H97.5',
      'M30 5V27.5',
      'M70 5V27.5',
      'M17.5 30H82.5V77.5H17.5Z',
      'M30 65L50 42.5L57.5 51L62.5 45.5L70 65',
      'M27.5 95H72.5'
    ],
    'film_photo_production': [
      'M27.5 40H85V67.5H27.5Z',
      'M27.5 47.5H12.5V60H27.5',
      'M30.0 22.5a12.5 12.5 0 1 0 25.0 0a12.5 12.5 0 1 0 -25.0 0Z',
      'M60.0 22.5a12.5 12.5 0 1 0 25.0 0a12.5 12.5 0 1 0 -25.0 0Z',
      'M56.25 67.5V75',
      'M56.25 72.5L43.25 95',
      'M56.25 72.5L69.25 95'
    ],
    'indoor_festival': [
      'M5 95V45L35 27.7V45L65 27.7V45L95 27.7V95Z',
      'M25 77.5V85',
      'M37.5 67.5V85',
      'M50 60V85',
      'M62.5 70V85',
      'M75 75V85'
    ],
    'open_air_festival': [
      'M2.5 92.5H97.5',
      'M7.5 62L50 37.5L92.5 62',
      'M15 57.5V92.5',
      'M85 57.5V92.5',
      'M50 37.5V7.5',
      'M50 10H70L62.5 17.5L70 25H50',
      'M35 77.5V85',
      'M50 72.5V85',
      'M65 77.5V85'
    ],
    'workshops': [
      'M2.5 62.5H97.5',
      'M12.5 62.5V97.5',
      'M87.5 62.5V97.5',
      'M20 10V22.5',
      'M12.5 30V55',
      'M27.5 30V55',
      'M50 10V22.5',
      'M42.5 30V55',
      'M57.5 30V55',
      'M80 10V22.5',
      'M72.5 30V55',
      'M87.5 30V55'
    ]
  };
  V.PICP = {
    'cafe': [
      'M17.50 93.67L17.50 98.67L82.50 98.77L82.50 93.77L17.50 93.67',
      'M50.00 88.72C63.79 88.72 75.00 77.51 75.00 63.72L75.00 31.22L25.00 31.22L25.00 63.72C25.00 77.51 36.21 88.72 50.00 88.72M30.00 36.22L70.00 36.22L70.00 63.72C70.00 74.75 61.03 83.72 50.00 83.72C38.97 83.72 30.00 74.75 30.00 63.72L30.00 36.22',
      'M42.50 20.91C42.50 20.17 42.79 19.47 43.31 18.95L43.49 18.77C46.27 15.99 46.27 11.46 43.49 8.68L43.02 8.21C42.69 7.88 42.50 7.43 42.50 6.96L42.50 3.73L37.50 3.73L37.50 6.96C37.50 8.77 38.20 10.47 39.48 11.74L39.95 12.21C40.78 13.04 40.78 14.40 39.95 15.23L39.77 15.41C38.30 16.88 37.49 18.83 37.49 20.91L37.49 26.22L42.49 26.22L42.49 20.91L42.50 20.91',
      'M52.50 20.91C52.50 20.17 52.79 19.47 53.31 18.95L53.49 18.77C56.27 15.99 56.27 11.46 53.49 8.68L53.02 8.21C52.69 7.88 52.50 7.43 52.50 6.96L52.50 1.23L47.50 1.23L47.50 6.96C47.50 8.77 48.20 10.47 49.48 11.74L49.95 12.21C50.78 13.04 50.78 14.40 49.95 15.23L49.77 15.41C48.30 16.88 47.49 18.83 47.49 20.91L47.49 26.22L52.49 26.22L52.49 20.91L52.50 20.91',
      'M62.50 20.91C62.50 20.17 62.79 19.47 63.31 18.95L63.49 18.77C66.27 15.99 66.27 11.46 63.49 8.68L63.02 8.21C62.69 7.88 62.50 7.43 62.50 6.96L62.50 3.73L57.50 3.73L57.50 6.96C57.50 8.77 58.20 10.47 59.48 11.74L59.95 12.21C60.78 13.04 60.78 14.40 59.95 15.23L59.77 15.41C58.30 16.88 57.49 18.83 57.49 20.91L57.49 26.22L62.49 26.22L62.49 20.91L62.50 20.91'
    ],
    'toilets': [
      'M5.00 17.50L0.00 17.50L0.00 57.50L5.00 57.50L5.00 17.50',
      'M40.01 17.50L35.01 17.50L35.01 57.50L40.01 57.50L40.01 17.50',
      'M64.98 17.18L59.98 57.18L64.94 57.80L69.95 17.80L64.98 17.18',
      'M95.00 17.23L90.04 17.85L95.04 57.85L100.00 57.23L95.00 17.23',
      'M17.50 50.00L12.50 50.00L12.50 100.00L17.50 100.00L17.50 50.00',
      'M27.50 50.00L22.50 50.00L22.50 100.00L27.50 100.00L27.50 50.00',
      'M77.51 62.50L72.51 62.50L72.51 100.00L77.51 100.00L77.51 62.50',
      'M87.52 62.50L82.52 62.50L82.52 100.00L87.52 100.00L87.52 62.50',
      'M22.50 0.00L17.50 0.00L17.50 12.50L22.50 12.50L22.50 0.00',
      'M82.52 0.00L77.52 0.00L77.52 12.50L82.52 12.50L82.52 0.00'
    ],
    'stairs': [
      'M70.00 0.00L70.00 25.00L47.50 25.00L47.50 47.50L25.00 47.50L25.00 70.00L0.00 70.00L0.00 100.00L5.00 100.00L5.00 75.00L30.00 75.00L30.00 52.50L52.50 52.50L52.50 30.00L75.00 30.00L75.00 5.00L100.00 5.00L100.00 0.00L70.00 0.00'
    ],
    'exit': [
      'M77.50 94.96L77.50 -0.00L22.50 -0.00L22.50 85.00L7.50 85.00L7.50 90.00L22.50 90.00L22.50 94.96L0.00 95.00L0.01 100.00L27.50 99.96L27.50 90.00L42.50 90.00L42.50 75.00L37.50 75.00L37.50 85.00L27.50 85.00L27.50 5.00L72.50 5.00L72.50 99.96L100.00 99.97L100.00 94.97L77.50 94.96',
      'M46.23 26.20L30.33 53.74L34.66 56.24L50.56 28.70L46.23 26.20',
      'M65.16 16.06L57.83 28.76L62.16 31.26L69.49 18.56L65.16 16.06',
      'M65.33 35.90L49.45 63.42L63.72 71.65L66.22 67.32L56.28 61.58L69.66 38.40L65.33 35.90',
      'M31.16 64.67L55.00 78.43L55.00 100.00L60.00 100.00L60.00 75.54L33.66 60.33L31.16 64.67'
    ]
  };
  V.QR = {
    n: 25,
    d: 'M0 0h7v1h-7ZM8 0h1v1h-1ZM13 0h4v1h-4ZM18 0h7v1h-7ZM0 1h1v1h-1ZM6 1h1v1h-1ZM11 1h1v1h-1ZM13 1h2v1h-2ZM18 1h1v1h-1ZM24 1h1v1h-1ZM0 2h1v1h-1ZM2 2h3v1h-3ZM6 2h1v1h-1ZM9 2h1v1h-1ZM14 2h3v1h-3ZM18 2h1v1h-1ZM20 2h3v1h-3ZM24 2h1v1h-1ZM0 3h1v1h-1ZM2 3h3v1h-3ZM6 3h1v1h-1ZM8 3h3v1h-3ZM12 3h4v1h-4ZM18 3h1v1h-1ZM20 3h3v1h-3ZM24 3h1v1h-1ZM0 4h1v1h-1ZM2 4h3v1h-3ZM6 4h1v1h-1ZM8 4h4v1h-4ZM13 4h1v1h-1ZM15 4h2v1h-2ZM18 4h1v1h-1ZM20 4h3v1h-3ZM24 4h1v1h-1ZM0 5h1v1h-1ZM6 5h1v1h-1ZM8 5h1v1h-1ZM10 5h1v1h-1ZM14 5h1v1h-1ZM16 5h1v1h-1ZM18 5h1v1h-1ZM24 5h1v1h-1ZM0 6h7v1h-7ZM8 6h1v1h-1ZM10 6h1v1h-1ZM12 6h1v1h-1ZM14 6h1v1h-1ZM16 6h1v1h-1ZM18 6h7v1h-7ZM8 7h1v1h-1ZM10 7h2v1h-2ZM15 7h1v1h-1ZM0 8h1v1h-1ZM4 8h1v1h-1ZM6 8h3v1h-3ZM10 8h3v1h-3ZM15 8h1v1h-1ZM17 8h5v1h-5ZM24 8h1v1h-1ZM1 9h5v1h-5ZM7 9h4v1h-4ZM14 9h2v1h-2ZM20 9h2v1h-2ZM23 9h1v1h-1ZM1 10h1v1h-1ZM3 10h1v1h-1ZM5 10h3v1h-3ZM10 10h1v1h-1ZM13 10h1v1h-1ZM15 10h1v1h-1ZM20 10h3v1h-3ZM2 11h2v1h-2ZM5 11h1v1h-1ZM7 11h3v1h-3ZM14 11h1v1h-1ZM16 11h1v1h-1ZM19 11h1v1h-1ZM22 11h2v1h-2ZM1 12h8v1h-8ZM12 12h1v1h-1ZM14 12h1v1h-1ZM16 12h3v1h-3ZM21 12h4v1h-4ZM0 13h3v1h-3ZM4 13h1v1h-1ZM8 13h3v1h-3ZM14 13h4v1h-4ZM20 13h1v1h-1ZM23 13h1v1h-1ZM5 14h4v1h-4ZM10 14h1v1h-1ZM13 14h3v1h-3ZM17 14h1v1h-1ZM19 14h4v1h-4ZM2 15h2v1h-2ZM5 15h1v1h-1ZM8 15h1v1h-1ZM10 15h1v1h-1ZM12 15h1v1h-1ZM15 15h6v1h-6ZM22 15h2v1h-2ZM0 16h3v1h-3ZM4 16h1v1h-1ZM6 16h1v1h-1ZM8 16h1v1h-1ZM10 16h2v1h-2ZM16 16h7v1h-7ZM8 17h1v1h-1ZM10 17h1v1h-1ZM12 17h3v1h-3ZM16 17h1v1h-1ZM20 17h1v1h-1ZM0 18h7v1h-7ZM8 18h1v1h-1ZM11 18h2v1h-2ZM14 18h1v1h-1ZM16 18h1v1h-1ZM18 18h1v1h-1ZM20 18h1v1h-1ZM0 19h1v1h-1ZM6 19h1v1h-1ZM10 19h2v1h-2ZM14 19h1v1h-1ZM16 19h1v1h-1ZM20 19h3v1h-3ZM24 19h1v1h-1ZM0 20h1v1h-1ZM2 20h3v1h-3ZM6 20h1v1h-1ZM8 20h3v1h-3ZM12 20h1v1h-1ZM16 20h9v1h-9ZM0 21h1v1h-1ZM2 21h3v1h-3ZM6 21h1v1h-1ZM9 21h2v1h-2ZM13 21h1v1h-1ZM17 21h3v1h-3ZM22 21h3v1h-3ZM0 22h1v1h-1ZM2 22h3v1h-3ZM6 22h1v1h-1ZM10 22h1v1h-1ZM14 22h1v1h-1ZM16 22h3v1h-3ZM21 22h1v1h-1ZM23 22h1v1h-1ZM0 23h1v1h-1ZM6 23h1v1h-1ZM10 23h1v1h-1ZM12 23h1v1h-1ZM14 23h1v1h-1ZM17 23h7v1h-7ZM0 24h7v1h-7ZM8 24h2v1h-2ZM11 24h5v1h-5ZM17 24h2v1h-2ZM22 24h3v1h-3Z'
  };
})();
/* ---- first3.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap, tri } = V,
    { X, CAP, Z, io, outq } = V.G1,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff';
  const two = V.two,
    ttl = V.ttl1,
    txt = V.txt1,
    inkAt = V.inkAt1,
    P = V.pair(0),
    CC = V.cap('c'),
    F = V.f1,
    TURN = V.bez1(0.66, 0, 0.16, 1);
  const DAY = () => two('Saturday, 22 May 2027', 'Samstag, 22. Mai 2027'),
    FEST = () => two('Summer Culture Festival 2027', 'VERITAS Kultursommer 2027'),
    PLACE = 'VERITAS Park, Wittenberge';
  V.sign1 = (s, id, x, y, z, c, w = 5) => {
    const m = [z / 100, 0, 0, z / 100, x, y];
    if (V.PICA[id]) s.line(V.PICA[id].join(''), c, w, m);
    else if (V.PICP[id]) s.flat(V.PICP[id].join(''), c, m, 'evenodd');
  };
  const code = (s, x, y, z, c) => s.flat(V.QR.d, c, [z / V.QR.n, 0, 0, z / V.QR.n, x, y]);
  const breath = (t, T = 24, a = 0.3) => a * sin((t * TAU) / T);
  const T0 = (s, str, x, top, z, c, o = {}) =>
    s.text(str, x, top + CAP * z, z, { f: 'm', c, ls: -0.034, opt: true, ...o });
  const small = (s, str, x, base, z, c, b, o = {}) => s.text(str, x, base, z, { f: b ? 'm' : 's', c, opt: true, ...o });
  V.ROLES = [
    ['Visitor', 'Besuch', 15.4, 'Max Mustermann', 'V 1836'],
    ['Artist', 'Kunst', 20.5, 'Erika Mustermann', 'A 0274'],
    ['Crew', 'Team', 5.3, 'Lena Beispiel', 'C 0041'],
    ['Press', 'Presse', 8.6, 'Jonas Muster', 'P 0112']
  ];
  const card = (() => {
      const r = 3.4;
      return `M${r} 0L${100 - r} 0Q100 0 100 ${r}L100 ${150 - r}Q100 150 ${100 - r} 150L${r} 150Q0 150 0 ${150 - r}L0 ${r}Q0 0 ${r} 0Z`;
    })(),
    slot = 'M44.7 5L55.3 5A1.7 1.7 0 0 1 55.3 8.4L44.7 8.4A1.7 1.7 0 0 1 44.7 5Z';
  V.piece('pass1', {
    w: 100,
    h: 150,
    dur: 3600,
    still: 0,
    draw(s, t, o) {
      const [en, de, h0, name, no] = V.ROLES[o.i || 0],
        h = h0 + breath(t, 26, 0.3),
        ink = y => inkAt(h, y, 150);
      s.clip(card, () => {
        s.sky(h, { box: [0, 0, 100, 150] });
        const cy = 40.4;
        s.lit(S.disc(50, cy, 27), { r: h, l: [0, cy - 27, 0, cy + 27], t: [1, 0] });
        s.flush();
        s.flat(slot, o.paper || '#fff');
        T0(s, two(en, de), 5.6, 77, 17, ink(82));
        const L = [95.6, 111.4, 124.4],
          c = y => ink(y);
        L.forEach(y => s.rect(6, y, 88, 0.22, c(y)));
        s.rect(62, 111.4, 0.22, 13, c(118));
        small(s, two('Name', 'Name'), 6, 100, 2.7, c(99));
        s.group([cos(-0.035), sin(-0.035), -sin(-0.035), cos(-0.035), 6.4, 108.6], () =>
          s.text(name, 0, 0, 7.6, { f: 'h', c: c(106) })
        );
        small(s, two('Valid', 'Gültig'), 6, 115.6, 2.7, c(115));
        small(s, two('22 May 2027', '22. Mai 2027'), 6, 121.4, 3.8, c(120), 1);
        small(s, 'No', 64.4, 115.6, 2.7, c(115));
        small(s, no, 64.4, 121.4, 3.8, c(120), 1);
        small(s, FEST(), 6, 131.6, 3.4, c(131), 1);
        small(s, PLACE, 6, 136, 3.4, c(135));
        V.line(s, 6, 139.6, 5, c(142));
        code(s, 78, 128.4, 16, c(136));
      });
    }
  });
  V.piece('pass1.back', {
    w: 100,
    h: 150,
    dur: 3600,
    still: 0,
    draw(s, t) {
      s.clip(card, () => {
        s.rect(0, 0, 100, 150, K);
        s.flat(slot, W);
        T0(s, two('The day', 'Der Tag'), 6, 15, 8.2, W);
        const y1 = 78,
          H = V.EVENTS;
        for (let k = 0; k < 12; k++) {
          const x = 6 + (k * (88 - 4.6)) / 11,
            L = 24 + (24 * k) / 11 + 1.6 * sin(t * 0.9 - k * 0.5) * (t ? 1 : 0);
          s.lit(S.rect(x, y1 - L, 4.6, L), { l: [0, y1 - L, 0, y1], t: [1, 0] });
          s.text(String(10 + k), x + 2.3, y1 + 4.4, 2.8, { al: 'c', c: W });
        }
        s.flush();
        s.rect(6, 89, 88, 0.22, W);
        ['ticket', 'information', 'programme', 'time'].forEach((id, i) => {
          V.sign1(s, id, 6 + i * 22.6, 93, 9, W);
          small(
            s,
            two(['Tickets', 'Information', 'Programme', 'Hours'], ['Tickets', 'Information', 'Programm', 'Zeiten'])[i],
            6 + i * 22.6,
            107.4,
            2.8,
            W
          );
        });
        s.rect(6, 111.4, 88, 0.22, W);
        s.rect(6, 116.4, 27.6, 27.6, W);
        code(s, 8, 118.4, 23.6, K);
        small(s, two('Show this side', 'Diese Seite'), 38, 120, 3.6, W, 1);
        small(s, two('at the door.', 'an der Tür zeigen.'), 38, 124.6, 3.6, W, 1);
        V.line(s, 38, 138.6, 5.4, W);
      });
    }
  });
  V.ROOMS1 = () => [
    ['art_studios', two('Art studios', 'Ateliers')],
    ['exhibition', two('Exhibition spaces', 'Ausstellungsräume')],
    ['event_venues', two('Event venues', 'Veranstaltungsräume')],
    ['film_photo_production', two('Film and photo studios', 'Film- und Fotostudios')],
    ['workshops', two('Workshop spaces', 'Werkstätten')],
    ['indoor_festival', two('Indoor festival', 'Festival in der Halle')],
    ['open_air_festival', two('Open-air festival', 'Open-Air-Festival')]
  ];
})();
/* ---- first4.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap } = V,
    { io, outq } = V.G1,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff';
  const T = (x, y) => [1, 0, 0, 1, x, y],
    ROT = (d, cx, cy) => {
      const a = d * RAD,
        c = cos(a),
        n = sin(a);
      return [c, n, -n, c, cx - c * cx + n * cy, cy - n * cx - c * cy];
    },
    mul = (A, B) => [
      A[0] * B[0] + A[2] * B[1],
      A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3],
      A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4],
      A[1] * B[4] + A[3] * B[5] + A[5]
    ];
  const f = v => v.toFixed(2),
    hump = q => sin(PI * clamp(q)) ** 2,
    swing = q => (q <= 0 || q >= 1 ? 0 : sin(q * TAU * 1.5) * Math.pow(1 - q, 1.4)),
    ring = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const dancer = (V.dancer1 = u => {
    const B = V.leaper(u, 1, 0, 0),
      k = 1.08,
      ox = 50,
      oy = 104,
      q = (p, o, g) => {
        let [x, y] = p;
        if (o) {
          const dx = o[0] - x,
            dy = o[1] - y,
            l = Math.hypot(dx, dy);
          x += (dx / l) * g;
          y += (dy / l) * g;
        }
        return f(ox + x * k) + ' ' + f(oy + y * k);
      },
      L = B.L,
      D = [`M${q(B.sh)}L${q(B.hip)}`];
    D.push(`M${q(L[0][2])}L${q(L[0][1])}L${q(B.hip)}L${q(L[1][1])}L${q(L[1][2])}`);
    D.push(`M${q(L[2][2])}L${q(L[2][1])}L${q(B.sh)}L${q(L[3][1])}L${q(L[3][2])}`);
    D.push(ring(ox + B.hd[0] * k, oy + (B.hd[1] - 1.6) * k, 7.5));
    return D;
  });
  const MOVE = {
    photography: (P, u) => P.map((d, i) => (i < 3 ? [d] : [d, ROT(45 * io(u), 45, 57.5)])),
    'fine-arts': (P, u) =>
      P.map((d, i) =>
        i < 5
          ? [d]
          : [
              u <= 0 || u >= 1
                ? d
                : u < 0.3
                  ? `M57.5 22L${f(lerp(42.5, 57.5, io(u / 0.3)))} ${f(lerp(48, 22, io(u / 0.3)))}`
                  : `M42.5 48L${f(lerp(42.5, 57.5, io((u - 0.3) / 0.7)))} ${f(lerp(48, 22, io((u - 0.3) / 0.7)))}`
            ]
      ),
    'art-installations': (P, u) => {
      const r = 9 * hump(u);
      return P.map((d, i) => (i === 0 ? [d, T(-0 + r * 0.5, 0)] : i === 1 ? [d] : [d, T(-r * 0.25, 0)]));
    },
    'culinary-arts': (P, u) => {
      const y = -11 * hump(u);
      return P.map((d, i) => (i === 1 ? [d] : [d, T(0, y)]));
    },
    'creative-workshops': (P, u) => {
      const a = -6.5 * Math.abs(sin(u * TAU)) * (u > 0 && u < 1 ? 1 : 0);
      return [
        [P[0], ROT(-a, 50, 47.5)],
        [P[1], ROT(a, 50, 47.5)],
        [P[2], ROT(-a, 50, 47.5)],
        [P[3], ROT(a, 50, 47.5)]
      ];
    },
    sports: (P, u) => {
      const b = hump(u);
      return P.map((d, i) => (i === 6 ? [d, T(-9 * b, 9 * b)] : [d, ROT(-5 * hump(u * 1.3 - 0.3), 97.5, 97.5)]));
    },
    'health-wellness': (P, u) => {
      const w = (y, p) => {
          let d = '';
          for (let i = 0; i <= 40; i++) {
            const x = 2.5 + (95 * i) / 40;
            d += (i ? 'L' : 'M') + f(x) + ' ' + f(y - 8.2 * sin(((x - 2.5) / 47.5) * TAU + p));
          }
          return d;
        },
        e = io(u) * TAU;
      return P.map((d, i) =>
        i < 3
          ? [d, T(0, -4 * hump(u * 1.25 - i * 0.08))]
          : u <= 0 || u >= 1
            ? [d]
            : [w(i === 3 ? 65 : 85, e * (i === 3 ? 1 : -1))]
      );
    },
    music: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, ROT(180 * io(u), 50, 50)])),
    theatre: (P, u) => {
      const e = hump(u),
        r = 40 - 22 * e;
      return P.map((d, i) =>
        i === 1
          ? [`M${f(2.5 + r)} 7.5A${f(r)} 40 0 0 1 2.5 47.5`]
          : i === 2
            ? [`M${f(97.5 - r)} 7.5A${f(r)} 40 0 0 0 97.5 47.5`]
            : [d]
      );
    },
    film: (P, u) => {
      const a = -15 * Math.pow(hump(u), 0.8);
      return [
        ['M5 37.5H95V90H5Z'],
        ...(a ? [['M5 37.5V17.5H95V37.5', ROT(a, 5, 37.5)]] : [['M5 37.5V17.5H95V37.5']]),
        ...[2, 3, 4].map(i => [P[i], ROT(a, 5, 37.5)]),
        [P[5]],
        [P[6]]
      ];
    },
    literature: (P, u) =>
      P.map((d, i) => (i < 4 ? [d] : [d, ROT(-(u < 0.5 ? 5 * io(u * 2) : 5 * (1 - outq((u - 0.5) * 2))), 76.25, 90)])),
    fashion: (P, u) => {
      const a = 13 * swing(u);
      return P.map((d, i) => (i < 2 ? [d, ROT(a, 50, 17.5)] : [d]));
    },
    dance: (P, u) => dancer(u).map(d => [d]),
    time: (P, u) => [[P[0]], [P[1], ROT(360 * io(u), 50, 50)], [P[2], ROT(30 * io(u), 50, 50)]],
    information: (P, u) => P.map((d, i) => (i === 1 ? [d, T(0, -9 * hump(u))] : [d])),
    programme: (P, u) => {
      const n = P.length - 4,
        a = u * (n + 1);
      return P.map((d, i) => (i < 4 ? [d] : [d, T(0, -5 * hump((a - (i - 4)) / 1.8))]));
    },
    ticket: (P, u) => P.map((d, i) => (i === 0 ? [d] : [d, T(0, 0)])),
    art_studios: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, T(9 * hump(u) * (i === 2 ? 1 : 0.6), 0)])),
    exhibition: (P, u) => P.map((d, i) => (i === 0 || i >= P.length - 0 ? [d] : [d])),
    event_venues: (P, u) => P.map((d, i) => (i < 4 ? [d] : [d, T(0, -5.5 * hump(u * 1.6 - (i - 4) * 0.12))])),
    workshops: (P, u) => P.map((d, i) => (i < 3 ? [d] : [d, T(0, -5 * hump(u * 1.5 - Math.floor((i - 3) / 3) * 0.2))])),
    indoor_festival: (P, u) =>
      P.map((d, i) => {
        if (i < 1) return [d];
        const m = /M([\d.]+) ([\d.]+)V([\d.]+)/.exec(d),
          h = +m[3] - +m[2];
        return [`M${m[1]} ${f(+m[3] - h * (1 + 0.55 * sin(u * TAU * 2 + i * 1.7) * hump(u)))}V${m[3]}`];
      })
  };
  const plain = P => P.map(d => [d]);
  V.pic1 = (s, id, x, y, z, c, u = 0, w = 5) => {
    const B = [z / 100, 0, 0, z / 100, x, y],
      P = V.PICA[id],
      L = MOVE[id] ? MOVE[id](P, clamp(u)) : plain(P);
    for (const [d, m] of L) s.line(d, c, w, m ? mul(B, m) : B);
  };
  {
    const old = V.sign1;
    V.sign1 = (s, id, x, y, z, c, w) => (V.PICA[id] ? V.pic1(s, id, x, y, z, c, 0, w) : old(s, id, x, y, z, c, w));
  }
  V.PICN = () =>
    [
      ['photography'],
      ['fine-arts'],
      ['art-installations'],
      ['culinary-arts'],
      ['creative-workshops'],
      ['sports'],
      ['health-wellness'],
      ['music'],
      ['dance'],
      ['theatre'],
      ['film'],
      ['literature'],
      ['fashion']
    ].map(([k]) => [k, V.names1()[V.DISC.findIndex(d => d.id === k)]]);
})();
/* ---- first5.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap } = V,
    K = '#000000',
    W = '#ffffff',
    two = V.two;
  let band = null;
  const bandImage = () => {
    if (band) return band;
    const w = 384,
      h = 48,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d'),
      d = x.createImageData(w, h);
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) {
        const q = parseInt(V.skyHex(((i + 0.5) / w) * 24, (j + 0.5) / h).slice(1), 16),
          k = (j * w + i) * 4;
        d.data[k] = q >> 16;
        d.data[k + 1] = (q >> 8) & 255;
        d.data[k + 2] = q & 255;
        d.data[k + 3] = 255;
      }
    x.putImageData(d, 0, 0);
    return (band = c);
  };
  V.piece('light.band', {
    fluid: true,
    w: 1600,
    h: 120,
    dur: 1,
    draw(s) {
      s.image(bandImage(), 0, 0, s.w, s.h);
    }
  });
})();
/* ---- first6.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, smooth, wrap } = V,
    K = '#000000',
    W = '#ffffff';
  const CW = 1050,
    CH = 1480,
    M = 74,
    C1 = V.cap('C');
  V.CARDH = i => (i * 24) / 36;
  const paper = (s, h) => {
    const cy = 800,
      r = 400,
      L = V.hourLight(h);
    s.lit(S.rect(0, 0, CW, CH), { r: L.sky, l: [0, CH, 0, 0] });
    s.lit(S.disc(CW / 2, cy, r), { r: L.sun, l: [0, cy + r, 0, cy - r] });
  };
  const words = (s, h, a = 1, b = 1) => {
    const L = V.hourLight(h);
    if (a > 0.01) s.text(V.hhmm(h), M - 6, M + C1 * 176, 176, { f: 'C', c: L.ink(0.09), a });
    if (b > 0.01) s.group([1, 0, 0, 1, 0, 0], () => V.line(s, M, CH - M - 66, 66, L.ink(0.93)), b);
  };
  const N = 36,
    k0 = 250 / CW,
    h0 = CH * k0,
    R0 = 1400,
    TH = 22 * RAD,
    PX = 800,
    PY = 104 + h0 + R0,
    T = 24,
    RUN = N + 7;
  const sheets = new Map(),
    noSheets = () => {
      V.mem.dropSoon(sheets.values());
      sheets.clear();
    },
    sheet = (s, j, w) => {
      const id = j + ':' + w + ':' + s.k + V.LANG;
      let c = sheets.get(id);
      if (c) return c;
      if (sheets.size > (V.mem.phone ? 36 : 72)) noSheets();
      const h = Math.round((w * CH) / CW),
        q = document.createElement('canvas');
      q.width = w;
      q.height = h;
      V.render(q, { w: CW, h: CH, draw: r => paper(r, V.CARDH(j)) }, 0, { seed: 5 + j, gs: s.gs, k: s.k });
      c = document.createElement('canvas');
      c.width = w + 4;
      c.height = h + 4;
      c.getContext('2d').drawImage(q, 2, 2);
      V.mem.drop(q);
      sheets.set(id, c);
      return c;
    };
  V.mem.free('postcards', noSheets);
  /* which card lies under a point of the picture. The open card takes the room of fourteen: that is counted in, so the card under the hand stays the card under the hand */
  V.fanAt = (x, y) => clamp(((Math.atan2(x - PX, PY - y) + 0.024 + TH) / (2 * TH)) * (N - 1 + 13.65) - 6.8, 0, N - 1);
  /* one card alone, large: its paper, its hour, its logo and the light on its edge */
  V.piece('card36', {
    w: CW,
    h: CH,
    dur: 1,
    still: 0,
    draw(s, t, o) {
      const h = V.CARDH(o.i ?? 18);
      paper(s, h);
      s.flush();
      words(s, h);
      s.flat(S.rect(0, 3, 4, CH - 3), W, null, null, 0.42);
      s.flat(S.rect(0, 0, CW, 4), W, null, null, 0.42);
    }
  });
  /* which card really lies on top at a point of the picture */
  V.cardAt = (H, x, y) => {
    for (let q = (H.J || []).length - 1; q >= 0; q--) {
      const j = H.J[q],
        [a, b, c, d, e, f] = H.MT[j],
        D = a * d - b * c,
        X = x - e,
        Y = y - f,
        u = (d * X - c * Y) / D,
        v = (a * Y - b * X) / D;
      if (u >= 0 && u <= CW && v >= 0 && v <= CH) return j;
    }
    return -1;
  };
  /* the shadow of the whole fan on the page: one soft shadow, without steps, and nothing of it is cut at the edge */
  let soft1 = null;
  const softly = () => {
    if (soft1) return soft1;
    const k = 0.25,
      c = (soft1 = document.createElement('canvas'));
    c.width = 1600 * k;
    c.height = 720 * k;
    const g = c.getContext('2d');
    g.save();
    g.shadowColor = 'rgba(42,30,96,.42)';
    g.shadowBlur = 15;
    g.shadowOffsetX = 3000;
    g.setTransform(k, 0, 0, k, -3000, 0);
    g.fill(
      new Path2D(S.band(PX + 4, PY + 24, R0 + 10, R0 + h0 - 26, -Math.PI / 2 - TH - 0.055, -Math.PI / 2 + TH + 0.055))
    );
    g.restore();
    g.globalCompositeOperation = 'destination-in';
    const l = g.createLinearGradient(0, 0, c.width, 0);
    l.addColorStop(0, 'rgba(0,0,0,0)');
    l.addColorStop(0.05, '#000');
    l.addColorStop(0.95, '#000');
    l.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = l;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  };
  /* the shadow of one card, soft on all four sides and round at its corners. In the measures of a card, with a margin of EDGE1 round it */
  const EDGE1 = 180;
  let soft2 = null;
  const softCard = () => {
    if (soft2) return soft2;
    const k = 0.16,
      c = (soft2 = document.createElement('canvas'));
    c.width = Math.round((CW + 2 * EDGE1) * k);
    c.height = Math.round((CH + 2 * EDGE1) * k);
    const g = c.getContext('2d');
    g.shadowColor = '#000';
    g.shadowBlur = 100 * k;
    g.shadowOffsetX = 3000;
    g.fillRect(EDGE1 * k - 3000, EDGE1 * k, CW * k, CH * k);
    return c;
  };
  const drop1 = (s, a, dx, dy) =>
    s.raw(
      [-EDGE1 + dx, -EDGE1 + dy, CW + EDGE1 + dx, CH + EDGE1 + dy],
      g => {
        g.save();
        g.globalAlpha *= a;
        g.imageSmoothingEnabled = true;
        g.drawImage(softCard(), -EDGE1 + dx, -EDGE1 + dy, CW + 2 * EDGE1, CH + 2 * EDGE1);
        g.restore();
      },
      V.sig('d1', Math.round(a * 400), dx, dy)
    );
  const auto = t => {
    const u = (wrap(t, T) / T) * RUN - 4,
      n = Math.floor(u),
      f = u - n;
    return n + lerp(f, smooth(f), 0.75);
  };
  V.piece('cards36', {
    w: 1600,
    h: 720,
    dur: T,
    still: 11.7,
    crisp: true,
    free: noSheets,
    draw(s, t, o) {
      /* the thirty-six papers are made a few at a time, long before the cards come into view */
      const at0 = V.onto,
        w0 = s.mode === 'svg' || s.px > 2.2 ? 0 : Math.round(CW * k0 * s.px);
      if (at0 && !at0._vis && !V.cold && w0) {
        const t0 = performance.now();
        let left = false;
        for (let j = 0; j < N && !left; j++)
          if (!sheets.has(j + ':' + w0 + ':' + s.k + V.LANG)) {
            if (performance.now() - t0 > 4) left = true;
            else sheet(s, j, w0);
          }
        if (left) {
          requestAnimationFrame(() => {
            if (at0.isConnected) V.redraw(at0);
          });
          return;
        }
      }
      if (o.bg) s.ground(o.bg);
      let p = auto(t);
      const H = o.hand;
      if (H) {
        const now = performance.now() / 1000,
          dt = Math.min(0.1, now - (H.last || now));
        H.last = now;
        if (H.on) {
          H.p = H.p === undefined ? p : H.p;
          H.k ??= 1;
          /* under a finger they follow at once. Otherwise a card further off opens in its own place while the last one closes: nobody has to leaf through all of them to see one */
          if (!H.down && Math.abs(H.to - H.p) > 1.7) {
            (H.old ||= []).push({ p: H.p, k: H.k });
            H.p = H.to;
            H.pV = H.k = H.kV = 0;
          }
          let go = V.glide(H, 'p', H.to, dt, H.down ? 0.12 : 0.2, 1e9, 0.002);
          if (V.glide(H, 'k', H.shut ? 0 : 1, dt, 0.36, 1e9, 0.002)) go = true;
          if (H.old) {
            for (const q of H.old) V.glide(q, 'k', 0, dt, 0.3, 1e9, 0.003);
            H.old = H.old.filter(q => q.k > 0);
            if (H.old.length) go = true;
            else H.old = null;
          }
          if (at0) at0._fps = go || (H.am1 !== undefined && Math.abs((H.am ?? 1) - H.am1) > 0.003) || (H.out && H.out.size) ? 60 : 6;
          H.shift = ((H.p + 4) / RUN) * T - t;
          p = H.p;
        } else {
          p = auto(t + (H.shift || 0));
          H.p = p;
        }
        if (H.am1 !== undefined) H.am = lerp(H.am ?? 1, H.am1, 1 - Math.exp(-dt * 9));
      }
      /* a card that somebody has taken out is not drawn, and its place closes behind it */
      const out = H && H.out && H.out.size ? H.out : null,
        am = H?.am ?? 1,
        J = [];
      for (let j = 0; j < N; j++) if (!out || !out.has(j)) J.push(j);
      const nx = out
          ? j => {
              do j++;
              while (out.has(j));
              return j;
            }
          : j => j + 1,
        pv = out
          ? j => {
              do j--;
              while (out.has(j));
              return j;
            }
          : j => j - 1;
      const w = [],
        g = [0],
        /* how far card j is open, z: how wide it reaches to its neighbours */ up = (j, z) => {
          let v = (H && H.on ? H.k : 1) * Math.exp(-(((j - p) / z) ** 2));
          if (H && H.on && H.old) for (const q of H.old) v += q.k * Math.exp(-(((j - q.p) / z) ** 2));
          return am * v;
        };
      for (let j = 0; j < N - 1; j++) w.push(1 + 7 * up(j, 1.1));
      if (out) for (const [j, k] of out) w[Math.min(j, N - 2)] *= k;
      for (let j = 0; j < N - 1; j++) g.push(g[j] + w[j]);
      const A = g.map(v => -TH + (2 * TH * v) / g[N - 1]),
        L = A.map((_, j) => 56 * up(j, 0.95));
      const m = j => {
          const c = Math.cos(A[j]),
            q = Math.sin(A[j]),
            x = (-CW / 2) * k0,
            y = -h0 - R0 - L[j];
          return [k0 * c, k0 * q, -k0 * q, k0 * c, PX + x * c - y * q, PY + x * q + y * c];
        },
        MT = A.map((_, j) => m(j));
      if (H) {
        H.MT = MT;
        H.J = J;
      }
      /* their shadow on the wall, a little deeper under the card that is open */
      if (s.mode !== 'svg') {
        s.flush();
        s.raw([0, 0, 1600, 720], g => {
          g.imageSmoothingQuality = 'high';
          g.drawImage(softly(), 0, 0, 1600, 720);
        });
        s.flush();
      } else
        for (const [d, a] of [
          [34, 0.028],
          [24, 0.035],
          [15, 0.045],
          [8, 0.055],
          [3, 0.07]
        ])
          s.flat(
            S.band(
              PX + 10,
              PY + 16,
              R0 - d * 0.5,
              R0 + h0 + d * 0.55,
              -Math.PI / 2 - TH - (125 + d * 0.4) / (R0 + h0 / 2),
              -Math.PI / 2 + TH + (125 + d * 0.7) / (R0 + h0 / 2)
            ),
            '#2a2350',
            null,
            null,
            a
          );
      for (const j of J) {
        const e = clamp((L[j] - 2) / 30);
        if (e > 0.02 && s.mode !== 'svg') s.group(MT[j], () => drop1(s, 0.3 * e, 14, 40));
        else if (e > 0.02)
          for (const [d, a] of [
            [26, 0.03],
            [16, 0.045],
            [8, 0.06]
          ])
            s.group(MT[j], () =>
              s.flat(
                S.rect((-d / k0) * 0.7 + 26, (-d / k0) * 0.5 + 50, CW + (d / k0) * 1.4, 900),
                '#2a2350',
                null,
                null,
                a * e
              )
            );
      }
      const inv = (M2, x, y) => {
          const [a, b, c, d, e, f] = M2,
            D = a * d - b * c,
            X = x - e,
            Y = y - f;
          return [(d * X - c * Y) / D, (a * Y - b * X) / D];
        },
        map = (M2, x, y) => [M2[0] * x + M2[2] * y + M2[4], M2[1] * x + M2[3] * y + M2[5]];
      const px = s.mode === 'svg' || s.px > 2.2 ? 0 : Math.round(CW * k0 * s.px),
        z = CW / px;
      for (const j of J) {
        if (!px) {
          s.group(MT[j], () => paper(s, V.CARDH(j)));
          continue;
        }
        const c = sheet(s, j, px),
          n =
            nx(j) < N
              ? [
                  [0, 0],
                  [CW, 0],
                  [0, CH]
                ].map(([x, y]) => inv(MT[j], ...map(MT[nx(j)], x, y)))
              : null,
          xm = n ? Math.min(c.width, Math.ceil(Math.max(n[0][0], n[2][0]) / z) + 6) : c.width,
          ym = n ? clamp(Math.ceil(Math.max(n[0][1], n[1][1]) / z) + 6, 0, c.height) : 0,
          bit = (x, a, b, w, h) => {
            if (w > 0 && h > 0) x.drawImage(c, a, b, w, h, (a - 2) * z, (b - 2) * z, w * z, h * z);
          };
        s.group(MT[j], () =>
          s.raw(
            [-2 * z, -2 * z, (c.width - 2) * z, (c.height - 2) * z],
            x => {
              x.imageSmoothingEnabled = true;
              x.imageSmoothingQuality = 'medium';
              bit(x, 0, 0, xm, c.height);
              bit(x, xm, 0, c.width - xm, ym);
            },
            V.sig(c._n || (c._n = ++V.pics), z, xm, ym)
          )
        );
      }
      s.flush();
      /* a card throws its shadow only on the card under it, never on the air beside it: the strip along its edge is cut to that card */
      const cut = (P, C) => {
        for (let q = 0; q < C.length && P.length; q++) {
          const [ax, ay] = C[q],
            [bx, by] = C[(q + 1) % C.length],
            side = p => (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax),
            out = [];
          for (let n = 0; n < P.length; n++) {
            const p = P[n],
              r = P[(n + 1) % P.length],
              u = side(p),
              v = side(r);
            if (u >= 0) out.push(p);
            if (u >= 0 !== v >= 0) {
              const m2 = u / (u - v);
              out.push([lerp(p[0], r[0], m2), lerp(p[1], r[1], m2)]);
            }
          }
          P = out;
        }
        return P;
      };
      const under = j =>
          [
            [0, 0],
            [CW, 0],
            [CW, CH],
            [0, CH]
          ].map(([x, y]) => inv(MT[j], ...map(MT[pv(j)], x, y))),
        SW = 122;
      let sh = null;
      if (s.mode !== 'svg') {
        sh = s.G.createLinearGradient(-SW, 0, 0, 0);
        for (let q = 0; q <= 6; q++) sh.addColorStop(q / 6, `rgba(0,0,0,${(0.31 * (q / 6) ** 2.1).toFixed(3)})`);
      }
      const shade = (j, B, paint) => {
        const P = cut(B, under(j));
        if (P.length < 3) return;
        s.group(MT[j], () => s.flat(V.S.poly(P), paint));
      };
      for (const j of J)
        if (pv(j) < 0) continue;
        else if (sh && L[pv(j)] > L[j] + 1) {
          /* the card under it stands higher: its shadow goes round the corner, on the left of this card and above it */
          const Z = 3000,
            P = [
              [
                [-Z, -Z],
                [0, -Z],
                [0, Z],
                [-Z, Z]
              ],
              [
                [0, -Z],
                [Z, -Z],
                [Z, 0],
                [0, 0]
              ]
            ]
              .map(q => cut(q, under(j)))
              .filter(q => q.length > 2);
          if (P.length) s.group(MT[j], () => s.clip(P.map(V.S.poly).join(''), () => drop1(s, 0.6, -4, 10)));
        } else if (sh) {
          shade(
            j,
            [
              [-SW, 0],
              [0, 0],
              [0, CH],
              [-SW, CH]
            ],
            sh
          );
        } else
          for (let q = 0; q < 9; q++) {
            const d = 118 * (1 - q / 9) ** 1.7 + 4,
              P = cut(
                [
                  [-d, 0],
                  [0, 0],
                  [0, CH],
                  [-d, CH]
                ],
                under(j)
              );
            if (P.length > 2)
              s.group(MT[j], () =>
                s.flat(
                  'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z',
                  K,
                  null,
                  null,
                  0.014 + 0.004 * q
                )
              );
          }
      /* its own edge catches the light, only where it can be seen */
      for (const j of J) {
        const n1 = nx(j),
          n2 = n1 < N,
          top = n2 ? (A[n1] - A[j]) * (R0 + h0 * 0.92) : 250,
          foot = n2 ? (A[n1] - A[j]) * (R0 + 20) : 250,
          a = smooth(clamp((top - 118) / 22)),
          b = smooth(clamp((foot - 112) / 22)),
          seen = n2 ? clamp(((A[n1] - A[j]) * (R0 + h0 + L[j])) / k0 - 4, 0, CW) : CW,
          open = n2 ? clamp((L[j] - L[n1] - 3) / 9) : 0;
        s.group(MT[j], () => {
          s.flat(S.rect(0, 3, 4, CH - 3), W, null, null, 0.42);
          s.flat(S.rect(0, 0, seen, 4), W, null, null, 0.42);
          if (open > 0.02 && seen < CW - 2) s.flat(S.rect(seen, 0, CW - seen, 4), W, null, null, 0.42 * open);
        });
        if (a > 0.01 || b > 0.01) s.group(MT[j], () => words(s, V.CARDH(j), a, b));
      }
    }
  });
})();
/* ---- dance2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, smooth, wrap } = V,
    sin = Math.sin,
    cos = Math.cos,
    TAU = Math.PI * 2;
  const D = [
    [20, 239, -6, 197, 155, 65, 182, -76, -172, -101, -190, -60, 121, 27, 121, 1, -110, -3, -109, 30, 538],
    [22, 239, -8, 197, 163, -33, 167, -84, -171, -104, -177, -92, 118, 28, 124, 1, -112, -7, -112, 26, 534],
    [21, 239, -8, 197, 154, -125, 122, -112, -150, -130, -164, -114, 115, 19, 124, -8, -111, -19, -116, 11, 523],
    [17, 239, -8, 197, 137, -141, 40, -176, -107, -167, -161, -118, 109, 2, 120, -24, -109, -36, -117, -6, 497],
    [13, 240, -10, 197, 111, -162, -46, -188, -64, -187, -157, -122, 95, -19, 113, -36, -105, -51, -116, -24, 459],
    [13, 240, -15, 197, 78, -179, -96, -172, -28, -196, -154, -123, 72, -39, 99, -48, -99, -63, -112, -39, 418],
    [25, 239, -17, 197, 64, -182, -115, -160, 19, -195, -159, -116, 43, -56, 74, -64, -89, -73, -102, -52, 381],
    [37, 237, -15, 197, 72, -180, -129, -150, 77, -181, -162, -112, 9, -66, 40, -78, -81, -77, -88, -58, 360],
    [44, 236, -9, 197, 68, -185, -140, -142, 122, -156, -149, -130, -25, -70, 2, -85, -69, -76, -73, -57, 356],
    [45, 235, -6, 197, 47, -192, -144, -138, 152, -129, -112, -164, -54, -68, -29, -86, -52, -72, -52, -50, 358],
    [44, 235, -10, 196, 13, -198, -140, -142, 163, -115, -56, -190, -77, -64, -47, -82, -38, -70, -19, -39, 369],
    [37, 236, -15, 196, -17, -198, -136, -145, 162, -114, -12, -199, -90, -61, -52, -81, -30, -71, 13, -22, 380],
    [26, 236, -17, 196, -31, -196, -140, -140, 158, -118, -10, -198, -90, -62, -43, -86, -26, -74, 39, -11, 388],
    [15, 236, -18, 196, -19, -196, -153, -124, 151, -127, -42, -192, -75, -74, -13, -93, -31, -80, 60, -18, 391],
    [11, 236, -17, 196, 33, -193, -171, -95, 136, -142, -76, -183, -42, -94, 39, -91, -44, -83, 73, -33, 388],
    [13, 237, -13, 196, 108, -163, -182, -73, 115, -160, -94, -175, 17, -110, 85, -54, -59, -72, 76, -26, 382],
    [22, 237, -11, 196, 170, -87, -175, -86, 104, -168, -100, -173, 74, -96, 72, -3, -71, -46, 64, -5, 379],
    [35, 236, -11, 196, 194, -7, -143, -136, 87, -178, -95, -175, 105, -66, 27, 10, -81, -22, 39, -3, 394],
    [44, 235, -3, 197, 198, 19, -94, -171, 52, -192, -86, -179, 117, -42, 10, -21, -86, -18, -5, -8, 430],
    [56, 233, 3, 197, 199, 10, -26, -182, 16, -198, -84, -179, 121, -29, 33, -57, -89, -23, -48, -6, 473],
    [53, 234, 8, 197, 198, -6, 53, -160, -38, -195, -110, -163, 123, -20, 70, -66, -91, -26, -78, -1, 510],
    [42, 236, 10, 197, 194, -29, 125, -85, -98, -172, -145, -134, 124, -14, 97, -45, -95, -26, -94, 4, 530],
    [28, 238, 8, 197, 166, 10, 175, -39, -151, -130, -169, -105, 125, -1, 110, -24, -102, -18, -101, 12, 539],
    [20, 239, 1, 197, 146, 84, 188, -57, -169, -106, -187, -69, 124, 16, 117, -8, -108, -8, -106, 24, 539]
  ];
  const n = D.length,
    at = (p, c) => {
      p = wrap(p, 1) * n;
      const i = Math.floor(p),
        x = p - i,
        a = D[wrap(i - 1, n)][c],
        b = D[i % n][c],
        d = D[(i + 1) % n][c],
        e = D[(i + 2) % n][c];
      return (b + 0.5 * x * (d - a + x * (2 * a - 5 * b + 4 * d - e + x * (3 * (b - d) + e - a)))) / 10;
    };
  const dir = (a, L) => [sin(a * RAD) * L, cos(a * RAD) * L],
    SIGN = [
      dir(-10, 24),
      dir(-10, 19.75),
      dir(110, 20),
      dir(110, 20),
      dir(-100, 20),
      dir(-100, 20),
      dir(60, 12.5),
      dir(60, 12.5),
      dir(-80, 12.5),
      dir(-80, 12.5)
    ],
    TOP = 45.5;
  const slow = u => {
    u = wrap(u, 1);
    return u - (0.56 / TAU) * sin(TAU * u);
  };
  V.leaper = (u, U, x, floor) => {
    const p = slow(u),
      far = Math.min(p, 1 - p),
      k = 1 - smooth(clamp(far / 0.2)),
      v = SIGN.map((s, j) => {
        const a = at(p, j * 2),
          b = at(p, j * 2 + 1);
        return [lerp(a, s[0], k), lerp(b, s[1], k)];
      });
    const add = (a, b) => [a[0] + b[0], a[1] + b[1]],
      hip0 = [0, 0],
      sh = v[0],
      hd = add(sh, v[1]),
      limb = (o, a, b) => {
        const e = add(o, a);
        return [o, e, add(e, b)];
      },
      L = [limb(hip0, v[2], v[3]), limb(hip0, v[4], v[5]), limb(sh, v[6], v[7]), limb(sh, v[8], v[9])];
    const reach = -Math.min(L[0][2][1], L[1][2][1], L[0][1][1], L[1][1][1]) + 1.6,
      air = smooth(clamp((at(p, 20) - 38.5) / 14.5)),
      hy = Math.max(reach, lerp(reach, TOP, air)),
      q = a => [x + a[0] * U, floor - (hy + a[1]) * U],
      nk = [sh[0] * 1.146, sh[1] * 1.146];
    return { hip: q(hip0), sh: q(sh), hd: q(hd), nk: q(nk), L: L.map(l => l.map(q)), U, hy };
  };
})();
/* ---- event2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, seg, ease, wrap } = V,
    F = V.fig,
    K = '#000000',
    M = 40,
    A = 1414;
  const H0 = 10,
    H1 = 23;
  V.evFit = (e, W, H, m, foot, o = {}) => {
    const z = o.z || W * 0.074,
      cz = z * V.cap('m'),
      Q = V.breakTitle(e.n, W - 2 * m, H * (o.max || 0.34), o.cap || W * 0.3, W * 0.018),
      pad = o.pad || m * 0.95,
      d1 = Math.max(pad * 0.82, Q.rise ? Q.rise + z * 0.28 : 0),
      hb = pad + cz + d1 + Q.h + pad * 1.02 + Q.low,
      top = H * (o.top || 0),
      y0 = o.sit ? H - foot - hb : lerp(top, H - foot - hb, clamp((e.h - H0) / (H1 - H0)));
    return { Q, z, cz, pad, d1, max: o.cap || W * 0.3, hb, y0, base: pad + cz + d1 + Q.h };
  };
  const LIT = {};
  V.evLight = (h, k = 0) => {
    const key = h.toFixed(3) + '_' + k;
    if (LIT[key]) return LIT[key];
    const L = q => V.hex2lab(V.skyHex(h, q, k))[0];
    let up = 1,
      pale = 1;
    for (let q = 1; q >= 0; q -= 0.01) {
      if (L(q) > 0.62) up = q;
      if (L(q) > 0.8) pale = q;
    }
    const day = up <= 0.4;
    return (LIT[key] = { day, up, pale, t: day ? [up, 1] : [0, Math.max(0.12, up)], c: day ? '#000000' : '#ffffff' });
  };
  const G = W => W * 0.014,
    WHOLE = { dance: 1, theatre: 1 };
  V.evOpen = (e, f, W, H, foot, sit) => {
    if (sit) return { a0: f.y0, a1: H, up: true };
    const L = H - foot,
      up = f.y0 >= L - f.y0 - f.hb,
      whole = WHOLE[e.d],
      a0 = f.y0 < H * 0.14 || (whole && !up) ? 0 : f.y0,
      a1 = L - f.y0 - f.hb < H * 0.2 || (whole && up) ? H : f.y0 + f.hb;
    return { a0, a1, up };
  };
  const sky = (s, e, f, W, H, foot, w, a) => {
    const l = V.evLight(e.h, s.k),
      y0 = w.a0,
      len = H - y0,
      at = y => clamp((y - y0) / len),
      via = l.day
        ? [
            [0, l.up],
            [1, 1]
          ]
        : [
            [0, 0],
            [at(f.y0 + f.base), l.up * 0.97],
            [Math.min(0.97, at(H - foot + foot * 0.2)), l.pale],
            [1, Math.min(1, l.pale + (1 - l.pale) * 0.9)]
          ];
    s.lit(S.rect(0, 0, W, H), { r: e.h, l: [0, y0, 0, H], via, a });
    s.flush();
  };
  const band = (s, e, W, m, f, y, dy = 0, a = 1) => {
    const { Q, cz, pad } = f,
      tw = V.ink(e.a || V.hhmm(e.h), 1, 'm', -0.03).w + V.ink(V.tr ? V.tr(e.p) : e.p, 1, 'm', -0.03).w,
      z = Math.min(f.z, (W - 2 * m) / (tw + 1)),
      b1 = y + pad + cz + dy,
      b2 = b1 + f.d1 + Q.h,
      c = V.evLight(e.h, s.k).c;
    s.text(e.a || V.hhmm(e.h), m, b1, z, { f: 'm', c, ls: -0.03, opt: true, a });
    s.text(V.tr ? V.tr(e.p) : e.p, W - m, b1, z, { f: 'm', c, ls: -0.03, opt: true, al: 'r', a });
    s.caps(Q.T, m, b2, W - 2 * m, { c, gap: Q.gap, max: f.max, a });
  };
  const facts = e => [
    V.LANG === 'de' ? 'VERITAS Kultursommer' : 'Summer Culture Festival',
    e.day || (V.LANG === 'de' ? 'Mai 2027' : 'May 2027')
  ];
  V.evFoot = (s, e, W, H, m, L, c = '#000', low = m) => {
    const y = H - low - L,
      u = L / 4,
      z = 1.667 * u,
      T = facts(e),
      x = W - m - Math.max(...T.map(l => V.ink(l, z, 'm', -0.012).w));
    V.line(s, m, y, L, c);
    T.forEach((l, i) =>
      s.text(l, x, y + (i ? (3 + V.WY) * u : V.WY * u + V.cap('m') * z), z, { f: 'm', c, ls: -0.012, opt: true })
    );
  };
  const fig = (s, e, W, L, f, t, sit) => {
    if (e.pic)
      return V.photoLight(s, e.pic, 0, 0, W, f.y0 - G(W), V.photoRamp(s.k), {
        x: e.x ?? 0.5,
        y: e.y ?? 0.5,
        g: e.g || 1
      });
    if (!WHOLE[e.d] && !sit) return F[e.d](s, W, L, t, {});
    const g = G(W),
      up = sit || f.y0 >= L - f.y0 - f.hb,
      y = up ? 0 : f.y0 + f.hb + g,
      hh = up ? f.y0 - g : L - y;
    s.clip(S.rect(0, y, W, hh), () => s.group([1, 0, 0, 1, 0, y], () => F[e.d](s, W, hh, t, {})));
  };
  const size = (W, o) => {
    const m = o.m || M,
      L = o.logo || W * 0.072,
      low = o.low || m;
    return { m, L, low, foot: low + L + m };
  };
  const dark = (W, H, foot, w) => {
    const g = G(W),
      b0 = H - foot,
      d = [];
    if (w.a0 > g) d.push([0, w.a0 - g]);
    if (w.a1 < b0 - 2 * g) d.push([w.a1 + g, b0 - g]);
    return d;
  };
  const around = (s, W, H, foot, w) => {
    const g = G(W),
      b0 = H - foot;
    s.flush();
    if (w.a0 > g) s.rect(0, w.a0 - g, W, g, K);
    if (w.a1 < b0 - 2 * g) {
      s.rect(0, w.a1, W, g, K);
      s.rect(0, b0 - g, W, g, K);
    }
  };
  V.evSheet = (s, e, t, W, H, o = {}) => {
    const { m, L, foot, low } = size(W, o),
      f = V.evFit(e, W, H, m, foot, o),
      w = V.evOpen(e, f, W, H, foot, o.sit),
      D = dark(W, H, foot, w);
    sky(s, e, f, W, H, foot, w);
    if (D.length)
      s.clip(D.map(([a, b]) => S.rect(0, a, W, b - a)).join(''), () => {
        s.rect(0, 0, W, H, K);
        fig(s, e, W, H - foot, f, t, o.sit);
        s.flush();
      });
    around(s, W, H, foot, w);
    band(s, e, W, m, f, f.y0);
    V.evFoot(s, e, W, H, m, L, '#000', low);
    return f;
  };
  const sheet = (s, t, o) => {
    const e = o.e || V.EVENTS[o.i || 0],
      B = V.partFoot(s, o);
    s.clip(S.rect(0, 0, 1000, B), () => V.evSheet(s, e, t, 1000, B, o));
  };
  V.EVENTS.forEach(e =>
    V.piece('event.' + e.i, { dur: 24, o: { i: e.i }, still: V.pieces['fig.' + e.d].still, draw: sheet })
  );
})();
(() => {
  const V = window.VAC;
  V.EVO = {
    post: { m: 48, logo: 78, sit: true },
    story: { m: 60, logo: 84, z: 88, sit: true },
    screen: { m: 60, logo: 88, z: 84, max: 0.28, cap: 300, sit: true }
  };
  V.piece('story.event', {
    w: 1080,
    h: 1920,
    dur: 12,
    still: 2,
    draw(s, t, o) {
      V.evSheet(s, o.e || V.EVENTS[o.i ?? 10], t, 1080, 1920, V.EVO.story);
    }
  });
})();
/* ---- pics.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, wrap } = V,
    two = V.two,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff';
  const io = x => {
      x = clamp(x);
      return x * x * x * (x * (x * 6 - 15) + 10);
    },
    hump = q => sin(PI * clamp(q)) ** 2,
    swing = q => (q <= 0 || q >= 1 ? 0 : sin(q * TAU * 1.5) * Math.pow(1 - q, 1.4)),
    f = v => v.toFixed(2);
  const T = (x, y) => [1, 0, 0, 1, x, y],
    ROT = (d, cx, cy) => {
      const a = d * RAD,
        c = cos(a),
        n = sin(a);
      return [c, n, -n, c, cx - c * cx + n * cy, cy - n * cx - c * cy];
    },
    mul = (A, B) => [
      A[0] * B[0] + A[2] * B[1],
      A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3],
      A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4],
      A[1] * B[4] + A[3] * B[5] + A[5]
    ];
  const ring = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
    inv = m => {
      const d = m[0] * m[3] - m[1] * m[2];
      return (x, y) => [(m[3] * (x - m[4]) - m[2] * (y - m[5])) / d, (m[0] * (y - m[5]) - m[1] * (x - m[4])) / d];
    };
  const A = V.PICA,
    KP = V.PICP;
  A.fashion = [A.fashion[0], A.fashion[1], ...[0, 1, 2, 3, 4, 5].map(i => `M${2.5 + i * 17} 87.5H${12.5 + i * 17}`)];
  A.time = [A.time[0], 'M50 20V50L71.65 62.5'];
  const dancer = (V.dancer1 = u => {
    const on = u > 0 && u < 1,
      g = !on ? 0 : u < 0.42 ? io(u / 0.42) : 1 - (q => 1 - Math.pow(1 - q, 3.2))(clamp((u - 0.42) / 0.4)),
      up = on ? sin(PI * clamp((u - 0.42) / 0.58)) : 0,
      k = 1.1,
      L = (a, b) => lerp(a, b, g),
      dir = (p, a, l) => [p[0] + sin(a * RAD) * l * k, p[1] - cos(a * RAD) * l * k];
    const hip = [L(50.5, 50), L(68.5, 54.5) - 7 * up],
      tr = L(-10, 0),
      sh = dir(hip, tr, 24),
      hd = dir(hip, tr, 43.4),
      q = p => f(p[0]) + ' ' + f(p[1]);
    return [
      `M${q(sh)}L${q(hip)}`,
      `M${q(dir(hip, L(-100, -171), 40))}L${q(hip)}L${q(dir(hip, L(110, 171), 40))}`,
      `M${q(dir(sh, L(-80, -43), 25))}L${q(sh)}L${q(dir(sh, L(60, 43), 25))}`,
      ring(hd[0], hd[1], 7.5)
    ];
  });
  const wave = (y, p, a = 8.2) => {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const x = 2.5 + (95 * i) / 40;
      d += (i ? 'L' : 'M') + f(x) + ' ' + f(y - a * sin(((x - 2.5) / 47.5) * TAU + p));
    }
    return d;
  };
  const MOVE = {
    photography: (P, u) => P.map((d, i) => (i < 3 ? [d] : [d, ROT(45 * io(u), 45, 57.5)])),
    'fine-arts': (P, u) =>
      P.map((d, i) =>
        i < 5
          ? [d]
          : [
              u < 0.3
                ? `M57.5 22L${f(lerp(42.5, 57.5, io(u / 0.3)))} ${f(lerp(48, 22, io(u / 0.3)))}`
                : `M42.5 48L${f(lerp(42.5, 57.5, io((u - 0.3) / 0.7)))} ${f(lerp(48, 22, io((u - 0.3) / 0.7)))}`
            ]
      ),
    'art-installations': (P, u) => {
      const r = 9 * hump(u);
      return P.map((d, i) => (i === 0 ? [d, T(r * 0.5, 0)] : i === 1 ? [d] : [d, T(-r * 0.25, 0)]));
    },
    'culinary-arts': (P, u) => {
      const y = -11 * hump(u);
      return P.map((d, i) => (i === 1 ? [d] : [d, T(0, y)]));
    },
    'creative-workshops': (P, u) => {
      const a = -6.5 * Math.abs(sin(u * TAU));
      return [
        [P[0], ROT(-a, 50, 47.5)],
        [P[1], ROT(a, 50, 47.5)],
        [P[2], ROT(-a, 50, 47.5)],
        [P[3], ROT(a, 50, 47.5)]
      ];
    },
    sports: (P, u) => {
      const b = hump(u);
      return P.map((d, i) => (i === 6 ? [d, T(-9 * b, 9 * b)] : [d, ROT(-5 * hump(u * 1.3 - 0.3), 97.5, 97.5)]));
    },
    'health-wellness': (P, u) => {
      const e = io(u) * TAU;
      return P.map((d, i) => (i < 3 ? [d, T(0, -7 * hump(u * 1.5 - i * 0.25))] : [wave(i === 3 ? 65 : 85, e)]));
    },
    music: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, ROT(180 * io(u), 50, 50)])),
    theatre: (P, u) => {
      const e = hump(u),
        r = 40 - 22 * e;
      return P.map((d, i) =>
        i === 1
          ? [`M${f(2.5 + r)} 7.5A${f(r)} 40 0 0 1 2.5 47.5`]
          : i === 2
            ? [`M${f(97.5 - r)} 7.5A${f(r)} 40 0 0 0 97.5 47.5`]
            : [d]
      );
    },
    film: (P, u) => {
      const a = -15 * Math.pow(hump(u), 0.8);
      return [
        ['M5 37.5H95V90H5Z'],
        ['M5 37.5V17.5H95V37.5', ROT(a, 5, 37.5)],
        ['M5 37.5H95', ROT(a, 5, 37.5)],
        ...[2, 3, 4].map(i => [P[i], ROT(a, 5, 37.5)]),
        [P[5]],
        [P[6]]
      ];
    },
    literature: (P, u) => P.map((d, i) => (i < 4 ? [d] : [d, ROT(-5 * hump(u), 76.25, 90)])),
    fashion: (P, u) => {
      const a = 13 * swing(u);
      return P.map((d, i) => (i < 2 ? [d, ROT(a, 50, 17.5)] : [d]));
    },
    dance: (P, u) => dancer(u).map(d => [d]),
    time: (P, u) => {
      const m = 360 * io(u) * RAD,
        h = (120 + 30 * io(u)) * RAD,
        p = (a, r) => f(50 + sin(a) * r) + ' ' + f(50 - cos(a) * r);
      return [[P[0]], [`M50 50L${p(m, 30)}`], [`M50 50L${p(h, 25)}`], ['M50 48.8a1.2 1.2 0 1 0 .01 0Z']];
    },
    information: (P, u) => P.map((d, i) => (i === 1 ? [d, T(0, -7 * hump(u))] : [d])),
    programme: (P, u) => {
      const n = P.length - 4,
        a = u * (n + 1);
      return P.map((d, i) => (i < 4 ? [d] : [d, T(0, -5 * hump((a - (i - 4)) / 1.8))]));
    },
    ticket: (P, u) => {
      const e = 5.5 * hump(u);
      return [
        ['M67.5 25H5V42.5A7.5 7.5 0 0 1 5 57.5V75H67.5', T(-e, 0)],
        ['M67.5 25H95V42.5A7.5 7.5 0 0 0 95 57.5V75H67.5', T(e, 0)],
        ...P.slice(1).map(d => [d, T(-e, 0)])
      ];
    },
    art_studios: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, T(9 * hump(u) * (i === 2 ? 1 : 0.6), 0)])),
    exhibition: (P, u) => {
      const a = 4.5 * swing(u);
      return P.map((d, i) => (i === 0 || i === 5 ? [d] : [d, ROT(a, 50, 5)]));
    },
    event_venues: (P, u) => P.map((d, i) => (i < 4 ? [d] : [d, T(0, -5.5 * hump(u * 1.6 - (i - 4) * 0.12))])),
    film_photo_production: (P, u) => {
      const a = -7 * swing(u);
      return P.map((d, i) => (i > 3 ? [d] : [d, ROT(a, 56.25, 72)]));
    },
    workshops: (P, u) => P.map((d, i) => (i < 3 ? [d] : [d, T(0, -5 * hump(u * 1.5 - Math.floor((i - 3) / 3) * 0.2))])),
    indoor_festival: (P, u) =>
      P.map((d, i) => {
        if (i < 1) return [d];
        const m = /M([\d.]+) ([\d.]+)V([\d.]+)/.exec(d),
          h = +m[3] - +m[2];
        return [`M${m[1]} ${f(+m[3] - h * (1 + 0.55 * sin(u * TAU * 2 + i * 1.7) * hump(u)))}V${m[3]}`];
      }),
    open_air_festival: (P, u) => {
      const b = 4.5 * sin(u * TAU * 1.5) * hump(u);
      return P.map((d, i) =>
        i === 5 ? [`M50 10L70 ${f(10 + b)}L62.5 ${f(17.5 + b * 0.62)}L70 ${f(25 + b)}L50 25`] : [d]
      );
    },
    cafe: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, T(0, -4 * hump(u * 1.5 - (i - 2) * 0.22))])),
    toilets: (P, u) => P.map((d, i) => (i < 8 ? [d] : [d, T(0, 4 * hump(u * 1.4 - (i - 8) * 0.35))]))
  };
  const OLD = {
    'art-studios': 'art_studios',
    'exhibition-spaces': 'exhibition',
    'event-venues': 'event_venues',
    'production-spaces': 'film_photo_production',
    'workshop-spaces': 'workshops',
    'indoor-festivals': 'indoor_festival',
    'open-air-festivals': 'open_air_festival',
    tickets: 'ticket',
    food: 'culinary-arts',
    fine_arts: 'fine-arts'
  };
  const key = (V.picKey = id => OLD[id] || id);
  V.picParts = (id, u = 0) => {
    id = key(id);
    const P = A[id] || KP[id],
      still = !(u > 0 && u < 1),
      o = !A[id];
    if (!P) return [];
    const L =
      id === 'dance' ? dancer(still ? 0 : u).map(d => [d]) : still || !MOVE[id] ? P.map(d => [d]) : MOVE[id](P, u);
    return L.map(([d, m]) => [d, m, o]);
  };
  V.pic1 = (s, id, x, y, z, c, u = 0, w = 5) => {
    const B = [z / 100, 0, 0, z / 100, x, y],
      lit = typeof c === 'object';
    if (typeof w !== 'number') w = 5;
    for (const [d, m, o] of V.picParts(id, u)) {
      const M = m ? mul(B, m) : B;
      if (!lit) {
        if (o) s.flat(d, c, M, 'evenodd');
        else s.line(d, c, w, M);
        continue;
      }
      let p = c;
      if (m && c.l) {
        const q = inv(m);
        p = { ...c, l: [...q(c.l[0], c.l[1]), ...q(c.l[2], c.l[3])] };
      }
      if (o) s.lit(d, { ...p, rule: 'evenodd' }, M);
      else s.lit(d, p, M, w);
    }
    if (lit) s.flush();
  };
  V.sign1 = (s, id, x, y, z, c, w) => V.pic1(s, id, x, y, z, c, 0, w);
  V.picto = (s, id, x, y, z, c, a) => {
    if (a !== undefined && a < 1) s.group(null, () => V.pic1(s, id, x, y, z, c), a);
    else V.pic1(s, id, x, y, z, c);
  };
  V.PICS = [
    ...V.PICN().map(([k]) => k),
    ...V.ROOMS1().map(([k]) => k),
    'ticket',
    'information',
    'programme',
    'time',
    'cafe',
    'toilets',
    'stairs',
    'exit'
  ];
  const N = {
    ticket: ['Tickets', 'Tickets'],
    information: ['Information', 'Information'],
    programme: ['Programme', 'Programm'],
    time: ['Opening hours', 'Öffnungszeiten'],
    cafe: ['Café', 'Café'],
    toilets: ['Toilets', 'Toiletten'],
    stairs: ['Stairs', 'Treppe'],
    exit: ['Exit', 'Ausgang']
  };
  V.signName = id => {
    id = key(id);
    const d = V.DISC.findIndex(q => q.id === id),
      r = V.ROOMS1().find(q => q[0] === id);
    return d >= 0 ? V.names1()[d] : r ? r[1] : N[id] ? two(...N[id]) : id;
  };
})();
/* ---- final3.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    two = V.two,
    P = V.pair(0),
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff',
    CC = V.cap('c'),
    CAP = V.cap('m'),
    { X, Z } = V.G1,
    txt = V.txt1;
  const io = x => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const pin = (V.pin = (x, y, r) =>
      `M${(x - r).toFixed(3)} ${y.toFixed(3)}A${r.toFixed(3)} ${r.toFixed(3)} 0 1 0 ${(x + r).toFixed(3)} ${y.toFixed(3)}A${r.toFixed(3)} ${r.toFixed(3)} 0 1 0 ${(x - r).toFixed(3)} ${y.toFixed(3)}Z`),
    turned = Q => {
      let q = 0;
      Q.forEach((u, i) => {
        const v = Q[(i + 1) % Q.length];
        q += u[0] * v[1] - v[0] * u[1];
      });
      return S.poly(q > 0 ? Q.slice().reverse() : Q);
    };
  V.vPath = (cx, cy, L, l, w, a, b, lim = 1.94) => {
    const D = q => [sin(q * RAD), -cos(q * RAD)],
      d = wrap(b - a, 360),
      half = ((d > 180 ? 360 - d : d) / 2) * RAD,
      mid = (d > 180 ? b + (360 - d) / 2 : a + d / 2) * RAD,
      z = d > 180 ? 1 : -1,
      tip = Math.min(w / 2 / Math.max(1e-6, sin(half)), w * lim),
      U = [-sin(mid), cos(mid)],
      A = D(a),
      B = D(b);
    let p =
      S.bar(cx, cy, cx + A[0] * L, cy + A[1] * L, w) +
      S.bar(cx, cy, cx + B[0] * l, cy + B[1] * l, w) +
      pin(cx, cy, w / 2);
    if (half < 1.5 && lim > 0.51) {
      const edge = (v, g) => {
          const n = [(-v[1] * g * w) / 2, (v[0] * g * w) / 2],
            q = Math.max(0, (tip - (n[0] * U[0] + n[1] * U[1])) / -(v[0] * U[0] + v[1] * U[1]));
          return [
            [cx + n[0], cy + n[1]],
            [cx + n[0] - v[0] * q, cy + n[1] - v[1] * q]
          ];
        },
        [n1, x1] = edge(A, z),
        [n2, x2] = edge(B, -z);
      p += turned([[cx, cy], n1, x1, x2, n2]);
    }
    return p;
  };
  V.hands1 = (s, cx, cy, L, h, c, o = {}) => {
    const p = V.vPath(cx, cy, L, o.S || L * 0.6, o.w || L * 0.0944, wrap(h, 1) * 360, wrap(h, 12) * 30);
    if (o.lit) s.lit(p, o.lit);
    else s.flat(p, c, null, 'nonzero');
  };
  const m = V.mixHex,
    RISE = { day: 0.775, night: 0.772, dusk: 0.755 },
    SHEET = {
      day: V.ramp([
        [0, P.c.b],
        [0.2, P.c.p],
        [0.31, P.w.p],
        [0.44, P.w.b],
        [0.648, P.w.b],
        [0.69, m(P.w.b, P.w.d, 0.72)],
        [0.735, m(P.w.d, K, 0.7)],
        [0.8, K],
        [1, K]
      ]),
      night: V.ramp([
        [0, K],
        [0.3, K],
        [0.52, m(K, P.c.d, 0.9)],
        [0.71, P.c.b],
        [0.82, P.c.p],
        [0.9, P.w.p],
        [1, P.w.b]
      ]),
      dusk: V.ramp([
        [0, K],
        [0.2, m(K, P.c.d, 0.55)],
        [0.46, P.c.d],
        [0.69, P.c.b],
        [0.81, P.c.p],
        [0.89, P.w.p],
        [1, P.w.b]
      ])
    };
  V.sheetLight = (s, k, w = 594, h = 841) => {
    s.lit(S.rect(0, 0, w, h), {
      r: SHEET[k],
      l: [0, 0, 0, h],
      via: [
        [0, 0],
        [RISE[k], 0.8],
        [1, 1]
      ]
    });
    s.flush();
  };
  const foot = (s, dark, L) =>
    V.footName(s, {
      W: 594,
      H: 841,
      M: 27,
      facts: L,
      c: dark ? W : K,
      paint: dark ? (a, b) => ({ r: 'warm', l: [0, a, 0, b], t: [0.82, 0.06] }) : null
    });
  V.piece('fest.hands', {
    w: 594,
    h: 841,
    dur: 3600,
    still: 9,
    draw(s, t, o) {
      const T = 12,
        u = wrap(t, T),
        q = io(seg(u, 0.5, 3.4)),
        cx = 226,
        cy = 328,
        L = 281;
      V.sheetLight(s, 'day');
      V.hands1(s, cx, cy, L, q >= 1 ? 1 : q * 0.99999, K, {
        S: 151,
        w: 27,
        v: Math.max(0.001, smooth(seg(q, 0.9, 1)))
      });
      const x = cx + sin(30 * RAD) * 252,
        y = cy - cos(30 * RAD) * 252,
        a = smooth(seg(u, 2.9, 3.6)) * (1 - smooth(seg(u, T - 0.7, T - 0.1)));
      s.text('2027', x - 8, y + 28, 84, { f: 'c', c: K, opt: true, a });
      const w1 = two('PHOTOGRAPHY', 'FOTOGRAFIE'),
        w2 = two('FIRST', 'ZUERST'),
        z = Math.min(66, 404 / V.ink(w1, 1, 'h').w);
      s.group([cos(-0.07), sin(-0.07), -sin(-0.07), cos(-0.07), 146, 450], () => {
        V.handWrite(s, w1, z, seg(u, 3.5, 5.6), { c: K });
        s.group([1, 0, 0, 1, 0, z * 0.92], () => V.handWrite(s, w2, z, seg(u, 5.5, 6.5), { c: K }));
      });
      foot(s, true, V.monthAt());
    }
  });
})();
/* ---- why.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    two = V.two,
    P = V.pair(0),
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff',
    G0 = '#f1f1ee',
    G1 = '#c4c4c0',
    CC = V.cap('c'),
    CAP = V.cap('m');
  const io = x => {
      x = clamp(x);
      return x * x * x * (x * (x * 6 - 15) + 10);
    },
    out3 = x => 1 - Math.pow(1 - clamp(x), 3),
    D = a => [sin(a * RAD), -cos(a * RAD)];
  const TIT = () => two(['SUMMER', 'CULTURE', 'FESTIVAL'], ['KULTUR', 'SOMMER', 'FESTIVAL']),
    YT = () => two('2027 \u00b7 Wittenberge', '2027 \u00b7 Wittenberge');
  const rise = (s, l, x, y, z, a, c, W0) => {
    const h = z * CC;
    if (a <= 0) return;
    if (a >= 1) return s.text(l, x, y, z, { f: 'c', opt: true, c });
    s.clip(S.rect(x - 20, y - h * 1.16, W0, h * 1.32), () =>
      s.text(l, x, y + (1 - a) * h * 1.25, z, { f: 'c', opt: true, c })
    );
  };
  V.piece('mark.fest', {
    fluid: true,
    w: 1448,
    h: 1000,
    dur: 12,
    still: 8,
    draw(s, t, o) {
      const Q = s.w,
        H = s.h,
        c = o.ink || W;
      if (o.sky !== undefined) s.sky(o.sky);
      else s.ground(o.bg || K);
      const L = TIT(),
        k = Math.max(...L.map(l => V.ink(l, 1, 'c').w)),
        R = Math.min(H * 0.32, Q * 0.215),
        z = ((R * 0.245) / CC) * 1.16,
        tw = k * z,
        gap = R * 0.3,
        x0 = (Q - 2 * R - gap - tw) / 2,
        cy = H / 2,
        u = o.once ? t : wrap(t, 12);
      V.markAt1(s, u, x0 + R, cy, R, c, c);
      /* on the page the words come up softly beside the clock while its signs appear */
      const up = (i, f) => {
        const q = out3(seg(u, 0.3 + i * 0.16, 1.7 + i * 0.16));
        if (q > 0) q < 1 ? s.group([1, 0, 0, 1, 0, (1 - q) * z * 0.34], f, smooth(q)) : f();
      };
      const ch = z * CC,
        pit = ch * 1.41,
        zy = Math.min(z * 0.5, tw / V.width(YT(), 1, 'm')),
        tot = 2 * pit + ch + zy * 1.55,
        top = cy - tot / 2 + ch * 0.1,
        x = x0 + 2 * R + gap;
      if (o.soon) {
        L.forEach((l, i) => up(i, () => s.text(l, x, top + i * pit + ch, z, { f: 'c', opt: true, c })));
        up(3.4, () => s.text(YT(), x, top + tot, zy, { f: 'm', opt: true, c, a: 0.78 }));
        return;
      }
      L.forEach((l, i) => rise(s, l, x, top + i * pit + ch, z, out3(seg(u, 2 + i * 0.12, 2.9 + i * 0.12)), c, Q));
      s.text(YT(), x, top + tot, zy, { f: 'm', opt: true, c, a: smooth(seg(u, 2.8, 3.5)) * 0.78 });
    }
  });
})();
/* ---- last1.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, ease, wrap } = V,
    two = V.two,
    P = V.pair(0),
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff',
    CC = V.cap('c'),
    CAP = V.cap('m');
  const io = (V.io5 = x => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  });
  V.handsPath = (cx, cy, L, l, w, a, b) => {
    const bar = (q, len, tail, th) => {
      const x = sin(q * RAD),
        y = -cos(q * RAD);
      return S.bar(cx - x * tail, cy - y * tail, cx + x * len, cy + y * len, th);
    };
    return bar(a, L, L * 0.2, w * 0.78) + bar(b, l, L * 0.2, w * 1.22) + V.pin(cx, cy, w * 1.05);
  };
  V.hands1 = (s, cx, cy, L, h, c, o = {}) => {
    const a = wrap(h, 1) * 360,
      b = wrap(h, 12) * 30,
      w = o.w || L * 0.0944,
      l = o.S || L * 0.6,
      p = o.v
        ? V.vPath(cx, cy, L, l, w, a, b, o.v === true ? 1.94 : lerp(0.5, 1.94, o.v))
        : V.handsPath(cx, cy, L, l, w, a, b);
    if (o.lit) s.lit(p, o.lit);
    else s.flat(p, c, null, 'nonzero');
  };
  V.wallClock = (s, cx, cy, R, h, o = {}) => {
    const a = wrap(h, 12) * 30 * RAD,
      m = wrap(h, 1) * TAU,
      r = R * 0.2,
      q = 0.43,
      dx = cx + sin(a) * R * q,
      dy = cy - cos(a) * R * q,
      x = sin(m),
      y = -cos(m);
    for (let i = 0; i < 12; i++) s.flat(V.mark(i, cx, cy, R * 0.94, 0.17, 0.062), W);
    s.lit(S.disc(dx, dy, r), { r: 'beam', l: [0, dy + r, 0, dy - r], t: [0.12, 0.92] });
    s.flush();
    s.flat(S.bar(cx - x * R * 0.13, cy - y * R * 0.13, cx + x * R * 0.72, cy + y * R * 0.72, R * 0.05), W);
    s.flat(S.disc(cx, cy, R * 0.045), W);
  };
})();
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, smooth, seg, wrap } = V,
    two = V.two,
    sin = Math.sin,
    cos = Math.cos,
    K = '#000000';
  {
    const old = V.pieces['fest.hands'].draw;
    V.pieces['fest.hands'].draw = (s, t, o) => {
      const keep = V.hands1,
        T = 12,
        u = wrap(t, T),
        q = V.io5(seg(u, 0.5, 2.6)) * (1 - V.io5(seg(u, T - 1.1, T - 0.1)));
      V.hands1 = (z, cx, cy, L, h, c, p) => {
        const a = lerp(0, 30, q);
        s.flat(V.vPath(cx, cy, L, p.S, p.w, 0, a, lerp(0.5, 1.94, smooth(seg(q, 0.55, 1)))), c, null, 'nonzero');
      };
      try {
        old(s, t, o);
      } finally {
        V.hands1 = keep;
      }
    };
  }
})();
(() => {
  const V = window.VAC,
    { S, RAD, lerp, clamp, smooth, wrap } = V,
    two = V.two,
    W = 1000,
    A = 1414,
    M = 40,
    CC = V.cap('C'),
    CM = V.cap('m');
  const FITS = new Map();
  V.sunFit = (s, h) => {
    const key = (s.k | 0) + ':' + h.toFixed(3);
    if (FITS.has(key)) return FITS.get(key);
    let v = 1;
    for (let i = 0; i <= 100; i++)
      if (V.hex2lab(V.skyHex(h, i / 100, s.k))[0] > 0.7) {
        v = i / 100;
        break;
      }
    const lo = 0.3,
      hi = 0.7,
      k = smooth(clamp((v - 0.455) / 0.01)),
      to = v <= lo || v >= hi ? v : lerp(lo, hi, k),
      f = {
        via:
          to === v || v <= 0 || v >= 1
            ? undefined
            : [
                [0, 0],
                [to, v],
                [1, 1]
              ],
        ink: v <= lo ? '#000000' : v >= hi ? '#ffffff' : V.mixHex('#000000', '#ffffff', k)
      };
    if (FITS.size > 400) FITS.clear();
    FITS.set(key, f);
    return f;
  };
  V.sunWord = (s, word, cx, cy, r, c, o = {}) => {
    const z = ((o.w || 2.3) * r) / V.ink(word, 1, 'h').w;
    s.group([Math.cos(-0.08), Math.sin(-0.08), -Math.sin(-0.08), Math.cos(-0.08), cx, cy], () => {
      const w = V.ink(word, z, 'h').w;
      s.group([1, 0, 0, 1, -w / 2, z * (o.dy || 0.3)], () =>
        V.handWrite(s, word, z, o.p === undefined ? 1 : o.p, { c })
      );
    });
  };
  V.piece('poster.festival', {
    dur: 48,
    still: 41,
    draw(s, t, o) {
      const h = o.hour !== undefined ? o.hour : wrap(t / 2, 24),
        B = V.partFoot(s, o),
        y = o.year || 2027;
      s.sky(h, { box: [0, 0, W, B] });
      const q = {
          W,
          H: B,
          M,
          facts: [two('May ', 'Mai ') + y, 'VERITAS Park', 'Wittenberge'],
          c: v => V.titleInk(s, h, v, 0, B)
        },
        R = Math.min(W / 2 - M, (V.nameAt(q).top - M - 34) / 2),
        cy = M + R,
        r = R * 0.585,
        FT = V.sunFit(s, h);
      V.festDial(s, h, 500, cy, R, r, { via: FT.via });
      V.sunWord(s, String(y), 500, cy, r, FT.ink, { w: 2.12 });
      V.footName(s, q);
    }
  });
})();
/* ---- light2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap } = V,
    two = V.two,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff',
    CC = V.cap('c'),
    CAP = V.cap('m');
  const io = V.io5,
    hyp = Math.hypot;
  const carried = (V.carried = new Map());
  V.mem.free('carried', () => {
    V.mem.dropSoon(carried.values());
    carried.clear();
  });
  let made = 0;
  V.carry = (s, key, box, draw) => {
    const [x, y, w, h] = box;
    if (s.mode === 'svg') return draw(s, x, y, w, h);
    const m = s.T(),
      k = Math.hypot(m[0], m[1]),
      W1 = Math.max(2, Math.round(w * k)),
      H1 = Math.max(2, Math.round(h * k)),
      id = key + ':' + W1 + ':' + H1;
    let c = carried.get(id);
    if (c && V.mem.phone) {
      carried.delete(id);
      carried.set(id, c);
    }
    if (!c) {
      let b = W1 * H1 * 4;
      for (const q of carried.values()) b += q.width * q.height * 4;
      for (const [k1, q] of carried) {
        if (carried.size <= 24 && !(V.mem.phone && b > 12e6)) break;
        carried.delete(k1);
        b -= q.width * q.height * 4;
        V.mem.dropSoon([q]);
      }
      c = document.createElement('canvas');
      c.width = W1;
      c.height = H1;
      V.render(c, { id: '__c', w, h, draw: q => draw(q, 0, 0, w, h) }, 0, { seed: 5, gs: s.gs });
      c._n = ++made;
      carried.set(id, c);
    }
    s.put(c, x, y, w, h, undefined, c._n);
  };
  const mx = (a, b, t) => V.mixHex(a, b, t),
    O = '#ff6633',
    PO = '#ffe9e1',
    PP = '#e4e2f6',
    PU = '#8e7ffd',
    DP = '#333048',
    ROSE = mx(PU, O, 0.55),
    PEACH = mx(PO, O, 0.42),
    LILAC = mx(PU, PP, 0.55),
    PINK = mx(mx(PP, PU, 0.22), mx(PO, O, 0.34), 0.56),
    PLUM = mx(DP, ROSE, 0.34);
  const R = (V.MIX = {
    // evening
    signature: V.ramp([
      [0, K],
      [0.16, K],
      [0.34, DP],
      [0.52, PU],
      [0.68, PP],
      [0.8, PO],
      [0.95, O],
      [1, O]
    ]),
    dawn: V.ramp([
      [0, '#0a0912'],
      [0.2, '#282547'],
      [0.42, '#5a53a0'],
      [0.62, '#a79fd6'],
      [0.76, '#c8add0'],
      [0.88, '#dc9fb0'],
      [1, '#f08a72']
    ]),
    meet: V.ramp([
      [0, PU],
      [0.26, mx(PU, LILAC, 0.5)],
      [0.5, PINK],
      [0.72, PEACH],
      [1, O]
    ]),
    rose: V.ramp([
      [0, DP],
      [0.2, mx(DP, PU, 0.6)],
      [0.42, mx(PU, ROSE, 0.32)],
      [0.6, PINK],
      [0.78, PO],
      [1, O]
    ]),
    lamp: V.ramp([
      [0, K],
      [0.18, '#15131f'],
      [0.42, mx(DP, PU, 0.45)],
      [0.62, PU],
      [0.8, PP],
      [1, PO]
    ]),
    coal: V.ramp([
      [0, K],
      [0.3, '#17141f'],
      [0.52, PLUM],
      [0.7, ROSE],
      [0.86, O],
      [1, PEACH]
    ]),
    last: V.ramp([
      [0, K],
      [0.26, '#0d0b14'],
      [0.5, DP],
      [0.74, '#5a53a0'],
      [0.9, '#a79fd6'],
      [1, '#d2a6c6']
    ]),
    // day
    early: V.ramp([
      [0, LILAC],
      [0.18, PP],
      [0.4, mx(PP, PO, 0.7)],
      [0.58, PO],
      [0.78, PEACH],
      [0.95, O],
      [1, O]
    ]),
    noon: V.ramp([
      [0, LILAC],
      [0.2, PP],
      [0.42, PO],
      [0.66, PEACH],
      [0.88, O],
      [1, O]
    ]),
    high: V.ramp([
      [0, LILAC],
      [0.26, PP],
      [0.5, mx(PP, PO, 0.6)],
      [0.72, PO],
      [1, mx(PO, O, 0.52)]
    ]),
    pane: V.ramp([
      [0, mx(PU, LILAC, 0.2)],
      [0.2, LILAC],
      [0.42, mx(LILAC, PINK, 0.8)],
      [0.62, mx(PINK, PO, 0.55)],
      [0.82, PO],
      [1, '#fff4ee']
    ]),
    side: V.ramp([
      [0, PU],
      [0.28, LILAC],
      [0.52, PP],
      [0.74, PO],
      [1, mx(PO, O, 0.34)]
    ]),
    warm: V.ramp([
      [0, LILAC],
      [0.24, PP],
      [0.44, PO],
      [0.68, PEACH],
      [0.9, O],
      [1, O]
    ])
  });
  V.doorAt = (t, q = {}) => ({
    dx: q.x ?? 0.8,
    w0: (q.w || 0.085) * (1 + 0.1 * sin(t * 0.5)),
    y0: q.y0 ?? 0.3,
    y1: q.y1 ?? 0.7,
    lean: q.lean ?? 0.055,
    wide: 2.15
  });
  const EDGE = Array.from({ length: 13 }, (_, i) => [
    i / 12,
    smooth(i / 12),
    smooth(clamp((smooth(i / 12) - 0.5) / 0.3))
  ]);
  V.doorOn = (s, box, r, t, q) => {
    const [x, y, w, h] = box,
      at = V.doorAt(t, q),
      { dx, w0, y0, y1, lean, wide } = at,
      draw = (m, G) => {
        const half = m.globalAlpha < 0.999,
          col = (v, a) =>
            half && a < 1
              ? `rgba(${Math.round(clamp(v) * 255)},${G},127,${a.toFixed(3)})`
              : `rgb(${Math.round(clamp(v) * 255)},${G},127)`,
          cx = x + dx * w,
          W0 = w0 * w,
          Y1 = y + y1 * h,
          foot = y + h - Y1;
        /* the whole door is put together on a sheet of its own and laid over the soft light once. Its steps are fine where the edge is sharp and wide where it is soft */
        const T = m.getTransform(),
          X0 = Math.floor(T.a * x + T.e),
          Y0 = Math.floor(T.d * y + T.f),
          W1 = Math.ceil(T.a * w) + 2,
          H1 = Math.ceil(T.d * h) + 2;
        V.aux(W1, H1, (c, q) => {
          q.setTransform(T.a, 0, 0, T.d, T.e - X0, T.f - Y0);
          q.beginPath();
          q.rect(x, y, w, h);
          q.clip();
          q.fillStyle = col(1);
          q.fillRect(cx - W0, y + y0 * h, 2 * W0, (y1 - y0) * h + 0.01);
          for (let v = 0; v < foot - 1e-6;) {
            const so0 = Math.min(0.17 * Math.pow(v / foot, 0.8) * h, W0 * 1.7),
              d = Math.min(foot - v, Math.max(1 / (s.px || 1), foot / 190, so0 * 0.09)),
              f = (v + d / 2) / foot,
              c1 = cx - f * lean * w,
              hw = W0 * lerp(1, wide, f),
              so = Math.min(0.17 * Math.pow(f, 0.8) * h, hw * 1.7) + 0.6 / (s.px || 1),
              lit = lerp(1, 0.7, Math.pow(f, 0.72)),
              a = c1 - hw - so / 2,
              b = c1 + hw + so / 2,
              g = q.createLinearGradient(a, 0, b, 0),
              L1 = b - a;
            for (const [p1, u, a1] of EDGE) {
              g.addColorStop(clamp((p1 * so) / L1), col(lit * u, a1));
              g.addColorStop(clamp(1 - (p1 * so) / L1), col(lit * u, a1));
            }
            q.fillStyle = g;
            const last = v + d > foot - 1e-6;
            q.fillRect(a, Y1 + v, b - a, d + (last ? 0 : 0.35 / (s.px || 1)));
            v += d;
          }
          m.save();
          m.setTransform(1, 0, 0, 1, 0, 0);
          m.globalCompositeOperation = 'lighten';
          m.drawImage(c, 0, 0, W1, H1, X0, Y0, W1, H1);
          m.restore();
        });
      };
    s.own([x, y, x + w, y + h], r, i => ({
      whole: true,
      sg: V.sig(x, y, w, h, dx, w0, y0, y1, lean, wide),
      fn: m => draw(m, i * 4 + 2)
    }));
  };
  const L = (V.LAMP = {
    /* the edge of the world: a wide curve, the light stands behind it */
    horizon:
      (t, q = {}) =>
      (x, y, as) => {
        const r = q.r || 1.75,
          cx = 0.5 * as + 0.05 * sin(t * 0.5) * as,
          cy = (q.y ?? 0.84) + r + 0.02 * sin(t * 0.7),
          d = hyp(x * as - cx, y - cy) - r;
        return d < 0 ? 1 - (q.under ? clamp(-d / q.under) : 0) : clamp(1 - d / (q.up || 0.92));
      },
    /* a sun low over the ground: a wide warm middle, then less with every step */
    sun:
      (t, q = {}) =>
      (x, y, as) => {
        const a = q.x ?? 0.68,
          b = q.y ?? 0.7,
          d = hyp((x - a - 0.02 * sin(t * 0.4)) * as, y - b - 0.02 * sin(t * 0.55)) / (q.r || 1.02);
        return clamp(1 - Math.pow(d, q.p || 0.9));
      },
    /* the sun goes down behind the ground */
    dusk: (t, q = {}) => {
      const X = q.x ?? 0.68,
        Y = q.y ?? 0.7,
        r0 = q.r || 0.3;
      return (x, y, as) => {
        const d = hyp((x - X) * as, y - Y - 0.012 * sin(t * 0.5));
        if (y > Y) {
          const g = (y - Y) / (1 - Y),
            n = Math.exp(-Math.pow(Math.abs((x - X) * as) / (0.3 + 0.5 * g), 2));
          return clamp(0.16 + 0.42 * n * Math.pow(1 - g, 1.4));
        }
        return d < r0
          ? lerp(1, 0.84, Math.pow(d / r0, 2))
          : clamp(0.8 - Math.pow((d - r0) / (q.f || 0.92), 0.78) * 0.74);
      };
    },
    /* the river: a sun over the water, and the same sun in the water, broken into strips */
    river: (t, q = {}) => {
      const hy = q.y ?? 0.52,
        sx = q.x ?? 0.66,
        r = q.r || 0.84,
        sun = (dx, dy) => 1 - Math.pow(hyp(dx, dy) / r, 0.86);
      return (x, y, as) => {
        if (y < hy) return clamp(sun((x - sx) * as, y - hy + 0.02));
        const d = (y - hy) / (1 - hy),
          c = Math.pow(d, 0.62) * 8.5 - t * 0.16,
          k = Math.floor(c),
          f = c - k,
          m = smooth(clamp(Math.min(f, 1 - f) / 0.16)),
          off = 0.1 * d * sin(k * 2.7 + t * 0.5),
          wide = lerp(0.75, 1.15, 0.5 + 0.5 * sin(k * 1.9));
        return clamp(
          sun(((x - sx - off) * as) / wide, (y - hy) * 0.92) - 0.11 * (1 - m) - (k & 1 ? 0.1 : 0) * Math.pow(d, 0.5)
        );
      };
    },
    /* the light of a tall factory window on the wall: twelve panes, leaning, sharper near the sill */
    panes: (t, q = {}) => {
      const X = q.x ?? 0.44,
        Y = q.y ?? 0.3,
        w = q.w || 0.46,
        h = q.h || 0.46,
        sk = (q.sk ?? 0.3) + 0.02 * sin(t * 0.3),
        nx = 3,
        ny = 4;
      return (x, y, as) => {
        const v = (y - Y) / h,
          u = (x - X) / w - (1 - v) * sk,
          sf = 0.1 + 0.13 * clamp(v),
          inn = (p, n) => {
            const c = p * n,
              f = c - Math.floor(c),
              e = Math.min(f, 1 - f);
            return smooth(clamp((e - 0.02) / sf));
          },
          out = hyp(Math.max(0, -u, u - 1) * w * as, Math.max(0, -v, v - 1) * h),
          glow = clamp(0.5 - Math.pow(out / 0.62, 0.7) * 0.52);
        if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return glow;
        return glow + (0.98 - glow) * inn(u, nx) * inn(v, ny) * lerp(1, 0.84, v);
      };
    },
    /* a door that stands open in a dark wall: the light stands in it and runs out over the floor. Here is only the soft light around it; the door itself and the light on the floor are drawn sharp, see V.doorOn */
    door: (t, q = {}) => {
      const { dx, w0, y0, y1, lean, wide } = V.doorAt(t, q);
      return (x, y, as) => {
        const X = (x - dx) * as,
          W0 = w0 * as;
        if (y <= y1) {
          const ax = Math.max(0, Math.abs(X) - W0),
            ay = Math.max(0, y0 - y);
          return clamp(0.8 - Math.pow(hyp(ax, ay) / 0.5, 0.55) * 0.86);
        }
        const f = (y - y1) / (1 - y1),
          e = Math.abs(X + f * lean * as) - lerp(W0, W0 * wide, f);
        return clamp((0.8 - Math.pow(Math.max(0, e) / 0.52, 0.55) * 0.86) * lerp(1, 0.8, f));
      };
    },
    /* a projector: a small bright lens, a beam that opens, and dark on both sides */
    projector:
      (t, q = {}) =>
      (x, y, as) => {
        const px = (q.x ?? -0.04) * as,
          py = q.y ?? 0.55,
          d = hyp(x * as - px, y - py),
          a = Math.atan2(y - py, x * as - px) - (q.a ?? 0.02) - 0.03 * sin(t * 0.5),
          k = Math.exp(-Math.pow(Math.abs(a) / (q.w || 0.3), 2.4));
        return clamp(k * lerp(1.05, 0.8, clamp(d / 1.1)));
      },
    /* a light that turns like the hand of the clock: bright at the hand, and a long tail behind it */
    turning:
      (t, q = {}) =>
      (x, y, as) => {
        const px = (q.x ?? 0.6) * as,
          py = q.y ?? 0.52,
          d = hyp(x * as - px, y - py),
          a = wrap(Math.atan2(x * as - px, py - y) - (q.a ?? 2.0) - 0.1 * sin(t * 0.4), TAU) / TAU;
        const e = clamp(0.014 / Math.max(d, 0.02), 0, 0.2),
          edge = smooth(clamp((1 - a) / Math.max(0.008, e)));
        return clamp(Math.pow(a, q.p || 1.25) * edge);
      },
    /* two lamps, one cold and one warm. Between them it is pink */
    meet:
      (t, q = {}) =>
      (x, y, as) => {
        const a = (q.a ?? 0.9) + 0.16 * sin(t * 0.35),
          u = (x - 0.5) * cos(a) * as + (y - 0.5) * sin(a);
        return clamp(0.5 + u / (q.f || 1.2) + 0.05 * sin((x * as * 1.2 - y) * 2.2 + t * 0.5));
      }
  });
  V.LIT12 = [
    {
      n: () => two('River', 'Fluss'),
      r: R.early,
      f: t => L.river(t, { x: 0.7, y: 0.56, r: 1.0 }),
      top: K,
      low: K,
      q: 128
    },
    {
      n: () => two('High sun', 'Hohe Sonne'),
      r: R.noon,
      f: t => L.sun(t, { x: 0.9, y: -0.1, r: 1.55, p: 0.92 }),
      top: K,
      low: K
    },
    {
      n: () => two('Window', 'Fenster'),
      r: R.pane,
      f: t => L.panes(t, { x: 0.5, y: 0.25, w: 0.3, h: 0.5, sk: 0.42 }),
      top: K,
      low: K,
      q: 200
    },
    {
      n: () => two('Side light', 'Seitenlicht'),
      r: R.side,
      f: t => (x, y, as) => {
        const u = (1 - x) * 0.8 + y * 0.34 + 0.03 * sin(t * 0.5);
        return clamp(u * 1.02 - 0.06);
      },
      top: K,
      low: K
    },
    {
      n: () => two('Afternoon', 'Nachmittag'),
      r: R.warm,
      f: t => L.horizon(t, { y: 0.92, r: 1.5, up: 1.0 }),
      top: K,
      low: K
    },
    { n: () => two('Two lights', 'Zwei Lichter'), r: R.meet, f: t => L.meet(t, { a: 1.0, f: 1.16 }), top: K, low: K },
    {
      n: () => two('Low sun', 'Tiefe Sonne'),
      r: R.rose,
      f: t => L.dusk(t, { x: 0.7, y: 0.72, r: 0.27 }),
      top: K,
      low: W,
      q: 200
    },
    {
      n: () => two('Open door', 'Offene Tür'),
      r: R.signature,
      f: t => L.door(t),
      on: V.doorOn,
      top: W,
      low: W,
      q: 144
    },
    {
      n: () => two('Projector', 'Projektor'),
      r: R.signature,
      f: t => L.projector(t, { y: 0.56, a: 0, w: 0.27 }),
      top: W,
      low: W,
      q: 128
    },
    {
      n: () => two('Horizon', 'Horizont'),
      r: R.signature,
      f: t => L.horizon(t, { y: 0.84, r: 1.55, up: 0.84 }),
      top: W,
      low: K
    },
    {
      n: () => two('Turning light', 'Drehendes Licht'),
      r: R.dawn,
      k: t => [0.6, 0.56, 0.66 + 0.1 * sin(t * 0.4)],
      via: [
        [0, 0],
        [0.18, 0.02],
        [0.45, 0.3],
        [0.72, 0.66],
        [0.9, 0.92],
        [1, 1]
      ],
      f: t => L.turning(t, { x: 0.6, y: 0.56, a: 2.23, p: 1.1 }),
      top: W,
      low: W,
      q: 160
    },
    {
      n: () => two('Last light', 'Letztes Licht'),
      r: R.last,
      f: t => L.horizon(t, { y: 0.97, r: 1.3, up: 0.74 }),
      top: W,
      low: W
    }
  ];
  V.shed = (s, box, l, t, n, see, o) => {
    const [x, y, w, h] = box;
    if (l.k) {
      const [a, b, c] = l.k(t);
      s.lit(S.rect(x, y, w, h), { r: l.r, k: [x + a * w, y + b * h, c, c + TAU * 0.9999], via: l.via });
      return see ? 0 : s.flush();
    }
    if (l.on && s.mode === 'svg') {
      V.seesPhoto();
      const c = document.createElement('canvas'),
        z = 1200 / Math.max(w, h);
      c.width = Math.round(w * z);
      c.height = Math.round(h * z);
      V.render(c, { id: '__on', w, h, dur: 1, draw: q => V.shed(q, [0, 0, w, h], l, t, 144) }, 0, { seed: 3 });
      s.svg.push(
        `<image href="${c.toDataURL('image/jpeg', 0.94)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
      );
      return;
    }
    V.field(s, box, l.f(t), l.r, { n: n || l.q, see, hold: o && o.hold, beat: o && o.beat });
    if (l.on) l.on(s, box, l.r, t);
    if (!see) s.flush();
  };
  V.lampOn = (s, box, i, t, n, see) => V.shed(s, box, V.LIT12[wrap(i, 12)], t, n, see);
  V.piece('clock.event', {
    w: 540,
    h: 556,
    dur: 12,
    still: 6,
    draw(s, t, o) {
      const i = o.i ?? 0,
        e = V.EVENTS[i],
        l = V.LIT12[i],
        u = wrap(t - i * 0.22, 12);
      V.lampOn(s, [0, 0, 540, i === 11 ? 634 : 556], i, (t * TAU) / 6 + i);
      const M = 36,
        R0 = 88,
        cx = M + R0,
        cy = M + R0,
        c = l.top,
        k = l.low;
      V.round(s, cx, cy, R0, c);
      const back = io(seg(u, 0.2, 3.2)),
        h = wrap(e.h, 12),
        m0 = wrap(e.h, 1) * 360;
      s.flat(
        V.handsPath(cx, cy, R0 * 0.56, R0 * 0.37, R0 * 0.05, m0 - 360 * (1 - back), h * 30 - 30 * (1 - back)),
        c,
        null,
        'nonzero'
      );
      s.text(V.hhmm(e.h), 540 - M, M + 78 * CC + 2, 78, { f: 'c', al: 'r', opt: true, c: i === 10 ? K : c });
      s.text(e.n, M, 459, 38, { f: 'm', c: k, ls: -0.018, opt: true });
      V.pic1(s, e.d, M, 482, 42, k);
      s.text(V.names1()[V.DISC.findIndex(q => q.id === e.d)], M + 58, 512, 24.5, { c: k, opt: true, f: 'm' });
    }
  });
})();
/* ---- signs.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, wrap } = V,
    two = V.two,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    K = '#000000',
    W = '#ffffff';
  const io = V.io5,
    seg = (u, a, b) => clamp((u - a) / (b - a)),
    outC = x => 1 - Math.pow(1 - clamp(x), 3),
    outQ = x => 1 - Math.pow(1 - clamp(x), 4),
    inC = x => Math.pow(clamp(x), 2.4),
    hump = q => sin(PI * clamp(q)) ** 2,
    hop = q => {
      q = clamp(q);
      return 4 * q * (1 - q);
    },
    swing = (q, n = 1.5) => (q <= 0 || q >= 1 ? 0 : sin(q * TAU * n) * Math.pow(1 - q, 1.5)),
    f = v => v.toFixed(2);
  const O = '#ff6633',
    PO = '#ffe9e1',
    PU = '#8e7ffd',
    DP = '#333048',
    mix = V.mixHex,
    key = V.picKey;
  const T = (x, y) => [1, 0, 0, 1, x, y],
    ROT = (d, cx, cy) => {
      const a = d * RAD,
        c = cos(a),
        n = sin(a);
      return [c, n, -n, c, cx - c * cx + n * cy, cy - n * cx - c * cy];
    };
  const steam = (x, y) =>
    `M${x} 26.2V20.9C${x} 19.5 ${x + 0.55} 18.2 ${x + 1.5} 17.2L${x + 1.7} 17C${x + 3.5} 15.2 ${x + 3.5} 12.2 ${x + 1.7} 10.4L${x + 1.3} 10C${x + 0.4} 9.1 ${x} 8 ${x} 7V${y}`;
  const LINE = {
    cafe: [
      'M17.5 96.2H82.5',
      'M27.5 33.72H72.5V63.72A22.5 22.5 0 0 1 27.5 63.72Z',
      steam(40, 3.73),
      steam(50, 1.23),
      steam(60, 3.73)
    ],
    toilets: [
      'M2.5 17.5V57.5',
      'M37.5 17.5V57.5',
      'M67.46 17.5L62.46 57.5',
      'M92.5 17.5L97.5 57.5',
      'M15 50V100',
      'M25 50V100',
      'M75 62.5V100',
      'M85 62.5V100',
      'M20 0V12.5',
      'M80 0V12.5'
    ],
    stairs: ['M2.5 100V72.5H27.5V50H50V27.5H72.5V2.5H100'],
    exit: [
      'M0 97.5H25V2.5H75V97.5H100',
      'M7.5 87.5H40V75',
      'M48.4 27.45L32.5 55',
      'M67.33 17.3L60 30',
      'M67.5 37.15L52.87 62.5L64.97 69.48',
      'M32.41 62.5L57.5 77V100'
    ]
  };
  const REST = {},
    onePath = L => {
      const st = new Path2D(),
        fi = new Path2D();
      let a = 0,
        b = 0;
      for (const [d, m, o] of L) {
        (o ? fi : st).addPath(new Path2D(d), m ? new DOMMatrix(m) : undefined);
        if (o) b++;
        else a++;
      }
      st.bb = fi.bb = [-14, -14, 114, 114];
      return { st: a && st, fi: b && fi };
    };
  const put = (s, L, x, y, z, c, w = 5, rest) => {
    const M = [z / 100, 0, 0, z / 100, x, y],
      lit = typeof c === 'object';
    if (s.mode === 'svg') {
      for (const [d, m, o] of L) {
        const m2 = m ? [M[0] * m[0], M[0] * m[1], M[0] * m[2], M[0] * m[3], M[0] * m[4] + x, M[0] * m[5] + y] : M;
        if (!lit) {
          if (o) s.flat(d, c, m2, 'evenodd');
          else s.line(d, c, w, m2);
        } else {
          let p = c;
          if (m) {
            const D = m[0] * m[3] - m[1] * m[2],
              iv = (a, b) => [(m[3] * (a - m[4]) - m[2] * (b - m[5])) / D, (m[0] * (b - m[5]) - m[1] * (a - m[4])) / D];
            p = c.l
              ? { ...c, l: [...iv(c.l[0], c.l[1]), ...iv(c.l[2], c.l[3])] }
              : { ...c, c: [...iv(c.c[0], c.c[1]), c.c[2], c.c[3]] };
          }
          if (o) s.lit(d, { ...p, rule: 'evenodd' }, m2);
          else s.lit(d, p, m2, w);
        }
      }
      return;
    }
    const P = rest ? REST[rest] || (REST[rest] = onePath(L)) : onePath(L);
    if (P.st) {
      if (lit) s.lit(P.st, c, M, w);
      else s.line(P.st, c, w, M);
    }
    if (P.fi) {
      if (lit) s.lit(P.fi, { ...c, rule: 'evenodd' }, M);
      else s.flat(P.fi, c, M, 'evenodd');
    }
  };
  V.pic1 = (s, id, x, y, z, c, u = 0, w) => {
    const still = !(u > 0 && u < 1),
      L = still && REST[key(id)] && s.mode !== 'svg' ? null : V.picParts(id, u);
    put(s, L, x, y, z, c, typeof w === 'number' ? w : 5, still ? key(id) : null);
    if (typeof c === 'object' && !V.picKeep) s.flush();
  };
  const D = {
      dance: 2.6,
      time: 3.2,
      music: 2.8,
      literature: 2.6,
      theatre: 3,
      film: 2,
      'health-wellness': 3,
      'fine-arts': 2.2,
      'art-installations': 3.4,
      exit: 2.2
    },
    ACTD = (V.picActD = id => D[key(id)] || 2.2),
    GO = 0.62,
    HOME = 0.9,
    TICK = 1.3,
    OUT = 2.36;
  const loopPath = (() => {
    const P = [
        [42.5, 48],
        [50, 35],
        [57.5, 22],
        [68.5, 25],
        [70, 42],
        [58, 51],
        [44, 36],
        [32, 24],
        [28.5, 38],
        [34, 51.5]
      ],
      n = P.length,
      out = [];
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n],
        b = P[i],
        c = P[(i + 1) % n],
        d = P[(i + 2) % n];
      for (let j = 0; j < 14; j++) {
        const q = j / 14,
          w = v =>
            0.5 *
            (2 * b[v] +
              (c[v] - a[v]) * q +
              (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * q * q +
              (3 * b[v] - a[v] - 3 * c[v] + d[v]) * q * q * q);
        out.push(i < 2 ? [lerp(b[0], c[0], q), lerp(b[1], c[1], q)] : [w(0), w(1)]);
      }
    }
    const L = [0];
    for (let i = 1; i <= out.length; i++) {
      const a = out[i - 1],
        b = out[i % out.length];
      L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    return { P: out, L, len: L[L.length - 1] };
  })();
  const snake = (a, l) => {
    const { P, L, len } = loopPath,
      n = P.length,
      pt = v => {
        v = wrap(v, len);
        let i = 0;
        while (L[i + 1] < v) i++;
        const q = (v - L[i]) / (L[i + 1] - L[i]),
          A = P[i],
          B = P[(i + 1) % n];
        return f(lerp(A[0], B[0], q)) + ' ' + f(lerp(A[1], B[1], q));
      };
    let d = '';
    for (let i = 0; i <= 18; i++) d += (i ? 'L' : 'M') + pt(a + (l * i) / 18);
    return d;
  };
  const flow = (y, p, a = 8.2) => {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const x = 2.5 + (95 * i) / 40;
      d += (i ? 'L' : 'M') + f(x) + ' ' + f(y - a * sin(((x - 2.5) / 47.5) * TAU + p));
    }
    return d;
  };
  const ACT = (V.picAct = {
    photography: (P, u) => {
      const pr = hump(seg(u, 0, 0.22)),
        shut = hump(seg(u, 0.06, 0.3)),
        burst = outQ(seg(u, 0.2, 0.36)) - io(seg(u, 0.36, 0.8)),
        a = 45 * io(seg(u, 0.1, 0.86)),
        r1 = 10 - 6.5 * shut + 3 * burst,
        r2 = 17.5 - 9 * shut + 6.5 * burst;
      return P.map((d, i) =>
        i === 1
          ? [`M30 27.5V${f(15 + 5 * pr)}H52.5V27.5`]
          : i < 3
            ? [d]
            : (q => [
                `M${f(45 + sin(q) * r1)} ${f(57.5 - cos(q) * r1)}L${f(45 + sin(q) * r2)} ${f(57.5 - cos(q) * r2)}`
              ])(((i - 3) * 45 + a) * RAD)
      );
    },
    'fine-arts': (P, u) => P.map((d, i) => (i < 5 ? [d] : [snake(loopPath.len * io(u), 30.02)])),
    'art-installations': (P, u) => {
      const v = 60 * (io(seg(u, 0, 0.5)) - io(seg(u, 0.5, 1))),
        cy = 52.5 + v,
        b = Math.acos(clamp((90 - cy) / 37.5, -1, 1)),
        x = 37.5 * sin(b);
      return P.map((d, i) =>
        i === 0
          ? [v < 0.05 ? d : `M${f(40 - x)} 90A37.5 37.5 0 ${cy < 90 ? 1 : 0} 1 ${f(40 + x)} 90`]
          : i === 1
            ? [d]
            : [d, T(-7 * hump(u), 0)]
      );
    },
    'culinary-arts': (P, u) => {
      const a =
        25 * (outC(seg(u, 0, 0.34)) - inC(seg(u, 0.56, 0.74))) +
        4 * hop(seg(u, 0.74, 0.88)) +
        1.2 * hop(seg(u, 0.88, 0.96));
      return P.map((d, i) => (i === 1 ? [d] : [d, ROT(a, 90, 77.5)]));
    },
    'creative-workshops': (P, u) => {
      const a =
        15 * (outC(seg(u, 0, 0.26)) - inC(seg(u, 0.26, 0.4)) + outC(seg(u, 0.46, 0.7)) - inC(seg(u, 0.7, 0.86)));
      return [
        [P[0], ROT(a, 50, 47.5)],
        [P[1], ROT(-a, 50, 47.5)],
        [P[2], ROT(a, 50, 47.5)],
        [P[3], ROT(-a, 50, 47.5)]
      ];
    },
    sports: (P, u) => {
      const q = wrap(u * 2 + 0.5, 1),
        hit = k => (u < k ? 0 : Math.exp(-(u - k) * 16) * sin((u - k) * 34)),
        b = 15 * (1 - hop(q)),
        rk = -7 * (hit(0.25) + hit(0.75));
      return P.map((d, i) => (i === 6 ? [d, T(-0.904 * b, 0.428 * b)] : [d, ROT(rk, 97.5, 97.5)]));
    },
    'health-wellness': (P, u) =>
      P.map((d, i) =>
        i < 3
          ? [d, T(0, -8 * hump(seg(u, i * 0.1, i * 0.1 + 0.4)) - 8 * hump(seg(u, 0.4 + i * 0.1, 0.8 + i * 0.1)))]
          : [flow(i === 3 ? 65 : 85, io(u) * TAU * 2)]
      ),
    music: (P, u) => P.map((d, i) => (i < 2 ? [d] : [d, ROT(1080 * io(u), 50, 50)])),
    theatre: (P, u) => {
      const r = 40 + 7.4 * io(seg(u, 0, 0.16)) - 37 * outC(seg(u, 0.2, 0.46)) + 29.6 * io(seg(u, 0.7, 1)),
        b = 26 * hump(seg(u, 0.4, 0.78));
      return P.map((d, i) =>
        i === 1
          ? [`M${f(2.5 + r)} 7.5A${f(r)} 40 0 0 1 2.5 47.5`]
          : i === 2
            ? [`M${f(97.5 - r)} 7.5A${f(r)} 40 0 0 0 97.5 47.5`]
            : i === 3 || i === 4
              ? [d, ROT(b, 50, 80)]
              : [d]
      );
    },
    film: (P, u) => {
      const a =
          -25 * (outC(seg(u, 0, 0.34)) - inC(seg(u, 0.46, 0.56))) -
          5 * hop(seg(u, 0.56, 0.7)) -
          1.6 * hop(seg(u, 0.7, 0.79)),
        y = 2.4 * hop(seg(u, 0.555, 0.68)),
        M = ROT(a, 5, 37.5),
        D1 = [M[0], M[1], M[2], M[3], M[4], M[5] + y];
      return [
        ['M5 37.5H95V90H5Z', T(0, y)],
        ['M5 37.5V17.5H95V37.5', D1],
        ['M5 37.5H95', D1],
        ...[2, 3, 4].map(i => [P[i], D1]),
        [P[5], T(0, y)],
        [P[6], T(0, y)]
      ];
    },
    literature: (P, u) => {
      const a =
          30 * io(seg(u, 0, 0.36)) +
          2.4 * hump(seg(u, 0.3, 0.5)) -
          30 * inC(seg(u, 0.52, 0.68)) +
          5.5 * hop(seg(u, 0.68, 0.84)) +
          1.4 * hop(seg(u, 0.84, 0.94)),
        k = u < 0.68 ? 0 : -2.2 * Math.exp(-(u - 0.68) * 13) * sin((u - 0.68) * 40);
      return P.map((d, i) =>
        i === 0 ? [d] : i < 4 ? [d, [1, 0, -k * RAD, 1, k * RAD * 92.5, 0]] : [d, ROT(a, 76.25, 88.75)]
      );
    },
    fashion: (P, u) => {
      const a = 17 * swing(u, 2),
        o = (34 * io(u)) % 17,
        L = [];
      for (let i = -1; i < 6; i++) {
        const x = 2.5 + i * 17 + o,
          l = Math.max(2.5, x),
          r = Math.min(97.5, x + 10);
        if (r - l > 0.2) L.push([`M${f(l)} 87.5H${f(r)}`]);
      }
      return [[P[0], ROT(a, 50, 17.5)], [P[1], ROT(a, 50, 17.5)], ...L];
    },
    time: (P, u) =>
      P.map((d, i) =>
        i ? [d, ROT(360 * io(u), 50, 50)] : [d]
      ) /* the two hands turn together: they never lie on each other and never make one line */,
    information: (P, u) => {
      const dip = hump(seg(u, 0, 0.24)),
        up = hop(seg(u, 0.16, 0.6)),
        land = hump(seg(u, 0.56, 0.78)),
        up2 = hop(seg(u, 0.6, 0.82));
      return [
        [P[0]],
        [P[1], T(0, 3 * dip - 10 * up - 2 * up2)],
        [`M50 ${f(40 + 5 * dip - 3 * hump(seg(u, 0.16, 0.5)) + 3.5 * land)}V75`]
      ];
    },
    programme: (P, u) =>
      P.flatMap((d, i) => {
        if (i < 4) return [[d]];
        const p = seg(u, (i - 4) * 0.11, (i - 4) * 0.11 + 0.5),
          m = /M([\d.]+) ([\d.]+)H/.exec(d),
          x = +m[1],
          a = p < 0.5 ? x + 10 * io(p * 2) : x,
          b = p < 0.5 ? x + 10 : x + 10 * io(p * 2 - 1);
        return b - a > 0.35 ? [[`M${f(a)} ${m[2]}H${f(b)}`]] : [];
      }),
    ticket: (P, u) => {
      const e = outC(seg(u, 0, 0.4)) - io(seg(u, 0.58, 1)),
        A = ROT(-4 * e, 5, 75),
        B = ROT(9 * e, 95, 75);
      A[4] -= 4 * e;
      B[4] += 5 * e;
      return [
        ['M67.5 25H5V42.5A7.5 7.5 0 0 1 5 57.5V75H67.5', A],
        ['M67.5 25H95V42.5A7.5 7.5 0 0 0 95 57.5V75H67.5', B],
        ...P.slice(1).map(d => [d, A])
      ];
    },
    art_studios: (P, u) => {
      const L = [P[0], P[1]].map(d => [d]),
        o = 66 * io(u);
      for (const [cx, cy, l] of [
        [42.5, 72, 30],
        [56.25, 78.5, 15]
      ])
        for (const w of [0, -66]) {
          const x = cx + o + w,
            q = (smooth(clamp((x - 19) / 12)) * smooth(clamp((81 - x) / 12)) * l) / 2;
          if (q > 2.4) L.push([`M${f(x - 0.5 * q)} ${f(cy + 0.866 * q)}L${f(x + 0.5 * q)} ${f(cy - 0.866 * q)}`]);
        }
      return L;
    },
    exhibition: (P, u) => {
      const a = 10 * swing(u, 2);
      return P.map((d, i) =>
        i === 0 ? [d] : i === 5 ? [`M${f(27.5 - a * 0.9)} 95H${f(72.5 - a * 0.9)}`] : [d, ROT(a, 50, 5)]
      );
    },
    event_venues: (P, u) =>
      P.map((d, i) =>
        i === 0 || i === 3
          ? [d]
          : i < 3
            ? [d, T(0, -6 * hop(seg(u, 0.08, 0.34)) - 6 * hop(seg(u, 0.5, 0.76)))]
            : [
                d,
                T(
                  0,
                  -8 * hop(seg(u, (i - 4) * 0.06, (i - 4) * 0.06 + 0.32)) -
                    8 * hop(seg(u, 0.4 + (i - 4) * 0.06, 0.72 + (i - 4) * 0.06))
                )
              ]
      ),
    film_photo_production: (P, u) => {
      const a = -9 * swing(u, 1),
        r = (c, q) => {
          const k = 12.5 - 5.5 * hump(q);
          return `M${f(c - k)} ${f(35 - k)}a${f(k)} ${f(k)} 0 1 0 ${f(2 * k)} 0a${f(k)} ${f(k)} 0 1 0 ${f(-2 * k)} 0Z`;
        };
      return P.map((d, i) =>
        i > 3 ? [d] : [i === 2 ? r(42.5, seg(u, 0, 0.6)) : i === 3 ? r(72.5, seg(u, 0.4, 1)) : d, ROT(a, 56.25, 72)]
      );
    },
    workshops: (P, u) =>
      P.map((d, i) =>
        i < 3
          ? [d]
          : (j => [
              d,
              T(0, -8 * hop(seg(u, j * 0.14, j * 0.14 + 0.34)) - 5 * hop(seg(u, 0.46 + j * 0.14, 0.72 + j * 0.14)))
            ])(Math.floor((i - 3) / 3))
      ),
    indoor_festival: (P, u) =>
      P.map((d, i) => {
        if (i < 1) return [d];
        const m = /M([\d.]+) ([\d.]+)V([\d.]+)/.exec(d),
          h = +m[3] - +m[2],
          e = hump(u) ** 0.5;
        return [`M${m[1]} ${f(+m[3] - clamp(h * (1 + 0.85 * sin(u * TAU * 3 + i * 1.9) * e), 3, 34))}V${m[3]}`];
      }),
    open_air_festival: (P, u) => {
      const e = hump(u) ** 0.6,
        b = x => 5 * sin(u * TAU * 2.5 - x) * e;
      return P.map((d, i) =>
        i === 5
          ? [
              `M50 10L60 ${f(10 + b(1.2) * 0.6)}L70 ${f(10 + b(2.4))}L62.5 ${f(17.5 + b(1.6) * 0.7)}L70 ${f(25 + b(2.4))}L60 ${f(25 + b(1.2) * 0.6)}L50 25`
            ]
          : i > 5
            ? [
                d,
                T(
                  0,
                  -6 * hop(seg(u, (i - 6) * 0.1, (i - 6) * 0.1 + 0.3)) -
                    6 * hop(seg(u, 0.4 + (i - 6) * 0.1, 0.7 + (i - 6) * 0.1))
                )
              ]
            : [d]
      );
    },
    cafe: (P, u) =>
      LINE.cafe.map((d, i) =>
        i < 2
          ? [d]
          : [
              d,
              T(
                0,
                -7 * hump(seg(u, (i - 2) * 0.1, (i - 2) * 0.1 + 0.42)) -
                  7 * hump(seg(u, 0.38 + (i - 2) * 0.1, 0.8 + (i - 2) * 0.1))
              )
            ]
      ),
    toilets: (P, u) =>
      LINE.toilets.map((d, i) =>
        i < 8
          ? [d]
          : [
              d,
              T(
                0,
                4 * hump(seg(u, (i - 8) * 0.3, (i - 8) * 0.3 + 0.34)) +
                  4 * hump(seg(u, 0.34 + (i - 8) * 0.3, 0.68 + (i - 8) * 0.3))
              )
            ]
      ),
    stairs: (P, u) => {
      /* they run like an escalator, two steps up: there is a whole staircase at every moment */ const X = [
          -47.5, -22.5, 2.5, 27.5, 50, 72.5, 100, 125
        ],
        Y = [152.5, 127.5, 100, 72.5, 50, 27.5, 2.5, -22.5],
        q = 2 * io(u),
        k = q - Math.floor(q),
        x = X.slice(0, 7).map((v, i) => lerp(v, X[i + 1], k)),
        y = Y.slice(0, 7).map((v, i) => lerp(v, Y[i + 1], k));
      let d = '',
        pen = null;
      const to = (a, b, c, e) => {
        if (Math.hypot(c - a, e - b) < 0.05) return;
        if (!pen || Math.hypot(pen[0] - a, pen[1] - b) > 0.05) d += `M${f(a)} ${f(b)}`;
        d += `L${f(c)} ${f(e)}`;
        pen = [c, e];
      };
      for (let i = 0; i < 6; i++) {
        if (x[i] >= 0 && x[i] <= 99) {
          const a = Math.min(100, y[i]),
            b = Math.max(0, y[i + 1]);
          if (a > b) to(x[i], a, x[i], b);
        }
        if (y[i + 1] >= 0 && y[i + 1] <= 99) {
          const a = Math.max(0, x[i]),
            b = Math.min(100, x[i + 1]);
          if (b > a) to(a, y[i + 1], b, y[i + 1]);
        }
      }
      return [[d]];
    }
  });
  const P0 = V.picParts;
  V.picParts = (id, u = 0) => {
    id = key(id);
    const A = ACT[id];
    return u > 0 && u < 1 && A ? A(V.PICA[id] || LINE[id], u).map(([d, m]) => [d, m, false]) : P0(id, u);
  };
  const FAR = V.ramp([
      [0, PO],
      [0.05, mix(O, PO, 0.5)],
      [0.13, O],
      [0.3, mix(PU, O, 0.55)],
      [0.5, PU],
      [1, mix(PU, K, 0.14)]
    ]),
    HALO = V.ramp([
      [0, '#241f38'],
      [0.4, '#100e18'],
      [1, K]
    ]),
    SUN = V.ramp([
      [0, PU],
      [0.2, mix(PU, O, 0.5)],
      [0.42, O],
      [0.74, mix(O, PO, 0.62)],
      [1, PO]
    ]);
  const breakName = (n, w, z) => {
    const out = [];
    let l = '';
    if (V.width(n.replace(/\u00ad/g, ''), z, 'm', -0.012) <= w) return [n.replace(/\u00ad/g, '')];
    for (const wd of n
      .replace(/-(?=\S)/g, '-\u200b')
      .split(' ')
      .flatMap(q => q.split('\u200b').map((v, i, A) => (i < A.length - 1 ? v + '\u200b' : v)))) {
      const t = l ? l + (l.endsWith('\u200b') ? '' : ' ') + wd : wd;
      if (V.width(t.replace(/[\u00ad\u200b]/g, ''), z, 'm', -0.012) <= w) {
        l = t;
        continue;
      }
      if (l) out.push(l);
      l = wd;
      if (V.width(wd.replace(/\u00ad/g, ''), z, 'm', -0.012) > w && wd.includes('\u00ad')) {
        const q = wd.split('\u00ad');
        out.push(q[0] + '-');
        l = q.slice(1).join('');
      }
    }
    if (l) out.push(l);
    return out.map(q => q.replace(/[\u00ad\u200b]/g, ''));
  };
  const HY = n =>
    n
      .replace('Öffnungsz', 'Öffnungs\u00adz')
      .replace('Ausstellungsr', 'Ausstellungs\u00adr')
      .replace('Installationen', 'Instal\u00adlationen')
      .replace('installations', 'instal\u00adlations')
      .replace('Veranstaltungsr', 'Veranstaltungs\u00adr');
  const GC = {};
  const G = (V.picGrid = w => {
    const kk = w + V.LANG;
    if (GC[kk]) return GC[kk];
    const small = w < 820,
      C = small ? 4 : 7,
      m = small ? 14 : clamp(w * 0.032, 30, 76),
      cw = (w - 2 * m) / C,
      z = cw * (small ? 0.56 : 0.6),
      fs = small ? clamp(w * 0.031, 11.5, 15) : clamp(w * 0.0112, 14, 21),
      lh = fs * 1.2,
      N = V.PICS.map(id => breakName(HY(V.signName(id)), cw * (small ? 0.94 : 0.82), fs)),
      rows = Math.ceil(V.PICS.length / C),
      nl = Math.max(...N.map(q => q.length)),
      cap = fs * V.cap('m');
    /* on a wide wall the sun holds the sign and its name; on a phone it holds the sign, and the name stands below it */
    const gap = small ? z * 0.22 + 7 : cw * 0.085,
      wide = N.map(q => Math.max(...q.map(l => V.width(l, fs, 'm', -0.012)))),
      hc = small ? z / 2 : (z + gap + cap + (nl - 1) * lh) / 2,
      R = small
        ? z * 0.72
        : Math.min(
            cw * 0.69,
            Math.max(
              ...N.map((q, i) =>
                Math.max(Math.hypot(z / 2, hc), Math.hypot(wide[i] / 2, z + gap + cap + (q.length - 1) * lh - hc))
              )
            ) +
              cw * 0.035
          ),
      air = small ? Math.max(20, z * 0.42) : Math.max(R - hc + cw * 0.1, cw * 0.3),
      ch = z + gap + cap + (nl - 1) * lh + air,
      top = small ? 30 : R - hc + m * 0.62;
    return (GC[kk] = {
      C,
      rows,
      m,
      cw,
      ch,
      z,
      fs,
      lh,
      gap,
      N,
      top,
      R,
      dy: small ? 0 : hc - z / 2,
      small,
      H: top + rows * ch - air + (small ? 28 : R - hc + m * 0.62),
      at: i => [m + ((i % C) + 0.5) * cw, top + Math.floor(i / C) * ch + z / 2]
    });
  });
  V.picWallH = w => Math.round(G(w).H);
  V.picWallAt = (w, x, y) => {
    const g = G(w),
      c = clamp(Math.floor((x - g.m) / g.cw), 0, g.C - 1),
      r = clamp(Math.floor((y - g.top + g.ch * 0.1) / g.ch), 0, g.rows - 1),
      i = r * g.C + c;
    return i < V.PICS.length ? i : -1;
  };
  const TOUR = {},
    tour = g =>
      TOUR[g.C] ||
      (TOUR[g.C] = (() => {
        const A = Math.max(g.C, g.rows),
          B = Math.min(g.C, g.rows),
          L = [],
          at = (a, b) => (g.C >= g.rows ? b * g.C + a : a * g.C + b);
        for (let a = 0; a < A; a++) L.push(at(a, 0));
        for (let b = 1; b < B; b++) for (let a = 1; a < A; a++) L.push(at(b % 2 ? A - a : a, b));
        for (let b = B - 1; b > 0; b--) L.push(at(0, b));
        return L;
      })());
  const GLIDE = 0.85,
    PAUSE = id => 0.2 + ACTD(id) + 0.55,
    plan = g =>
      g.T ||
      (g.T = tour(g).reduce(
        (q, i) => {
          q.push(q[q.length - 1] + GLIDE + PAUSE(V.PICS[i]));
          return q;
        },
        [0]
      ));
  const ROUND = V.PICS.reduce((q, id) => q + GLIDE + PAUSE(id), 0),
    ease5 = x => {
      x = clamp(x);
      return x * x * x * (x * (x * 6 - 15) + 10);
    };
  V.piece('pic.wall', {
    fluid: true,
    w: 1700,
    h: V.picWallH(1700),
    dur: ROUND,
    live: true,
    still: 4 * (GLIDE + 2.9) + GLIDE + 0.05,
    draw(s, t, o) {
      const g = G(s.w),
        n = V.PICS.length,
        R = g.R,
        H = o.hand,
        L = tour(g),
        z = g.z,
        k0 = z / 100,
        mid = i => {
          const p = g.at(i);
          return [p[0], p[1] + g.dy];
        };
      let x, y, cur, u, near;
      if (H && V.onto) {
        /* on the page: the sun goes to the sign under the pointer; left alone, it goes on to the next sign one can see */ const now =
            performance.now() / 1000,
          st =
            H.st && H.st.n === g.C + ':' + s.w
              ? H.st
              : (H.st = { n: g.C + ':' + s.w, k: 8 % n, from: null, t0: now - GLIDE, last: now, at: mid(L[8 % n]) });
        if (now - st.last > 0.6) st.t0 += now - st.last;
        st.last = now;
        const go = (k, d = GLIDE) => {
          st.from = [...st.at];
          st.k = k;
          st.t0 = now;
          st.d = d;
        };
        const want = H.on && H.x !== undefined ? V.picWallAt(s.w, H.x, H.y) : -1;
        if (want >= 0 && L[st.k] !== want) go(L.indexOf(want), 0.5);
        else if (now - st.t0 > (st.d || GLIDE) + PAUSE(V.PICS[L[st.k]])) {
          if (want >= 0) {
            st.from = null;
            st.t0 = now - (st.d || GLIDE) - 0.02;
          } else {
            const b = V.onto.getBoundingClientRect(),
              y0 = -b.top,
              y1 = innerHeight - b.top;
            let k = (st.k + 1) % n;
            for (let j = 1; j <= n; j++) {
              const q = (st.k + j) % n,
                p = mid(L[q])[1];
              if (p - R * 0.8 >= y0 && p + R * 0.8 <= y1) {
                k = q;
                break;
              }
            }
            go(k);
          }
        }
        cur = L[st.k];
        const d = st.d || GLIDE,
          e = st.from ? ease5((now - st.t0) / d) : 1,
          B = mid(cur),
          A = st.from || B;
        x = lerp(A[0], B[0], e);
        y = lerp(A[1], B[1], e);
        st.at = [x, y];
        u = now - st.t0 - d;
        near = i => Math.hypot(mid(i)[0] - x, mid(i)[1] - y) < R + z;
      } else {
        const T = plan(g),
          q = wrap(t, ROUND);
        let k = n - 1;
        while (k && q < T[k]) k--;
        cur = L[k];
        const B = mid(cur),
          A = mid(L[(k + n - 1) % n]),
          e = ease5((q - T[k]) / GLIDE);
        x = lerp(A[0], B[0], e);
        y = lerp(A[1], B[1], e);
        u = q - T[k] - GLIDE;
        near = i => Math.hypot(mid(i)[0] - x, mid(i)[1] - y) < R + z;
      }
      if (u >= 0 && s.px) {
        x = Math.round(x * s.px) / s.px;
        y = Math.round(y * s.px) / s.px;
      }
      const act = clamp((u - 0.2) / ACTD(V.PICS[cur])),
        svg = s.mode === 'svg',
        far = Math.max(s.w, s.h) * 0.56;
      s.ground(K);
      {
        const q = R * 3.1,
          dr = (e, a, b, w, h) => {
            e.lit(S.rect(a, b, w, h), { r: HALO, c: [a + q, b + q, R * 0.9, q] });
            e.flush();
          };
        if (svg) s.clip(S.rect(0, 0, s.w, s.h), () => dr(s, x - q, y - q, 2 * q, 2 * q));
        else V.carry(s, 'halo', [x - q, y - q, 2 * q, 2 * q], dr);
      }
      V.picKeep = true;
      V.PICS.forEach((id, i) => {
        if (i === cur && u >= 0) return;
        const [a, b] = g.at(i);
        V.pic1(
          s,
          id,
          a - z / 2,
          b - z / 2,
          z,
          { r: FAR, c: [(x - a + z / 2) / k0, (y - b + z / 2) / k0, R / k0, (R + far) / k0] },
          0
        );
      });
      V.picKeep = false;
      s.flush();
      const kn = s.w + V.LANG + g.fs,
        name = (i, sc, o2) => {
          const [a, b] = g.at(i);
          g.N[i].forEach((l, j) =>
            sc.text(l, a, b + z / 2 + g.gap + g.fs * V.cap('m') + j * g.lh, g.fs, {
              f: 'm',
              al: 'c',
              ls: -0.012,
              ...o2
            })
          );
        };
      if (!svg && (!V._wallN || V._wallN.k !== kn)) {
        const all = new Path2D(),
          sc = Object.create(s);
        all.bb = [1e9, 1e9, -1e9, -1e9];
        sc.lit = d => {
          all.addPath(d);
          const b = d.bb,
            B = all.bb;
          B[0] = Math.min(B[0], b[0]);
          B[1] = Math.min(B[1], b[1]);
          B[2] = Math.max(B[2], b[2]);
          B[3] = Math.max(B[3], b[3]);
        };
        V.PICS.forEach((_, i) => name(i, sc, { paint: {} }));
        V._wallN = { k: kn, all };
      }
      if (svg) V.PICS.forEach((_, i) => name(i, s, { c: W }));
      else s.flat(V._wallN.all, W);
      V.carry(s, 'sun', [x - R - 2, y - R - 2, 2 * R + 4, 2 * R + 4], (e, a, b) => {
        e.lit(S.disc(a + R + 2, b + R + 2, R), { r: SUN, l: [0, b + 2 * R + 2, 0, b + 2] });
        e.flush();
      });
      s.clip(S.disc(x, y, R), () =>
        V.PICS.forEach((id, i) => {
          if (!near(i)) return;
          const [a, b] = g.at(i);
          V.pic1(s, id, a - z / 2, b - z / 2, z, K, i === cur && act > 0 && act < 1 ? clamp(act, 1e-4, 1 - 1e-4) : 0);
          name(i, s, { c: K });
        })
      );
    }
  });
})();
/* ---- words.js ---- */
(() => {
  const V = window.VAC,
    { S, TAU, lerp, clamp, seg, smooth, wrap } = V,
    two = V.two,
    K = '#000000',
    W0 = '#ffffff',
    cos = Math.cos,
    sin = Math.sin,
    PI = Math.PI,
    L = V.LAMP,
    R = V.MIX;
  const mx = (a, b, t) => V.mixHex(a, b, t),
    O = '#ff6633',
    PO = '#ffe9e1',
    PP = '#e4e2f6',
    PU = '#8e7ffd',
    LILAC = mx(PU, PP, 0.55),
    PEACH = mx(PO, O, 0.42),
    PINK = mx(mx(PP, PU, 0.22), mx(PO, O, 0.34), 0.56);
  R.out = V.ramp([
    [0, PU],
    [0.3, mx(PU, LILAC, 0.45)],
    [0.54, PINK],
    [0.74, PO],
    [0.9, PEACH],
    [1, O]
  ]);
  R.pen = V.ramp([
    [0, O],
    [0.08, O],
    [0.38, '#ffa78a'],
    [0.62, '#b8aefc'],
    [0.92, PU],
    [1, PU]
  ]);
  const door = q => ({ f: t => L.door(t, q), on: (s, box, r, t) => V.doorOn(s, box, r, t, q) });
  const WORDS = (V.WORDS = [
    [6, 'good morning', 'guten Morgen', 0],
    [10, 'come in', 'komm rein', 2, [0, 0.8]],
    [11.5, 'look', 'schau', 3],
    [13, 'taste this', 'probier mal', 1, [0, 0.66]],
    [14, 'make something', 'mach was', 4],
    [15.5, 'listen', 'hör zu', 5],
    [
      17,
      'join in',
      'mach mit',
      {
        r: R.warm,
        wide: { k: t => [0.68, 0.5, 1.05 + 0.1 * sin(t * 0.4)] },
        tall: { k: t => [0.56, 0.52, 1.05 + 0.1 * sin(t * 0.4)] },
        via: [
          [0, 0],
          [0.3, 0.16],
          [0.6, 0.52],
          [0.84, 0.84],
          [1, 1]
        ]
      }
    ],
    [
      18,
      'come outside',
      'komm raus',
      {
        r: R.out,
        q: 200,
        wide: { f: t => L.dusk(t, { x: 0.74, y: 0.7, r: 0.3, f: 1.25 }) },
        tall: { f: t => L.dusk(t, { x: 0.62, y: 0.72, r: 0.21, f: 0.8 }) }
      },
      [0, 0.7],
      [0.07, 0.5]
    ],
    [
      19.5,
      'still light',
      'noch hell',
      {
        r: R.meet,
        wide: { f: t => L.horizon(t, { y: 0.88, r: 1.55, up: 1.02 }) },
        tall: { f: t => L.horizon(t, { y: 0.84, r: 1.1, up: 0.86 }) }
      }
    ],
    [
      20,
      'tonight',
      'heute Abend',
      {
        r: R.signature,
        q: 160,
        wide: { f: t => L.projector(t, { x: -0.05, y: 0.47, a: 0, w: 0.4 }) },
        tall: { f: t => L.projector(t, { x: 0.62, y: 0.8, a: -PI / 2 - 0.16, w: 1.1 }) },
        story: { f: t => L.projector(t, { x: 0.66, y: 0.955, a: -PI / 2 - 0.13, w: 0.46 }) }
      },
      [0.3, 1],
      [0.06, 0.56]
    ],
    [
      21.25,
      'dance',
      'tanz',
      {
        r: R.signature,
        q: 160,
        wide: door({ x: 0.775, w: 0.066 }),
        tall: door({ x: 0.74, w: 0.13, y0: 0.47, y1: 0.78, lean: -0.16 }),
        story: door({ x: 0.73, w: 0.15, y0: 0.47, y1: 0.76, lean: -0.17 })
      },
      [0, 0.62],
      [0.05, 0.42]
    ],
    [
      23,
      'good night',
      'gute Nacht',
      {
        r: R.last,
        wide: { f: t => L.horizon(t, { y: 1.06, r: 1.3, up: 0.74 }) },
        tall: { f: t => L.horizon(t, { y: 1.12, r: 1.3, up: 0.66 }) }
      }
    ]
  ].map(([h, en, de, l, x, y]) => ({
    h,
    l,
    x: x || [0, 0.74],
    y: y || [0.07, 0.66],
    get w() {
      return two(en, de);
    },
    get at() {
      return V.hhmm(h);
    }
  })));
  const word = i => WORDS[wrap(i || 0, WORDS.length)];
  const lamp = (d, as) => {
    if (typeof d.l === 'number') return V.LIT12[d.l];
    return { ...d.l, ...(as >= 1.2 ? d.l.wide : (as < 0.65 && d.l.story) || d.l.tall) };
  };
  const shine = (s, box, d, t) => V.shed(s, box, lamp(d, box[2] / box[3]), t);
  const stand = (l, u, v, as, t) => {
    const [a, b, c] = l.k(t),
      q = wrap(Math.atan2(v - b, (u - a) * as) - c, TAU) / TAU,
      P = l.via;
    let i = 1;
    while (i < P.length - 1 && P[i][0] < q) i++;
    const [p0, v0] = P[i - 1],
      [p1, v1] = P[i];
    return lerp(v0, v1, clamp((q - p0) / (p1 - p0)));
  };
  V.lightAt = (d, u, v, as, t = 2) => {
    const l = lamp(d, as);
    return V.sample(l.r, l.k ? stand(l, u, v, as, t) : clamp(l.f(t)(u, v, as)));
  };
  const lum = x => {
    const v = [1, 3, 5]
      .map(i => parseInt(x.slice(i, i + 2), 16) / 255)
      .map(q => (q <= 0.04045 ? q / 12.92 : Math.pow((q + 0.055) / 1.055, 2.4)));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  /* how bright a ramp is at one place */
  const NR = V.MIX.signature.length / 3,
    one = v => (v < 0 ? 0 : v > 1 ? 1 : v),
    bright = (r, t) => {
      t = one(t) * (NR - 1);
      const i = Math.min(NR - 2, t | 0) * 3,
        f = t - i / 3,
        L = lerp(r[i], r[i + 3], f),
        a = lerp(r[i + 1], r[i + 4], f),
        b = lerp(r[i + 2], r[i + 5], f),
        l0 = L + 0.3963377774 * a + 0.2158037573 * b,
        m0 = L - 0.1055613458 * a - 0.0638541728 * b,
        s0 = L - 0.0894841775 * a - 1.291485548 * b,
        l = l0 * l0 * l0,
        m = m0 * m0 * m0,
        s = s0 * s0 * s0;
      return (
        0.2126 * one(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
        0.7152 * one(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
        0.0722 * one(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
      );
    };
  V.inkUnder = (d, as, a, b) => {
    let lo = 1,
      hi = 0;
    const l = lamp(d, as),
      g = l.k ? null : l.f(2);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 5; j++) {
        const u = lerp(a[0], b[0], i / 8),
          v = lerp(a[1], b[1], j / 4),
          q = bright(l.r, g ? g(u, v, as) : stand(l, u, v, as, 2));
        if (q < lo) lo = q;
        if (q > hi) hi = q;
      }
    const k = (lo + 0.05) / 0.05,
      w = 1.05 / (hi + 0.05);
    return { c: k >= w ? K : W0, k: Math.max(k, w), on: { [K]: k, [W0]: w } };
  };
  const TILT = -0.07,
    F = () => V.fonts.h,
    draw = (x, str, X, Y) => {
      const g = F().g;
      let at = -g[str[0]][1];
      for (const ch of str) {
        const q = g[ch];
        if (q[3]) {
          x.setTransform(0.08, 0, 0, 0.08, X + at * 0.08, Y);
          x.fill(new Path2D(q[3]));
          if (x.lineWidth > 1) x.stroke(new Path2D(q[3]));
        }
        at += q[0];
      }
    };
  let pads;
  const shift = new Map(),
    slide = (a, b) => {
      const key = a + '/' + b;
      if (shift.has(key)) return shift.get(key);
      const w = 700,
        h = 170;
      if (!pads)
        pads = [0, 1].map(() => {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          return c.getContext('2d', { willReadFrequently: true });
        });
      const [p, q] = pads;
      for (const x of pads) {
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, w, h);
        x.fillStyle = x.strokeStyle = '#000';
        x.lineJoin = 'round';
      }
      p.lineWidth = 56;
      q.lineWidth = 1;
      draw(p, a, 80, 60);
      draw(q, b, 80, 60 + 56);
      const A = p.getImageData(0, 0, w, h).data,
        B = q.getImageData(0, 0, w, h).data;
      let best = [1e9, 0, 0.7];
      const inA = new Uint8Array(w * h),
        inB = [];
      for (let i = 0; i < inA.length; i++) if (A[i * 4 + 3] > 90) inA[i] = 1;
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (B[(y * w + x) * 4 + 3] > 90) inB.push(x, y);
      /* only the ink of the lower line is asked, and a place that can no longer win is left at once */
      for (let dy = 0; dy <= 20; dy += 4)
        for (let dx = -4; dx <= 72; dx += 4) {
          const own = Math.abs(dx) * 0.9 + dy * 2.6,
            most = (best[0] - own) / 12;
          if (most <= 0) continue;
          let n = 0;
          for (let i = 0; i < inB.length && n < most; i += 2) {
            const x = inB[i] + dx,
              y = inB[i + 1] + dy;
            if (x >= 0 && x < w && y < h && inA[y * w + x]) n++;
          }
          if (n < most) best = [n * 12 + own, dx, 0.7 + dy / 80];
        }
      const r = [best[1] / 80, best[2]];
      shift.set(key, r);
      return r;
    };
  V.wordBlock = (str, w, h) => ({ ...block(str, w, h), tilt: TILT });
  const memo = new Map();
  const block = (str, w, h) => {
    const key = str + '|' + (w | 0) + '|' + (h | 0);
    if (memo.has(key)) return memo.get(key);
    const U = str.split(' '),
      all = [],
      wd = l => V.ink(l, 1, 'h').w;
    for (let m = 0; m < 1 << (U.length - 1); m++) {
      const T = [U[0]];
      for (let i = 1; i < U.length; i++)
        if ((m >> (i - 1)) & 1) T.push(U[i]);
        else T[T.length - 1] += ' ' + U[i];
      const X = [0],
        Y = [0];
      for (let i = 1; i < T.length; i++) {
        const [a, b] = slide(T[i - 1], T[i]);
        X.push(X[i - 1] + a);
        Y.push(Y[i - 1] + b);
      }
      const tall = 0.86 + Y[Y.length - 1],
        x0 = Math.min(...X),
        wide = Math.max(...T.map((l, i) => X[i] + wd(l))) - x0,
        z = Math.min(w / wide, h / tall);
      all.push({ L: T, X: X.map(x => (x - x0) * z), Y: Y.map(y => y * z), z, w: wide * z, h: z * tall });
    }
    const best = all.sort((a, b) => b.z - a.z)[0];
    if (memo.size > 200) memo.clear();
    memo.set(key, best);
    return best;
  };
  V.wordIn = (s, str, box, p, o = {}) => {
    const [x, y, w, h] = box,
      B = block(str, w, h),
      n = B.L.map(l => l.replace(/ /g, '').length),
      all = n.reduce((a, b) => a + b, 0),
      a = o.tilt === undefined ? TILT : o.tilt,
      x0 = o.right ? x + w - B.w : o.center ? x + (w - B.w) / 2 : x,
      y0 = y + (h - B.h) / 2;
    let done = 0;
    s.group([cos(a), sin(a), -sin(a), cos(a), x0 + B.w / 2, y0 + B.h / 2], () =>
      B.L.forEach((l, i) => {
        const q = clamp((p * all - done) / n[i]);
        done += n[i];
        if (q <= 0) return;
        const ox = -B.w / 2 + B.X[i],
          oy = -B.h / 2 + B.z * 0.6 + B.Y[i];
        s.group([1, 0, 0, 1, ox, oy], () =>
          V.handWrite(s, l, B.z, q, o.paint ? { paint: o.paint(-ox, B, i) } : { c: o.c || K })
        );
      })
    );
    return { ...B, x: x0, y: y0 };
  };
  const inked = (t, white) => (ox, B, i) => {
    const d = B.w * (white ? 0.04 : 0.1) * sin(t * 0.8 + i * 0.7),
      a = ox - B.w / 2,
      b = ox + B.w / 2;
    return {
      r: white ? R.pen : 'beam',
      l: [a - B.w * 0.02 + d, -B.z * 0.2, b + B.w * 0.02 + d, B.z * 0.16],
      t: [0, 1]
    };
  };
  const pace = (t, D, off = 0) => {
    const u = wrap(t - off, D);
    return u > D - 0.5 ? { p: 1, a: 1 - smooth(seg(u, D - 0.5, D - 0.05)) } : { p: seg(u, 0.25, 2.05), a: 1 };
  };
  const sheet = (s, t, o, W, H, M, lh) => {
    const d = word(o.i),
      as = W / H,
      on = o.on,
      n = o.p === undefined ? pace(t, 9, (o.i || 0) * 1.3) : { p: o.p, a: 1 },
      story = H > W * 1.5,
      foot = H - M - lh,
      U = foot,
      y0 = 0,
      Y = on ? [0.04, 0.96] : d.y,
      top = y0 + Y[0] * U,
      bot = y0 + Y[1] * U;
    if (on) s.ground(on === 'white' ? W0 : K);
    else shine(s, [0, 0, W, H], d, t * 0.9 + 2);
    const box = [M * 1.05, top, W - 2.1 * M, bot - top],
      c = on === 'white' ? K : on ? W0 : null;
    s.group(
      null,
      () =>
        V.wordIn(
          s,
          d.w,
          box,
          n.p,
          on
            ? { paint: inked(t + (o.i || 0), on === 'white') }
            : { c: V.inkUnder(d, as, [0.08, top / H + 0.06], [0.92, bot / H - 0.06]).c }
        ),
      n.a
    );
    const v0 = foot / H,
      v1 = (foot + lh) / H,
      z = lh * 0.7,
      T = d.at,
      tw = T ? V.width(T, z, 'c') : 0;
    V.line(s, M, foot, lh, c || V.inkUnder(d, as, [M / W, v0], [M / W + V.lineW(lh) / W, v1]).c);
    if (T)
      s.text(T, W - M - tw, foot + lh / 2 + (z * V.cap('c')) / 2, z, {
        f: 'c',
        opt: true,
        c: c || V.inkUnder(d, as, [(W - M - tw) / W, v0], [(W - M) / W, v1]).c
      });
  };
  V.piece('hand.post', {
    w: 1080,
    h: 1350,
    dur: 9,
    still: 5,
    draw(s, t, o) {
      sheet(s, t, o, 1080, 1350, 64, 76);
    }
  });
  V.piece('hand.story', {
    w: 1080,
    h: 1920,
    dur: 9,
    still: 5,
    draw(s, t, o) {
      sheet(s, t, o, 1080, 1920, 64, 82);
    }
  });
  const T = 4.4,
    SOFT = 1.3;
  V.piece('hand.wall', {
    fluid: true,
    w: 1600,
    h: 700,
    dur: T * 12,
    still: T * 7 + 3,
    draw(s, t, o) {
      const W = s.w,
        H = s.h,
        as = W / H,
        small = W < 720,
        M = V.mar(W),
        i = Math.floor(t / T) % 12,
        q = t - Math.floor(t / T) * T,
        d = WORDS[i],
        e = WORDS[(i + 1) % 12],
        lh = small ? 34 : clamp(W * 0.03, 34, 58),
        k = smooth(seg(q, T - SOFT, T)),
        foot = H - M * (small ? 1 : 0.8) - lh,
        U = foot;
      shine(s, [0, 0, W, H], d, t * 0.9 + 2);
      if (k > 0) s.group(null, () => shine(s, [0, 0, W, H], e, t * 0.9 + 2), k);
      const X = as >= 1.2 ? d.x : [0, 1],
        Y = as >= 1.2 ? [0.05, 0.94] : [d.y[0], Math.max(d.y[1], 0.5)],
        iw = W - 2 * M,
        box = [M + X[0] * iw, Y[0] * U, (X[1] - X[0]) * iw, (Y[1] - Y[0]) * U],
        a = [box[0] / W + 0.02, box[1] / H + 0.06],
        b = [(box[0] + box[2]) / W - 0.02, (box[1] + box[3]) / H - 0.06];
      s.group(
        null,
        () => V.wordIn(s, d.w, box, seg(q, 0.05, 1.85), { c: V.inkUnder(d, as, a, b).c, right: X[0] > 0 }),
        1 - smooth(seg(q, T - SOFT, T - SOFT * 0.35))
      );
      const v0 = foot / H,
        v1 = (foot + lh) / H,
        z = lh * 0.86,
        tw = V.width('00:00', z, 'c'),
        ink = (x, r) =>
          V.inkUnder(
            x,
            as,
            r ? [(W - M - tw) / W, v0] : [M / W, v0],
            r ? [(W - M) / W, v1] : [(M + V.lineW(lh)) / W, v1]
          ).c;
      V.line(s, M, foot, lh, V.mixHex(ink(d), ink(e), k));
      const put = (x, a) => {
        if (a > 0.003) {
          const v = x.at;
          s.text(v, W - M - V.width(v, z, 'c'), foot + lh / 2 + (z * V.cap('c')) / 2, z, {
            f: 'c',
            opt: true,
            c: ink(x, 1),
            a
          });
        }
      };
      put(d, 1 - smooth(clamp(k * 2)));
      put(e, smooth(clamp(k * 2 - 1)));
    }
  });
  const OPEN = 3.4,
    FOCUS = [0.7, 0.86, 0.64, 0.5, 0.5, 0.52, 0.7, 0.8, 0.3, 0.5, 0.6, 0.5],
    CL = 3.2;
  V.rowAt = (W, H, p) => {
    const small = W < 720,
      n = small ? 6 : 12,
      rh = H / (12 / n),
      E = small ? 2.3 : OPEN,
      out = [];
    for (let r = 0; r < 12 / n; r++) {
      const k = [];
      let sum = 0;
      for (let j = 0; j < n; j++) {
        const d = Math.abs(wrap(p - (r * n + j) + 6, 12) - 6),
          v = smooth(clamp(1 - d));
        k.push(v);
        sum += 1 + E * v;
      }
      let x = 0;
      for (let j = 0; j < n; j++) {
        const w = (W * (1 + E * k[j])) / sum;
        out.push({ i: r * n + j, x, y: r * rh, w, h: rh, k: k[j] });
        x += w;
      }
    }
    return out;
  };
  const auto = t => {
    const u = t / CL,
      i = Math.floor(u);
    return i + smooth(seg(u - i, 0.6, 1));
  };
  V.piece('light.row', {
    fluid: true,
    w: 1600,
    h: 560,
    dur: CL * 12,
    still: CL * 2 + 1,
    draw(s, t, o) {
      const W = s.w,
        H = s.h,
        h = o.hand;
      let p = auto(t);
      if (h) {
        const now = performance.now(),
          dt = Math.min(0.06, (now - (h.t || now)) / 1000);
        h.t = now;
        if (h.p === undefined) h.p = p;
        const to = h.on && h.i !== undefined ? h.i : p;
        h.p = wrap(h.p + (wrap(to - h.p + 6, 12) - 6) * (1 - Math.exp(-dt * 6.5)), 12);
        s.calm = Math.abs(wrap(to - h.p + 6, 12) - 6) < 0.004 && (h.on || seg((t / CL) % 1, 0.55, 0.56) === 0);
        p = h.p;
      }
      const A = V.rowAt(W, H, p);
      if (h) {
        h.at = A;
        if (h.on) {
          const q = A.find(a => h.x >= a.x && h.x < a.x + a.w && h.y >= a.y && h.y < a.y + a.h);
          if (q) h.i = q.i;
        }
      }
      const small = W < 720,
        bw = (W * (1 + (small ? 2.3 : OPEN))) / ((small ? 6 : 12) + (small ? 2.3 : OPEN)),
        z = small ? 13 : clamp(W * 0.0098, 14, 19);
      const px = s.mode === 'svg' ? 0 : s.px,
        on = v => (px ? Math.round(v * px) / px : v);
      for (const a of A) {
        const x0 = on(a.x),
          x1 = on(a.x + a.w),
          y0 = on(a.y),
          y1 = on(a.y + a.h),
          w = x1 - x0,
          B = Math.max(bw, w),
          bx = clamp(x0 + w / 2 - FOCUS[a.i] * B, x1 - B, x0);
        V.maskClip(s, S.rect(x0, y0, w, y1 - y0), () =>
          V.lampOn(s, [bx, y0, B, y1 - y0], a.i, t * 0.8 + a.i * 1.7, 0, px ? [(x0 - bx) / B, (x1 - bx) / B] : null)
        );
        a.bx = bx;
        a.B = B;
      }
      s.flush();
      const m = small ? 9 : 13,
        room = W / ((small ? 6 : 12) + (small ? 2.3 : OPEN)) - m * 1.25,
        N = V.LIT12.map(l => l.n()),
        wd = q => V.width(q, 1, 'm', -0.01),
        z1 = small ? z : Math.min(z, Math.max(12, (room - 1) / Math.max(...N.join(' ').split(' ').map(wd))));
      for (const a of A) {
        const L = !small && wd(N[a.i]) * z1 > room ? N[a.i].split(' ') : [N[a.i]],
          tw = Math.max(...L.map(wd)) * z1,
          al = tw <= room ? 1 : smooth(clamp((a.w - tw - m * 1.25) / 5)),
          lh = z1 * 1.18;
        if (al > 0.01) {
          const c = V.inkUnder(
            { l: a.i },
            a.B / a.h,
            [(a.x + m - a.bx) / a.B, 1 - (m + z1 * 1.2 + (L.length - 1) * lh) / a.h],
            [(a.x + m + tw - a.bx) / a.B, 1 - m / a.h]
          ).c;
          L.forEach((q, i) =>
            s.text(q, a.x + m, a.y + a.h - m * 1.15 - (L.length - 1 - i) * lh, z1, { f: 'm', ls: -0.01, a: al, c })
          );
        }
      }
    }
  });
})();
/* ---- marks2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap } = V,
    two = V.two,
    K = '#000000',
    W = '#ffffff',
    O = '#ff6633',
    io = V.io5,
    out3 = x => 1 - Math.pow(1 - clamp(x), 3),
    sin = Math.sin,
    cos = Math.cos;
  const X = 10.95,
    C = 148,
    LOOP = 14,
    ORDER = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  const ARC = 'ARTS & CULTURE',
    RR = C + 4.25 * X;
  let place = null;
  const seats = () => {
    if (place) return place;
    const g = V.fonts.c.g,
      f = (2.75 * X) / V.cap('c') / 1000,
      adv = [...ARC].map(ch => (ch === ' ' ? V.width(' ', 1000, 'c') : g[ch][0]) * f),
      sum = adv.reduce((a, v) => a + v),
      sp = (120 * RAD * RR - sum) / 14;
    let at = -(sum + 13 * sp) / 2;
    return (place = [...ARC]
      .map((ch, i) => {
        const q = { ch, p: (at + adv[i] / 2) / RR, w: adv[i], f };
        at += adv[i] + sp;
        return q;
      })
      .filter(q => q.ch !== ' '));
  };
  V.artsRing = (s, x, y, k, c) => {
    V.round(s, x, y, C * k, c);
    for (const q of seats()) {
      const z = q.f * k,
        co = cos(q.p),
        si = sin(q.p),
        m = [
          co * z,
          -si * z,
          si * z,
          co * z,
          x + si * RR * k - (q.w / 2) * k * co,
          y + co * RR * k + (q.w / 2) * k * si
        ],
        d = V.fonts.c.g[q.ch][3];
      s.flat(d, c, m);
      s.line(d, c, 1.4 / q.f, m);
    }
  };
  V.artsRing.box = [-RR * sin(60 * RAD), -C, RR * sin(60 * RAD), RR];
})();
/* ---- ticket2.js ---- */
(() => {
  const V = window.VAC,
    { S, RAD, TAU, lerp, clamp, smooth, seg, wrap } = V,
    two = V.two,
    K = '#000000',
    W = '#ffffff',
    O = '#ff6633',
    PI = Math.PI;
  const F = V.fig,
    io = V.io5,
    cap = f => V.cap(f),
    TW = 2100,
    TH = 800,
    CUT = 1580,
    M = 50,
    RAY = 15;
  const nameOf = id => V.signName(id);
  const no = e => String(118 + (e.i ?? 5) * 37).padStart(4, '0'),
    DAY = 'Saturday 22 May 2027';
  const lines2 = (str, w, max) => {
    const A = str.split(' ');
    let best = null;
    for (let i = 0; i < A.length; i++) {
      const L = i ? [A.slice(0, i).join(' '), A.slice(i).join(' ')] : [str],
        z = Math.min(max, ...L.map(l => w / V.width(l, 1, 'm', -0.034)));
      if (!best || z > best.z * 1.12) best = { L, z };
    }
    return best;
  };
  const small = (s, x, up, c) => {
    const q = two(
        'Summer Culture Festival 2027   VERITAS Park, Wittenberge   ',
        'VERITAS Kultursommer 2027   VERITAS Park, Wittenberge   '
      ),
      z = 11,
      w = V.width(q, z, 'm'),
      n = Math.floor((TH - 2 * M) / w),
      ls = (((TH - 2 * M) / n / w - 1) * w) / q.length / z;
    s.group(up ? [0, -1, 1, 0, x, TH - M] : [0, 1, -1, 0, x, M], () => {
      for (let i = 0; i < n; i++)
        s.text(q, (i * (TH - 2 * M)) / n, 0, z, { f: 'm', c: typeof c === 'function' ? c((i + 0.5) / n) : c, ls });
    });
  };
  const code = (s, x, y, z) => {
    const p = z * 0.085;
    s.flat(S.rect(x, y, z, z), W);
    const k = (z - 2 * p) / V.QR.n;
    s.flat(V.QR.d, K, [k, 0, 0, k, x + p, y + p]);
  };
  const front = (V.ticketFront = (s, e, t, o = {}) => {
    const x = TH + M,
      w = CUT - x - M - 14;
    s.ground(K);
    s.clip(S.rect(0, 0, TH, TH), () => {
      /* the threads of fashion end flush with the edge of the ticket. Slivers of the next ones stood there, and the ticket looked chipped */
      const a = e.d === 'fashion' ? TH * 0.02265 : 0;
      s.group([1, 0, 0, 1, -a, -a], () => F[e.d](s, TH + 2 * a, TH + 2 * a, t, o));
      s.flush();
    });
    /* the part to keep. The festival pass (e.all) has its own words: its name, what it opens, and all seven days in the place of the hour */
    const head = e.all ? e.n : nameOf(e.d),
      name = e.all || e.n,
      T = lines2(head, w, 138),
      c = cap('m');
    let y = M + T.z * c;
    T.L.forEach((l, i) => {
      s.text(l, x - T.z * 0.05, y, T.z, { f: 'm', ls: -0.034, c: W });
      if (i < T.L.length - 1) y += T.z * 0.98;
    });
    /* the name of the event: one line, or two or three when it is long, never smaller than the rest of the ticket */
    let q = Math.min(54, w / V.width(name, 1, 'm', -0.018)),
      names = [name];
    for (let z = 46; q < 40 && z >= 30; z -= 2) {
      const n = V.wrapText(name, z, w, 'm', -0.018);
      if (n.length <= (z > 36 ? 2 : 3) && n.every(l => V.width(l, z, 'm', -0.018) <= w)) {
        q = z;
        names = n;
        break;
      }
    }
    if (!head.toLowerCase().includes(name.toLowerCase()))
      names.forEach((l, i) =>
        s.text(l, x, y + 34 + q * c + T.z * 0.16 + i * q * 1.14, q, { f: 'm', ls: -0.018, c: W })
      );
    const z = 34,
      lh = 45,
      b = TH - M;
    s.text(two('Summer Culture Festival 2027', 'VERITAS Kultursommer 2027'), x, b - 128 - 2 * lh, z, {
      f: 'b',
      c: W,
      ls: -0.008
    });
    s.text(e.day || DAY, x, b - 128 - lh, z, { f: 's', c: W, ls: -0.004 });
    s.text((e.all ? '' : V.hhmm(e.h) + ', ') + e.p, x, b - 128, z, { f: 's', c: W, ls: -0.004 });
    V.line(s, x, b - 62, 62, W);
    s.text('No ' + (o.no || no(e)), x + w, b - 62 / 2 + (27 * c) / 2, 27, { f: 's', al: 'r', c: W });
    if (!o.bare) small(s, CUT - 22, true, '#8b87a3');
    /* the part for the door */
    s.sky(e.h, { box: [CUT, 0, TW - CUT, TH] });
    s.flush();
    const X = CUT + M + 4,
      w2 = TW - X - M,
      ink = v => V.inkOn(s, e.h, v, 0, 1),
      R = 66;
    V.symbol(s, X + R, M + R, R, ink(0.12));
    if (!e.all) {
      V.hands1(s, X + R, M + R, R * 0.62, e.h, ink(0.12), { S: R * 0.42, w: R * 0.1 });
      V.pic1(s, e.d, TW - M - 2 * R, M, 2 * R, ink(0.12), 0);
    }
    const H = e.time || V.hhmm(e.h),
      zh = V.fitSize(H, w2),
      ch = zh * cap('C'),
      yh = M + 2 * R + 66 + ch;
    s.text(H, X, yh, zh, { f: 'C', opt: true, c: ink((yh - ch / 2) / TH) });
    const Q = 176,
      yq = TH - M - Q;
    code(s, X, yq, Q);
    const xt = X + Q + 26,
      i2 = v => ink(v / TH);
    s.text(two('Admit one', 'Eine Person'), xt, yq + 27 * c, 27, { f: 'b', c: i2(yq + 20) });
    s.text(e.p, xt, yq + 27 * c + 36, 27, { f: 's', c: i2(yq + 50) });
    s.text('No ' + (o.no || no(e)), xt, TH - M, 27, { f: 's', c: i2(TH - M - 10) });
  });
  const WORD = {
    0: ['good morning', 'guten Morgen'],
    1: ['look', 'schau'],
    2: ['make something', 'mach was'],
    3: ['listen', 'hör zu'],
    4: ['join in', 'mach mit'],
    5: ['come in', 'komm rein'],
    6: ['taste this', 'probier mal'],
    7: ['still light', 'noch hell'],
    8: ['tonight', 'heute Abend'],
    9: ['listen', 'hör zu'],
    10: ['dance', 'tanz'],
    11: ['good night', 'gute Nacht']
  };
  const back = (V.ticketBack = (s, e, o = {}) => {
    const st = TW - CUT,
      x = st + M + 14,
      w = TW - x - M;
    s.ground(K);
    s.sky(e.h, { box: [st, 0, TW - st, TH] });
    s.flush();
    const word = two(...(WORD[e.i] || WORD[5])),
      ink = v => V.inkOn(s, e.h, v / TH, 0, 1),
      z = Math.min((w * 0.9) / V.width(word, 1, 'h'), 330),
      late = ink(70) !== '#000',
      wc = late ? W : K,
      wy = late ? 356 : 430;
    s.group([Math.cos(-0.05), Math.sin(-0.05), -Math.sin(-0.05), Math.cos(-0.05), x + 14, wy], () =>
      s.text(word, 0, 0, z, { f: 'h', c: wc, opt: true })
    );
    const b = TH - M,
      zz = 30;
    s.text('VERITAS Park', x, b - 2 * 40, zz, { f: 'b', c: ink(b - 90) });
    s.text('Bad Wilsnacker Straße 48', x, b - 40, zz, { f: 's', c: ink(b - 50) });
    s.text('19322 Wittenberge', x, b, zz, { f: 's', c: ink(b - 10) });
    s.text('veritas-park.eu', x + w, b, zz, { f: 'm', al: 'r', c: ink(b - 10) });
    if (!o.bare) small(s, st + 22, false, v => ink(M + v * (TH - 2 * M)));
    const k = 1.08,
      B = V.artsRing.box;
    V.artsRing(s, st / 2, TH / 2 - ((B[1] + B[3]) / 2) * k, k, W);
  });
  const ev = o => (o.e ? { p: '', ...o.e } : V.EVENTS[o.i ?? 5]),
    dash = (s, x) => s.flat(Array.from({ length: 41 }, (_, i) => S.disc(x, 20 + i * 19, 2.6)).join(''), '#a5a1ba');
  V.piece('ticket', {
    w: TW,
    h: TH,
    dur: 24,
    still: 2,
    draw(s, t, o) {
      front(s, ev(o), t, o);
      dash(s, CUT);
    }
  });
  V.piece('ticket.back', {
    w: TW,
    h: TH,
    dur: 1,
    still: 0,
    draw(s, t, o) {
      back(s, ev(o), o);
      dash(s, TW - CUT);
    }
  });
  const NOTCH = 20,
    HOLE = 4.6,
    HY = Array.from({ length: 38 }, (_, i) => 38 + i * 19.57),
    bite = (x, to) =>
      HY.map(y => `V${(y - HOLE).toFixed(2)}A${HOLE} ${HOLE} 0 0 ${to} ${x} ${(y + HOLE).toFixed(2)}`).join(''),
    biteUp = (x, to) =>
      [...HY]
        .reverse()
        .map(y => `V${(y + HOLE).toFixed(2)}A${HOLE} ${HOLE} 0 0 ${to} ${x} ${(y - HOLE).toFixed(2)}`)
        .join('');
  const LEFT = c =>
    `M${RAY} 0H${c - NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c} ${NOTCH}${bite(c, 0)}V${TH - NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c - NOTCH} ${TH}H${RAY}A${RAY} ${RAY} 0 0 1 0 ${TH - RAY}V${RAY}A${RAY} ${RAY} 0 0 1 ${RAY} 0Z`;
  const RIGHT = c =>
    `M${c + NOTCH} 0H${TW - RAY}A${RAY} ${RAY} 0 0 1 ${TW} ${RAY}V${TH - RAY}A${RAY} ${RAY} 0 0 1 ${TW - RAY} ${TH}H${c + NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c} ${TH - NOTCH}${biteUp(c, 0)}V${NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c + NOTCH} 0Z`;
  const WHOLE = c =>
    `M${RAY} 0H${c - NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c + NOTCH} 0H${TW - RAY}A${RAY} ${RAY} 0 0 1 ${TW} ${RAY}V${TH - RAY}A${RAY} ${RAY} 0 0 1 ${TW - RAY} ${TH}H${c + NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${c - NOTCH} ${TH}H${RAY}A${RAY} ${RAY} 0 0 1 0 ${TH - RAY}V${RAY}A${RAY} ${RAY} 0 0 1 ${RAY} 0Z` +
    HY.map(y => S.disc(c, y, HOLE)).join('');
  V.ticketForm = WHOLE(CUT);
  V.ticketFormBack = WHOLE(TW - CUT);
  V.ticketCut = CUT / TW;
  const FORM = {},
    form = which =>
      FORM[which] ||
      (FORM[which] = new Path2D(
        {
          f: WHOLE(CUT),
          fkeep: LEFT(CUT),
          fstub: RIGHT(CUT),
          b: WHOLE(TW - CUT),
          bkeep: RIGHT(TW - CUT),
          bstub: LEFT(TW - CUT)
        }[which]
      ));
  const made = new Map(),
    ROOM = matchMedia('(pointer: coarse)').matches ? 14e6 : 40e6;
  let held = 0;
  V.mem.free('tickets', () => {
    V.mem.dropSoon(made.values());
    made.clear();
    held = 0;
  });
  const quiet = () => {
    const ms = Object.values(V.imgs || {});
    return ms.every(m => (m.naturalWidth ? m._dec || (m._file && !m._comes) : m.complete));
  };
  const sheet = (e, which, px, k) => {
    const id = [e.i, which, px, V.LANG, k | 0].join(':');
    let c = made.get(id);
    if (c) {
      made.delete(id);
      made.set(id, c);
      return c;
    }
    c = document.createElement('canvas');
    c.width = Math.round(px);
    c.height = Math.round((px * TH) / TW);
    V.render(c, { id: '__t', w: TW, h: TH, dur: 1, draw: q => (which[0] === 'b' ? back(q, e) : front(q, e, 2)) }, 2, {
      seed: 7 + (e.i | 0),
      k,
      lang: V.LANG
    });
    const x = c.getContext('2d'),
      z = c.width / TW;
    x.save();
    x.setTransform(z, 0, 0, z, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    x.fill(form(which), 'evenodd');
    x.restore();
    if (!quiet()) return c;
    /* a photograph is still on its way: this one is not kept */ made.set(id, c);
    held += c.width * c.height * 4;
    for (const [a, b] of made) {
      if (held <= ROOM || b === c) break;
      made.delete(a);
      held -= b.width * b.height * 4;
      V.mem.dropSoon([b]);
    }
    return c;
  };
  const lay = (s, e, which, px, m, lift = 0, thin = false) => {
    const q = s.px || 1,
      im = sheet(e, which, px, s.k),
      F0 = form(which),
      far = 90 + 170 * lift;
    im._n = im._n || ++V.pics;
    s.group(m, () =>
      s.raw(
        [-far, -far, TW + far, TH + far],
        x => {
          const T = x.getTransform();
          x.imageSmoothingEnabled = true;
          x.imageSmoothingQuality = 'high';
          x.fillStyle = O;
          for (const [col, blur, dx, dy] of [
            [`rgba(38,28,72,${(0.3 - 0.08 * lift).toFixed(3)})`, 34 + 90 * lift, 14 + 40 * lift, 24 + 90 * lift],
            [`rgba(24,16,48,${(0.42 * (1 - lift)).toFixed(3)})`, 7, 3, 7]
          ]) {
            x.shadowColor = col;
            x.shadowBlur = blur * q;
            x.shadowOffsetX = dx * q;
            x.shadowOffsetY = dy * q;
            x.fill(F0, 'evenodd');
          }
          x.shadowColor = 'transparent';
          for (let i = 7; i > 0; i--) {
            x.setTransform(T.a, T.b, T.c, T.d, T.e + i * 0.25 * q, T.f + i * q);
            x.fill(F0, 'evenodd');
          }
          x.setTransform(T);
          if (thin) x.fill(F0, 'evenodd');
          else x.drawImage(im, 0, 0, TW, TH);
        },
        V.sig(im._n, lift, thin ? 1 : 0, q)
      )
    );
  };
  const about = (cx, cy, a, k = 1) => {
      const c = Math.cos(a) * k,
        n = Math.sin(a) * k;
      return [c, n, -n, c, cx, cy];
    },
    mul = (A, B) => [
      A[0] * B[0] + A[2] * B[1],
      A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3],
      A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4],
      A[1] * B[4] + A[3] * B[5] + A[5]
    ],
    T0 = (x, y) => [1, 0, 0, 1, x, y];
  const TABLE = V.ramp([
      [0, '#d3cee9'],
      [0.42, '#e4e0f1'],
      [0.74, '#f6ece9'],
      [1, '#fff5ef']
    ]),
    PANES = V.LAMP.panes(1.2, { x: 0.53, y: -0.12, w: 0.4, h: 1.22, sk: 0.46 }),
    table = s =>
      V.carry(s, 'table', [0, 0, s.w, s.h], (q, a, b, w, h) => {
        V.field(q, [a, b, w, h], PANES, TABLE, { n: 128 });
        q.flush();
      });
  let glass = null;
  const shine = s => {
    if (s.mode === 'svg') return;
    if (!glass) {
      const w = 240,
        h = 108,
        c = (glass = document.createElement('canvas'));
      c.width = w;
      c.height = h;
      const g = c.getContext('2d'),
        I = g.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i += 4) {
          const v = clamp((PANES((x + 0.5) / w, (y + 0.5) / h, w / h) - 0.5) * 2);
          I.data[i] = 255;
          I.data[i + 1] = 238;
          I.data[i + 2] = 226;
          I.data[i + 3] = 255 * v;
        }
      g.putImageData(I, 0, 0);
    }
    s.raw(
      [0, 0, s.w, s.h],
      x => {
        x.imageSmoothingQuality = 'high';
        x.globalAlpha = 0.13;
        x.drawImage(glass, 0, 0, s.w, s.h);
      },
      13
    );
  };
  const LIFE = 12,
    SHOW = [5, 0, 9, 7];
  V.piece('ticket.life', {
    scene: true,
    w: 2400,
    h: 1080,
    dur: LIFE * SHOW.length,
    still: 5,
    draw(s, t, o) {
      if (s.mode === 'svg') {
        front(s, V.EVENTS[5], 2);
        return;
      }
      table(s);
      s.flush();
      const n = Math.floor(t / LIFE),
        u = t - n * LIFE,
        at = j => V.EVENTS[SHOW[wrap(j, SHOW.length)]],
        K0 = 0.82,
        A = -0.052,
        px = Math.max(160, Math.round((TW * K0 * (s.px || 1)) / 8) * 8);
      const one = (e, u, dy, da) => {
        const base = mul(about(1140, 520 + dy, A + da, K0), T0(-TW / 2, -TH / 2)),
          tear = io(seg(u, 2.8, 3.9)),
          off = io(seg(u, 3.4, 5)),
          turn = io(seg(u, 5.8, 7.6));
        if (tear <= 0) return lay(s, e, 'f', px, base);
        /* the stub turns about the lower notch, then lies down beside */
        lay(
          s,
          e,
          'fstub',
          px,
          mul(mul(base, mul(T0(CUT + 96 * off, TH + 22 * off), about(0, 0, 0.085 * tear + 0.02 * off))), T0(-CUT, -TH)),
          0.55 * io(seg(u, 2.8, 3.5)) * (1 - io(seg(u, 4.1, 5)))
        );
        const q = Math.cos(PI * turn),
          up = Math.sin(PI * turn),
          mid = CUT / 2,
          flip = q < 0,
          thin = Math.abs(q) < 0.045,
          side = thin ? 0.009 : Math.abs(q),
          body = mul(base, mul(T0(mid, TH / 2), [side, 0, 0, 1 + 0.05 * up, 0, 0]));
        lay(
          s,
          e,
          flip ? 'bkeep' : 'fkeep',
          px,
          mul(body, T0(flip ? -(TW - CUT) - mid : -mid, -TH / 2)),
          up * 0.9,
          thin
        );
      };
      /* the next ticket comes in from above while this one leaves */
      const go = io(seg(u, LIFE - 1.8, LIFE));
      if (go > 0) {
        one(at(n), u, go * 1500, go * 0.1);
        one(at(n + 1), 0, (1 - go) * -1300, (go - 1) * 0.1);
      } else one(at(n), u, 0, 0);
      shine(s);
    }
  });
  const STEP = 3;
  V.piece('ticket.dial', {
    w: 1200,
    h: 1200,
    dur: 12 * STEP,
    still: 5 * STEP + 0.5,
    draw(s, t, o) {
      s.ground(o.bg || W);
      s.flush();
      const n = Math.floor(t / STEP),
        u = t / STEP - n,
        q = io(seg(u, 0.5, 1)),
        r1 = 566,
        k = 296 / TW,
        px = Math.max(96, Math.round((TW * k * (s.px || 1) * 1.1) / 8) * 8),
        c = 600,
        t0 = performance.now();
      for (let i = 0; i < 12; i++) {
        const j = wrap(n + i, 12),
          e = V.EVENTS[j],
          pos = wrap(j - n - q + 6, 12) - 6,
          a = (pos * 30 - 90) * RAD,
          out = Math.exp(-Math.pow(pos / 0.42, 2));
        if (V.onto && !V.calm && performance.now() - t0 > 45) break;
        const im = sheet(e, 'f', px, s.k);
        im._n = im._n || ++V.pics;
        s.group(
          [
            Math.cos(a),
            Math.sin(a),
            -Math.sin(a),
            Math.cos(a),
            c + Math.cos(a) * (r1 + 22 * out),
            c + Math.sin(a) * (r1 + 22 * out)
          ],
          () =>
            s.raw(
              [-TW * k, (-TH * k) / 2, 0, (TH * k) / 2],
              x => {
                x.imageSmoothingEnabled = true;
                x.imageSmoothingQuality = 'high';
                x.drawImage(im, -TW * k, (-TH * k) / 2, TW * k, TH * k);
              },
              V.sig(im._n, k)
            )
        );
      }
      const on = V.EVENTS[wrap(n + (q > 0.5 ? 1 : 0), 12)],
        a = smooth(clamp(Math.abs(q - 0.5) * 2.4)),
        z = 126;
      s.text(V.hhmm(on.h), c, c + (z * cap('C')) / 2 - 22, z, { f: 'C', al: 'c', opt: true, c: K, a });
      s.text(on.n, c, c + 78, 33, { f: 'm', al: 'c', c: K, a, ls: -0.012 });
    }
  });
})();
/* ---- page2.js ---- */
(() => {
  const V = window.VAC,
    $ = (q, r = document) => r.querySelector(q),
    $$ = (q, r = document) => [...r.querySelectorAll(q)],
    { clamp, wrap } = V,
    root = document.documentElement,
    W = '#ffffff',
    esc = s => s.replace(/&/g, '&amp;');
  /* every page prepares only its own pictures, see light.js */
})();
;window.VACV&&VACV('282140',document.currentScript);
