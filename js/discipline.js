/* One discipline. Its own picture fills the window; behind it the light of the evening stands in a glass that has the form of this discipline, and goes over into the white of the page.
   There stand the people one can meet, each with their days and their tickets, and then what the shop has with this drawing. */
VAC.part(
  'discipline',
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
      HERE = V.HERE,
      SC = V.SC,
      { clamp } = V;
    const { $, $$, two, esc, T, to, now, calm, all, pname, date, PAGE, slug, hint, actOf } = X,
      { cost } = SC;
    let id = 'music';
    const H1 = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, at: 0 },
      still = () => Math.abs(H1.tx - H1.x) + Math.abs(H1.ty - H1.y) + Math.abs(H1.vx) + Math.abs(H1.vy) < 0.002;
    /* the light follows the hand like something heavy; on a phone it goes with the page */
    const swing = () => {
      const n = now();
      let d = Math.min(0.12, n - (H1.at || n));
      H1.at = n;
      for (; d > 1e-4; d -= 0.006) {
        const q = Math.min(d, 0.006);
        H1.vx += ((H1.tx - H1.x) * 22 - H1.vx * 8.8) * q;
        H1.vy += ((H1.ty - H1.y) * 22 - H1.vy * 8.8) * q;
        H1.x += H1.vx * q;
        H1.y += H1.vy * q;
      }
    };
    /* its own picture over the whole width. It stands a little higher than the middle: below, the page goes over into the dark, and there is its name.
       The tiles of the workshops are whole only in a few formats, so the nearest one is laid over the window */
    const TILES = [4, 2.25, 1, 4 / 9, 0.25],
      SHOWS = { photography: 1.6, 'fine-arts': 1.1, 'art-installations': 6.4, music: 1.5, dance: 0.9, fashion: 0.8, literature: 1.4, film: 1, theatre: 2.2, sports: 1.1, 'health-wellness': 1.4 };
    V.piece('site.own13', {
      fluid: true,
      w: 1452,
      h: 760,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          h = H * (W < H ? 0.8 : 0.84),
          T1 = (calm ? 0 : t) + (SHOWS[id] || 0),
          c = V.onto;
        s.ground('#000000');
        if (id === 'creative-workshops') {
          const r = TILES.reduce((a, b) => (Math.abs(Math.log((b * h) / W)) < Math.abs(Math.log((a * h) / W)) ? b : a)),
            w = Math.max(W, h * r),
            g = w / r;
          s.group([1, 0, 0, 1, (W - w) / 2, Math.min(0, (h - g) / 2)], () => X.figure(s, id, w, g, T1));
        } else X.figure(s, id, W, h, T1);
        if (c) c._fps = 60;
      }
    });
    /* what goes with a discipline in the shop, beside the bag and the poster with its own drawing */
    const GOES = {
      photography: ['camera', 'books'],
      'fine-arts': ['books', 'stickers'],
      'art-installations': ['tape', 'camera'],
      music: ['pins', 'stickers'],
      dance: ['scarf', 'stickers'],
      fashion: ['scarf', 'pins'],
      literature: ['books', 'pins'],
      'culinary-arts': ['books', 'pins'],
      film: ['camera', 'tape'],
      theatre: ['scarf', 'tape'],
      'creative-workshops': ['tape', 'stickers'],
      sports: ['pins', 'scarf'],
      'health-wellness': ['scarf', 'books']
    };
    const SMALL = { books: 560, camera: 560, scarf: 560, pins: 420 };
    const goods13 = d => {
      const sec = $('.shop13'),
        L = ['bag', 'poster', ...GOES[d]].map(k => F.shop.find(q => q.id === k)).filter(q => q && !q.gift && !q.off && (!q.of || q.of.includes(d)));
      if (!L.length) return sec.remove();
      const pic = q => {
        if (q.id === 'bag')
          return `<img src="${HERE}img/bag/${V.bagOf(d)}.webp" srcset="${HERE}img/bag/${V.bagOf(d)}-480.webp 480w,${HERE}img/bag/${V.bagOf(d)}.webp 720w" sizes="(max-width:860px) 34vw,300px" width="720" height="1100" alt="" loading="lazy" decoding="async">`;
        if (q.id === 'poster') return `<canvas data-piece="poster.${d}" data-still aria-hidden="true"></canvas>`;
        if (q.canvas) return `<canvas data-piece="${q.canvas}" aria-hidden="true"></canvas>`;
        const f = q.img || `img/${q.pic}`,
          n = !q.img && SMALL[q.id];
        return `<img src="${HERE}${f}"${n ? ` srcset="${HERE}${f.replace('.webp', `-${n}.webp`)} ${n}w,${HERE}${f} ${q.id === 'pins' ? 825 : 1100}w" sizes="(max-width:860px) 40vw,340px"` : ''} alt="" loading="lazy" decoding="async">`;
      };
      $('.goods13', sec).innerHTML = L.map(
        q => `<a class="g-${q.id}" href="${to('shop')}${q.of ? `?${q.id}-${d}` : `#${q.id}`}"><span class="pc">${pic(q)}</span><b>${T(q.name)}</b><i>${V.eur(q.price)}</i></a>`
      ).join('');
    };
    V.piece('site.form13', {
      fluid: true,
      w: 1452,
      h: 760,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          small = W < 720;
        if (!calm) swing();
        const T1 = calm ? 2 : t,
          f = V.FORM13[id]({
            x: W * (small ? 0.5 : 0.62),
            y: H * 0.52,
            z: (H * (small ? 0.84 : 1.02)) / 640,
            W,
            H,
            R: V.EVE,
            u: H1.x * 0.12,
            v: H1.y * 0.09,
            t: T1
          });
        V.glass(s, { l: f.l, g: f.g, t: f.turn ?? T1 * 0.8 }, null, {
          top: [0, H * 0.36, 'black'],
          foot: [H * 0.6, H - 2, 'white'],
          bow: W * 0.022
        });
        if (c) c._fps = !still() ? 60 : 30;
      }
    });
    const handOn = sec => {
      const c = $('canvas', sec);
      if (calm || !c) return;
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        const go = (x, y) => {
          if (still()) H1.at = now();
          H1.tx = x;
          H1.ty = y;
          c._fps = 60;
        };
        sec.addEventListener(
          'pointermove',
          e => {
            if (e.pointerType !== 'mouse' || V.rolls()) return;
            const r = c.getBoundingClientRect();
            go(
              clamp((e.clientX - r.left) / r.width - 0.5, -0.6, 0.6),
              clamp((e.clientY - r.top) / r.height - 0.5, -0.6, 0.6)
            );
          },
          { passive: true }
        );
        sec.addEventListener('pointerleave', () => go(0, 0));
      } else {
        let q = 0;
        addEventListener(
          'scroll',
          () => {
            if (!q)
              q = requestAnimationFrame(() => {
                q = 0;
                if (!c._vis) return;
                const r = c.getBoundingClientRect();
                if (still()) H1.at = now();
                H1.tx = clamp((r.top + r.height / 2) / innerHeight - 0.5, -0.6, 0.6);
                H1.ty = H1.tx * 0.5;
              });
          },
          { passive: true }
        );
      }
    };

    const row = x => {
      const e = x.e,
        u = to('event', e.id, x.day),
        over = X.gone(x),
        name = `${T(e.name)}, ${date(x.day)}, ${e.from}`;
      return `<li><a class="d" href="${u}"><b>${date(x.day)}</b><span>${e.from}, ${esc(pname(e.place))}</span></a><span class="eu">${cost(e)}</span>${over ? '' : e.free ? `<a class="btn" href="${u}" aria-label="${name}">${two('More', 'Mehr')}</a>` : `<a class="btn" href="${to('tickets', e.id, x.day, 'reserve')}" aria-label="Ticket: ${name}">Ticket</a>`}</li>`;
    };
    const shown = x =>
      `<li><a class="d" href="${to('exhibition', x.id)}"><b>${T(x.name)}</b><span>${T(x.hours)}</span></a></li>`;
    PAGE.discipline = () => {
      const d = (id = F.disciplines[slug] ? slug : X.IDS[0]),
        q = F.disciplines[d],
        L = all.filter(x => x.e.d === d),
        ex = F.exhibitions.filter(x => x.d === d),
        who = Object.entries(F.artists).filter(([, a]) => a.d === d),
        whose = x => actOf(x.e, x.day);
      X.head(two(q.name), two(q.lead));
      X.title(q);
      $('.told1 .lead').innerHTML = T(q.lead);
      $('.told1 .more').innerHTML = T(q.text);
      /* the DJs under Music, the films under Film: the first thing one sees after the hall */
      const LS = F.lists?.[d];
      if (LS) {
        let k = 0;
        $('.on1').insertAdjacentHTML(
          'beforeend',
          `<div class="hd3"><h2><b>${T(LS.name)}</b></h2><p class="hint">${hint()}</p></div>` +
            LS.nights
              .map(
                g =>
                  `<section class="night2"><h3>${(g.days || [g.day]).map((x, i, A) => `<i>${date(x)}${i < A.length - 1 ? ',' : ''}</i>`).join(' ')}<span>${esc(pname(g.place))}</span></h3><ol>${g.rows.map(r => `<li><span class="tm">${r.from}</span><b>${r.who ? esc(r.who) : `${T(LS.one)} ${++k}`}</b><span class="sb">${T(r.sub)}</span></li>`).join('')}</ol></section>`
              )
              .join('')
        );
      }
      /* the people, in the order in which one can meet them */
      const sec = $('.who13'),
        ul = $('.by13', sec),
        first = k => L.find(x => whose(x) === k)?.day || '9';
      who.sort((a, b) => first(a[0]).localeCompare(first(b[0])));
      $('.hint', sec).textContent = hint();
      handOn(sec);
      if (who.length) {
        ul.classList.toggle('one', who.length === 1);
        ul.style.setProperty('--n', who.length);
        ul.innerHTML = who
          .map(([k, a]) => {
            const own = L.filter(x => whose(x) === k),
              see = ex.filter(x => x.by === k);
            return `<li class="pe"><h3><a href="${to('artists', k)}">${T(a.name)}</a></h3>${a.short ? `<p class="sh">${T(a.short)}</p>` : ''}<p class="tx">${T(a.text)}</p><ul class="dt">${own.map(row).join('')}${see.map(shown).join('')}</ul></li>`;
          })
          .join('');
      } else {
        ul.remove();
        $('.hd3', sec).remove();
      }
      /* what else there is: only what does not stand with the people already */
      const rest = L.filter(x => !who.some(([k]) => k === whose(x))),
        on = $('.on13');
      if (rest.length) {
        if (who.length) $('.hint', on)?.remove();
        else $('.hint', on).textContent = hint();
        V.dayLines($('.ls', on), rest, { date: true, acts: true, paper: '#ffffff' });
      } else on.remove();
      sec.classList.toggle('bare13', !who.length);
      const box = $('.ex');
      if (ex.length)
        box.innerHTML = ex
          .map(X.show1)
          .join('')
          .replaceAll('pair black show1', 'pair pale show1')
          .replaceAll('data-paper="black"', 'data-paper="white"');
      else box.remove();
      $('.melt1 canvas').dataset.o = JSON.stringify({ ...V.SAYD[d], from: 'white', ink: '#000000' });
      $('[data-apply]').href = to('part', d, '', 'apply');
      goods13(d);
      V.signsScene($('.signs3'), d);
      /* a name is never broken: when its longest word is wider than the column, it gets a little smaller */
      const fit3 = () =>
        $$('.pe h3').forEach(e => {
          e.style.fontSize = '';
          const w = Math.max(
              ...e.textContent
                .replace(/­/g, '')
                .split(/\s+/)
                .map(q => X.measure(X.UP(q)).w)
            ),
            px = parseFloat(getComputedStyle(e).fontSize),
            max = e.clientWidth - 2;
          if (w * px > max) e.style.fontSize = (max / w).toFixed(1) + 'px';
        });
      LIFE.after(V.fontsIn(), () => {
        fit3();
        let w = innerWidth;
        addEventListener('resize', () => {
          if (innerWidth !== w) {
            w = innerWidth;
            fit3();
          }
        });
      });
    };
  }
);
;window.VACV&&VACV('282001',document.currentScript);
