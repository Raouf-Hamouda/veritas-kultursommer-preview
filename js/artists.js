/* All artists. One light stands over the names, in the glass of a discipline. Whoever points at a name sees the light take the form of what these people do;
   on a phone the light stays at the top and changes while the names go by. */
VAC.part(
  'artists',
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
      { clamp } = V;
    const { $, $$, T, to, now, calm, PAGE, slug, hint } = X;
    if (F.artists[slug]) return;
    const G = { a: 'photography', b: '', k: 1, t0: 0, at: [0.5, 1], next: null },
      H1 = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, at: 0 };
    const still = () => Math.abs(H1.tx - H1.x) + Math.abs(H1.ty - H1.y) + Math.abs(H1.vx) + Math.abs(H1.vy) < 0.002;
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
    const smooth = q => q * q * (3 - 2 * q),
      LONG = 1.15;
    let cv = null;
    /* a new form grows out of the name; one that comes while another still grows waits for its turn */
    const turn = (d, at) => {
      if (d === (G.b || G.a)) {
        G.next = null;
        return;
      }
      if (G.b) {
        G.next = [d, at];
        return;
      }
      G.b = d;
      G.at = at;
      G.t0 = now();
      if (cv) {
        cv._fps = 60;
        V.redraw(cv);
      }
    };
    V.piece('site.cast', {
      fluid: true,
      w: 1452,
      h: 700,
      dur: 3600,
      live: true,
      still: 2,
      draw(s, t) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          small = W < 720;
        if (!calm) swing();
        const T1 = calm ? 2 : t;
        let k = G.b ? (calm ? 1 : clamp((now() - G.t0) / LONG)) : 0;
        if (G.b && k >= 1) {
          G.a = G.b;
          G.b = '';
          k = 0;
          if (G.next) {
            const [d, at] = G.next;
            G.next = null;
            if (d !== G.a) {
              G.b = d;
              G.at = at;
              G.t0 = now();
            }
          }
        }
        const one = d => {
          const f = V.FORM13[d]({
            x: W * (small ? 0.5 : 0.62),
            y: H * 0.5,
            z: (H * (small ? 0.92 : 1.06)) / 640,
            W,
            H,
            R: V.EVE,
            u: H1.x * 0.12,
            v: H1.y * 0.09,
            t: T1
          });
          return { l: f.l, g: f.g, t: f.turn ?? T1 * 0.8 };
        };
        V.glass(s, one(G.a), G.b ? one(G.b) : null, {
          k: smooth(k),
          at: [W * G.at[0], H * G.at[1]],
          soft: 0.55,
          top: [0, H * (small ? 0.3 : 0.38), 'black'],
          foot: [H * (small ? 0.66 : 0.58), H - 2, 'white'],
          bow: small ? 0 : W * 0.022
        });
        if (c) c._fps = G.b || !still() ? 60 : 24;
      }
    });

    const a0 = PAGE.artists;
    PAGE.artists = () => {
      a0();
      const sec = $('.cast1'),
        ul = $('.names1', sec);
      cv = $('canvas', sec);
      $('.hint', sec).textContent = hint();
      ul.innerHTML = Object.entries(F.artists)
        .map(
          ([id, q]) =>
            `<li data-d="${q.d}"><a href="${to('artists', id)}"><b>${T(q.name)}</b><span>${T(F.disciplines[q.d].name)}</span></a></li>`
        )
        .join('');
      const L = $$('li', ul),
        mark = li => L.forEach(q => q.classList.toggle('lit1', q === li)),
        from = li => {
          const r = cv.getBoundingClientRect(),
            b = li.getBoundingClientRect();
          return [clamp((b.left + b.width * 0.4 - r.left) / r.width), clamp((b.top - r.top) / r.height, 0, 1)];
        };
      G.a = L[0].dataset.d;
      mark(L[0]);
      const show = li => {
        if (!li || li.classList.contains('lit1')) return;
        mark(li);
        turn(li.dataset.d, from(li));
      };
      ul.addEventListener('pointerover', e => {
        if (e.pointerType === 'mouse') show(e.target.closest('li'));
      });
      ul.addEventListener('focusin', e => show(e.target.closest('li')));
      if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) {
        sec.addEventListener(
          'pointermove',
          e => {
            if (e.pointerType !== 'mouse' || V.rolls()) return;
            const r = cv.getBoundingClientRect();
            if (still()) H1.at = now();
            H1.tx = clamp((e.clientX - r.left) / r.width - 0.5, -0.6, 0.6);
            H1.ty = clamp((e.clientY - r.top) / r.height - 0.5, -0.6, 0.6);
            cv._fps = 60;
          },
          { passive: true }
        );
        sec.addEventListener('pointerleave', () => {
          H1.tx = H1.ty = 0;
        });
      }
      /* where the light stays at the top, the name just under it is the one it belongs to */
      const held = matchMedia('(max-width:860px)');
      let q = 0;
      addEventListener(
        'scroll',
        () => {
          if (!held.matches || q) return;
          q = requestAnimationFrame(() => {
            q = 0;
            if (!cv._vis) return;
            const y = cv.getBoundingClientRect().bottom - 6;
            L.forEach(e => {
              const o = clamp((e.getBoundingClientRect().top - y + 16) / 22),
                v = o > 0.99 ? '' : o.toFixed(2);
              if (e._o1 !== v) e.style.opacity = e._o1 = v;
            });
            const li = L.find(e => {
              const b = e.getBoundingClientRect();
              return b.top + b.height * 0.5 > y;
            });
            if (li && L[0].getBoundingClientRect().top < innerHeight * 0.8) show(li);
          });
        },
        { passive: true }
      );
    };
  }
);
;window.VACV&&VACV('242330',document.currentScript);
