/* The menu of a phone. The light comes out of the button, opens over the window and goes back into the button when the menu is closed.
   The button is made of twelve short strokes: two lines when the menu is shut, a cross when it is open, and between the two they are the mark of the festival, which turns once.
   Everything can be turned round at any moment: who presses again while it opens, sees it go back from where it is. */
VAC.part(
  'menu',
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
    (() => {
      const V = window.VAC,
        F = window.FESTIVAL,
        X = V.site,
        { clamp, lerp, TAU } = V,
        { $, $$, two, T, now, calm, narrow, all, gone, today, hour, pname, root } = X,
        sin = Math.sin;
      const sheet = $('.sheet'),
        btn = $('.head .open-menu');
      if (!sheet || !btn) return;
      const cv = $('.sky4', sheet),
        off = $('.bar .open-menu', sheet),
        head = $('.head'),
        meta = $('meta[name=theme-color]'),
        nav = $('nav', sheet),
        rows = [...nav.children],
        logo = $('.bar .logo', sheet),
        here = u => u.pathname === location.pathname && !u.hash;
      /* a small layer of its own, like all the other words in the sheet: otherwise Safari keeps two as large as the window only for this one */
      if (V.apple) off.style.willChange = 'transform';
      /* An iPhone cuts everything that is stuck to the screen at the edge of Safari's bar, and the page looks out under it. What belongs to the page itself goes on behind the clock and under the bar. So the light lies in the page, over everything, higher than the window, and only the words lie in the sheet */
      document.body.append(cv);
      const TOP = V.mem.touch ? 64 : 0,
        tallest = () => {
          if (!V.mem.touch) return innerHeight;
          const e = document.createElement('i');
          e.style.cssText = 'position:absolute;top:0;width:1px;visibility:hidden;height:100vh;height:100lvh';
          document.body.append(e);
          const h = e.offsetHeight;
          e.remove();
          return Math.max(innerHeight, h) + 80;
        };

      /* ==== the twelve strokes of the button ==== */
      const X6 = i => (-10.5 + (i % 6) * 4.2).toFixed(2),
        A = i => `rotate(0deg) translate(${X6(i)}px,${i < 6 ? -4 : 4}px)`,
        ring = (i, q) => `rotate(${i * 30 + q}deg) translate(9.6px,0px)`,
        C = i => `rotate(${i < 6 ? 405 : 495}deg) translate(${X6(i)}px,0px)`;
      const strokes = [btn, off].map(b => {
        const s = $('.st12', b);
        s.innerHTML = '<i></i>'.repeat(12);
        const L = [...s.children];
        L.forEach((e, i) => {
          e.style.transform = A(i);
        });
        return L;
      });
      const turn = open => {
        off.classList.toggle('x', open);
        strokes.forEach(L =>
          L.forEach((e, i) => {
            const from = getComputedStyle(e).transform,
              end = (open ? C : A)(i),
              was = e._a;
            e.style.transform = end;
            if (calm) return;
            const mid = was && was.playState === 'running';
            if (was) was.cancel();
            e._a = e.animate(
              mid
                ? [{ transform: from }, { transform: end }]
                : open
                  ? [
                      { transform: A(i), easing: 'cubic-bezier(.45,0,.4,1)' },
                      { transform: ring(i, 0), offset: 0.36, easing: 'cubic-bezier(.4,0,.5,1)' },
                      { transform: ring(i, 95), offset: 0.62, easing: 'cubic-bezier(.32,.72,0,1)' },
                      { transform: C(i) }
                    ]
                  : [
                      { transform: C(i), easing: 'cubic-bezier(.45,0,.4,1)' },
                      { transform: ring(i, 95), offset: 0.34, easing: 'cubic-bezier(.4,0,.5,1)' },
                      { transform: ring(i, 0), offset: 0.66, easing: 'cubic-bezier(.32,.72,0,1)' },
                      { transform: A(i) }
                    ],
              {
                duration: mid ? 320 : open ? 860 : 640,
                delay: mid ? 0 : i * (open ? 7 : 4),
                fill: 'backwards',
                easing: mid ? 'cubic-bezier(.32,.72,0,1)' : 'linear'
              }
            );
          })
        );
      };

      /* ==== the light: a sun behind the button, and in front of it the twelve rays of the mark ==== */
      const R = V.ramp([
        [0, '#8e7ffd'],
        [0.22, '#a094fd'],
        [0.4, '#cdc6fb'],
        [0.54, '#ebe7f7'],
        [0.64, '#fff0ea'],
        [0.76, '#ffcdbb'],
        [0.9, '#ff8a64'],
        [1, '#ff6633']
      ]);
      const S = {
        k: 0,
        v: 0,
        to: 0,
        run: 0,
        last: 0,
        x: 0,
        y: 0,
        far: 1,
        w: 0,
        h: 0,
        H: 0,
        sx: 0,
        sy: 0,
        px: 0,
        py: 0,
        shot: 0
      };
      const softOf = () => lerp(18, Math.min(S.w, S.h) * 0.42, Math.pow(clamp(S.k), 0.8)),
        edge = () => {
          const q = softOf();
          return S.k * (S.far + q) - q * 0.5;
        };
      const PIECE = {
        get w() {
          return S.w;
        },
        get h() {
          return S.H;
        },
        dur: 3600,
        draw(s, t) {
          const W = s.w,
            H = s.h,
            k = clamp(S.k),
            e = 1 - k,
            soft = softOf(),
            r = S.k * (S.far + soft),
            x = S.x / W,
            /* the picture in the window is the one of the window alone: what the light has more, above and below, only goes on from there */
            z = S.h / H,
            y = (S.y + TOP) / H;
          const l = {
              r: R,
              q: 160,
              f: q =>
                V.LAMP.sun(q, {
                  x: x + S.sx * 0.1 - 0.1 * k,
                  y: y + (S.sy * 0.06 + 0.1 * k) * z,
                  r: lerp(0.2, 1.62, Math.pow(k, 0.85)) * z,
                  p: 0.82
                })
            },
            glass = {
              k: 3,
              n: 12,
              push: 0.085 + 0.1 * e,
              shade: 0.15,
              x: S.x,
              y: S.y + TOP,
              size: TAU / 48,
              from: (calm ? 0 : t * 0.01) + e * 1.6,
              c0: 6,
              c1: 74
            };
          V.glass(s, { l, t: calm ? 0 : t * 0.8, g: glass }, null, {});
          if (S.soft) return;
          /* where the light has not come yet, the page is there as it was */
          if (k < 1 || S.k < 1)
            s.raw([0, 0, W, H], c => {
              const g = c.createRadialGradient(S.x, S.y + TOP, 0, S.x, S.y + TOP, Math.max(1, r)),
                a = clamp(1 - soft / Math.max(1, r));
              for (let i = 0; i <= 8; i++) {
                const q = i / 8;
                g.addColorStop(a + (1 - a) * q, `rgba(0,0,0,${(1 - q * q * (3 - 2 * q)).toFixed(3)})`);
              }
              c.save();
              c.globalCompositeOperation = 'destination-in';
              c.fillStyle = g;
              c.fillRect(0, 0, W, H);
              c.restore();
            });
          s.flush();
        }
      };
      const size = () => {
        const w = innerWidth,
          h = innerHeight,
          H = tallest() + TOP,
          d = Math.min(2, devicePixelRatio || 1),
          i = $('.st12', off).getBoundingClientRect();
        S.soft = !(V.canGlass && V.canGlass());
        const q = d;
        if (cv.width !== Math.round(w * q) || cv.height !== Math.round(H * q)) {
          cv.width = Math.round(w * q);
          cv.height = Math.round(H * q);
          S.shot = 0;
          S.lit = false;
        }
        S.w = w;
        S.h = h;
        S.H = H;
        cv.style.height = H + 'px';
        cv.style.top = '0px';
        cv.style.top = -TOP - cv.getBoundingClientRect().top + 'px';
        if (i.width) {
          S.x = i.left + i.width / 2;
          S.y = i.top + i.height / 2;
        } else {
          S.x = w - 40;
          S.y = 32;
        }
        S.far = Math.hypot(Math.max(S.x, w - S.x), Math.max(S.y + TOP, H - TOP - S.y));
      };
      /* a phone keeps the sheet of light only while the menu is open. Without a graphics card it stays, because it takes long to paint */
      const empty = () => {
        if (V.mem.touch && !S.soft) V.mem.drop(cv);
      };
      /* without a graphics card the light is painted once and only its edge moves. lit = what lies on the sheet now really is the light */
      const paint = t => {
        if (!S.soft || !S.shot) S.lit = !!(V.canGlass && V.canGlass());
        if (S.soft) {
          if (!S.shot) {
            const k = S.k;
            S.k = 1;
            V.render(cv, PIECE, 0, { seed: 3 });
            S.k = k;
            S.shot = 1;
          }
          cv.style.clipPath =
            S.k >= 1 ? '' : `circle(${(S.k * S.far * 1.02).toFixed(1)}px at ${S.x.toFixed(1)}px ${(S.y + TOP).toFixed(1)}px)`;
          return;
        }
        if (cv.style.clipPath) cv.style.clipPath = '';
        V.render(cv, PIECE, t);
      };
      /* a word is there where the light is: it comes a little way out of the button's direction, and the light takes it along when it goes */
      let far = [],
        ink = '';
      const way = () => {
        const at = e => {
          let x = 0,
            y = 0;
          for (let q = e; q && q !== sheet; q = q.offsetParent) {
            x += q.offsetLeft;
            y += q.offsetTop;
          }
          y += e.offsetHeight / 2 - (sheet.contains(e) ? sheet.scrollTop : 0);
          const dx = S.x - x,
            dy = S.y - y,
            d = Math.hypot(dx, dy) || 1;
          return { e, d, x: dx / d, y: dy / d, p: -1 };
        };
        far = rows.map(at);
        far[far.length - 1].x = far[far.length - 1].y = 0;
        const l = at(logo);
        l.d = Math.max(0, S.x - logo.offsetLeft - logo.offsetWidth * 0.5);
        l.x = l.y = 0;
        far.push(l);
      };
      const words = () => {
        const r = edge();
        for (const q of far) {
          const p = S.k >= 1 ? 1 : clamp((r - q.d + 34) / 96),
            e = p * p * (3 - 2 * p);
          if (e === q.p) continue;
          q.p = e;
          q.e.style.opacity = e.toFixed(3);
          q.e.style.transform =
            e < 1 && !calm
              ? `translate(${(q.x * 54 * (1 - e)).toFixed(1)}px,${(q.y * 30 * (1 - e)).toFixed(1)}px)`
              : '';
        }
        const c = r > 15 ? '#000' : ink;
        if (off._c !== c) off.style.color = off._c = c;
      };
      let was = null,
        skip = false;
      const step = () => {
        const n = now(),
          dt = Math.min(0.034, Math.max(0.001, n - S.last));
        S.last = n;
        const w0 = S.to ? 7.6 : 11.5;
        if (calm) {
          S.k = S.to;
          S.v = 0;
        } else
          for (let i = 0; i < 2; i++) {
            S.v += (((S.to - S.k) * w0 * w0 - 2 * w0 * S.v) * dt) / 2;
            S.k += (S.v * dt) / 2;
          }
        if (S.to && S.k > 0.9995) {
          S.k = 1;
          S.v = 0;
        }
        if (!S.to && S.k * (S.far + 18) < 13) {
          S.run = 0;
          S.k = S.v = 0;
          return end();
        }
        const e = 1 - Math.exp(-dt * 5),
          ox = S.sx,
          oy = S.sy;
        S.sx += (S.px - S.sx) * e;
        S.sy += (S.py - S.sy) * e;
        const moving = S.k !== S.to || Math.abs(ox - S.sx) + Math.abs(oy - S.sy) > 0.0004;
        skip = !moving && !skip;
        if (!skip) paint(n);
        words();
        /* where nothing moves, and while the phone has taken the graphics card away, there is no light: then a ground stands in for it. It takes two more sheets as large as the window, so it is not there otherwise */
        const whole = S.to && S.k >= 1,
          bare = S.k >= 1 && !S.lit;
        if (bare !== S.bare) {
          S.bare = bare;
          cv.classList.toggle('full', bare);
        }
        /* and when the light covers the whole window, nothing of the page behind it is kept (js/light.js, cover) */
        if (whole && !S.whole) V.cover(sheet, true);
        S.whole = whole;
        S.run = calm && !moving ? 0 : requestAnimationFrame(step);
      };
      const go = () => {
        if (!S.run) {
          S.last = now();
          S.run = requestAnimationFrame(step);
        }
      };
      const end = () => {
        cancelAnimationFrame(S.run);
        S.run = 0;
        S.k = S.v = S.to = 0;
        btn.style.visibility = '';
        if (sheet.open) sheet.close();
      };
      const set = on => {
        if (on) {
          if (!sheet.open) {
            say();
            /* Safari gives the strip behind the clock one colour as soon as a sheet comes, and takes it from the strip of light above the opening of the home page: that one steps back first (css/flow.css) */
            root.classList.add('menu9');
            sheet.showModal();
            cv.classList.add('on');
            sheet.scrollTop = 0;
            sheet.focus({ preventScroll: true });
            root.style.overflow = 'hidden';
            V.cover(sheet);
            was = V.only;
            V.only = cv;
            ink = getComputedStyle(btn).color;
            off._c = null;
            size();
            way();
            words();
            btn.style.visibility = 'hidden';
            void sheet.offsetWidth;
          }
          sheet.classList.add('in');
          if (meta) meta.content = '#ff8a64';
        } else {
          /* what one sees when the light goes is there before it goes */ S.whole = false;
          V.cover(sheet);
          sheet.classList.remove('in');
        }
        S.to = on ? 1 : 0;
        S.px = S.py = 0;
        turn(on);
        btn.setAttribute('aria-expanded', on);
        go();
      };
      V.menu = { shut: q => (q ? end() : set(false)) };

      /* ==== under every word stands what is true at this moment ==== */
      const small = v => v.replace(/^./, c => c.toUpperCase()),
        say = () => {
          const put = (k, v) => {
              const e = $(`[data-k="${k}"] span`, nav);
              if (e && v) e.textContent = v;
            },
            on = all.find(q => q.day === today && !X.past(q) && q.e.h <= hour()),
            next = all.find(q => !X.past(q) && (q.day > today || (q.day === today && q.e.h > hour()))),
            nm = q => two(q.e.name),
            plain = v => v.replace(/­/g, '');
          if (on) put('programme', plain(`${two('On now', 'Jetzt')}: ${nm(on)}, ${pname(on.e.place)}`));
          const mine = V.chosen ? V.chosen.all().reduce((a, l) => a + Object.values(l.n).reduce((x, y) => x + y, 0), 0) : 0;
          if (mine) put('tickets', two(`${V.tickets(mine)} in your basket`, `${V.tickets(mine)} im Warenkorb`));
          else if (next)
            put(
              'tickets',
              plain(
                `${two('Next', 'Als Nächstes')}: ${nm(next)}, ${next.day === today ? '' : X.wday(next.day) + ', '}${next.e.from}`
              )
            );
          const n = F.exhibitions.filter(x => V.openNow && V.openNow(x)).length,
            N = two(
              ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'],
              ['', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs']
            )[n];
          if (N)
            put(
              'exhibitions',
              two(`${N} ${n > 1 ? 'are' : 'is'} open now`, `${N} ${n > 1 ? 'sind' : 'ist'} jetzt geöffnet`)
            );
          const B = V.desk ? V.desk.store.get('basket', []) : [],
            c = Array.isArray(B) ? B.reduce((a, x) => a + (x.n || 0), 0) : 0;
          if (c) put('shop', two(`${c} thing${c > 1 ? 's' : ''} in your basket`, `${c} Artikel im Warenkorb`));
        };

      sheet.tabIndex = -1;
      $$('a', sheet).forEach(a => {
        if (here(new URL(a.href))) a.setAttribute('aria-current', 'page');
      });
      btn.addEventListener('click', () => set(true));
      off.addEventListener('click', () => set(!S.to));
      /* the page behind is drawn again as soon as the finger is on the button, a moment before the light goes */
      off.addEventListener('pointerdown', () => S.whole && V.cover(sheet), { passive: true });
      sheet.addEventListener('cancel', e => {
        e.preventDefault();
        set(false);
      });
      sheet.addEventListener('close', () => {
        empty();
        S.bare = S.whole = false;
        sheet.classList.remove('in');
        root.classList.remove('menu9');
        cv.classList.remove('on', 'full');
        off.classList.remove('x');
        strokes[1].forEach((e, i) => {
          if (e._a) e._a.cancel();
          e.style.transform = A(i);
        });
        strokes[0].forEach((e, i) => {
          e.style.transform = A(i);
        });
        $$('.go', sheet).forEach(a => a.classList.remove('go'));
        root.style.overflow = '';
        btn.style.visibility = '';
        V.only = was;
        V.cover();
        S.k = S.v = S.to = 0;
        btn.setAttribute('aria-expanded', 'false');
        V.under();
      });
      /* the light goes a little way with the finger. A press beside the words shuts the menu */
      sheet.addEventListener(
        'pointermove',
        e => {
          if (!S.to || calm) return;
          S.px = clamp(e.clientX / S.w - 0.5, -0.5, 0.5);
          S.py = clamp(e.clientY / S.h - 0.5, -0.5, 0.5);
          go();
        },
        { passive: true }
      );
      /* the word one presses stays, the others step back. A page one is already on is not loaded again */
      sheet.addEventListener('click', e => {
        const a = e.target.closest('a');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const u = new URL(a.href);
        if (here(u) && !u.search && !a.classList.contains('tongue')) {
          e.preventDefault();
          set(false);
          scrollTo({ top: 0, behavior: 'instant' });
        } else a.classList.add('go');
      });
      addEventListener('pageshow', e => {
        if (e.persisted) end();
      });
      matchMedia('(min-width:991px)').addEventListener('change', q => {
        if (q.matches) end();
      });
      addEventListener('resize', () => {
        if (sheet.open) {
          size();
          way();
          words();
          go();
        }
      });
      /* the light is made ready while nobody waits for it, so that the first opening is as smooth as every other one */
      let wait9 = 0;
      const early = () =>
        (requestIdleCallback || (f => setTimeout(f, 200)))(
          () => {
            if (sheet.open || getComputedStyle(btn).display === 'none') return;
            size();
            if (S.soft && (!V.soft || V.soft === 'starting') && wait9++ < 30) {
              V.mem.drop(cv);
              return void setTimeout(early, 700);
            }
            S.k = 0.02;
            paint(0);
            S.k = 0;
            empty();
            say();
          },
          { timeout: 2500 }
        );
      /* a window that is made narrow later gets its menu ready as well */ const narrow1 = () => {
        if (V.readyGlass && !V.soft) V.readyGlass();
        setTimeout(early, 500);
      };
      matchMedia('(max-width:990px)').addEventListener('change', q => {
        if (q.matches) narrow1();
      });
      if (document.readyState === 'complete') early();
      else addEventListener('load', () => setTimeout(early, 600));
    })();

    /* On a computer the thirteen disciplines stand under "Programme": whoever comes to the word sees them, and each leads to its page with its artists and its tickets */
    (() => {
      const V = window.VAC,
        X = V.site,
        { $, $$, two } = X,
        head = $('.head'),
        a = $('.head nav a[data-k="programme"]');
      if (!a) return;
      let box = null,
        on = false,
        t1 = 0;
      const mouse = matchMedia('(hover:hover) and (pointer:fine)');
      const make = () => {
        box = document.createElement('div');
        box.className = 'scene drop13';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', two('Disciplines', 'Sparten'));
        box.innerHTML = '<div class="signs3"></div>';
        a.after(box);
        V.signsScene($('.signs3', box), X.page === 'discipline' ? X.slug || X.IDS[0] : 'all');
        if (X.isReady()) V.mount(box);
      };
      const set = v => {
          clearTimeout(t1);
          if (v === on || (v && head.classList.contains('away'))) return;
          if (v) {
            /* the veil has the colour of the ground: dark where the words of the bar are white */ head.classList.toggle(
              'night13',
              parseInt(getComputedStyle(head).color.slice(4)) > 128
            );
            if (!box) {
              make();
              void box.offsetWidth;
            }
          }
          on = v;
          box.classList.toggle('in', v);
          head.classList.toggle('dropped', v);
        },
        later = (v, ms) => {
          clearTimeout(t1);
          t1 = setTimeout(() => set(v), ms);
        };
      a.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && mouse.matches) later(true, 90);
      });
      a.addEventListener('pointerleave', () => {
        if (!on) clearTimeout(t1);
      });
      /* the other words of the menu close it, the empty space of the bar does not */
      $$('.head nav>a, .head>.logo, .head>.find, .head>.tongue, .head>.btn').forEach(q => {
        if (q !== a)
          q.addEventListener('pointerenter', () => {
            if (on) later(false, 130);
          });
      });
      head.addEventListener('pointerleave', () => later(false, 200));
      head.addEventListener('pointerover', e => {
        if (on && box.contains(e.target)) clearTimeout(t1);
      });
      a.addEventListener('focus', () => {
        if (a.matches(':focus-visible')) set(true);
      });
      head.addEventListener('focusout', e => {
        if (on && !box.contains(e.relatedTarget) && e.relatedTarget !== a && !box.matches(':hover')) set(false);
      });
      addEventListener('keydown', e => {
        if (e.key === 'Escape' && on) {
          if (box.contains(document.activeElement)) a.focus();
          set(false);
        }
      });
      let y0 = scrollY;
      addEventListener(
        'scroll',
        () => {
          if (!on) y0 = scrollY;
          else if (Math.abs(scrollY - y0) > 24) set(false);
        },
        { passive: true }
      );
    })();
  }
);
;window.VACV&&VACV('282103',document.currentScript);
