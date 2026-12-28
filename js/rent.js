/* Renting a space. A hall fills the window at night. While the page is scrolled the lamps come on, the photograph draws back to its place on the white page and it is day.
   Beside it stand the seven uses: the one somebody points at opens like a door, in the light of the festival and then in daylight. On its own page the scroll leafs through them */
VAC.part(
  'rent',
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
      { $, $$, two, T, to, calm, phone, narrow, PAGE, HERE, now } = X,
      io = X.smooth;
    const KEYS = Object.keys(F.spaces);
    V.rentScene = sec => {
      if (!sec) return;
      const run = $('.run', sec),
        hold = $('.hold', sec),
        fr = $('.fr', sec),
        ph = $('.ph', sec),
        ul = $('.names4', sec),
        /* the names stand in the page. A space that came later gets its line, one that is gone loses it, and they stand in the order of the programme */
        A = KEYS.map(k => {
          const l = $$('li', ul).find(q => $('a', q).getAttribute('href').split('?')[1] === k) || document.createElement('li');
          if (!l.firstChild) l.innerHTML = `<a href="${to('space', k)}">${T(F.spaces[k].name)}</a>`;
          return l;
        }),
        sa = $('.sa4', sec),
        up = $$('.late4', sec),
        foot = $('.foot', sec),
        leaf = !!foot,
        n = A.length,
        nt = $('.nt', ph),
        S = { i: 0, a: 0, b: 0, z: 2, hand: false, k: -1, G: null, was: -1, on: false, clock: 0, over: 0, sv: 0, vw: 0, at: 0, atV: 0, to: 0, top: 0, last: 0, run: 0 },
        /* the way of the photograph at every tenth of the scroll. While it fills the window a small step changes everything one sees, later the same step changes little: so it begins slowly and gets quicker, and every step of the finger changes the same. It moves from the first step on */
        /* on Home it settles slowly at the end, and the words stand meanwhile; on its own page the uses go on at once */
        BACK = SC.path(
          leaf
            ? [0.04, 0.11, 0.163, 0.213, 0.263, 0.318, 0.388, 0.482, 0.625, 0.8, 0.96]
            : [0.04, 0.12, 0.18, 0.237, 0.3, 0.378, 0.482, 0.64, 0.81, 0.89, 0.96]
        ),
        /* how far the page is scrolled while the scene stays */
        long = () => run.offsetHeight - hold.clientHeight;
      if (A.length !== ul.children.length || A.some((l, i) => l !== ul.children[i])) {
        ul.replaceChildren(...A);
        A.forEach((l, i) => l.classList.toggle('on', !i));
      }
      /* the first photograph and its words stand in the page too. When something else belongs there now, they change before anybody sees it */
      const q0 = F.spaces[KEYS[0]],
        im0 = $('.im', ph);
      if (!$('img', im0).getAttribute('src').includes(`/${q0.pic}.webp`))
        [q0.pic, q0.pic + '-soft'].forEach((n, i) =>
          Object.assign($$('img', im0)[i], {
            srcset: V.files(`${HERE}img/${n}`),
            src: `${HERE}img/${n}.webp`
          })
        );
      /* on its own page the hall stands at the very top: the strip behind the clock of a phone goes with its ceiling, which lies under two veils (.nt and the one behind the title) */
      const dawn = leaf && $('.dawn', sec);
      if (dawn)
        X.firstLine($('.lt', im0), 0.52, c => {
          dawn._tint = () => (scrollY < 30 ? c : '');
          X.under();
        });
      const IM = A.map((a, i) => (i ? null : im0)),
        at = `${HERE}img/`,
        size = 'sizes="(max-width:719px) 100vw,56vw" decoding="async" alt=""';
      /* a computer has all of them ready. A phone only takes the one that is asked for and the one after it */
      const load = (k = 0) =>
        A.forEach((a, i) => {
          if (IM[i] || (phone.matches && i !== k && i !== (k + 1) % n)) return;
          const q = F.spaces[KEYS[i]],
            e = document.createElement('span');
          e.className = 'im';
          e.innerHTML = `<img src="${at}${q.pic}.webp" srcset="${V.files(at + q.pic)}" ${size}><img class="lt" src="${at}${q.pic}-soft.webp" srcset="${V.files(at + q.pic + '-soft')}" ${size}>`;
          e.style.visibility = 'hidden';
          ph.insertBefore(e, nt);
          IM[i] = e;
        }),
        /* and gives the others back once the new one covers them: unpacked, each of them weighs 13 MB. The first one stands in the page and stays */
        spare = i => {
          if (!phone.matches || S.i !== i) return;
          IM.forEach((e, j) => {
            if (!e || !j || j === i || j === (i + 1) % n || j === S.a || j === S.b) return;
            e.remove();
            IM[j] = null;
          });
        };
      /* the words that belong to the photograph */
      const words = $(':scope > div', sa),
        write = i => {
          const q = F.spaces[KEYS[i]],
            m = $('.nm', sa),
            w = $('.wh', sa);
          $('.ld', sa).innerHTML = T(q.lead) + '.';
          if (m) m.textContent = $('a', A[i]).textContent;
          if (w) w.innerHTML = T(q.uses) + '.';
        },
        /* their place is as high as the longest of them: nothing round them moves when they change */
        room = () => {
          words.style.minHeight = '';
          let h = 0;
          for (let i = 0; i < n; i++) {
            write(i);
            h = Math.max(h, words.offsetHeight);
          }
          write(S.i);
          words.style.minHeight = h + 'px';
        };
      const say = (i, led) => {
        const k = KEYS[i],
          q = F.spaces[k],
          a = $('.see', sa),
          b = $('.btn', sa),
          put = () => {
            write(i);
            sa.classList.remove('out');
          };
        if (a) a.href = to('space', k);
        b.dataset.kind = k;
        if (!leaf) b.href = to('spaces', k, '', 'rent');
        /* the old words go, then the new ones come. The button stays */
        clearTimeout(S.t9);
        if (calm || led || !S.on) return put();
        sa.classList.add('out');
        S.t9 = setTimeout(put, 210);
      };
      if (
        $('.ld', sa).innerHTML !== T(q0.lead) + '.' ||
        ($('.nm', sa) && $('.nm', sa).textContent !== $('a', A[0]).textContent)
      )
        say(0);
      const show = i => {
        if (i === S.i && S.on) return;
        const first = !S.on;
        S.on = true;
        load(i);
        const old = IM[S.i],
          e = IM[i],
          a = A[i];
        S.i = i;
        A.forEach((x, j) => x.classList.toggle('on', j === i));
        if (first && i === 0) return;
        /* the door opens when the photograph behind it is there */
        const p9 = $('img', e);
        if (!e._ok && p9.decode && !calm) {
          const go9 = () => {
            if (e._ok) return;
            e._ok = true;
            if (S.i === i && IM[i] === e) open(i, e, old);
          };
          p9.decode().then(go9, go9);
          setTimeout(go9, 2500);
        } else open(i, e, old);
      };
      const open = (i, e, old) => {
        e.style.zIndex = ++S.z;
        e.style.visibility = 'visible';
        const lt = $('.lt', e);
        if (!calm && e.animate) {
          e.animate([{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)' }], {
            duration: 1050,
            easing: 'cubic-bezier(.32,.72,0,1)'
          });
          if (S.k >= 1)
            lt.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
              duration: 1900,
              easing: 'ease'
            });
        }
        /* its evening light is only seen while it opens, so a phone puts it down afterwards. The first one keeps it: there it comes and goes with the scroll */
        X.takeUp(lt);
        clearTimeout(S.t8);
        if (i && phone.matches) S.t8 = setTimeout(() => X.putDown(lt), 2400);
        /* the one before stays until the new one is there and has opened */
        if (old !== e) {
          const g = $('img', e),
            away = () => {
              if (IM[S.i] !== old) old.style.visibility = 'hidden';
              spare(i);
            };
          setTimeout(() => (g.complete ? away() : g.addEventListener('load', away, { once: true })), 1000);
        }
        say(i);
      };
      /* where the photograph lies in the end, and how large it must be to fill the window */
      const measure = () => {
        room();
        const h = hold.getBoundingClientRect(),
          r = fr.getBoundingClientRect(),
          m = narrow.matches && getComputedStyle(hold, '::after'),
          W = h.width,
          /* a phone changes the height of its window while one scrolls. There the photograph is as high as the window ever gets, so it never jumps */
          H = m ? parseFloat(m.height) || innerHeight : Math.min(h.height, innerHeight),
          /* and it goes on behind the clock, over the upper edge of the window */
          lid = m ? 64 : 0,
          w = r.width,
          q = r.height,
          x = r.left - h.left,
          y = r.top - h.top;
        S.G = { s: Math.max(W / w, (H + lid) / q) * 1.004, dx: W / 2 - (x + w / 2), dy: (H - lid) / 2 - (y + q / 2) };
        S.vw = innerWidth;
        S.sv = (m && parseFloat(m.textIndent)) || innerHeight;
        /* where the uses follow one another on a small phone the scene rests on its foot: the button is always in the window */
        S.over = m && leaf ? Math.max(0, hold.clientHeight - S.sv) : 0;
        hold.style.top = S.over ? `${-S.over}px` : '';
        S.k = -1;
      };
      /* on its own page the scroll opens the doors, exactly as far as the finger goes. b opens over a as far as f, first in the light of the festival, then it is day. The words change while the door is half open */
      const there = i => {
          if (!IM[i]) load(i);
          const e = IM[i],
            p = e && $('img', e);
          if (!e) return false;
          if (e._ok || !p.decode) return true;
          if (!e._asks) {
            e._asks = true;
            const ok = () => {
              e._ok = true;
              LEAD.wake();
            };
            p.decode().then(ok, ok);
          }
          return false;
        },
        doors = (a, b, f) => {
          const on = f >= 0.5 ? b : a;
          S.a = a;
          S.b = b;
          IM.forEach((e, j) => {
            if (!e) return;
            const see = j === a || j === b,
              lt = $('.lt', e);
            e.style.visibility = see ? 'visible' : 'hidden';
            if (!see) return;
            e.style.zIndex = j === b && f ? 3 : 2;
            e.style.clipPath = j === b && f ? `inset(0 ${(50 * (1 - f)).toFixed(2)}%)` : '';
            if (j === b && f) X.takeUp(lt);
            if (j || S.k >= 1) lt.style.opacity = j === b && f ? (1 - seg(f, 0.42, 1)).toFixed(3) : 0;
          });
          words.style.opacity = (a === b ? 1 : on === a ? 1 - seg(f, 0.04, 0.4) : seg(f, 0.58, 0.96)).toFixed(3);
          if (on === S.i) return;
          S.i = on;
          A.forEach((x, j) => x.classList.toggle('on', j === on));
          say(on, true);
          clearTimeout(S.t8);
          if (phone.matches)
            S.t8 = setTimeout(() => {
              spare(S.i);
              if (S.a === S.b && S.i && IM[S.i]) X.putDown($('.lt', IM[S.i]));
            }, 1500);
        },
        LEAD = leaf && SC.lead({ n, lo: 0.14, draw: doors, can: there });
      if (leaf) sa.classList.add('led');
      /* at: how far the finger has come on the way of the photograph, 0 to 1 */
      const draw = () => {
          if (!S.G) measure();
          const x = calm ? 1 : S.at,
            q = BACK(x),
            k9 = clamp((q - 0.04) / 0.92),
            k = 0.4 * k9 + 0.6 * io(k9),
            G = S.G;
          if (x === S.q && S.k >= 0) return;
          S.q = x;
          S.k = k;
          ph.style.transform =
            k >= 1
              ? 'none'
              : `translate(${(G.dx * (1 - k)).toFixed(2)}px,${((G.dy + clamp(-S.top, 0, S.over)) * (1 - k)).toFixed(2)}px) scale(${Math.exp(Math.log(G.s) * (1 - k)).toFixed(5)})`;
          ph.style.willChange = k > 0 && k < 1 ? 'transform' : '';
          ph.classList.toggle('big', k < 1);
          nt.style.opacity = (io(1 - clamp(q / 0.52)) * (leaf ? 0.18 : 0.8)).toFixed(3);
          nt.style.visibility = q < 0.52 ? 'visible' : 'hidden';
          const l0 = $('.lt', IM[0]);
          /* the evening light in the room goes on turning into daylight while the words stand: they speak of daylight */
          l0.style.opacity = ((1 - clamp((x - 0.45) / 0.55)) * 0.94).toFixed(3);
          /* the words come in one go as soon as the photograph has left their place, first the title: whoever stops here never reads half a word */
          up.forEach((e, i) => {
            const at = i ? 0.78 : 0.71,
              on = e.classList.contains('in4');
            if (on ? q < at - 0.06 : q >= at) e.classList.toggle('in4', !on);
          });
          if (foot) {
            const off = foot.classList.contains('off4');
            if (off ? x < 0.06 : x >= 0.1) foot.classList.toggle('off4', !off);
          }
        },
        /* the photograph goes after the finger as softly as every other scene that stays. Who jumps is there at once */
        step = () => {
          const n = now(),
            d = Math.min(0.05, n - S.last);
          S.last = n;
          if (calm || Math.abs(S.to - S.at) > 0.8) {
            S.at = S.to;
            S.atV = 0;
          } else V.glide(S, 'at', S.to, d, SC.FOLLOW, 1e9, 0.0005);
          draw();
          S.run = S.at === S.to ? 0 : requestAnimationFrame(step);
        },
        paint = (p, r) => {
          if (!S.G) measure();
          const way = long(),
            leafs = leaf ? n * 0.28 * S.sv : 0;
          if (leaf) LEAD.to((p * way - (way - leafs)) / (0.28 * S.sv) - 0.5);
          S.top = r.top;
          S.to = clamp((p * way) / Math.max(1, way - leafs));
          if (S.k < 0) draw();
          if (S.at !== S.to && !S.run) {
            S.last = now();
            S.run = requestAnimationFrame(step);
          }
        };
      SC.pin({
        el: run,
        hold,
        f: paint,
        out() {
          S.seen = false;
        }
      });
      addEventListener('resize', () => {
        /* the bars of a phone come and go: nothing has changed for the scene */
        if (narrow.matches && innerWidth === S.vw) return;
        S.G = null;
        S.q = -1;
      });
      if (document.fonts)
        LIFE.after(V.fontsIn(), () => {
          S.G = null;
          S.q = -1;
          dispatchEvent(new Event('scroll'));
        });
      /* on the home page the uses follow one another until somebody points at one */
      if (!leaf) {
        A[0].classList.add('on');
        new IntersectionObserver(
          q => {
            S.seen = q[0].isIntersecting;
            if (S.seen) load(S.i);
          },
          { threshold: 0.4 }
        ).observe(narrow.matches ? $('.g1', hold) : hold);
        if (!calm)
          setInterval(() => {
            if (S.seen && !S.hand && S.k >= 1 && !document.hidden && ++S.clock % 2 === 0) show((S.i + 1) % n);
          }, 2000);
      }
      A.forEach((e, i) => {
        e.addEventListener('pointerenter', p => {
          if (p.pointerType !== 'mouse' || V.rolls()) return;
          if (leaf) return LEAD.hand(i);
          S.hand = true;
          S.on = true;
          show(i);
        });
        e.addEventListener('focusin', () => {
          if (!$('a', e).matches(':focus-visible')) return;
          if (S.k < 1)
            scrollTo({
              top:
                scrollY + run.getBoundingClientRect().top + long() * (leaf ? 0.4 : 0.9),
              behavior: 'instant'
            });
          if (leaf) return LEAD.hand(i);
          S.hand = true;
          S.on = true;
          show(i);
        });
      });
      /* the button takes the use along into the form */
      const b = $('.btn', sa);
      b.addEventListener('click', () => {
        const f = $('form.rent');
        if (!f || !b.dataset.kind) return;
        f.elements.kind.value = b.dataset.kind;
        f.dispatchEvent(new Event('input'));
      });
    };

    const home0 = PAGE.home;
    PAGE.home = () => {
      home0();
      V.rentScene($('.rent1'));
    };
    const spaces0 = PAGE.spaces;
    if (document.body.dataset.page === 'spaces')
      PAGE.spaces = () => {
        spaces0();
        V.rentScene($('.rent1'));
        const L = $('.how3 ol');
        if (L)
          new IntersectionObserver(
            (q, o) => {
              if (q.some(x => x.isIntersecting)) {
                L.classList.add('shone');
                o.disconnect();
              }
            },
            { rootMargin: '0px 0px -24% 0px' }
          ).observe(L);
      };
  }
);
;window.VACV&&VACV('282126',document.currentScript);
