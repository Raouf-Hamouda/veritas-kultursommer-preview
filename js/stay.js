/* The pages change without being loaded anew. The light, the letters and the programme stay in the window; only what stands on the page is exchanged, in one picture.
   Every script of a page is a part: it is kept, and begins again when its page comes. Whatever it starts, listening, clocks, watching, ends with the page.
   V.part('name', life => ...) makes one, V.visit(address) goes to another page. Where something goes wrong, a link is a link and the page is loaded */
(() => {
  const V = window.VAC,
    W = window,
    D = document,
    root = D.documentElement,
    me = D.currentScript.src,
    stampOf = u => (u.match(/[?&]v=(\d+)/) || [])[1] || '',
    STAMP = stampOf(me);
  const HOME = (V.HERE = new URL('..', me).href),
    BASE = new URL(HOME).pathname,
    calm = /[?&]calm=1/.test(location.search),
    nameOf = u => (u.match(/js\/(\w+)\.js/) || [])[1];
  const BASIS = new Set(['letters', 'light', 'identity', 'glow', 'glass', 'stay']),
    RANK = ['site', 'scenes', 'pages', 'flow', 'home', 'rent', 'shop', 'week', 'discipline', 'event', 'take'],
    rank = u => RANK.indexOf((u.match(/css\/(\w+)\.css/) || [])[1]);
  V.STAMP = STAMP ? '?v=' + STAMP : '';
  /* the home page is still opening (first_light.py, js/opening.js): what can wait waits */
  V.opens = () => root.classList.contains('dawn1') || root.classList.contains('opening');
  V.went = 0;
  V.visit = u => {
    location.href = u;
  };
  V.began = null;
  V.part = null;

  /* ==== the life of a page ==== The parts get these in place of the ones of the window. They do the same, and all of them stop when the page goes */
  const life = () => {
    let on = true;
    const ctl = new AbortController(),
      signal = ctl.signal,
      T = new Set(),
      R = new Set(),
      I = new Set(),
      O = new Set(),
      E = [],
      eye = K =>
        K &&
        class extends K {
          constructor(...a) {
            super(...a);
            O.add(this);
          }
        };
    const L = {
      LIFE: {
        get on() {
          return on;
        },
        signal,
        end: f => {
          E.push(f);
        },
        after: (p, f) => Promise.resolve(p).then(v => (on ? f(v) : undefined))
      },
      addEventListener: (n, f, o) => {
        if (!on) return;
        if (n === 'load' && D.readyState === 'complete') {
          L.setTimeout(() => f(new Event(n)), 0);
          return;
        }
        /* a part that ends its own listeners sooner brings its own signal, which has to end with this one */
        W.addEventListener(n, f, o && typeof o === 'object' ? { ...o, signal: o.signal || signal } : { capture: !!o, signal });
      },
      setTimeout: (f, ms, ...a) => {
        if (!on) return 0;
        const id = W.setTimeout(() => {
          T.delete(id);
          f(...a);
        }, ms);
        T.add(id);
        return id;
      },
      setInterval: (f, ms) => {
        if (!on) return 0;
        const id = W.setInterval(f, ms);
        T.add(id);
        return id;
      },
      requestAnimationFrame: f => {
        if (!on) return 0;
        const id = W.requestAnimationFrame(t => {
          R.delete(id);
          f(t);
        });
        R.add(id);
        return id;
      },
      requestIdleCallback:
        W.requestIdleCallback &&
        ((f, o) => {
          if (!on) return 0;
          const id = W.requestIdleCallback(d => {
            I.delete(id);
            f(d);
          }, o);
          I.add(id);
          return id;
        }),
      IntersectionObserver: eye(W.IntersectionObserver),
      ResizeObserver: eye(W.ResizeObserver),
      MutationObserver: eye(W.MutationObserver),
      matchMedia: q => {
        const m = W.matchMedia(q),
          add = m.addEventListener;
        m.addEventListener = (n, f, o) => {
          if (on) add.call(m, n, f, { signal: (o && o.signal) || signal });
        };
        return m;
      },
      stop: () => {
        if (!on) return;
        for (const f of E)
          try {
            f();
          } catch (e) {
            console.warn(e);
          }
        on = false;
        ctl.abort();
        T.forEach(id => W.clearTimeout(id));
        R.forEach(id => W.cancelAnimationFrame(id));
        I.forEach(id => W.cancelIdleCallback(id));
        O.forEach(o => o.disconnect());
        T.clear();
        R.clear();
        I.clear();
        O.clear();
      },
      count: () => ({ clocks: T.size, frames: R.size, eyes: O.size })
    };
    return L;
  };
  const PARTS = new Map();
  let now1 = life(),
    first = true,
    OWN = null;
  V.life = () => now1;
  /* what the engine itself writes down while it runs stays as well */
  const KEEP = new Set(
    /*KEEP*/ [
      'CARD',
      'NET',
      '_drop',
      '_wallN',
      'cold',
      'io',
      'looking',
      'onto',
      'picKeep',
      'soft',
      'softGlass',
      'softGlows',
      'softPour',
      'solid',
      'turner',
      'wants'
    ]
  );
  V.part = (name, run) => {
    PARTS.set(name, run);
    if (first) {
      OWN ||= new Set(Object.keys(V));
      run(now1);
    }
  };
  D.addEventListener('DOMContentLoaded', () => {
    first = false;
  });

  /* ==== the other pages ==== read once, then they are there: the page itself, its styles and its parts */
  const PAGES = new Map(),
    GOT = new Map(),
    once = (M, k, f) => {
      let p = M.get(k);
      if (!p) {
        p = f();
        M.set(k, p);
        p.catch(() => M.delete(k));
      }
      return p;
    };
  /* a short address is read from where one is now, so the full one is written down once */ for (const l of D.head.querySelectorAll(
    'link[rel=stylesheet]'
  ))
    l._u = l._u || l.href;
  const sheets = () => [...D.head.querySelectorAll('link[rel=stylesheet]')].filter(l => l._u && l._u.startsWith(HOME));
  const reader = t => () => new DOMParser().parseFromString(t, 'text/html');
  const read = path =>
    once(PAGES, path, async () => {
      const u = new URL(path, HOME),
        r = await fetch(u);
      if (!r.ok || r.redirected || !/html/.test(r.headers.get('content-type') || '')) throw new Error(path);
      const open = reader(await r.text()),
        doc = open(),
        at = (q, k) => [...doc.querySelectorAll(q)].map(e => new URL(e.getAttribute(k), u).href),
        js = at('script[src]', 'src');
      if (!js.length) throw new Error(path);
      return {
        /* a phone keeps the text of a page and reads it again when one goes there */
        open: V.mem.phone ? open : () => doc,
        css: at('link[rel=stylesheet]', 'href'),
        parts: js.filter(h => nameOf(h) && !BASIS.has(nameOf(h))),
        pics: at('link[rel=preload][as=image]', 'href'),
        v: stampOf(js[0])
      };
    });
  const style = u =>
    sheets().find(l => l._u === u && !l._got)
      ? null
      : once(
          GOT,
          u,
          () =>
            new Promise((ok, no) => {
              const l = D.createElement('link'),
                next = sheets().find(q => rank(q._u) > rank(u));
              l.rel = 'stylesheet';
              l.media = 'not all';
              l._got = true;
              l.onload = ok;
              l.onerror = () => {
                l.remove();
                no(new Error(u));
              };
              l._u = u;
              const put = h => {
                l.href = h;
                next && next.isConnected ? next.before(l) : D.head.append(l);
              };
              V.oldCss ? V.oldCss(u).then(put, no) : put(u);
            })
        );
  const script = u =>
    PARTS.has(nameOf(u))
      ? null
      : once(
          GOT,
          u,
          () =>
            new Promise((ok, no) => {
              const s = D.createElement('script');
              s.async = true;
              s.onload = () => (PARTS.has(nameOf(u)) ? ok() : no(new Error(u)));
              s.onerror = () => {
                s.remove();
                no(new Error(u));
              };
              s.src = u;
              D.head.append(s);
            })
        );
  const bring = async (path, idle) => {
    const p = await read(path);
    if (p.v !== STAMP) throw new Error('newer');
    await Promise.all([...p.css.map(style), ...p.parts.map(script)]);
    /* on a phone the pictures of another page are only fetched when the finger is on the way to it */
    if (!p.seen && !(idle && V.mem.phone)) {
      p.seen = true;
      for (const u of p.pics) new Image().src = u;
    }
    return p;
  };
  const ours = a => {
    if (!a || typeof a.href !== 'string' || (a.target && a.target !== '_self') || a.hasAttribute('download'))
      return null;
    const u = new URL(a.href);
    return u.origin === location.origin && u.pathname.startsWith(BASE) && /(\/|\.html)$/.test(u.pathname) ? u : null;
  };

  /* ==== where one was on every page ==== so that going back leads to the same place */
  const H = history,
    push0 = H.pushState.bind(H),
    put0 = H.replaceState.bind(H),
    AT = new Map(),
    fresh = () => Math.random().toString(36).slice(2, 10),
    idOf = u => u.pathname + u.search;
  let key = H.state?.k || fresh(),
    here = idOf(location);
  put0({ ...H.state, k: key }, '');
  H.scrollRestoration = 'manual';
  addEventListener('pagehide', () => {
    H.scrollRestoration = 'auto';
    /* the home page asks for it before anything else has come (its head, first_light.py): who reloads in the middle of it, or comes back into it, does not get its first light */
    try {
      sessionStorage.setItem('deep ' + idOf(location), scrollY > innerHeight / 2 ? 1 : 0);
    } catch (e) {}
  });
  addEventListener('pageshow', e => {
    H.scrollRestoration = 'manual';
  });
  H.replaceState = (s, t, u) => {
    put0({ ...s, k: key }, '', u);
    here = idOf(location);
  };
  H.pushState = (s, t, u) => {
    AT.set(key, scrollY);
    key = fresh();
    push0({ ...s, k: key }, '', u);
    here = idOf(location);
  };

  /* ==== the change ==== */
  const HEADS = 'meta[name=description],meta[name=theme-color],meta[property],link[rel=canonical],link[rel=alternate]';
  const swap = (p, u, o) => {
    const doc = p.open();
    if (V.mem.phone) V.looks(here);
    now1.stop();
    V.leave();
    for (const k of Object.keys(V)) if (!OWN.has(k) && !KEEP.has(k)) delete V[k];
    if (!o.back) H.pushState({}, '', u.href);
    V.went++;
    here = idOf(location);
    D.title = doc.title;
    root.lang = doc.documentElement.lang;
    root.className = 'cut9';
    root.removeAttribute('style');
    D.head.querySelectorAll(HEADS).forEach(e => e.remove());
    D.head.append(...[...doc.querySelectorAll(HEADS)].map(e => D.importNode(e, true)));
    for (const l of sheets()) {
      const m = p.css.includes(l._u) ? 'all' : 'not all';
      if ((l.media || 'all') !== m) l.media = m;
    }
    /* the home page carries its styles behind its first moment (first_light.py). By now they stand in the head, and the first moment is over */
    const body = D.importNode(doc.body, true);
    body.querySelectorAll('link[rel=stylesheet],.dawn9,.seal1').forEach(e => e.remove());
    root.replaceChild(body, D.body);
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    V.began = null;
    now1 = life();
    for (const n of p.parts) PARTS.get(nameOf(n))(now1);
  };
  let count = 0,
    busy = false;
  const turn = async (u, o = {}) => {
    const my = ++count,
      lost = () => {
        if (my !== count) return;
        o.back ? location.reload() : (location.href = u.href);
      };
    let p;
    try {
      p = await Promise.race([
        bring(u.pathname),
        new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500))
      ]);
    } catch (e) {
      return lost();
    }
    if (V.mem.phone) await V.ready(idOf(u), o.y);
    if (my !== count) return;
    const change = async () => {
      if (my !== count) return;
      const t0 = performance.now();
      try {
        swap(p, u, o);
        await V.began;
        if (o.y) scrollTo({ top: o.y, behavior: 'instant' });
        V.firstLook();
        void root.offsetWidth;
        root.classList.remove('cut9');
        if (!u.hash) {
          const m = D.querySelector('main');
          if (m) {
            m.tabIndex = -1;
            m.focus({ preventScroll: true });
          }
        }
        V.took = performance.now() - t0;
      } catch (e) {
        console.error(e);
        location.reload();
      }
    };
    if (!D.startViewTransition || calm || o.plain || D.hidden) return change();
    const t = D.startViewTransition(change);
    for (const q of [t.ready, t.finished]) q.catch(() => {});
    return t.updateCallbackDone.catch(() => {});
  };
  V.visit = u => {
    u = new URL(u, location.href);
    return u.origin === location.origin && u.pathname.startsWith(BASE) ? turn(u) : void (location.href = u.href);
  };

  /* a press on a link. Everything the page itself does with it comes first */
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const u = ours(e.target.closest?.('a[href]'));
    if (!u) return;
    if (idOf(u) === here) {
      AT.set(key, scrollY);
      if (u.hash) return;
      e.preventDefault();
      scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
      return;
    }
    e.preventDefault();
    turn(u);
  });
  /* back and forward */
  addEventListener('popstate', e => {
    const k = e.state?.k;
    if (!k) {
      /* a jump to a place on this page */ key = fresh();
      put0({ ...e.state, k: key }, '');
      if (idOf(location) === here) return;
    } else {
      AT.set(key, scrollY);
      key = k;
    }
    const y = AT.get(key) || 0;
    if (idOf(location) === here) {
      if (k && !e.state.box && !D.querySelector('dialog[open]'))
        setTimeout(() => {
          if (idOf(location) === here && key === k) scrollTo({ top: y, behavior: 'instant' });
        }, 0);
      return;
    }
    turn(new URL(location.href), { back: true, y, plain: e.hasUAVisualTransition });
  });

  /* a page is fetched while the hand is still on its way to it. The others follow when nothing else is going on */
  if (!navigator.connection?.saveData && !/2g/.test(navigator.connection?.effectiveType || '')) {
    const soon = e => {
      const u = ours(e.target.closest?.('a[href]'));
      if (u) bring(u.pathname).catch(() => {});
    };
    for (const n of ['pointerover', 'touchstart', 'focusin'])
      addEventListener(n, soon, { passive: true, capture: true });
    const quiet = () =>
      new Promise(ok => {
        const f = () =>
          D.hidden || V.rolls() || V.opens()
            ? setTimeout(f, 400)
            : (W.requestIdleCallback || (g => setTimeout(g, 40)))(ok, { timeout: 2000 });
        f();
      });
    addEventListener('load', () =>
      setTimeout(async () => {
        const L = new Set([location.pathname]);
        D.querySelectorAll('a[href]').forEach(a => {
          const u = ours(a);
          if (u) L.add(u.pathname);
        });
        for (const p of L) {
          await quiet();
          try {
            await bring(p, true);
          } catch (e) {
            if (e.message === 'newer') return;
          }
        }
        if (V.readyGlass && !V.soft) {
          await quiet();
          V.readyGlass();
        }
      }, 1600)
    );
  }
})();
;window.VACV&&VACV('282103',document.currentScript);
