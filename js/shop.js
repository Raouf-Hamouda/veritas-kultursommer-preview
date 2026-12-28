/* The shop. Eleven things stand on one shelf. The one that is taken comes up large, and its own light opens behind it:
   one sun stands behind the whole window, and every thing puts a glass of its own form in front of it. Twelve strips for the twelve notebooks, arcs for the scarf, rays for the cards, discs for the pins.
   The basket opens like the box office: the same two columns, the same buttons, the same last step. */
VAC.part(
  'shop',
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
      { S, clamp, lerp, RAD, TAU } = V,
      K = '#000000',
      W0 = '#ffffff',
      M = V.MIX,
      LP = V.LAMP,
      sin = Math.sin;
    const { $, $$, two, esc, T, to, slug, now, calm, narrow, again, HERE, PAGE, sign, root } = X,
      cv = V.cv,
      IDS = X.IDS;
    const goods = id => F.shop.find(q => q.id === id),
      kind = v => (v ? two(F.disciplines[v].name) : ''),
      nameOf = x => two(goods(x.id).name) + (x.v ? ', ' + kind(x.v) : ''),
      /* an article that was added in the back office brings its own picture: img = its address, r = how wide it is for its height */
      picOf = (id, v) => `${HERE}${goods(id).img || `img/${goods(id).pic.replace('{v}', id === 'bag' ? V.bagOf(v) : v)}`}`;

    /* the countries outside the European Union one can send to */
    const REST =
      'AD AE AG AL AM AO AR AU AZ BA BB BD BF BH BI BJ BN BO BR BS BT BW BZ CA CD CG CH CI CL CM CN CO CR CV DJ DM DO DZ EC EG ER ET FJ FM GA GB GD GE GH GM GN GQ GT GW GY HK HN HT ID IL IN IQ IS JM JO JP KE KG KH KI KM KN KR KW KZ LA LB LC LI LK LR LS LY MA MC MD ME MG MH MK ML MM MN MO MR MU MV MW MX MY MZ NA NE NG NI NO NP NR NZ OM PA PE PG PH PK PS PW PY QA RS RW SA SB SC SD SG SL SM SN SO SR SS ST SV SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(
        ' '
      );
    /* the basket stays on the computer of the visitor until the order is finished */
    const basket = {
      /* it may be old, or something else has written into it: only things there are, one to twenty of each */
      all: () => {
        const B = V.desk.store.get('basket', []);
        return (Array.isArray(B) ? B : [])
          .map(x => ({ id: x?.id, v: goods(x?.id)?.of ? x.v : '', n: clamp(Math.floor(+x?.n) || 0, 0, 20) }))
          .filter(x => x.n && goods(x.id) && !goods(x.id).gift && (!goods(x.id).of || goods(x.id).of.includes(x.v)));
      },
      of(id, v = '') {
        return basket.all().find(x => x.id === id && x.v === v)?.n || 0;
      },
      put(id, v = '', n = 1) {
        const B = basket.all(),
          q = B.find(x => x.id === id && x.v === v);
        if (q) q.n = clamp(q.n + n, 0, 20);
        else if (n > 0) B.push({ id, v, n });
        V.desk.store.set(
          'basket',
          B.filter(x => x.n > 0)
        );
        tell();
      },
      empty() {
        V.desk.store.set('basket', []);
        tell();
      },
      count: () => basket.all().reduce((a, x) => a + x.n, 0),
      sum: () => basket.all().reduce((a, x) => a + x.n * goods(x.id).price, 0)
    };
    const many = n => two(`${n} thing${n === 1 ? '' : 's'}`, `${n} Artikel`);
    const num = (id, v = '') => {
      const n = basket.of(id, v),
        w = nameOf({ id, v });
      return n
        ? `<span class="num" data-id="${id}" data-v="${v}"><button type="button" data-d="-1" aria-label="${two('One less', 'Eins weniger')}: ${esc(w)}">−</button><output aria-live="polite">${n}</output><button type="button" data-d="1" aria-label="${two('One more', 'Eins mehr')}: ${esc(w)}">+</button></span>`
        : `<span class="num zero" data-id="${id}" data-v="${v}"><button type="button" class="btn" data-d="1" aria-label="${two('Add to basket', 'In den Warenkorb')}: ${esc(w)}">${two('Add to basket', 'In den Warenkorb')}</button></span>`;
    };

    const HAS = {
      photography: [5, 2],
      'fine-arts': [1, 8],
      'art-installations': [2, 1],
      music: [9, 5],
      dance: [10, 10],
      fashion: [7, 7],
      literature: [3, 5],
      'culinary-arts': [6, 3],
      film: [8, 9],
      theatre: [11, 11],
      'creative-workshops': [2, 4],
      sports: [4, 6],
      'health-wellness': [0, 0]
    };
    V.has = HAS;
    /* the stamp of the identity: the poster of the festival on a white sheet with its teeth */
    V.piece('site.stamp', {
      w: 596,
      h: 803,
      dur: 1,
      still: 0,
      draw(s) {
        const m = 48,
          W = 596,
          H = 803,
          r = 14.4,
          nx = Math.round(W / 42),
          ny = Math.round(H / 42);
        s.raw([0, 0, W, H], g => {
          g.save();
          g.beginPath();
          g.rect(0, 0, W, H);
          g.clip();
          g.beginPath();
          g.rect(0, 0, W, H);
          const hole = (x, y) => {
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, Math.PI * 2);
          };
          for (let i = 0; i <= nx; i++) for (const y of [0, H]) hole((i * W) / nx, y);
          for (let i = 1; i < ny; i++) for (const x of [0, W]) hole(x, (i * H) / ny);
          g.fillStyle = '#fff';
          g.fill('evenodd');
          g.restore();
        });
        s.group([2, 0, 0, 2, 0, 0], () => V.sub(s, 'poster.festival', m / 2, m / 2, 250, 41, { hour: 20.5 }));
      }
    });
    /* ==== the things on the shelf: how wide their picture is for its height, and where in the picture the thing itself lies ==== */
    const ROW = F.shop.map(q => q.id);
    const PIC = {
      bag: [0.6087, 0.1597, 0, 0.8134, 0.9174],
      poster: [0.7072, 0, 0, 1, 1],
      cards: [2.2222, 0.0175, 0.0611, 0.9825, 0.8389],
      books: [1.5, 0.1072, 0.1533, 0.96, 0.9458],
      camera: [1.6434, 0.0685, 0.001, 0.9036, 0.8337],
      scarf: [1.0375, 0.0729, 0.0007, 0.9422, 0.9176],
      pins: [0.8253, 0.0133, 0.0034, 0.9783, 0.9828],
      stickers: [0.7703, 0.0008, 0.0006, 0.9191, 0.9257],
      stamps: [1.5542, 0.007, 0.005, 0.9776, 0.9592],
      tape: [1.5702, 0.0419, 0.001, 0.9303, 0.8567],
      disc: [1.5651, 0.0006, 0.0019, 0.9958, 0.9709]
    };
    for (const q of F.shop) if (q.img || !PIC[q.id]) PIC[q.id] = [q.r || 1, 0, 0, 1, 1];
    /* how tall they stand on the shelf beside each other */
    const TALL = {
      bag: 1,
      poster: 0.94,
      cards: 0.52,
      books: 0.56,
      camera: 0.58,
      scarf: 0.74,
      pins: 0.84,
      stickers: 0.84,
      stamps: 0.6,
      tape: 0.62,
      disc: 0.66
    };
    for (const q of F.shop) TALL[q.id] ||= clamp(0.92 - (q.r || 1) * 0.2, 0.5, 0.84);
    const pic = (id, v, small) =>
      goods(id).img ? HERE + goods(id).img :
      `${HERE}img/shelf/${goods(id).of ? id + '-' + (id === 'bag' ? V.bagOf(v) : v) : id}${id === 'poster' || id === 'stamps' ? two('', '-de') : ''}${small ? '-s' : ''}.webp`;

    /* ==== the light. ST: which thing it belongs to, which one comes, and how far it has opened. SP: the sun goes a little way with the pointer, and from drawing to drawing ==== */
    const ST = { P: null, cur: '', nxt: '', want: '', k: 0, len: 1, form: 0, flash: 0, at: null },
      SP = { x: 0, y: 0, d: 0, a: 0, vx: 0, vy: 0, vd: 0, va: 0, tx: 0, ty: 0, td: 0, last: 0, set: false };
    const EV =
      V.EVE ||
      V.ramp([
        [0, '#8e7ffd'],
        [1, '#ff6633']
      ]);
    const hill = (x, y, w, h, o) => ({
        r: EV,
        q: 240,
        f: () => LP.hill({ x, y, w, h, s: o.s, b: o.b, lean: o.lean || 0, a: 1.7, c: 0.9, k: o.k })
      }),
      sun = (x, y, r, p) => ({ r: EV, q: 160, f: q => LP.sun(q, { x, y, r, p }) }),
      hor = (y, r, up) => ({ r: EV, q: 128, f: q => LP.horizon(q, { y, r, up }) });
    /* q: the place of the thing in the light (x, y, w, h of its whole picture). u, v: how far the sun has gone with the pointer. Every glass takes its measures from the thing itself */
    const GLASS = {
      bag: (q, W, H, u, v) => {
        const n = W < 720 ? 9 : 13;
        return {
          l: hill(lerp(0.4, 0.96, SP.d / 12) + u, 0.8 + v, W < 720 ? 0.42 : 0.5, 0.92, { s: 0.5, b: 0.5, k: 0.3 }),
          g: { k: 1, n, push: H * 0.24, shade: 0.12, size: W / n, c0: 9 }
        };
      },
      cards: (q, W, H, u, v) => ({
        l: hor(0.6 + v, 1.9, 0.95),
        g: {
          k: 3,
          n: 18,
          push: 0.105,
          shade: 0.16,
          x: q.x + q.w * 0.5 + u * W * 0.5,
          y: q.y + (q.h * (104 + 352.4 + 1400)) / 720,
          size: (44 * RAD) / 17.5,
          c0: 7,
          c1: 300
        }
      }),
      books: (q, W, H, u, v) => ({
        l: hill(0.66 + u, 0.62 + v, 0.6, 0.86, { s: 0.52, b: 0.62, k: 0.24 }),
        g: { k: 9, n: 12, push: W * 0.24, shade: 0.16, y: q.y + q.h * 0.306, size: q.h * 0.1066, c0: 7 }
      }),
      camera: (q, W, H, u, v) => ({
        l: sun((q.x + q.w * 0.74) / W + u, (q.y + q.h * 0.4) / H + v, 1.8, 0.8),
        g: {
          k: 8,
          n: 4.2,
          push: q.w * 0.24,
          shade: 0.22,
          x: q.x + q.w * 0.679,
          y: q.y + q.h * 0.459,
          size: q.w * 0.165,
          c0: 9
        }
      }),
      scarf: (q, W, H, u, v) => ({
        l: sun((q.x + q.w * 0.15) / W + 0.1 + u, (q.y + q.h * 0.84) / H - 0.12 + v, 2.0, 0.85),
        g: {
          k: 2,
          n: 12,
          push: q.w * 0.42,
          shade: 0.22,
          x: q.x + q.w * 0.15,
          y: q.y + q.h * 0.84,
          size: q.w * 0.145,
          c0: 8
        }
      }),
      pins: (q, W, H, u, v) => ({
        l: sun((q.x + q.w * 0.5) / W + u, (q.y + q.h * 0.45) / H + v, 1.6, 0.85),
        g: {
          k: 4,
          n: 12,
          push: 3.6,
          shade: 0.12,
          x: q.x + q.w * 0.495,
          y: q.y + q.h * 0.42,
          size: q.h * 0.82,
          c0: q.h * 0.195,
          c3: 4
        }
      }),
      stickers: (q, W, H, u, v) => ({
        l: sun(0.8 + u, 0.16 + v, 1.95, 0.85),
        g: {
          k: 5,
          push: 4.4,
          shade: 0.16,
          x: q.x + q.w * 0.46,
          y: q.y + q.h * 0.04,
          size: q.h * 0.272,
          c0: q.h * 0.116,
          c3: 4
        }
      }),
      stamps: (q, W, H, u, v) => ({
        l: sun(0.74 + u, 0.32 + v, 1.65, 0.85),
        g: {
          k: 6,
          n: 5,
          push: 3.4,
          shade: 0.3,
          x: q.x,
          y: q.y - q.h * 0.1,
          size: q.w * 0.245,
          c1: q.h * 0.5,
          c2: 8,
          c3: 3
        }
      }),
      tape: (q, W, H, u, v) => ({
        l: hill(0.84 + u, 0.56 + v, 0.6, 0.7, { s: 0.4, b: 0.55, k: 0.34 }),
        g: { k: 9, n: 3, push: W * 0.62, shade: 0.2, y: q.y + q.h * 0.1, size: q.h * 0.262, c0: 7 }
      }),
      disc: (q, W, H, u, v) => ({
        l: sun(0.8 + u, 0.3 + v, 1.75, 0.8),
        g: {
          k: 3,
          n: 12,
          push: 0.52,
          shade: 0.3,
          x: q.x + q.w * 0.5,
          y: q.y + q.h * 0.42,
          size: TAU / 12,
          from: SP.r || 0,
          c0: 8,
          c1: 60
        }
      })
    };
    /* and an article that came later in one of three lights, by its place on the shelf */
    const LATER = [
      (q, W, H, u, v) => ({
        l: sun(0.78 + u, 0.24 + v, 1.8, 0.85),
        g: { k: 5, push: 4.2, shade: 0.18, x: q.x + q.w * 0.5, y: q.y + q.h * 0.06, size: q.h * 0.25, c0: q.h * 0.1, c3: 4 }
      }),
      (q, W, H, u, v) => ({
        l: hill(0.8 + u, 0.6 + v, 0.62, 0.7, { s: 0.4, b: 0.55, k: 0.34 }),
        g: { k: 9, n: 3, push: W * 0.6, shade: 0.2, y: q.y + q.h * 0.1, size: q.h * 0.26, c0: 7 }
      }),
      (q, W, H, u, v) => ({
        l: sun(0.72 + u, 0.34 + v, 1.7, 0.8),
        g: { k: 3, n: 12, push: 0.5, shade: 0.28, x: q.x + q.w * 0.5, y: q.y + q.h * 0.5, size: TAU / 12, from: SP.r || 0, c0: 8, c1: 60 }
      })
    ];
    ROW.forEach((id, i) => (GLASS[id] ||= LATER[i % 3]));
    /* a poster stands in the light of its own discipline: thirteen drawings, thirteen glasses ('poster:music') */
    const glassOf = (id, q, W, H, u, v, t) => {
        const [b, k] = id.split(':');
        return k
          ? V.FORM13[k]({ x: q.x + q.w / 2, y: q.y + q.h / 2, z: q.h / 640, W, H, R: EV, u, v, t })
          : GLASS[b](q, W, H, u, v);
      },
      base = id => id.split(':')[0];
    /* a spring that does not swing over */
    const spring = (k, v, g, w, dt, eps) => {
      const d = SP[g] - SP[k];
      SP[v] += (d * w * w - 2 * w * SP[v]) * dt;
      SP[k] += SP[v] * dt;
      if (Math.abs(d) < eps && Math.abs(SP[v]) < eps * 8) {
        SP[k] = SP[g];
        SP[v] = 0;
        return false;
      }
      return true;
    };
    V.piece('site.glass', {
      fluid: true,
      w: 1460,
      h: 715,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const P = ST.P,
          c = V.onto,
          W = s.w,
          H = s.h;
        if (!P || !V.glass) {
          s.ground(W0);
          return;
        }
        const n = now(),
          dt = Math.min(0.034, Math.max(0, n - SP.last));
        SP.last = n;
        let mv = false;
        if (calm || !SP.set) {
          SP.d = SP.td;
          SP.x = SP.tx;
          SP.y = SP.ty;
          SP.set = true;
        } else if (!V.cold) {
          mv =
            spring('x', 'vx', 'tx', 3.6, dt, 0.0006) |
            spring('y', 'vy', 'ty', 3.6, dt, 0.0006) |
            spring('d', 'vd', 'td', 4.6, dt, 0.004);
        }
        if (!calm && !V.cold) {
          if (ST.nxt) {
            ST.k += dt / (ST.want !== ST.nxt ? 0.16 : ST.len);
            if (ST.k >= 1) {
              ST.cur = ST.nxt;
              ST.nxt = '';
              ST.k = 0;
            }
            mv = true;
          }
          if (!ST.nxt && ST.want !== ST.cur) {
            ST.nxt = ST.want;
            ST.k = 0;
            ST.len = 0.95;
            mv = true;
          }
          if (ST.form < 1) {
            ST.form = Math.min(1, ST.form + dt / 1.5);
            mv = true;
          }
          if (ST.flash > 0) {
            ST.flash = Math.max(0, ST.flash - dt / 0.85);
            mv = true;
          }
        } else {
          ST.cur = ST.want;
          ST.nxt = '';
          ST.form = 1;
        }
        const u = SP.x * 0.09 + (calm ? 0 : 0.01 * sin(t * 0.5)),
          v = SP.y * 0.07 + (calm ? 0 : 0.01 * sin(t * 0.37));
        if (!calm) SP.r = t * 0.006;
        const of = id => {
            const g = glassOf(id, P.R[base(id)], W, H, u, v, calm ? 0 : t);
            return { l: g.l, g: g.g, t: calm ? 0 : t * 0.8 };
          },
          e = x => {
            x = clamp(x);
            return x * x * (3 - 2 * x);
          },
          out = x => 1 - Math.pow(1 - clamp(x), 2.2);
        let A = of(ST.cur || ST.want),
          B = null,
          o = { foot: [P.f0, P.f1, 'white'], bow: W * 0.01, calm: P.calm, soft: 0.62, flare: 0.3 };
        if (ST.form < 1) {
          B = A;
          A = { ...A, m: 0 };
          o.k = e(ST.form);
          o.at = P.mid(ST.cur || ST.want);
          o.flare = 0;
        } else if (ST.nxt) {
          B = of(ST.nxt);
          o.k = lerp(e(ST.k), ST.k, 0.4);
          o.at = P.mid(ST.nxt);
        }
        if (ST.flash > 0) {
          const q = P.R.camera;
          o.flash = [
            q.x + q.w * 0.823,
            q.y + q.h * 0.178,
            0.16 + 1.5 * out(1 - ST.flash),
            Math.pow(ST.flash, 1.6) * 1.15
          ];
        }
        V.glass(s, A, B, o);
        if (ST.tick) ST.tick(dt, mv);
        if (c) c._fps = mv ? 60 : 30;
      }
    });

    /* the basket: the same sun behind thirteen strips, and it comes out of the night in which the words stand */
    V.piece('site.cart', {
      fluid: true,
      w: 1360,
      h: 714,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          n = W < 720,
          u = calm ? 0 : 0.02 * sin(t * 0.4),
          l = hill((n ? 0.56 : 0.8) + u, 0.78, n ? 0.52 : 0.4, 0.96, { s: 0.46, b: 0.6, k: 0.34 }),
          size = W / (n ? 9 : 19);
        if (!V.glass) {
          s.ground(K);
          return;
        }
        V.glass(s, { l, t: t * 0.8, g: { k: 1, n: 13, push: H * 0.26, shade: 0.12, size, c0: 9 } }, null, {
          top: [0, H * (n ? 0.22 : 0.2), 'black'],
          foot: [H * (n ? 0.74 : 0.84), H * 1.01, 'black'],
          bow: W * 0.01,
          side: n ? null : [W * 0.46, W * 0.76]
        });
        if (V.onto) V.onto._fps = 30;
      }
    });

    /* what is in the basket is said in the head of the page, and on a phone at its foot */
    let tell = () => {};

    PAGE.shop = () => {
      const { eur, wallets, field, check, mountIn } = V.desk,
        sec = $('.shelf1'),
        hold = $('.hold1', sec),
        row = $('.row1', sec),
        says = $('.says2', sec),
        light = $('canvas', sec),
        sm = () => narrow.matches,
        plain = s => s.replace(/­/g, '');
      sec._tint = () => sec._t9 || '#ffffff';
      let at = '',
        d = 'dance',
        shelf = true,
        end = false,
        deal = () => {},
        T3 = null;
      const lamp = id => (id === 'poster' ? 'poster:' + d : id);
      const L = ROW.map(goods),
        things = new Map();
      {
        const want = (slug.match(/^(?:bag|poster)-(.+)$/) || [])[1];
        if (IDS.includes(want)) d = want;
      }

      /* ---- the shelf and the words ---- */
      /* up to fourteen things stand in one row, more in two. Only a few stand together in the middle. On a phone there are always two rows */
      const cols = L.length > 14 ? Math.ceil(L.length / 2) : L.length;
      row.classList.toggle('two9', L.length > 14);
      row.style.setProperty('--cols', cols);
      if (cols < 8) row.style.setProperty('--one', '11%');
      if (L.length > 12) row.style.setProperty('--six', Math.floor(1e4 / Math.ceil(L.length / 2)) / 100 + '%');
      row.innerHTML = L.map(
        (q, i) =>
          `<button type="button" class="it" data-id="${q.id}" aria-pressed="false" aria-label="${esc(plain(two(q.name)))}${q.price ? ', ' + eur(q.price) : ''}" style="--n:${i}"><span class="pc9" style="--a:${PIC[q.id][0]};--t:${TALL[q.id]}"><img src="${pic(q.id, d, 1)}" alt=""></span><span class="nm9"><b>${T(q.name)}</b></span></button>`
      ).join('');
      const buy = q =>
        q.gift
          ? `<a class="btn" href="${HERE}${two('', 'de/')}#news">${two('Sign up', 'Anmelden')}</a>`
          : `<span class="eu">${eur(q.price)}</span>${num(q.id, q.of ? d : '')}`;
      says.innerHTML = L.map(
        q =>
          `<article class="say2" data-id="${q.id}" aria-hidden="true"><h2>${esc(plain(two(q.name)))}</h2><p class="tx2">${T(q.text)}${q.gift ? ' ' + two('You get it when you sign up.', 'Sie bekommen sie, wenn Sie sich anmelden.') : ''}</p>${q.of ? `<div class="dr"><p class="dn"></p><div class="pick13" role="group" aria-label="${two('Choose a drawing', 'Wählen Sie eine Zeichnung')}">${IDS.map(k => `<button type="button" data-d="${k}" aria-pressed="false" aria-label="${T(F.disciplines[k].name)}" title="${T(F.disciplines[k].name)}">${sign(k)}</button>`).join('')}</div></div>` : ''}<div class="buy2">${buy(q)}<button type="button" class="link tn9${q.id === 'cards' ? ' tk9' : ''}">${q.id === 'cards' ? two('Take one out', 'Eine herausnehmen') : two('Turn it around', 'Umdrehen')}</button></div>${q.gift ? '' : `<p class="ex2">${two('Example price, nothing is charged.', 'Beispielpreis, nichts wird abgebucht.')}</p>`}</article>`
      ).join('');
      const cap2 = document.createElement('p');
      cap2.className = 'cap2';
      cap2.setAttribute('aria-hidden', 'true');
      row.before(cap2);
      const cap = () => {
        const q = goods(at);
        cap2.innerHTML = `<b>${esc(plain(two(q.name)))}${q.of ? ` <i>${kind(d)}</i>` : ''}</b>${q.price ? `<span>${eur(q.price)}</span>` : ''}`;
        deal();
      };
      const it = id => $(`.it[data-id="${id}"]`, row),
        art = id => $(`.say2[data-id="${id}"]`, says);
      const mark = () => {
        for (const a of $$('.say2', says)) {
          if (!$('.dr', a)) continue;
          $('.dn', a).textContent = kind(d);
          $$('.pick13 button', a).forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d));
        }
      };

      /* ---- measures: where each thing stands when it is large ---- */
      const plan = () => {
        const W = sec.clientWidth,
          s = sm(),
          m = X.mar(W),
          H = light.clientHeight,
          a = sec.getBoundingClientRect(),
          r = (s ? cap2 : row).getBoundingClientRect(),
          top = r.top - a.top,
          box = s
            ? [m * 0.55, X.HEAD() + 8, W - m * 0.55, top - 14]
            : [W * 0.432, X.HEAD() + 18, W - m * 0.8, top - clamp(H * 0.026, 12, 30)],
          R = {},
          bw = box[2] - box[0],
          bh = box[3] - box[1];
        for (const id of ROW) {
          const [as, x0, y0, x1, y1] = PIC[id],
            sw = (x1 - x0) * as,
            sh = y1 - y0;
          if (id === 'bag') {
            const h = s
                ? Math.min((W * 0.8) / sw, ((top - X.HEAD() - 4) / y1) * 1.72)
                : Math.min(((top - X.HEAD() - 6) / y1) * 1.5, (bw / sw) * 0.66),
              w = h * as,
              cx = s ? W * 0.5 : (box[0] + box[2]) / 2;
            /* its body fills the stage, and of the straps one sees the end */ R[id] = {
              x: cx - (w * (x0 + x1)) / 2,
              y: top - (s ? 4 : 6) - h * y1,
              w,
              h
            };
            continue;
          }
          const z =
              { cards: s ? 0.97 : 1, poster: 0.98, camera: 0.94, books: 0.98, tape: 0.96, disc: 0.97, stamps: 0.98 }[
                id
              ] || 1,
            h = Math.min(bh / sh, bw / sw) * z,
            w = h * as;
          R[id] = {
            x: (box[0] + box[2]) / 2 - (w * (x0 + x1)) / 2,
            y: (box[1] + box[3]) / 2 - (h * (y0 + y1)) / 2,
            w,
            h
          };
        }
        {
          const h = Math.min(bh * (s ? 0.9 : 0.97), (bw * 0.8) / 0.70946),
            w = h * 0.70946;
          R.card = { x: (box[0] + box[2]) / 2 - w / 2, y: (box[1] + box[3]) / 2 - h / 2 - (s ? 0 : bh * 0.004), w, h };
        }
        const q = PIC,
          lb = $('.nm9', row).offsetHeight;
        ST.P = {
          W,
          H,
          s,
          R,
          top,
          f0: s ? H - 178 : top - H * 0.03,
          f1: s ? H - 6 : H * 0.985,
          calm: s ? [-2, -1, (top + 34) / H, (top + 96) / H] : [0.33, 0.48, 2, 3],
          mid: id => {
            id = base(id);
            const e = R[id],
              p = q[id];
            return [e.x + (e.w * (p[1] + p[3])) / 2, e.y + (e.h * (p[2] + p[4])) / 2];
          }
        };
        /* the names are as large as their column allows */
        const cs = getComputedStyle(says),
          cw = says.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
          big = s ? Math.min(46, W * 0.118) : clamp(Math.min(H * 0.165, W * 0.082), 54, 140);
        for (const e of $$('.say2', says)) {
          const h = $('h2', e),
            w = X.measure(X.UP(h.textContent)).w,
            room = s && $('.eu', e) ? cw - 74 : cw;
          h.style.fontSize = Math.min(big, (room - 2) / w).toFixed(1) + 'px';
        }
        for (const [id, e] of things) seat(e, id);
        for (const c of cards) {
          seat(c.e, 'card');
          air();
        }
        tall();
        light._fps = 60;
        T3?.fit();
        if (at) tint9();
      };
      /* the colour of a light at its upper edge: worked out once for every thing, when the page has time for it */
      const TOP9 = new Map(),
        top9 = id => {
          const P = ST.P,
            k = `${id}|${P.W}|${Math.round(P.H / 24)}`;
          let c = TOP9.get(k);
          if (c) return c;
          const g = glassOf(id, P.R[base(id)], P.W, P.H, 0, 0, 0).l,
            f = g.f(0),
            n = [0, 0, 0],
            U = [0.06, 0.3, 0.5, 0.7, 0.94];
          for (const u of U)
            for (const y of [3, 40]) {
              const x = V.sample(g.r, clamp(f(u, y / P.H, P.W / P.H)));
              [1, 3, 5].forEach((i, j) => {
                n[j] += parseInt(x.slice(i, i + 2), 16);
              });
            }
          TOP9.set(
            k,
            (c =
              '#' +
              n
                .map(v =>
                  Math.round(v / U.length / 2)
                    .toString(16)
                    .padStart(2, '0')
                )
                .join(''))
          );
          return c;
        };
      const tint9 = () => {
        if (!ST.P) return;
        const c = top9(ST.want);
        if (sec._t9 === c) return;
        sec._t9 = c;
        X.strip(sec, c, 0.6, 0.25);
        X.under();
      };
      {
        const L9 = [...ROW.filter(id => id !== 'poster'), ...(ROW.includes('poster') ? IDS.map(k => 'poster:' + k) : [])],
          one = () => {
            const id = L9.shift();
            if (!id) return;
            if (ST.P && !V.rolls()) top9(id);
            else L9.push(id);
            setTimeout(() => (requestIdleCallback || setTimeout)(one), 90);
          };
        setTimeout(one, 2600);
      }
      /* on a phone the page below follows the words: a short text leaves no hole */
      const tall = () => {
        const e = $('.say2.on', says);
        says.style.height =
          sm() && e ? Math.ceil(e.offsetHeight + parseFloat(getComputedStyle(says).paddingTop)) + 'px' : '';
      };
      const seat = (e, id) => {
        const r = ST.P.R[id];
        Object.assign(e.style, {
          left: r.x.toFixed(1) + 'px',
          top: r.y.toFixed(1) + 'px',
          width: r.w.toFixed(1) + 'px',
          height: r.h.toFixed(1) + 'px'
        });
      };
      const from = id => {
        const b = $('.pc9', it(id)).getBoundingClientRect(),
          a = sec.getBoundingClientRect(),
          r = ST.P.R[id];
        return { x: b.left - a.left - r.x, y: b.top - a.top - r.y, k: b.width / r.w };
      };

      /* ---- a thing comes up from the shelf, or goes back to its place. Both can be stopped halfway and turn round ---- */
      const face = (e, id) => {
        const q = goods(id),
          v = q.of ? d : '',
          sw = $('.sw', e),
          draw = id === 'poster' ? cv('poster.' + d, null, 'hi') : id === 'cards' ? cv('cards36', null, 'hi') : '';
        sw.innerHTML = `<img class="lo" src="${pic(id, v, 1)}" alt="">${draw || `<img class="hi" src="${pic(id, v)}" alt="">`}`;
        if (T3?.id === id && T3.T.e === e) sw.append(V.solid.cv);
        const hi = $('.hi', sw),
          ok = () => {
            hi.classList.add('ok');
            if (id === 'cards') setTimeout(() => $('.lo', sw)?.classList.add('off'), calm ? 0 : 300);
          };
        if (draw) {
          mountIn(sw);
          if (id === 'cards') {
            V.fanScene(hi);
            hi._o.hand.p = 17;
          }
          setTimeout(ok, calm ? 0 : 420);
        } else (hi.decode ? hi.decode() : Promise.resolve()).then(ok, ok);
      };
      const make = id => {
        let e = things.get(id);
        if (e) return e;
        e = document.createElement('div');
        e.className = 'thing9 b-' + id;
        e.innerHTML = '<div class="ry"><div class="sw"></div></div>';
        seat(e, id);
        hold.append(e);
        things.set(id, e);
        face(e, id);
        return e;
      };
      const stand = q => {
        const m = getComputedStyle(q).transform;
        return m === 'none' ? 'matrix(1,0,0,1,0,0)' : m;
      };
      const go = (id, up) => {
        const e = things.get(id),
          y = $('.ry', e),
          f = from(id),
          was = e._go,
          x1 = `matrix(1,0,0,1,${f.x},0)`,
          y1 = `matrix(${f.k},0,0,${f.k},0,${f.y})`,
          I = 'matrix(1,0,0,1,0,0)',
          x0 = was ? stand(e) : up ? x1 : I,
          y0 = was ? stand(y) : up ? y1 : I;
        if (was) was.forEach(a => a.cancel());
        e.classList.toggle('home9', !up);
        const ms = up ? 780 : 520,
          A = e.animate([{ transform: x0 }, { transform: up ? I : x1 }], {
            duration: ms,
            easing: up ? 'cubic-bezier(.32,.0,.12,1)' : 'cubic-bezier(.5,.0,.3,1)',
            fill: 'both'
          }),
          B = y.animate([{ transform: y0 }, { transform: up ? I : y1 }], {
            duration: ms,
            easing: up ? 'cubic-bezier(.32,.72,0,1)' : 'cubic-bezier(.45,.0,.25,1)',
            fill: 'both'
          });
        e._go = [A, B];
        A.finished.then(
          () => {
            if (e._go?.[0] !== A) return;
            if (up) {
              A.cancel();
              B.cancel();
              e._go = null;
              if (id === at) T3?.take(goods(id).img ? '' : id, e);
            } else {
              if (T3?.T.e === e) T3.free();
              if (id === 'cards') [...cards].forEach(drop);
              e.remove();
              things.delete(id);
              it(id).classList.remove('away9');
            }
          },
          () => {}
        );
      };
      const swing = (e, big) => {
        if (calm) return;
        const s = $('.sw', e);
        s.animate(
          big
            ? [
                { transform: 'rotate(-3deg)' },
                { transform: 'rotate(1.9deg)', offset: 0.34, easing: 'ease-in-out' },
                { transform: 'rotate(-1.05deg)', offset: 0.6, easing: 'ease-in-out' },
                { transform: 'rotate(.45deg)', offset: 0.82, easing: 'ease-in-out' },
                { transform: 'none' }
              ]
            : [{ transform: 'rotate(-7deg)' }, { transform: 'none' }],
          big
            ? { duration: 1500, delay: 260, easing: 'ease-out', fill: 'backwards' }
            : { duration: 900, easing: 'cubic-bezier(.32,.72,0,1)' }
        );
      };
      const choose = (id, first) => {
        if (id === at || !goods(id)) return;
        const old = at;
        at = id;
        ST.want = lamp(id);
        tint9();
        sec.classList.toggle('hung9', id === 'bag');
        if (first) ST.cur = ST.want;
        cap();
        light._fps = 60;
        again(light);
        $$('.it', row).forEach(b => {
          const on = b.dataset.id === id;
          b.setAttribute('aria-pressed', on);
          if (on) b.classList.add('away9');
        });
        $$('.say2', says).forEach(a => {
          const on = a.dataset.id === id;
          a.classList.toggle('on', on);
          a.setAttribute('aria-hidden', !on);
          a.inert = !on;
        });
        tall();
        if (old === 'cards') {
          if (calm) [...cards].forEach(drop);
          else lower(true);
        }
        if (old) {
          if (T3?.id === old) calm ? T3.free() : T3.leave();
          if (calm) {
            things.get(old)?.remove();
            things.delete(old);
            it(old).classList.remove('away9');
          } else go(old, false);
        }
        const e = make(id);
        /* somebody has pressed this very thing on another page: it stands in its place at once, and nothing moves a second time */
        ST.sent = first && location.hash.length > 1 ? id : '';
        /* an own picture stays flat: there is no shape for it */
        if (calm) T3?.take(goods(id).img ? '' : id, e);
        else if (!ST.sent) {
          go(id, true);
          swing(e, id === 'bag');
        }
        if (id === 'camera' && !calm && !first) {
          clearTimeout(ST.fl);
          ST.fl = setTimeout(() => {
            const e = things.get('camera');
            if (at !== 'camera' || !e) return;
            ST.flash = 1;
            light._fps = 60;
            const f = document.createElement('i');
            f.className = 'fl2';
            $('.sw', e).append(f);
            f.animate(
              [
                { transform: 'scale(.04)', opacity: 0 },
                { transform: 'scale(.22)', opacity: 1, offset: 0.1 },
                { transform: 'scale(.72)', opacity: 0.9, offset: 0.3 },
                { transform: 'scale(1)', opacity: 0 }
              ],
              { duration: 760, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'both' }
            ).finished.then(
              () => f.remove(),
              () => f.remove()
            );
          }, 640);
        }
        if (!first)
          try {
            history.replaceState(history.state, '', location.pathname + (goods(id).of ? `?${id}-${d}` : `#${id}`));
          } catch (e1) {}
      };
      /* another drawing: the old bag is drawn up and the new one comes down; a new poster is rolled out over the old one. The sun goes on behind the strips */
      const paint = k => {
        if (k === d) return;
        d = k;
        SP.td = IDS.indexOf(d);
        if (at === 'poster') {
          ST.want = lamp(at);
          tint9();
        }
        light._fps = 60;
        mark();
        cap();
        for (const id of ['bag', 'poster'].filter(id => ROW.includes(id))) {
          $('.pc9 img', it(id)).src = pic(id, d, 1);
          $('.num', art(id)).outerHTML = num(id, d);
          const e = things.get(id);
          if (!e) continue;
          const s = $('.sw', e);
          if (calm || id !== at) {
            face(e, id);
            if (id === at && T3?.id === id) T3.change(() => {});
            continue;
          }
          if (T3?.id === id && T3.T.th) {
            T3.change(() => face(e, id));
            continue;
          }
          const n = s.cloneNode(false);
          s.after(n);
          s.className = 'old9';
          face(e, id);
          if (id === 'bag') {
            s.animate([{ transform: stand(s) }, { transform: 'translateY(-108%)' }], {
              duration: 300,
              easing: 'cubic-bezier(.5,0,.9,.5)',
              fill: 'forwards'
            }).finished.then(() => s.remove());
            n.animate(
              [
                { transform: 'translateY(-106%) rotate(-2deg)' },
                { transform: 'translateY(0) rotate(1.7deg)', offset: 0.5, easing: 'ease-in-out' },
                { transform: 'rotate(-.9deg)', offset: 0.72, easing: 'ease-in-out' },
                { transform: 'rotate(.35deg)', offset: 0.88, easing: 'ease-in-out' },
                { transform: 'none' }
              ],
              { duration: 1150, delay: 150, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' }
            );
          } else
            n.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], {
              duration: 620,
              easing: 'cubic-bezier(.3,.0,.1,1)',
              fill: 'backwards'
            }).finished.then(() => s.remove());
        }
        try {
          if (goods(at)?.of) history.replaceState(history.state, '', `${location.pathname}?${at}-${d}`);
        } catch (e1) {}
      };

      /* ---- the postcards: a press takes one out of the fan. It slides out from under its neighbours, comes large, can be turned like the other things, and goes back to its own place ----
     u: 0 in the fan, 1 large. The way is a spring, so it can be stopped and turned round at any moment */
      const cards = new Set();
      let CD = null,
        air1 = 0,
        last = 0;
      const CARD = V.pieces.card36,
        fan = () => things.get('cards') && $('.hi', things.get('cards')),
        hand = () => fan()?._o?.hand,
        io3 = q => {
          q = clamp(q);
          return q * q * (3 - 2 * q);
        },
        sg = (x, a, b) => clamp((x - a) / (b - a));
      const ready9 = new Map(),
        prep = j => {
          const r = ST.P?.R.card;
          if (!r) return null;
          const w = Math.round(r.w * Math.min(2, devicePixelRatio || 1)),
            k = j + ':' + w;
          let c = ready9.get(k);
          if (c && !c.isConnected) {
            ready9.delete(k);
            ready9.set(k, c);
            return c;
          }
          c = document.createElement('canvas');
          c.width = w;
          c.height = Math.round((w * 1480) / 1050);
          const was = V.onto;
          V.onto = null;
          try {
            V.render(c, CARD, 0, { i: j, seed: 5 + j });
          } finally {
            V.onto = was;
          }
          c.className = 'hi ok';
          ready9.set(k, c);
          if (ready9.size > (V.mem.phone ? 3 : 5)) {
            const k0 = ready9.keys().next().value,
              q = ready9.get(k0);
            ready9.delete(k0);
            if (!q.isConnected && q !== c) V.mem.dropSoon([q]);
          }
          return c;
        };
      const pose = c => {
        const f = fan(),
          H = hand(),
          r = ST.P.R.card,
          G = { x: r.x + r.w / 2, y: r.y + r.h / 2, a: 0, k: r.w / 1050 };
        if (!H?.MT || !f) return { ...G, G };
        const b = f.getBoundingClientRect(),
          o = hold.getBoundingClientRect(),
          q = b.width / 1600,
          M = H.MT[c.j],
          sf = Math.hypot(M[0], M[1]) * q,
          a = Math.atan2(M[1], M[0]),
          X = p => [b.left - o.left + p[0] * q, b.top - o.top + p[1] * q],
          P = (M2, x, y) => X([M2[0] * x + M2[2] * y + M2[4], M2[1] * x + M2[3] * y + M2[5]]),
          F = P(M, 525, 740),
          u = clamp(c.u),
          up = 0.62 * 1480 * sf,
          C = [F[0] + Math.sin(a) * up, F[1] - Math.cos(a) * up],
          v = 1 - u,
          n = (H.J || []).find(i => i > c.j);
        const z = {
          x: v * v * F[0] + 2 * u * v * C[0] + u * u * G.x,
          y: v * v * F[1] + 2 * u * v * C[1] + u * u * G.y,
          a: a * (1 - io3(sg(u, 0.1, 0.82))),
          k: Math.exp(Math.log(sf) + (Math.log(G.k) - Math.log(sf)) * io3(sg(u, 0.05, 1))),
          G
        };
        if (n !== undefined && u < 0.42) {
          const N = H.MT[n];
          z.n = [P(N, 0, 0), P(N, 1050, 0), P(N, 0, 1480)];
        }
        return z;
      };
      const lay = c => {
        const z = pose(c),
          { G } = z,
          r = ST.P.R.card,
          k = z.k / G.k,
          s = Math.sin(z.a) * k,
          q = Math.cos(z.a) * k,
          w = r.w / 2,
          h = r.h / 2;
        c.ry.style.transform =
          c.u >= 1
            ? 'none'
            : `matrix(${q.toFixed(5)},${s.toFixed(5)},${(-s).toFixed(5)},${q.toFixed(5)},${(z.x - r.x - q * w + s * h).toFixed(2)},${(z.y - r.y - s * w - q * h).toFixed(2)})`;
        /* as long as it still lies under the next card, only the part that can be seen is shown */
        let clip = '';
        if (z.n) {
          const slip = io3(sg(c.u, 0.14, 0.42)) * 1150,
            D = z.k * z.k,
            L = ([x, y]) => {
              const X = x - z.x,
                Y = y - z.y,
                C = Math.cos(z.a) * z.k,
                S = Math.sin(z.a) * z.k;
              return [(C * X + S * Y) / D + 525 + slip, (C * Y - S * X) / D + 740];
            },
            [A, B, E] = z.n.map(L),
            ed = 1050,
            yr = clamp(A[1] + ((B[1] - A[1]) * (ed - A[0])) / (B[0] - A[0] || 1), 0, 1480),
            xf = A[0] + ((E[0] - A[0]) * (1480 - A[1])) / (E[1] - A[1] || 1),
            pt = (x, y) => `${(x / 10.5).toFixed(2)}% ${(y / 14.8).toFixed(2)}%`;
          if (A[0] < ed) {
            const xt = A[1] < 0 ? A[0] + ((E[0] - A[0]) * (0 - A[1])) / (E[1] - A[1] || 1) : 0;
            clip =
              A[1] >= 1480
                ? ''
                : A[1] < 0
                  ? `polygon(0% 0%,${pt(Math.min(ed, xt), 0)},${pt(Math.min(ed, xt), 0)},${pt(Math.min(ed, xt), 0)},${pt(Math.min(ed, xf), 1480)},0% 100%)`
                  : `polygon(0% 0%,100% 0%,${pt(ed, yr)},${pt(A[0], A[1])},${pt(Math.min(ed, xf), 1480)},0% 100%)`;
          }
        }
        c.sw.style.clipPath = clip;
        c.e.classList.toggle('aloft', c.u > 0.42);
      };
      const fly9 = now => {
        air1 = 0;
        const dt = clamp((now - last) / 1000, 0.001, 0.12),
          f = fan(),
          H = hand();
        last = now;
        let on = false;
        for (const c of [...cards]) {
          const K = c.fast ? 210 : c.to ? 62 : 74,
            n = Math.ceil(dt / 0.006),
            h = dt / n;
          for (let i = 0; i < n; i++) {
            c.v += ((c.to - c.u) * K - c.v * 2 * Math.sqrt(K)) * h;
            c.u += c.v * h;
          }
          if (H?.out?.has(c.j)) H.out.set(c.j, clamp(1 - io3(sg(c.u, 0.3, 0.78))));
          /* the fan closes behind the card, not over it */ if (H && c === CD && !c.shut && c.u > 0.3) {
            c.shut = true;
            H.am1 = 0;
          }
          const there = Math.abs(c.u - c.to) < 0.0015 && Math.abs(c.v) < 0.02;
          if (there) {
            c.u = c.to;
            c.v = 0;
          }
          lay(c);
          if (!there) on = true;
          else if (c.to) {
            if (!c.sat) {
              c.sat = true;
              if (c === CD && at === 'cards') T3?.take('card', c.e);
            }
          } else home1(c);
        }
        if (f) f._fps = 60;
        if (on) air();
        else if (f)
          setTimeout(() => {
            if (!air1) f._fps = 30;
          }, 700);
      };
      const air = () => {
        if (!air1) {
          last = performance.now();
          air1 = requestAnimationFrame(fly9);
        }
      };
      /* it lies in its place again: the fan draws it, and one picture later the large one is taken away */
      const home1 = c => {
        if (c.gone) return;
        c.gone = true;
        if (T3?.T.e === c.e) T3.free();
        const H = hand();
        H?.out?.delete(c.j);
        const n0 = performance.now(),
          wait = () => {
            const q = hand();
            if (!cards.has(c)) return;
            if (c.to) {
              c.gone = false;
              return;
            }
            if (!q || (q.J?.includes(c.j) && performance.now() - n0 > 40) || performance.now() - n0 > 500) {
              c.e.remove();
              cards.delete(c);
            } else requestAnimationFrame(wait);
          };
        requestAnimationFrame(wait);
      };
      const drop = c => {
        if (T3?.T.e === c.e) T3.free();
        hand()?.out?.delete(c.j);
        c.e.remove();
        cards.delete(c);
        if (CD === c) {
          CD = null;
          word9();
        }
      };
      const word9 = () => {
        const b = $('.tk9', says);
        if (b) b.textContent = CD ? two('Turn it around', 'Umdrehen') : two('Take one out', 'Eine herausnehmen');
        try {
          if (at === 'cards')
            history.replaceState(history.state, '', `${location.pathname}#cards${CD ? '-' + CD.j : ''}`);
        } catch (e1) {}
      };
      const lift = j => {
        const f = fan(),
          H = hand();
        if (at !== 'cards' || !H?.MT || !f || CD?.j === j) return;
        if (CD) lower();
        let c = [...cards].find(q => q.j === j);
        if (c) {
          c.to = 1;
          c.gone = c.sat = c.fast = c.shut = false;
          H.out.set(j, H.out.get(j) ?? 1);
        } else {
          const e = document.createElement('div');
          e.className = 'thing9 b-card';
          e.dataset.i = j;
          e.innerHTML = '<div class="ry"><div class="sw"></div></div>';
          c = { j, e, ry: e.firstChild, sw: e.firstChild.firstChild, u: 0, v: 0, to: 1 };
          const p = prep(j);
          if (!p) return;
          c.sw.append(p);
          seat(e, 'card');
          if (calm) c.u = 1;
          cards.add(c);
          lay(c);
          hold.append(e);
          H.out ||= new Map();
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (cards.has(c) && !c.gone) H.out.set(j, calm ? 0 : 1);
              if (calm) again(f);
            })
          );
        }
        CD = c;
        H.to = j;
        H.am ??= 1;
        H.am1 ??= 1;
        if (calm) {
          H.am = H.am1 = 0;
          c.sat = true;
          T3?.take('card', c.e);
        }
        f._fps = 60;
        air();
        word9();
      };
      const lower = quick => {
        const c = CD;
        if (!c) return;
        CD = null;
        c.to = 0;
        c.sat = false;
        c.fast = !!quick;
        const H = hand();
        if (H) {
          H.to = c.j;
          H.am1 = 1;
          H.on = true;
        }
        if (calm) {
          if (H) {
            H.p = c.j;
            H.am = 1;
          }
          drop(c);
          if (fan()) again(fan());
        } else {
          if (T3?.T.e === c.e) T3.leave();
          air();
        }
        word9();
      };
      const hit9 = e => {
        const c = fan(),
          H = hand();
        if (!c || !H?.MT) return -1;
        const r = c.getBoundingClientRect();
        /* a card on its way back can be caught */ return V.cardAt(
          {
            MT: H.MT,
            J: [...H.J, ...[...cards].filter(q => !q.to && !H.J.includes(q.j)).map(q => q.j)].sort((x, y) => x - y)
          },
          ((e.clientX - r.left) / r.width) * 1600,
          ((e.clientY - r.top) / r.height) * 720
        );
      };
      sec.addEventListener('click', e => {
        if (at !== 'cards' || e.target.closest('.b-card,button,a,input,.row1')) return;
        const j = e.target.closest('.b-cards') ? hit9(e) : -1;
        if (j >= 0) lift(j);
        else lower();
      });
      addEventListener('keydown', e => {
        if (e.key === 'Escape' && CD && !$('dialog[open]')) lower();
      });
      /* the card that stands open is made ready, large, as soon as the hand rests on it */
      {
        let w = 0,
          j0 = -1;
        hold.addEventListener('pointermove', e => {
          if (at !== 'cards' || !e.target.closest('.b-cards')) return;
          const j = Math.round(hand()?.to ?? -1);
          if (j === j0) return;
          j0 = j;
          clearTimeout(w);
          if (j >= 0)
            w = setTimeout(() => {
              if (at === 'cards' && !air1 && !V.rolls()) prep(j);
            }, 110);
        });
      }

      /* ---- pointing, pressing, the arrow keys, and a finger that wipes to the next one ---- */
      row.addEventListener('click', e => {
        const b = e.target.closest('.it');
        if (b) choose(b.dataset.id);
      });
      row.addEventListener('pointerover', e => {
        const b = e.target.closest('.it');
        if (b && !b._pre) {
          b._pre = 1;
          const q = goods(b.dataset.id);
          if (!['poster', 'cards'].includes(q.id)) {
            const i = new Image();
            i.src = pic(q.id, d);
            if (i.decode) i.decode().catch(() => {});
          }
        }
      });
      const step = (k, foc) => {
        const i = (ROW.indexOf(at) + k + ROW.length) % ROW.length;
        choose(ROW[i]);
        if (foc) it(ROW[i]).focus({ preventScroll: true });
      };
      row.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) {
          e.preventDefault();
          step(k, true);
        }
      });
      says.addEventListener('click', e => {
        const b = e.target.closest('.pick13 button');
        if (b) paint(b.dataset.d);
      });
      {
        let w = 0;
        says.addEventListener('pointerover', e => {
          const b = e.target.closest('.pick13 button');
          clearTimeout(w);
          if (b && e.pointerType === 'mouse' && !sm()) w = setTimeout(() => paint(b.dataset.d), 90);
        });
        says.addEventListener('pointerleave', () => clearTimeout(w));
        says.addEventListener('focusin', e => {
          const b = e.target.closest('.pick13 button');
          if (b && b.matches(':focus-visible')) paint(b.dataset.d);
        });
      }
      {
        let x0 = 0,
          y0 = 0,
          on = false;
        sec.addEventListener(
          'touchstart',
          e => {
            const t = e.touches[0];
            on =
              e.touches.length === 1 &&
              !e.target.closest('.thing9.can3') &&
              t.clientY - sec.getBoundingClientRect().top < row.offsetTop &&
              !(at === 'cards' && e.target.closest('.b-cards'));
            x0 = t.clientX;
            y0 = t.clientY;
          },
          { passive: true }
        );
        sec.addEventListener(
          'touchend',
          e => {
            const t = e.changedTouches[0];
            if (on && Math.abs(t.clientX - x0) > 44 && Math.abs(t.clientX - x0) > 1.6 * Math.abs(t.clientY - y0))
              step(t.clientX < x0 ? 1 : -1);
            on = false;
          },
          { passive: true }
        );
      }
      /* the sun goes with the pointer, and what hangs or lies in front of it moves a little the other way */
      sec.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || calm || V.rolls()) return;
        const a = sec.getBoundingClientRect();
        SP.tx = clamp(((e.clientX - a.left) / a.width) * 2 - 1, -1, 1);
        SP.ty = clamp(((e.clientY - a.top) / a.height) * 2 - 1, -1, 1);
        if (light._fps < 60) {
          light._fps = 60;
        }
        T3?.hover(SP.tx, SP.ty);
      });
      sec.addEventListener('pointerleave', () => {
        SP.tx = SP.ty = 0;
        light._fps = 60;
        T3?.hover(0, 0);
      });
      /* the things are real shapes: one takes them in the hand and turns them. That part comes when the page is quiet, and only where there is a graphics card. Without it the pictures stay */
      says.addEventListener('click', e => {
        if (!e.target.closest('.tn9')) return;
        if (at === 'cards' && !CD) {
          const H = hand();
          lift(clamp(Math.round(H?.p ?? 17), 0, 35));
        } else T3?.turn(1);
      });
      LIFE.end(() => T3?.free());
      const solid = () => {
        if (V.soft || !window.DecompressionStream) return;
        const go9 = () =>
          LIFE.after(V.solid.open(), ok => {
            if (!ok || V.soft) return;
            T3 = V.turner({
              hold,
              signal: LIFE.signal,
              kind: () => d,
              rect: id => ST.P.R[id],
              room: () => {
                const { W, s, top } = ST.P;
                const h = X.HEAD();
                return s ? [5, h + 2, W - 5, top + 2] : [W * 0.4, h + 8, W - 14, top + 6];
              },
              small: sm,
              now: () => things.get(at),
              still: () => calm,
              ready: () => sec.classList.add('can3')
            });
            V.T3 = T3;
            const e = things.get(at);
            if (e && !e._go) T3.take(at, e, ST.sent === at);
          });
        if (V.solid) return go9();
        let s = document.querySelector('script[data-solid]');
        if (!s) {
          s = document.createElement('script');
          s.dataset.solid = 1;
          s.src = V.HERE + 'js/solid.js' + V.STAMP;
          document.head.append(s);
        }
        s.addEventListener('load', () => {
          if (LIFE.on) go9();
        });
      };
      setTimeout(() => (requestIdleCallback || (f => f()))(() => V.whenCard(solid), { timeout: 1500 }), 900);
      let vx0 = 0;
      ST.tick = (dt, mv) => {
        if (calm) return;
        if (at === 'bag') {
          /* the bag is a pendulum: it swings when the pointer passes */ SP.va +=
            (-SP.a * 30 - SP.va * 2.1 - (SP.vx - vx0) * 5.2) * dt;
          SP.a += SP.va * dt;
        } else {
          SP.a = SP.va = 0;
        }
        vx0 = SP.vx;
        const e = things.get(at);
        if (e && (mv || Math.abs(SP.va) > 0.01)) {
          const y = $('.ry', e);
          if (!e._go)
            y.style.transform =
              at === 'bag'
                ? `rotate(${clamp(SP.a, -5, 5).toFixed(3)}deg)`
                : `translate3d(${(-SP.x * 9).toFixed(2)}px,${(-SP.y * 6).toFixed(2)}px,0)`;
          if (Math.abs(SP.va) > 0.01 && light._fps < 60) light._fps = 60;
        }
      };

      /* ---- into the basket: the thing itself goes there ---- */
      const goal = () => [$('.head .basket1'), $('.cart2 .who')].find(e => e && e.offsetParent !== null);
      const fly = id => {
        const src = things.get(id) && $('.sw .lo', things.get(id)),
          g = goal();
        if (calm || !src || !g || !src.animate) return;
        const a = src.getBoundingClientRect(),
          b = g.getBoundingClientRect();
        if (a.bottom < 0 || a.top > innerHeight || !a.width) return;
        const c = src.cloneNode();
        c.className = 'fly';
        c.setAttribute('aria-hidden', 'true');
        c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
        document.body.append(c);
        const k = 34 / a.height,
          x = b.left + b.width / 2 - a.left - a.width / 2,
          y = b.top + b.height / 2 - a.top - a.height / 2;
        c.animate(
          [
            { transform: 'none', opacity: 1 },
            { transform: `translate(${x * 0.35}px,${y * 0.72}px) scale(${(1 + k) * 0.42})`, opacity: 1, offset: 0.5 },
            { transform: `translate(${x}px,${y}px) scale(${k})`, opacity: 0.2 }
          ],
          { duration: 680, easing: 'cubic-bezier(.4,.1,.3,1)' }
        ).finished.then(() => {
          c.remove();
          g.animate([{ transform: 'none' }, { transform: 'scale(1.07)' }, { transform: 'none' }], {
            duration: 260,
            easing: 'ease-out'
          });
        });
      };
      const put = e => {
        const b = e.target.closest('.num button');
        if (!b) return;
        const s = b.closest('.num'),
          low = bar.contains(s),
          { id, v } = s.dataset,
          k = +b.dataset.d;
        basket.put(id, v, k);
        if (k > 0) {
          V.headBack?.();
          fly(id);
        }
        nums();
        deal();
        const n = $(low ? '.ad2 .num' : `.say2[data-id="${id}"] .num`, low ? bar : says);
        (n.querySelector(`[data-d="${k}"]:not([hidden])`) || $('[data-d="1"]', n)).focus({ preventScroll: true });
      };
      says.addEventListener('click', put);
      const nums = () =>
        $$('.say2 .num', says).forEach(s => {
          const b = document.createElement('div');
          b.innerHTML = num(s.dataset.id, s.dataset.v);
          s.replaceWith(b.firstChild);
        });

      /* ---- the basket is on every screen of this page: in the head, on a phone at the foot ---- */
      const head = $('.head'),
        hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'btn basket1';
      hb.setAttribute('aria-haspopup', 'dialog');
      head.insertBefore(hb, $('.head>.btn'));
      hb.onclick = () => openCart();
      const bar = document.createElement('div');
      bar.className = 'stick cart2';
      bar.innerHTML = `<button type="button" class="who" aria-haspopup="dialog"><b>${two('Basket', 'Warenkorb')}</b><span></span></button><div class="ad2"></div>`;
      document.body.append(bar);
      bar.addEventListener('click', e => {
        if (e.target.closest('.who,.op2')) openCart();
        else put(e);
      });
      /* on a phone the bar at the foot sells the thing that stands there. Further down on the page it opens the basket, and over the foot of the page it goes */
      deal = () => {
        const q = goods(at),
          n = basket.count();
        if (!q) return;
        const w = shelf
            ? q.gift
              ? `<a class="btn" href="${HERE}${two('', 'de/')}#news">${two('Sign up', 'Anmelden')}</a>`
              : num(q.id, q.of ? d : '')
            : `<button type="button" class="btn op2">${two('Open', 'Öffnen')}</button>`,
          a = $('.ad2', bar);
        if (a._w !== w) a.innerHTML = a._w = w;
        bar.classList.toggle('here', !end && (shelf || !!n));
      };
      new IntersectionObserver(
        q => {
          shelf = q[q.length - 1].isIntersecting;
          deal();
        },
        { rootMargin: '-50% 0px 0px' }
      ).observe(sec);
      {
        const E = new Set();
        const o = new IntersectionObserver(q => {
          for (const x of q) x.isIntersecting ? E.add(x.target) : E.delete(x.target);
          end = E.size > 0;
          deal();
        });
        $$('.end .name1,.end .in').forEach(x => o.observe(x));
      }
      tell = () => {
        const n = basket.count(),
          s = eur(basket.sum());
        hb.hidden = !n;
        hb.innerHTML = `${two('Basket', 'Warenkorb')} <b>${n}</b>`;
        $('.who span', bar).textContent = n ? `${many(n)}, ${s}` : two('Still empty', 'Noch leer');
        root.classList.toggle('has-cart', !!n);
        deal();
      };

      /* ==== the basket. Left what is in it and how it is paid, right the things themselves, together in one light ==== */
      let dlg = null;
      const openCart = back => {
        if (!dlg) {
          dlg = document.createElement('dialog');
          dlg.className = 'buy black';
          dlg.setAttribute('aria-label', two('Basket', 'Warenkorb'));
          document.body.append(dlg);
          dlg.addEventListener('click', e => {
            if (e.target === dlg) dlg.close();
          });
          dlg.addEventListener('close', () => {
            root.style.overflow = '';
            V.cover();
            $$('canvas', dlg).forEach(c => {
              V.mem.drop(c);
              c.remove();
            });
            nums();
          });
        }
        dlg.innerHTML = `<div class="bar"><h2 class="big" tabindex="-1" autofocus>${two('Basket', 'Warenkorb')}</h2><button type="button" class="shut">${two('Close', 'Schließen')}</button></div><div class="bx"></div>`;
        $('.shut', dlg).onclick = () => dlg.close();
        dlg.showModal();
        root.style.overflow = 'hidden';
        V.cover(dlg);
        till($('.bx', dlg), back);
      };
      /* how the things get to somebody: collected at one of our places (PICK), or sent (POST). Every country has its price, "*" are all that are not named */
      const WAYS = (F.ways || []).filter(w => !w.off),
        PICK = WAYS.filter(w => !w.lands),
        POST = WAYS.filter(w => w.lands),
        /* a phone from before 2020 does not know the names of the countries: then their letters stand there */
        LAND = (() => {
          try {
            return new Intl.DisplayNames([V.LANG], { type: 'region' });
          } catch (e) {
            return { of: c => (c === 'DE' ? two('Germany', 'Deutschland') : c) };
          }
        })(),
        zone = c => POST.find(w => w.lands.includes(c)) || POST.find(w => w.lands[0] === '*'),
        LANDS = [
          ...new Set([
            ...POST.flatMap(w => w.lands).filter(c => c !== '*'),
            ...(POST.some(w => w.lands[0] === '*') ? REST : [])
          ])
        ]
          .map(c => [c, LAND.of(c)])
          .sort((a, b) => (b[0] === 'DE') - (a[0] === 'DE') || a[1].localeCompare(b[1], V.LANG));
      const till = (host, back) => {
        const B = {
          step: 2,
          way: (PICK[0] || { id: 'post' }).id,
          land: LANDS[0]?.[0] || '',
          where: { street: '', zip: '', town: '' },
          who: V.desk.store.get('who', { name: '', email: '' })
        };
        host.className = 'bx box scene black cart';
        host.innerHTML = `<div class="steps"><div class="st"></div></div><div class="show"><div class="still"></div></div>${cv('site.cart', null, 'glow9')}`;
        mountIn(host);
        const st = $('.st', host),
          still = $('.still', host);
        /* articles are a preview, also when tickets are sold: the ticket shop does not know them */
        const note = `<p class="soft">${
            {
              live: two('With VAT. You pay on the page of Stripe.', 'Inkl. MwSt. Sie bezahlen auf der Seite von Stripe.'),
              test: two(
                'Test: nothing is charged. On the next page, pay with the card 4242 4242 4242 4242.',
                'Test: Es wird nichts abgebucht. Bezahlen Sie auf der nächsten Seite mit der Karte 4242 4242 4242 4242.'
              )
            }[F.pay] ||
            two(
              'Test: example prices, nothing is charged or sent. Our office sees your order as a test.',
              'Test: Beispielpreise, nichts wird abgebucht oder verschickt. Unser Büro sieht Ihre Bestellung als Test.'
            )
          }</p>`,
          post = () => B.way === 'post',
          how = () => (post() ? zone(B.land) : PICK.find(w => w.id === B.way)),
          extra = () => how()?.price || 0,
          tot = () =>
            `<p class="tt"><span>${two('Together', 'Gesamt')}${extra() ? `<small>${post() ? two(`with ${eur(extra())} postage`, `mit ${eur(extra())} Porto`) : two(`with ${eur(extra())} for collecting`, `mit ${eur(extra())} für die Abholung`)}</small>` : ''}</span><span>${eur(basket.sum() + extra())}</span></p>`;
        /* bags hang, everything else stands on the ground. A poster is a roll until it is on the wall */
        const lie = () => {
          const A = basket.all(),
            H = A.filter(x => x.id === 'bag').slice(0, 4),
            D = A.filter(x => x.id !== 'bag').slice(0, 5);
          still.className = `still h${H.length} s${D.length}`;
          still.innerHTML =
            H.map(
              (x, i) => `<img class="hg" style="--i:${i - (H.length - 1) / 2}" src="${picOf('bag', x.v)}" alt="">`
            ).join('') +
            (D.length
              ? `<div class="sd">${D.map(x => (x.id === 'poster' ? cv('site.roll', { l: HAS[x.v][0] }, 'rl') : x.id === 'cards' ? cv('cards36', null, 'cd') : x.id === 'stamps' ? cv('site.stamp', null, 'stp') : `<img class="s-${x.id}" src="${picOf(x.id)}" alt="">`)).join('')}</div>`
              : '');
          mountIn(still);
        };
        const draw = f => {
          const A = basket.all(),
            s = B.step;
          host.dataset.step = s;
          if (!A.length && s !== 5) {
            st.innerHTML = `<section class="on none1"><p class="say">${two('Your basket is empty.', 'Ihr Warenkorb ist leer.')}</p><button type="button" class="btn" data-shut>${two('Back to the shop', 'Zurück zum Shop')}</button></section>`;
            lie();
            return;
          }
          if (s === 2)
            st.innerHTML = `<section class="on"><h3 class="vh">${two('Your things', 'Ihre Auswahl')}</h3><ul class="rates cart1">${A.map(x => `<li><span class="th${x.id === 'bag' ? ' hung' : ''}">${x.id === 'poster' || x.id === 'cards' ? (x.v ? cv('site.strips', { l: [HAS[x.v][0]] }) + sign(x.v) : cv('site.strips', { l: [0, 4, 6, 9] })) : x.id === 'stamps' ? cv('site.stamp', null, 'stp') : `<img src="${picOf(x.id, x.v)}" alt="">`}</span><span class="who"><b>${T(goods(x.id).name)}</b><span><span class="ds">${[x.v ? esc(kind(x.v)) : '', x.n > 1 ? two(`${eur(goods(x.id).price)} each`, `je ${eur(goods(x.id).price)}`) : ''].filter(Boolean).join(', ')}</span><span class="ph">${[x.v ? esc(kind(x.v)) : '', eur(x.n * goods(x.id).price)].filter(Boolean).join(', ')}</span></span></span><span class="eu">${eur(x.n * goods(x.id).price)}</span>${num(x.id, x.v)}</li>`).join('')}</ul>
        <div class="way2x" role="radiogroup" aria-label="${two('Collect it or have it sent?', 'Abholen oder zuschicken?')}">${[
          ...PICK.map(w => [w.id, T(w.name)]),
          ...(POST.length ? [['post', two('Send it to me', 'Bitte zuschicken')]] : [])
        ]
          .map(
            ([k, w]) =>
              `<label><input type="radio" name="way" value="${k}"${B.way === k ? ' checked' : ''}><span>${w}</span></label>`
          )
          .join(
            ''
          )}</div><div class="way3x">${post() ? field('land', two('To which country?', 'In welches Land?'), { id: 'c', options: LANDS.map(([c, n]) => `<option value="${c}"${c === B.land ? ' selected' : ''}>${esc(n)}</option>`).join('') }) : `<p>${T(how()?.text || ['', ''])}</p>`}</div><div class="pay">${tot()}${F.pay ? `<button type="button" class="btn" data-next>${two('Continue', 'Weiter')}</button>` : wallets(`<button type="button" class="btn plain" data-next>${two('Card or PayPal', 'Karte oder PayPal')}</button>`)}${note}</div></section>`;
          if (s === 3)
            st.innerHTML = `<section class="had"><div class="hd past1"><p>${A.length > 4 ? many(basket.count()) : A.map(x => `${x.n} × ${esc(nameOf(x))}`).join('<br>')}<br>${post() ? two('Sent to: ', 'Versand nach: ') + esc(LAND.of(B.land)) : two('To collect: ', 'Abholung: ') + T(how()?.name || ['', ''])}</p><button type="button" class="link" data-back>${two('Change', 'Ändern')}</button></div></section><section class="on"><h3 class="sub" tabindex="-1">${post() ? two('Where do we send it?', 'Wohin schicken wir es?') : two('Who collects it?', 'Wer holt es ab?')}</h3><div class="fs">${field('name', 'Name', { id: 'c', auto: 'name', val: B.who.name })}${field('email', two('E-mail', 'E-Mail'), { id: 'c', type: 'email', auto: 'email', val: B.who.email })}${post() ? field('street', two('Street and number', 'Straße und Hausnummer'), { id: 'c', auto: 'street-address', max: 120, val: B.where.street }) + field('zip', two('Postcode', 'Postleitzahl'), { id: 'c', auto: 'postal-code', max: 12, half: 1, val: B.where.zip }) + field('town', two('Town', 'Ort'), { id: 'c', auto: 'address-level2', max: 60, half: 1, val: B.where.town }) : ''}</div><div class="pay">${tot()}<button type="button" class="btn" data-pay>${F.pay ? two('On to payment', 'Weiter zur Zahlung') : two('Pay', 'Bezahlen')}</button><p class="err" role="alert" hidden></p>${note}</div></section>`;
          mountIn(st);
          lie();
          if (f) {
            const e = $('.sub', st);
            if (e) e.focus({ preventScroll: true });
            dlg.scrollTo(0, 0);
          }
        };
        const order = more =>
          V.order(
            basket.all().map(x => ({ id: x.id, v: x.v, words: nameOf(x), n: { full: x.n } })),
            B.who,
            { way: B.way, ...(post() ? { land: B.land, address: B.where } : {}), ...more }
          );
        /* paid: somebody comes back from the page of Stripe and has paid */
        const done = paid => {
          B.step = 5;
          host.dataset.step = 5;
          st.innerHTML = `<section class="on fin">${cv('site.hand', { w: two('thank you', 'danke'), c: W0 })}<p class="say">${post() ? (paid ? two('We pack your things and send them to you.', 'Wir packen Ihre Bestellung und schicken sie Ihnen zu.') : two('Your things are on their way.', 'Ihre Bestellung ist unterwegs.')) : B.way === 'park' ? two('Your things wait for you at the festival.', 'Ihre Bestellung liegt auf dem Festival für Sie bereit.') : two('We get your things ready to collect.', 'Wir legen Ihre Bestellung zur Abholung bereit.')}</p>${post() || !how()?.text ? '' : `<p>${T(how().text)}</p>`}<p>${paid && F.pay === 'live' ? two('Your payment has arrived. The receipt comes by e-mail.', 'Ihre Zahlung ist angekommen. Den Beleg bekommen Sie per E-Mail.') : two('This was a test: nothing was charged, and nothing is sent.', 'Das war ein Test: Es wurde nichts abgebucht, und es wird nichts verschickt.')}</p><div class="acts"><a class="btn" href="${to('programme')}">${two('See the programme', 'Zum Programm')}</a><button type="button" class="link" data-shut>${two('Back to the shop', 'Zurück zum Shop')}</button></div></section>`;
          if (paid) lie();
          else order();
          basket.empty();
          mountIn(st);
          dlg.scrollTo(0, 0);
        };
        /* to the page of Stripe. The way is kept, so that the thank-you still knows it when one comes back */
        const toStripe = async b => {
          const e = $('.pay .err', st);
          b.classList.add('busy');
          B.busy = 1;
          e.hidden = true;
          const r = await order({ pay: 1, back: location.origin + location.pathname });
          /* one pays at Stripe and nowhere else, whatever comes back */
          if (/^https:\/\/checkout\.stripe\.com\//.test(r?.url || '')) {
            V.desk.store.set('way', { way: B.way, land: B.land });
            V.go(r.url);
            return;
          }
          B.busy = 0;
          b.classList.remove('busy');
          e.textContent = two('The payment page does not answer. Please try again in a moment.', 'Die Zahlungsseite antwortet nicht. Bitte versuchen Sie es gleich noch einmal.');
          e.hidden = false;
        };
        host.addEventListener('change', e => {
          if (e.target.name === 'way') {
            B.way = e.target.value;
            draw();
            $(`[name=way][value=${B.way}]`, st)?.focus({ preventScroll: true });
            /* on the telephone the country would stay hidden under the bar with the price */
            if (post()) $('.way3x', st).scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
          }
          if (e.target.name === 'land') {
            B.land = e.target.value;
            draw();
            $('[name=land]', st)?.focus({ preventScroll: true });
          }
        });
        host.addEventListener('keydown', e => {
          if (e.key === 'Enter' && e.target.matches('input:not([type=radio])')) {
            e.preventDefault();
            $('[data-pay]', st)?.click();
          }
        });
        host.addEventListener('click', async e => {
          const b = e.target.closest('button');
          if (!b || B.busy) return;
          const d = b.dataset;
          if (d.d) {
            const { id, v } = b.closest('.num').dataset;
            basket.put(id, v, +d.d);
            draw();
            const q = $(`.num[data-id="${id}"][data-v="${v}"] [data-d="${d.d}"]`, st);
            (q || $('.num button', st))?.focus({ preventScroll: true });
          }
          if (d.shut !== undefined) dlg.close();
          if (d.next !== undefined) {
            B.step = 3;
            draw(1);
          }
          if (d.back !== undefined) {
            B.step = 2;
            draw(1);
          }
          if (d.wallet) {
            b.classList.add('busy');
            B.busy = 1;
            await new Promise(r => setTimeout(r, calm ? 0 : 700));
            B.busy = 0;
            done();
          }
          if (d.pay !== undefined) {
            if (!check($('section.on', st))) return;
            B.who = { name: $('[name=name]', st).value.trim(), email: $('[name=email]', st).value.trim() };
            if (post())
              B.where = Object.fromEntries(['street', 'zip', 'town'].map(k => [k, $(`[name=${k}]`, st).value.trim()]));
            if (F.pay) toStripe(b);
            else done();
          }
        });
        if (back) {
          const { way, land } = V.desk.store.get('way', {});
          if (/^[\w-]+$/.test(way || '')) Object.assign(B, { way, land });
        }
        if (back === 'paid') done(true);
        else draw();
      };

      /* ---- a bag from another page comes with its drawing, a link to a thing brings the thing. Otherwise the shop begins with the bag ---- */
      let wish = -1;
      const asked = () => {
        const h = location.hash.slice(1),
          m = h.match(/^cards-(\d+)$/);
        if (m && +m[1] < 36 && ROW.includes('cards')) {
          wish = +m[1];
          const later = n => {
            if (at !== 'cards' || wish < 0 || n > 60) return;
            const e = things.get('cards');
            if (!hand()?.MT || !e || e._go || !$('.hi.ok', e)) {
              if (n > 5 && fan()?._p) again(fan());
              return setTimeout(later, 90, n + 1);
            }
            hand().to = wish;
            const j = wish;
            wish = -1;
            setTimeout(() => lift(j), calm ? 0 : 420);
          };
          setTimeout(later, 200, 0);
          return 'cards';
        }
        return ROW.includes(h) ? h : '';
      };
      SP.d = SP.td = IDS.indexOf(d);
      mark();
      tell();
      const start = () => {
        plan();
        const first = /^poster-/.test(slug) ? 'poster' : 'bag';
        if (!at) choose(asked() || (ROW.includes(first) ? first : ROW[0]), true);
        /* back from the page of Stripe: it is paid, or somebody has thought again and finds the basket as it was */
        const from = /^\?(paid|basket)=1/.exec(location.search)?.[1];
        if (from) {
          history.replaceState(null, '', location.pathname + location.hash);
          const open = () => (X.isReady() ? openCart(from) : setTimeout(open, 60));
          open();
        }
      };
      start();
      LIFE.after(V.fontsIn(), () => {
        plan();
        let w = 0,
          W = sec.clientWidth,
          H = sec.clientHeight;
        new ResizeObserver(() => {
          if (W === sec.clientWidth && Math.abs(H - sec.clientHeight) < 2) return;
          W = sec.clientWidth;
          H = sec.clientHeight;
          clearTimeout(w);
          w = setTimeout(plan, 60);
        }).observe(sec);
      });
      addEventListener('hashchange', () => {
        const h = asked();
        if (h) choose(h);
      });
      /* the large pictures are fetched when the page has come to rest, so that nothing has to wait */
      const fetchAll = () => {
        let i = 0;
        const L1 = ROW.filter(id => !['poster', 'cards', 'bag'].includes(id)),
          one = () => {
            if (i >= L1.length) return;
            const im = new Image();
            im.onload = im.onerror = () => setTimeout(one, 60);
            im.src = pic(L1[i++]);
          };
        one();
      };
      if (document.readyState === 'complete') setTimeout(fetchAll, 1200);
      else addEventListener('load', () => setTimeout(fetchAll, 1200));
      V.nextUp($('.next3'));
    };

    /* a poster that is rolled up: the light of its drawing goes round it */
    V.piece('site.roll', {
      w: 120,
      h: 760,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t, o) {
        const R = S.rect;
        V.maskClip(s, `M6 26C6 12 114 12 114 26L114 734C114 748 6 748 6 734Z`, () => {
          V.shed(s, [6, 10, 108, 740], V.LIT12[o.l].f ? V.LIT12[o.l] : V.LIT12[3], t * 0.5);
          s.flush();
          for (let i = 0; i < 18; i++) {
            const u = i / 17,
              a = 0.62 * Math.pow(Math.abs(u - 0.36) / 0.64, 1.9);
            s.flat(R(6 + i * 6, 8, 6.4, 744), K, null, null, a);
          }
        });
        s.flat('M6 26C6 12 114 12 114 26C114 40 6 40 6 26Z', '#f4f1fb');
        s.flat('M18 26C18 17 102 17 102 26C102 35 18 35 18 26Z', '#b9b2d6');
        s.flat('M30 26.5C30 20 90 20 90 26.5C90 33 30 33 30 26.5Z', '#5d5488');
        s.flat(R(6, 372, 108, 15), '#ffffff', null, null, 0.92);
        s.flush();
        if (V.onto) V.onto._fps = 2;
      }
    });
  }
);
;window.VACV&&VACV('282326',document.currentScript);
