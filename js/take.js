/* The page "Take part": a press on a figure or on a hall comes along into the form, and the name that is being written stands in the light beside it, by hand. */
VAC.part(
  'take',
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
    VAC.site.PAGE.part = () => {
      const V = window.VAC,
        { S, clamp, lerp, smooth } = V,
        { two, $, $$, calm, now, slug, IDS, turns, phone } = V.site,
        K = '#000000',
        W0 = '#ffffff',
        D = [...IDS, 'free'];
      V.actsScene($('.scene.figs'));

      /* ---- a soft sun that comes out of the white of the page. The name stands in it ---- */
      const SUN = V.ramp([
          [0, W0],
          [0.05, W0],
          [0.24, '#f1effc'],
          [0.42, '#dcd8fa'],
          [0.62, '#ffe9e1'],
          [0.88, '#ff6633'],
          [1, '#ff6633']
        ]),
        form = $('form.form5'),
        f = form.elements,
        box = $('.you1');
      const light = small => ({
        r: SUN,
        q: 240,
        f: t =>
          V.LAMP.patch(t, {
            x: 0.5 + 0.012 * Math.sin(t * 0.5),
            y: 0.48,
            rx: small ? 0.62 : 0.5,
            ry: small ? 0.52 : 0.47
          })
      });
      /* a name in up to four lines, each as large as the others */
      let kept = ['', null];
      const split = (str, w, h) => {
          const key = [str, w, h].join('|');
          if (kept[0] !== key) kept = [key, split1(str, w, h)];
          return kept[1];
        },
        split1 = (str, w, h) => {
          const U = V.spell ? V.spell(str.trim(), 'h') : str.trim(),
            T = U.split(/\s+/),
            n = Math.min(T.length, 7);
          let best = null;
          for (let m = 0; m < 1 << (n - 1); m++) {
            const L = [T[0]];
            for (let i = 1; i < T.length; i++)
              if (i < n && (m >> (i - 1)) & 1) L.push(T[i]);
              else L[L.length - 1] += ' ' + T[i];
            if (L.length > 4) continue;
            const z = Math.min(w / Math.max(...L.map(l => V.ink(l, 1, 'h').w)), h / (L.length * 0.96), h * 0.52);
            if (!best || z > best.z) best = { L, z };
          }
          return best;
        };
      let was = '',
        born = -9;
      V.piece('site.yours', {
        fluid: true,
        w: 640,
        h: 760,
        dur: 3600,
        live: true,
        still: 0,
        draw(s, t) {
          const W = s.w,
            H = s.h,
            small = phone.matches,
            c = V.onto,
            str = f.name.value.trim() || box.dataset.empty,
            q = split(str, W * (small ? 0.74 : 0.62), H * 0.42);
          V.shed(s, [0, 0, W, H], light(small), t);
          if (str !== was) {
            was = str;
            born = now();
          }
          if (!q) return;
          const lh = q.z * 0.96,
            y0 = H * 0.48 - ((q.L.length - 1) * lh) / 2 + q.z * 0.27;
          s.group([Math.cos(-0.05), Math.sin(-0.05), -Math.sin(-0.05), Math.cos(-0.05), W / 2, H * 0.48], () =>
            q.L.forEach((l, i) => s.text(l, 0, y0 - H * 0.48 + i * lh, q.z, { f: 'h', al: 'c', opt: true, c: K }))
          );
          s.flush();
          if (c) c._fps = now() - born < 0.4 ? 60 : 20;
        }
      });

      /* what somebody of this discipline might bring */
      const BRING = two(
        [
          'A series of portraits',
          'Twelve large paintings',
          'A room made of light',
          'A concert',
          'A piece for two',
          'A fashion show',
          'A reading',
          'A dinner for thirty',
          'A short film',
          'A play in four scenes',
          'A printing class',
          'An open training',
          'Morning yoga',
          'My idea'
        ],
        [
          'Eine Serie Porträts',
          'Zwölf große Bilder',
          'Einen Raum aus Licht',
          'Ein Konzert',
          'Ein Stück für zwei',
          'Eine Modenschau',
          'Eine Lesung',
          'Ein Essen für dreißig Gäste',
          'Einen Kurzfilm',
          'Ein Stück in vier Szenen',
          'Einen Druckkurs',
          'Ein offenes Training',
          'Yoga am Morgen',
          'Meine Idee'
        ]
      );
      const say = () => {
          $('p', box).textContent = [
            f.field.options[f.field.selectedIndex].text,
            f.place.value && f.place.options[f.place.selectedIndex].text,
            two('May 2027', 'Mai 2027')
          ]
            .filter(Boolean)
            .join(', ');
          if (calm) V.site.again($('canvas', box));
        },
        field = i => {
          f.field.selectedIndex = i;
          f.what.placeholder = BRING[i];
          say();
        };
      form.addEventListener('input', e => {
        if (e.target === f.field) field(f.field.selectedIndex);
        else if (e.target === f.place || e.target === f.name) say();
      });
      const write = () => setTimeout(() => f.name.focus({ preventScroll: true }), calm ? 0 : 900);
      turns($('.halls1'));
      $$('.halls1 .names a').forEach(a =>
        a.addEventListener('click', () => {
          f.place.value = a.dataset.p;
          say();
          write();
        })
      );
      $('.scene.figs').addEventListener('click', e => {
        const a = e.target.closest('a[href="#apply"]');
        if (!a) return;
        if (a.dataset.i) field(+a.dataset.i);
        write();
      });
      const i0 = D.indexOf(slug);
      field(i0 >= 0 ? i0 : f.field.selectedIndex);
    };
  }
);
;window.VACV&&VACV('250007',document.currentScript);
