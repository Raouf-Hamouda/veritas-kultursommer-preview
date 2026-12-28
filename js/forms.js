/* Buying a ticket, asking for a badge, the shop, students and schools, and every form of the site. */
VAC.part(
  'forms',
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
      { clamp, lerp } = V,
      X = V.site;
    const {
        $,
        $$,
        two,
        esc,
        T,
        to,
        slug,
        asked,
        now,
        calm,
        again,
        DE,
        date,
        dnum,
        wday,
        pname,
        all,
        today,
        gone,
        sign,
        HERE,
        PAGE,
        page,
        headDay,
        hint
      } = X,
      cv = V.cv,
      shape = V.shape;
    const store = {
      get: (k, d) => {
        try {
          return JSON.parse(localStorage.getItem(k)) ?? d;
        } catch (e) {
          return d;
        }
      },
      set: (k, v) => {
        try {
          localStorage.setItem(k, JSON.stringify(v));
        } catch (e) {}
      }
    };
    const W1 = '#ffffff',
      eur = (V.eur = n => {
        const s = n % 1 ? n.toFixed(2) : String(n);
        return DE ? s.replace('.', ',') + ' €' : '€' + s;
      });
    const mountIn = e => {
      if (X.isReady()) V.mount(e);
    };

    /* ==== every form of the site: labelled fields, a clear word when something is missing, and a thank you by hand ====
   send: the address that takes the forms (festival.js). Until there is one, the form opens the visitor's own mail program with everything filled in */
    const field = (n, label, o = {}) => {
      const id = 'f-' + n + (o.id || '');
      return `<div class="f${o.half ? ' half1' : ''}"><label for="${id}">${label}${o.opt ? `<i>${two('if you like', 'wenn Sie möchten')}</i>` : ''}</label>${o.area ? `<textarea id="${id}" name="${n}" rows="${o.rows || 3}" maxlength="1200"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}></textarea>` : o.options ? `<div class="sel"><select id="${id}" name="${n}">${o.options}</select></div>` : `<input id="${id}" name="${n}" type="${o.type || 'text'}" maxlength="${o.max || 90}"${o.opt ? '' : ' required'}${o.auto ? ` autocomplete="${o.auto}"` : ''}${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.val ? ` value="${esc(o.val)}"` : ''}>`}<p class="err" hidden></p></div>`;
    };
    const wrong = e =>
      e.required && !e.value.trim()
        ? two(
            {
              email: ['Please enter your e-mail address.', 'Bitte geben Sie Ihre E-Mail-Adresse ein.'],
              name: ['Please enter your name.', 'Bitte geben Sie Ihren Namen ein.']
            }[e.name] || ['Please fill this in.', 'Bitte füllen Sie dieses Feld aus.']
          )
        : e.type === 'email' && e.value.trim() && !/^\S+@\S+\.\S{2,}$/.test(e.value.trim())
          ? two('This address does not look complete.', 'Diese Adresse scheint nicht vollständig zu sein.')
          : e.required && e.type === 'checkbox' && !e.checked
            ? two('Please tick this box.', 'Bitte setzen Sie hier ein Häkchen.')
            : '';
    const check = (V.check = root => {
      let first = null;
      for (const e of $$('input,select,textarea', root)) {
        if (e.offsetParent === null && e.type !== 'checkbox' && e.type !== 'radio') continue;
        const w = wrong(e),
          b = e.closest('.f'),
          p = b && $('.err', b);
        if (p) {
          p.textContent = w;
          p.hidden = !w;
          b.classList.toggle('miss', !!w);
          e.setAttribute('aria-invalid', w ? 'true' : 'false');
        }
        if (w && !first) first = e;
      }
      if (first) first.focus();
      return !first;
    });
    document.addEventListener(
      'input',
      e => {
        const b = e.target.closest('.f.miss');
        if (b && !wrong(e.target)) {
          b.classList.remove('miss');
          $('.err', b).hidden = true;
        }
      },
      { signal: LIFE.signal }
    );
    const answers = form => {
      const L = [];
      for (const b of $$('.f', form)) {
        if (b.closest('[hidden]')) continue;
        const l = $('label,legend', b);
        if (!l) continue;
        const n = (l.childNodes[0].data || l.textContent).trim(),
          R = $$('input[type=radio],input[type=checkbox]', b),
          v = R.length
            ? R.filter(q => q.checked)
                .map(q => q.dataset.t || q.parentElement.textContent.trim())
                .join(', ')
            : (e => (e.tagName === 'SELECT' ? e.options[e.selectedIndex].text : e.value.trim()))(
                $('input,select,textarea', b)
              );
        if (v) L.push([n, v]);
      }
      return L;
    };
    const post = (V.post = async (subject, L, extra = '') => {
      const text = L.map(([a, b]) => `${a}: ${b}`).join('\n') + (extra ? '\n\n' + extra : '') + '\n';
      if (F.send) {
        try {
          const r = await fetch(F.send, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject, lang: V.LANG, answers: Object.fromEntries(L), text })
          });
          if (r.ok) return 'sent';
        } catch (e) {}
      }
      const m = `mailto:${F.mail}?subject=${encodeURIComponent(subject)}`,
        w = `${m}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
      if (w.length > 1950) {
        await X.copy(text);
        V.go(m);
        return 'copied';
      }
      V.go(w);
      return 'mail';
    });
    /* what somebody has chosen, sent to the office the moment they press Pay. It goes where the forms go; the preview of the back office has an address of its own (F.order).
       Without more.pay it is a trial. With it the receiver answers { url }, the page of Stripe where one pays */
    V.order = async (lines, who, more = {}) => {
      const at = F.order || F.send;
      if (!at) return null;
      try {
        const r = await fetch(at, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang: V.LANG, who, lines, ...more }),
          keepalive: true
        });
        return r.ok ? await r.json() : null;
      } catch {
        return null;
      }
    };
    const SAID = {
      sent: two(
        'It has arrived. We write back to you by e-mail.',
        'Ihre Nachricht ist angekommen. Wir antworten Ihnen per E-Mail.'
      ),
      mail: two(
        `Your mail program has opened with everything you wrote. Send it from there. If nothing has opened, write to ${F.mail}.`,
        `Ihr E-Mail-Programm hat sich mit allem geöffnet, was Sie geschrieben haben. Senden Sie es von dort ab. Falls sich nichts geöffnet hat, schreiben Sie an ${F.mail}.`
      ),
      copied: two(
        `Your text is long, so it has been copied. Paste it into the e-mail that has just opened.`,
        `Ihr Text ist lang, deshalb wurde er kopiert. Fügen Sie ihn in die E-Mail ein, die sich gerade geöffnet hat.`
      )
    };
    const thanks = (form, how, word) => {
      let d = $('.done', form);
      if (!d) {
        d = document.createElement('div');
        d.className = 'done';
        d.setAttribute('role', 'status');
        form.append(d);
      }
      const dark = !!form.closest('.black');
      d.innerHTML = `${cv('site.hand', { w: word || two('thank you', 'danke'), c: dark ? '#ffffff' : '#000000' })}<p>${SAID[how]}</p><button type="button" class="link">${two('Change something', 'Etwas ändern')}</button>`;
      form.classList.add('over');
      mountIn(d);
      $('button', d).onclick = () => {
        form.classList.remove('over');
        d.remove();
      };
      d.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    };
    const forms = () =>
      $$('form.form').forEach(f => {
        f.noValidate = true;
        f.addEventListener('submit', async e => {
          e.preventDefault();
          if (f._own) return f._own();
          if (!check(f)) return;
          const sub = f.dataset.subject
            .replace(/\{(\w+)\}/g, (_, k) => {
              const q = f.elements[k];
              return !q ? '' : q.options ? q.options[q.selectedIndex].text : q.value.trim();
            })
            .replace(/, $/, '');
          thanks(f, await post(sub, answers(f)), f.dataset.word);
        });
      });

    /* ==== the box office. Our page for choosing, the ticket platform for paying ====
   festival.js: platform.shop is the address of the shop, rates[].item the number of the ticket there, dates[event][day] the number of the date.
   As long as there is no shop, the last step is a preview: it charges nothing and shows the ticket as it will arrive */
    const P = F.platform || {},
      RATES = F.rates,
      price = (V.price = (id, r = RATES[0]) =>
        Math.round((id === 'pass' ? F.pass.price : F.prices[id] || 0) * r.k * 100) / 100),
      /* as long as the site is a preview, all seven days stand there. In the days of the festival, what is over goes */ sold =
        () => all.filter(q => !q.e.free && !gone(q)),
      begun = q => !F.preview && q.day === today && q.e.h < X.hour(),
      lineSum = l => RATES.reduce((a, r) => a + (l.n[r.id] || 0) * price(l.id, r), 0),
      lineN = l => RATES.reduce((a, r) => a + (l.n[r.id] || 0), 0),
      evOf = l =>
        l.id === 'pass'
          ? {
              ...shape(F.events[5] || F.events[0]),
              n: two(F.pass.name),
              /* what stands after the comma stays together in one line */
              all: two(F.pass.text).replace(/, (.+)$/, (_, b) => ', ' + b.replace(/ /g, '\u00a0')),
              time: two('7 DAYS', '7 TAGE'),
              day: two(F.pass.days),
              p: 'VERITAS Park',
              h: 10
            }
          : shape(
              F.events.find(e => e.id === l.id),
              l.day
            );
    /* Apple Pay and Google Pay: the wallet of the visitor knows the name and the e-mail, so nothing has to be typed. Each device sees its own first */
    const UA = navigator.userAgent,
      IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
      APPLE = IOS || /Macintosh/.test(UA) || !!window.ApplePaySession,
      MARK = {
        apple: [
          'Apple Pay',
          '<svg viewBox="3.25 8.53 17.45 7.40" aria-hidden="true"><path d="M6.86 8.53c-.3.016-.668.199-.88.456-.191.22-.36.58-.316.918.338.03.675-.169.888-.418.205-.258.345-.603.308-.955zm2.207.42v5.493h.852v-1.877h1.18c1.078 0 1.835-.739 1.835-1.812 0-1.07-.742-1.805-1.808-1.805zm.852.719h.982c.739 0 1.161.396 1.161 1.089 0 .692-.422 1.092-1.164 1.092h-.979zm-3.154.3c-.45.01-.83.28-1.05.28-.235 0-.593-.264-.981-.257a1.446 1.446 0 0 0-1.23.747c-.527.908-.139 2.255.374 2.995.249.366.549.769.944.754.373-.014.52-.242.973-.242.454 0 .586.242.98.235.41-.007.667-.366.915-.733.286-.417.403-.82.41-.841-.007-.008-.79-.308-.797-1.209-.008-.754.615-1.113.644-1.135-.352-.52-.9-.578-1.09-.593a1.123 1.123 0 0 0-.092-.002zm8.204.397c-.99 0-1.606.533-1.652 1.256h.777c.072-.358.369-.586.845-.586.502 0 .803.266.803.711v.309l-1.097.064c-.951.054-1.488.484-1.488 1.184 0 .72.548 1.207 1.332 1.207.526 0 1.032-.281 1.264-.727h.019v.659h.788v-2.76c0-.803-.62-1.317-1.591-1.317zm1.94.072l1.446 4.009c0 .003-.073.24-.073.247-.125.41-.33.571-.711.571-.069 0-.206 0-.267-.015v.666c.06.011.267.019.335.019.83 0 1.226-.312 1.568-1.283l1.5-4.214h-.868l-1.012 3.259h-.015l-1.013-3.26zm-1.167 2.189v.316c0 .521-.45.917-1.024.917-.442 0-.731-.228-.731-.579 0-.342.278-.56.769-.593z"/></svg>'
        ],
        google: [
          'Google Pay',
          '<svg viewBox="0.00 7.23 24.00 9.53" aria-hidden="true"><path d="M3.963 7.235A3.963 3.963 0 00.422 9.419a3.963 3.963 0 000 3.559 3.963 3.963 0 003.541 2.184c1.07 0 1.97-.352 2.627-.957.748-.69 1.18-1.71 1.18-2.916a4.722 4.722 0 00-.07-.806H3.964v1.526h2.14a1.835 1.835 0 01-.79 1.205c-.356.241-.814.379-1.35.379-1.034 0-1.911-.697-2.225-1.636a2.375 2.375 0 010-1.517c.314-.94 1.191-1.636 2.225-1.636a2.152 2.152 0 011.52.594l1.132-1.13a3.808 3.808 0 00-2.652-1.033zm6.501.55v6.9h.886V11.89h1.465c.603 0 1.11-.196 1.522-.588a1.911 1.911 0 00.635-1.464 1.92 1.92 0 00-.635-1.456 2.125 2.125 0 00-1.522-.598zm2.427.85a1.156 1.156 0 01.823.365 1.176 1.176 0 010 1.686 1.171 1.171 0 01-.877.357H11.35V8.635h1.487a1.156 1.156 0 01.054 0zm4.124 1.175c-.842 0-1.477.308-1.907.925l.781.491c.288-.417.68-.626 1.175-.626a1.255 1.255 0 01.856.323 1.009 1.009 0 01.366.785v.202c-.34-.193-.774-.289-1.3-.289-.617 0-1.11.145-1.479.434-.37.288-.554.677-.554 1.165a1.476 1.476 0 00.525 1.156c.35.308.785.463 1.305.463.61 0 1.098-.27 1.465-.81h.038v.655h.848v-2.909c0-.61-.19-1.09-.568-1.44-.38-.35-.896-.525-1.551-.525zm2.263.154l1.946 4.422-1.098 2.38h.915L24 9.963h-.965l-1.368 3.391h-.02l-1.406-3.39zm-2.146 2.368c.494 0 .88.11 1.156.33 0 .372-.147.696-.44.973a1.413 1.413 0 01-.997.414 1.081 1.081 0 01-.69-.232.708.708 0 01-.293-.578c0-.257.12-.47.363-.647.24-.173.54-.26.9-.26Z"/></svg>'
        ]
      },
      WALLETS = [APPLE && 'apple', !IOS && 'google'].filter(Boolean),
      wallets = more =>
        `<div class="two1">${WALLETS.map(k => `<button type="button" class="wal" data-wallet="${k}" aria-label="${two('Pay with', 'Bezahlen mit')} ${MARK[k][0]}">${MARK[k][1]}</button>`).join('')}${more}</div>`;
    const load = src =>
      (load[src] ||= new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = ok;
        s.onerror = no;
        document.head.append(s);
      }));
    /* the tickets one has chosen stay on the computer of the visitor, from page to page, until they are bought */
    V.tickets = n => two(`${n} ticket${n > 1 ? 's' : ''}`, `${n} Ticket${n > 1 ? 's' : ''}`);
    const chosen = (V.chosen = {
      all: () => {
        const L = store.get('tickets', []);
        return (Array.isArray(L) ? L : [])
          .map(l => ({
            id: l?.id,
            day: l?.day || '',
            n: Object.fromEntries(RATES.map(r => [r.id, clamp(Math.floor(+l?.n?.[r.id]) || 0, 0, 20)]).filter(x => x[1]))
          }))
          .filter(
            l => lineN(l) && (l.id === 'pass' || sold().some(q => q.e.id === l.id && q.day === l.day && !begun(q)))
          );
      },
      keep: L => store.set('tickets', L)
    });
    /* the ticket shop has a basket of its own, and its number stands in a cookie. The same tickets are not put into it twice, and when something was changed it begins with a new one.
       sent: what lies there. What one has chosen stays here until it is bought, also when somebody closes the payment and comes back */
    const jar = shop => 'pretix_widget_' + shop.replace(/\/?$/, '/').replace(/[^a-zA-Z0-9]+/g, '_'),
      cartOf = shop => document.cookie.match(new RegExp('(?:^|; )' + jar(shop) + '=([^;]+)'))?.[1],
      /* is it bought? Then the shop has emptied its basket, and this one is emptied too */
      settle = async () => {
        const sent = store.get('sent', null),
          id = sent && !sent.demo && P.shop && cartOf(P.shop);
        if (!id) return false;
        const j = await fetch(
          `${P.shop.replace(/\/?$/, '/')}widget/product_list?lang=${two('en', 'de')}&cart_id=${encodeURIComponent(id)}`
        )
          .then(r => r.json())
          .catch(() => null);
        if (typeof j?.cart_exists !== 'boolean') return false;
        const now = store.get('sent', null);
        if (now?.at !== sent.at) return false;
        if (j.cart_exists) store.set('sent', { ...now, seen: 1 });
        else if (now.seen) {
          store.set('sent', null);
          chosen.keep([]);
          return true;
        }
        return false;
      };
    const openShop = async (shop, lines, who, demo) => {
      if (!$('link[data-px]')) {
        const l = document.createElement('link');
        l.rel = 'stylesheet';
        l.dataset.px = 1;
        l.href = shop.replace(/\/?$/, '/') + 'widget/v2.css';
        document.head.append(l);
      }
      if (!window.PretixWidget?.open) await load(`https://pretix.eu/widget/v2.${DE ? 'de' : 'en'}.js`);
      for (let i = 0; i < 40 && !window.PretixWidget?.open; i++) await new Promise(r => setTimeout(r, 100));
      if (!window.PretixWidget._ours) {
        window.PretixWidget._ours = 1;
        window.PretixWidget.addCloseListener?.(() => V.boxNow?.over());
      }
      const dated = !demo && Object.keys(P.dates || {}).length > 0,
        items = [],
        add = (item, count) => {
          const q = items.find(x => x.item === item);
          if (q) q.count += count;
          else items.push({ item, count });
        };
      lines.forEach(l => {
        /* every event has its own date there, so tickets for several events go into one order */
        const at = dated ? P.dates[l.id]?.[l.id === 'pass' ? 'all' : l.day] : '';
        RATES.forEach(r => {
          if (!l.n[r.id]) return;
          const item = demo ? P.demoItems[r.id] : l.id === 'pass' ? F.pass.item : r.item;
          if (!item || (dated && !at)) throw Object.assign(new Error('not in the shop'), { line: l });
          add((at ? `subevent_${at}_` : '') + 'item_' + item, l.n[r.id]);
        });
      });
      const what = JSON.stringify(items),
        sent = store.get('sent', null),
        again = sent?.what === what && Date.now() - sent.at < 25 * 60e3 && !!cartOf(shop);
      if (!again) document.cookie = jar(shop) + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      const [given, ...rest] = who.name.split(' '),
        data = {};
      if (who.email) data.email = who.email;
      if (given) {
        data['attendee-name-given-name'] = given;
        data['attendee-name-family-name'] = rest.join(' ');
      }
      window.PretixWidget.open(
        shop,
        null,
        null,
        again ? [] : items,
        data
      );
      if (again) return;
      const at = Date.now();
      store.set('sent', { what, at, demo });
      /* it counts as bought only when it was seen there before */
      const look = async i => {
        const now = store.get('sent', null);
        if (now?.at !== at || now.seen || !i) return;
        await settle();
        setTimeout(look, 2500, i - 1);
      };
      if (!demo) setTimeout(look, 2500, 12);
    };
    /* the ticket on the screen has the outline of the printed one: round corners, two notches, the holes where it tears */
    for (const [k, d] of [
      ['--form', V.ticketForm],
      ['--back', V.ticketFormBack]
    ])
      document.documentElement.style.setProperty(
        k,
        `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 800" preserveAspectRatio="none"><path fill-rule="evenodd" d="${d}"/></svg>`)}")`
      );
    const one1 = matchMedia('(max-width:860px)');
    V.box = (host, q0) => {
      const h1 = $('h1', host),
        title = h1 ? `<h1><b>${h1.textContent}</b></h1>` : '',
        B = {
          step: 1,
          day: q0?.day || (sold().find(q => q.day >= today && !begun(q)) || sold()[0])?.day || today,
          lines: chosen.all(),
          cur: null,
          who: store.get('who', { name: '', email: '' })
        };
      /* an event that is in the basket already comes back with its number of tickets */
      const has = (id, day) => B.lines.findIndex(l => l.id === id && l.day === (day || '')),
        take = (id, day) => {
          const i = has(id, day);
          B.cur = i < 0 ? { id, day: day || '', n: { full: 1 } } : { ...B.lines.splice(i, 1)[0], kept: true };
          B.step = 2;
        };
      if (q0) take(q0.id, q0.day);
      const PASS = {
          pass: true,
          day: '',
          e: {
            id: 'pass',
            h: 18,
            from: two('7 days', '7 Tage'),
            name: F.pass.name,
            lead: ['Every event', 'Alles'],
            more: [', all seven days', ', alle sieben Tage']
          }
        },
        eventOf = l => F.events.find(e => e.id === l.id),
        rowOf = l => (l.id === 'pass' ? PASS : { e: eventOf(l), day: l.day });
      host.classList.add('box', 'scene', 'black');
      host.classList.remove('paid');
      const fl = V.flood(host);
      host.innerHTML = `${cv('site.flood', { id: fl.id }, 'flood')}<div class="steps"><div class="hd3">${title}<div class="week7" role="group" aria-label="${two('Day', 'Tag')}"></div></div><div class="st"></div></div><div class="show"><div class="stack"></div><p class="pr"></p></div><div class="pull" aria-hidden="true"><div class="t9"></div></div><button type="button" class="back9" data-back hidden><svg viewBox="0 0 20 14" aria-hidden="true"><path d="M8 1 2 7l6 6M2 7h17" fill="none" stroke="currentColor" stroke-width="2"/></svg>${two('All tickets', 'Alle Tickets')}</button>`;
      const back = $('.back9', host);
      const st = $('.st', host),
        show = $('.show', host),
        stack = $('.stack', host),
        week = $('.week7', host),
        pr = $('.pr', host),
        lines = () => (B.cur && lineN(B.cur) ? [...B.lines, B.cur] : B.lines),
        total = () => lines().reduce((a, l) => a + lineSum(l), 0),
        count = () => lines().reduce((a, l) => a + lineN(l), 0),
        dlg = host.closest('dialog');
      /* a new box in the same place ends the one before it: its listeners go, and with them everything it still held */
      (dlg || host)._box9?.abort();
      const life9 = ((dlg || host)._box9 = new AbortController());
      LIFE.signal.addEventListener('abort', () => life9.abort(), { signal: life9.signal });
      Object.assign(fl, { show, steps: $('.steps', host), note: pr, week });
      /* on a phone the light of the line opens at the edge of the screen, and the ticket of that line looks out of it. One presses it, or pulls it in */
      const pull = $('.pull', host),
        t9 = $('.t9', pull),
        keyOf = q => q.e.id + q.day;
      let held = null;
      /* it stands upright, as wide as the light allows. Pulled in, it turns and grows until it is as it lies in the next step */
      fl.seat = (x, y) => {
        /* the same place once more is no work */
        const f = host.clientWidth - x,
          tall = t9.offsetHeight || 122,
          k = `${x.toFixed(1)}|${y.toFixed(1)}|${f}|${tall}`;
        if (pull._k9 === k) return;
        pull._k9 = k;
        pull.style.setProperty('--px', (x + f * 0.57).toFixed(1) + 'px');
        pull.style.setProperty('--py', y.toFixed(1) + 'px');
        pull.style.setProperty('--s', Math.min(0.92, (f * 0.74) / tall).toFixed(3));
      };
      const tug = d => {
        fl.tug = clamp(-d / (host.clientWidth * 0.42));
        pull.style.setProperty('--d', d + 'px');
        pull.style.setProperty('--k', fl.tug.toFixed(3));
        if (fl.c) fl.c._fps = 60;
      };
      /* another line, another ticket: the old one goes back out of the picture first */
      const peek = q => {
        if (!one1.matches || B.step !== 1) return;
        const k = keyOf(q),
          c = $('canvas', t9);
        B.peek = q;
        if (pull.dataset.k === k) return;
        pull.dataset.k = k;
        pull.classList.remove('in');
        clearTimeout(B.swap);
        B.swap = setTimeout(
          () => {
            const o = { e: evOf({ id: q.e.id, day: q.day }), no: '0000' };
            if (!c) {
              t9.innerHTML = cv('ticket', o);
              mountIn(t9);
            } else if (c._o) {
              c._o = o;
              again(c);
            } else c.dataset.o = JSON.stringify(o);
            requestAnimationFrame(() => requestAnimationFrame(() => pull.classList.add('in')));
          },
          calm ? 0 : c ? 200 : 420
        );
      };
      one1.addEventListener('change', () => host.isConnected && B.peek && peek(B.peek), { signal: life9.signal });
      /* the line and its ticket go to their places in the next step */
      const choose = (q, y) => {
        const c = pull.classList.contains('in') && pull.dataset.k === keyOf(q) && t9.getBoundingClientRect(),
          { rotate, scale } = getComputedStyle(t9);
        take(q.e.id, q.day);
        if (!dlg) history.pushState({ box: 1 }, '');
        draw(1);
        up($('.mine', st), y);
        tug(0);
        if (!c || !c.width || calm || !stack.animate) return;
        stack.classList.remove('new');
        const mid = r => [r.left + r.width / 2, r.top + r.height / 2],
          [x0, y0] = mid(c),
          [x1, y1] = mid(stack.getBoundingClientRect());
        show.classList.add('come');
        stack.animate(
          [
            {
              translate: `${x0 - x1}px ${y0 - y1}px`,
              rotate,
              scale: String((parseFloat(scale) * t9.offsetWidth) / stack.offsetWidth || 1)
            },
            { translate: '0 0', rotate: '-3deg', scale: '1' }
          ],
          { duration: 820, easing: 'cubic-bezier(.32,.72,0,1)' }
        ).onfinish = () => show.classList.remove('come');
      };
      const letGo = go => {
        const L = fl.src?.L,
          i = L ? L.E.findIndex(e => keyOf(e.q) === pull.dataset.k) : -1;
        held = null;
        pull.classList.remove('held');
        if (go && i >= 0) choose(L.E[i].q, L.els[i].getBoundingClientRect().top);
        else tug(0);
      };
      pull.addEventListener('pointerdown', e => {
        if (e.button || !pull.classList.contains('in')) return;
        held = { x: e.clientX, d: 0 };
        pull.setPointerCapture(e.pointerId);
        pull.classList.add('held');
      });
      pull.addEventListener('pointermove', e => {
        if (!held) return;
        held.d = Math.min(0, e.clientX - held.x);
        tug(held.d);
      });
      pull.addEventListener('pointerup', () => held && letGo(held.d > -8 || held.d < -44));
      pull.addEventListener('pointercancel', () => held && letGo(false));
      /* the light stays where it is on the screen while the hours run through it */
      let runs = 0;
      const follow = () => {
        runs = 0;
        const L = fl.src?.L,
          top = dlg ? dlg.scrollTop : scrollY;
        if (!one1.matches || B.step !== 1 || !host.isConnected || V.mouse || held || !L?.o || B.lit === undefined) return;
        if (!B.runsOn && top < 24) return;
        B.runsOn = true;
        const r = L.box.getBoundingClientRect(),
          i = clamp(Math.floor((B.lit - r.top) / L.c), 0, L.E.length - 1);
        if (r.bottom > 0) L.to(i);
      };
      (dlg || window).addEventListener('scroll', V.firstThing ? V.firstThing(follow) : () => (runs ||= requestAnimationFrame(follow)), {
        passive: true,
        signal: life9.signal
      });
      const nameOf = l => (l.id === 'pass' ? two(F.pass.name) : two(eventOf(l).name)),
        sumUp = l =>
          RATES.filter(r => l.n[r.id])
            .map(r => `${l.n[r.id]}\u00a0×\u00a0${T(r.name).replace(/ /g, '\u00a0')}`)
            .join(', ');
      /* the ticket lies in the light from the moment something is chosen. More tickets lie under it */
      const note = () =>
          P.shop
            ? ''
            : `<p class="soft pr2">${two('Test: example prices, nothing is charged. Our office sees your order as a test.', 'Test: Beispielpreise, nichts wird abgebucht. Unser Büro sieht Ihre Bestellung als Test.')}</p>`,
        ticket = () => {
          const l = B.cur || B.lines.at(-1);
          pr.innerHTML = P.shop
            ? ''
            : two(
                'Preview: the prices are examples, and nothing is charged.',
                'Vorschau: Die Preise sind Beispiele, und es wird nichts abgebucht.'
              ) +
              (B.step === 3 && P.demo
                ? ` <button type="button" data-demo>${two('See the payment window of the ticket platform', 'Zahlungsfenster der Ticketplattform ansehen')}</button>`
                : '');
          fl.nk = '';
          if (B.step === 1 || !l) {
            stack.innerHTML = '';
            stack.dataset.n = 0;
            return;
          }
          const c = $('canvas', stack),
            o = { e: evOf(l), no: '0000' };
          stack.dataset.n = clamp(lineN(l), 1, 5);
          if (!c) {
            stack.innerHTML = '<i></i><i></i><i></i><i></i>' + cv('ticket', o, '', two('Your ticket', 'Ihr Ticket'));
            mountIn(stack);
            stack.classList.remove('new');
            void stack.offsetWidth;
            stack.classList.add('new');
          } else {
            const was = c._o?.e?.n + c._o?.e?.day;
            if (c._o) {
              c._o = o;
              again(c);
            } else c.dataset.o = JSON.stringify(o);
            if (was !== o.e.n + o.e.day) {
              stack.classList.remove('new');
              void stack.offsetWidth;
              stack.classList.add('new');
            }
          }
        };
      const head = (t, done) =>
          done
            ? `<div class="hd past1"><h2 class="vh">${t}</h2><p>${done}</p><button type="button" class="link" data-to="2">${two('Change', 'Ändern')}</button></div>`
            : `<h2 class="sub">${t}</h2>`,
        tot = () => `<p class="tt"><span>${two('Together', 'Gesamt')}</span><span>${eur(total())}</span></p>`;
      /* three events cost nearly as much as the pass: then it says so */
      const tip = () => {
        const L = lines(),
          n = Math.max(...L.map(lineN), 1),
          p = price('pass');
        return !L.some(l => l.id === 'pass') && total() / n >= p * 0.7
          ? `<p class="tip">${two(`For ${eur(p)} the festival pass opens every event, all seven days.`, `Mit dem Festivalpass für ${eur(p)} besuchen Sie alle Veranstaltungen, an allen sieben Tagen.`)} <button type="button" class="link" data-pass>${two('Take the pass', 'Zum Festivalpass')}</button></p>`
          : '';
      };
      /* the view goes to where the box begins, if that has left the picture */
      const begin = behavior => {
        if (dlg) return dlg.scrollTo({ top: 0, behavior: 'instant' });
        const b = host.getBoundingClientRect(),
          t0 = X.HEAD();
        if (b.top < t0 - 10) scrollTo({ top: scrollY + b.top - t0, behavior });
      };
      const draw = f => {
        const l = B.cur,
          s = B.step;
        host.dataset.step = fl.step = s;
        if (s === 5) return;
        let h = '';
        const D = [...new Set(sold().map(q => q.day))];
        if (!D.includes(B.day)) B.day = D[0];
        week.hidden = s !== 1;
        back.hidden = s === 1;
        if (s === 1) {
          week.innerHTML = D.map(
            d =>
              `<button type="button" data-day="${d}" aria-pressed="${d === B.day}" aria-label="${date(d)}"><span>${wday(d).slice(0, two(3, 2))}</span> ${+d.slice(8)}</button>`
          ).join('');
          h = `<section class="on"><h2 class="vh">${two('Choose your event', 'Wählen Sie Ihre Veranstaltung')}</h2>${B.lines.length ? `<div class="mine"></div><div class="go9"><p class="sub">${V.tickets(count())}<i>, </i><b>${eur(total())}</b></p><button type="button" class="pay9" data-to="2">${two('To payment', 'Zur Zahlung')}</button></div>` : ''}<div class="ls"></div></section>`;
        } else
          h = `<section class="has"><h2 class="vh">${two('Your events', 'Ihre Veranstaltungen')}</h2><div class="mine"></div></section>`;
        const on9 =
          s === 2 && l.id !== 'pass'
            ? sold()
                .filter(q => q.e.id === l.id)
                .map(q => q.day)
            : [];
        if (s === 2)
          h += `<section class="on">${on9.length > 1 ? `<div class="week7 days9" role="group" aria-label="${two('Day', 'Tag')}">${on9.map(d => `<button type="button" data-when="${d}" aria-pressed="${d === l.day}" aria-label="${date(d)}"><span>${wday(d).slice(0, two(3, 2))}</span> ${+d.slice(8)}</button>`).join('')}</div>` : ''}<div class="how">${head(two('How many tickets?', 'Wie viele Tickets?'))}<p><button type="button" class="link" data-again>${two('Add another event', 'Noch eine Veranstaltung')}</button></p></div><ul class="rates">${RATES.map(r => `<li><span class="who"><b>${T(r.name)}</b><span>${T(r.who)}</span></span><span class="eu">${price(l.id, r) ? eur(price(l.id, r)) : two('free', 'frei')}</span><span class="num"><button type="button" data-less="${r.id}" aria-label="${two('One less', 'Ein Ticket weniger')}: ${T(r.name)}"${l.n[r.id] ? '' : ' disabled'}>−</button><output aria-live="polite">${l.n[r.id] || 0}</output><button type="button" data-more="${r.id}" aria-label="${two('One more', 'Ein Ticket mehr')}: ${T(r.name)}">+</button></span></li>`).join('')}</ul>${tip()}${count() ? `<div class="pay">${tot()}${total() ? wallets(`<button type="button" class="btn plain" data-next="3">${two('Card or PayPal', 'Karte oder PayPal')}</button>`) : `<button type="button" class="btn" data-next="3">${two('Continue', 'Weiter')}</button>`}${note()}</div>${note().replace('pr2', 'pr3')}` : `<div class="pay"><button type="button" class="btn" disabled>${two('Choose a ticket', 'Wählen Sie ein Ticket')}</button></div>`}</section>`;
        if (s === 3)
          h += `<section class="had">${head(
            'Tickets',
            `${lines()
              .map((q, _, A) => (A.length > 1 ? nameOf(q) + ': ' : '') + esc(sumUp(q)))
              .join('<br>')}`
          )}</section><section class="on">${head(two('Where do the tickets go?', 'Wohin schicken wir die Tickets?'))}<div class="fs">${field('name', 'Name', { id: 'b', auto: 'name', val: B.who.name })}${field('email', two('E-mail', 'E-Mail'), { id: 'b', type: 'email', auto: 'email', val: B.who.email })}</div><div class="pay">${tot()}<button type="button" class="btn" data-pay>${total() ? two('Pay', 'Bezahlen') : two('Get the tickets', 'Tickets holen')}</button>${P.shop ? `<p class="soft">${two('The payment window of our ticket shop opens on this page.', 'Das Zahlungsfenster unseres Ticketshops öffnet sich auf dieser Seite.')}</p>` : ''}${note()}<p class="err" hidden></p></div></section>`;
        st.innerHTML = h;
        const M = $('.mine', st),
          had = s === 1 ? B.lines : [...(l ? [l] : []), ...B.lines];
        if (M) {
          const Q = V.dayLines(M, had.map(rowOf), {
            flood: fl,
            open: s === 1 ? -1 : 0,
            all: had.length > 1 || s === 1 ? two('Remove', 'Entfernen') : two('Change', 'Ändern'),
            n: had.map(lineN),
            back: true,
            fit: n => (n > 1 ? 47 : 56)
          });
          if (s > 1) fl.src = { L: Q };
        }
        const ls = $('.ls', st);
        if (ls) {
          const Q = [...sold().filter(q => q.day === B.day), PASS],
            show1 = F.first
              .map(k => Q.findIndex(q => q.e.id === k && !begun(q)))
              .find(i => i >= 0),
            near =
              show1 ??
              Math.max(
                0,
                Q.findIndex(q => q.pass || !begun(q))
              );
          fl.src = {
            L: V.dayLines(ls, Q, {
              flood: fl,
              open: near,
              on: i => peek(Q[i]),
              pick: (q, i, lit) => {
                const go = () => ls.isConnected && choose(q, ls.children[0].children[i].getBoundingClientRect().top);
                /* on a phone the light first runs to the line one has touched */ if (one1.matches && !lit && !calm) {
                  clearTimeout(B.runs);
                  B.runs = setTimeout(go, 160);
                } else go();
              },
              fit: n =>
                ((dlg ? dlg.clientHeight : innerHeight) -
                  (dlg ? 76 : X.HEAD()) -
                  (ls.getBoundingClientRect().top - host.getBoundingClientRect().top) -
                  (one1.matches ? 2 : clamp(innerHeight * 0.04, 18, 40))) /
                n
            })
          };
          B.runsOn = false;
          peek(Q[near]);
          LIFE.after(V.fontsIn(), () => {
            const e = fl.src?.L?.els?.[near];
            if (e?.isConnected)
              B.lit = clamp(
                e.getBoundingClientRect().top + (dlg ? dlg.scrollTop : scrollY) + 28,
                X.HEAD() + 40,
                innerHeight - 90
              );
          });
        }
        ticket();
        chosen.keep([...B.lines, ...(l?.kept && lineN(l) ? [l] : [])].map(({ id, day, n }) => ({ id, day, n })));
        if (f) {
          const e = $('section.on h2', st);
          if (e) {
            e.tabIndex = -1;
            e.focus({ preventScroll: true });
          }
          begin(calm ? 'auto' : 'smooth');
        }
      };
      /* the line that is chosen moves up to its new place, and its light with it */
      const up = (e, y) => {
        const d = e ? y - e.getBoundingClientRect().top : 0;
        if (!calm && e.animate && Math.abs(d) > 4) {
          e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], {
            duration: 620,
            easing: 'cubic-bezier(.32,.72,0,1)'
          });
          $('section.on', st)?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], {
            duration: 560
          });
          if (fl.c) fl.c._fps = 60;
        }
      };
      /* paid: the ticket is torn as at the door, and the one for the telephone comes up */
      const tear = async () => {
        const c = $('canvas', stack);
        if (!c || calm || !c.animate) return;
        const K = V.ticketCut * 100,
          part = clip => {
            const q = document.createElement('canvas');
            q.width = c.width;
            q.height = c.height;
            q.getContext('2d').drawImage(c, 0, 0);
            q.style.clipPath = clip;
            q.setAttribute('aria-hidden', 'true');
            return q;
          },
          a = part(`inset(0 ${100 - K}% 0 0)`),
          b = part(`inset(0 0 0 ${K}%)`);
        stack.innerHTML = '';
        stack.classList.remove('new');
        stack.append(a, b);
        b.style.transformOrigin = `${K}% 100%`;
        const ease = 'cubic-bezier(.45,0,.15,1)';
        await b.animate(
          [
            { transform: 'none' },
            { transform: 'rotate(5deg)', offset: 0.45 },
            { transform: 'translate(4.5%,5%) rotate(7deg)' }
          ],
          { duration: 950, easing: ease, fill: 'forwards' }
        ).finished;
        b.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(46%,30%) rotate(24deg)' }], {
          duration: 420,
          easing: 'ease-in',
          fill: 'forwards'
        });
        await a.animate(
          [
            { transform: 'none', opacity: 1 },
            { transform: 'translate(-6%,-70%) rotate(-5deg)', opacity: 0 }
          ],
          { duration: 460, easing: 'ease-in', fill: 'forwards' }
        ).finished;
        /* both halves are gone from sight: their room is given back at once */
        for (const q of [a, b]) q.width = q.height = 0;
      };
      const done = async no => {
        const T1 = lines().map(l => ({
          e: evOf(l),
          n: lineN(l),
          name: B.who.name,
          id: l.id,
          day: l.day,
          no,
          q: V.lightOf(rowOf(l).e.h)
        }));
        if (!P.shop)
          V.order(
            lines().map(l => ({ id: l.id, day: l.day, n: l.n })),
            B.who
          );
        chosen.keep([]);
        await tear();
        B.step = 5;
        back.hidden = true;
        host.dataset.step = fl.step = 5;
        host.classList.add('paid');
        fl.src = { l: T1[0].q };
        stack.innerHTML = cv('site.pass', T1[0], '', two('Your ticket on the telephone', 'Ihr Ticket auf dem Handy'));
        stack.dataset.n = 1;
        stack.classList.remove('new');
        void stack.offsetWidth;
        stack.classList.add('new');
        st.innerHTML = `<section class="on fin">${cv('site.hand', { w: two('see you there', 'bis dann'), c: W1 })}<p class="say">${two('Here is your ticket.', 'Hier ist Ihr Ticket.')}</p><p>${two('It also comes by e-mail, with a file for Apple Wallet and Google Wallet. This one is a preview and does not open any door yet.', 'Es kommt auch per E-Mail, mit einer Datei für Apple Wallet und Google Wallet. Dieses hier ist eine Vorschau und öffnet noch keine Tür.')}</p>${T1.length > 1 ? `<div class="views" role="group" aria-label="Tickets">${T1.map((t, i) => `<button type="button" data-t="${i}" aria-pressed="${!i}">${esc(t.e.n)}</button>`).join('')}</div>` : ''}<div class="acts"><button type="button" class="btn" data-save>${two('Save the ticket', 'Ticket speichern')}</button><button type="button" class="link" data-cal1>${two('Add to calendar', 'In den Kalender')}</button><a class="link" href="${to('visit')}">${two('How to get here', 'Anfahrt')}</a><button type="button" class="link" data-new>${two('Buy another one', 'Noch ein Ticket kaufen')}</button></div></section>`;
        mountIn(host);
        begin('instant');
        let k = 0;
        B.end = async b => {
          const d = b.dataset;
          if (d.t) {
            k = +d.t;
            const c = $('canvas', stack);
            c._o = T1[k];
            again(c);
            fl.src = { l: T1[k].q };
            $$('.views button', st).forEach((x, j) => x.setAttribute('aria-pressed', j === k));
          }
          if (d.save !== undefined) V.keep('site.pass', T1[k], 1200, 'veritas-ticket.png');
          if (d.cal1 !== undefined) {
            const t = T1[k];
            X.calendar(t.id === 'pass' ? null : { e: F.events.find(e => e.id === t.id), day: t.day });
          }
          if (d.new !== undefined) {
            if (title) host.innerHTML = title;
            V.box(host, null);
            mountIn(host);
            begin('instant');
          }
        };
      };
      /* back to the whole list. What somebody has already counted stays in the basket */
      const toList = () => {
        if (B.cur && B.cur.kept && lineN(B.cur)) B.lines.push(B.cur);
        B.cur = null;
        B.step = 1;
        draw(1);
      };
      host._B9 = B;
      addEventListener(
        'popstate',
        () => {
          if (host._B9 === B && host.isConnected && !dlg && !B.busy && B.step > 1 && B.step < 5) toList();
        },
        { signal: life9.signal }
      );
      const click = async e => {
        const b = e.target.closest('button');
        if (!b || b.disabled || B.busy) return;
        if (B.step === 5) return B.end(b);
        const d = b.dataset;
        if (d.back !== undefined) return !dlg && history.state?.box ? history.back() : toList();
        if (d.when) {
          /* the same event on a day that is in the basket already: one line, not two */
          const i = d.when === B.cur.day ? -1 : has(B.cur.id, d.when);
          if (i >= 0) {
            const { n } = B.lines.splice(i, 1)[0];
            if (B.cur.kept) for (const r of RATES) B.cur.n[r.id] = clamp((B.cur.n[r.id] || 0) + (n[r.id] || 0), 0, 20);
            else B.cur = { id: B.cur.id, n, kept: true };
          }
          B.cur.day = d.when;
          draw();
          $(`[data-when="${d.when}"]`, st)?.focus({ preventScroll: true });
          return;
        }
        if (d.day) {
          B.day = d.day;
          draw();
          $(`[data-day="${d.day}"]`, week)?.focus({ preventScroll: true });
        }
        if (d.more || d.less) {
          const k = d.more || d.less;
          B.cur.kept = true;
          B.cur.n[k] = clamp((B.cur.n[k] || 0) + (d.more ? 1 : -1), 0, 20);
          draw();
          const q = $(`[data-${d.more ? 'more' : 'less'}="${k}"]`, st);
          (q && !q.disabled ? q : $(`[data-more="${k}"]`, st))?.focus({ preventScroll: true });
        }
        if (d.again !== undefined) {
          if (B.cur && lineN(B.cur)) B.lines.push(B.cur);
          B.cur = null;
          B.step = 1;
          draw(1);
        }
        if (d.pass !== undefined) {
          const n = Math.max(1, ...lines().map(lineN));
          B.lines = [];
          B.cur = { id: 'pass', day: '', n: { full: n }, kept: true };
          B.step = 2;
          draw(1);
        }
        if (d.out !== undefined) {
          const i = +d.out - (B.step > 1 && B.cur ? 1 : 0);
          if (i >= 0) B.lines.splice(i, 1);
          else B.cur = null;
          if (!B.cur && B.step > 1) {
            if (B.step === 2 && B.lines.length) B.cur = B.lines.pop();
            else if (!B.lines.length) B.step = 1;
          }
          draw(1);
        }
        if (d.to) {
          if (!B.cur) B.cur = B.lines.pop();
          B.step = 2;
          draw(1);
        }
        if (d.next && count()) {
          if (B.cur) B.cur.kept = true;
          B.step = +d.next;
          draw(1);
        }
        const fail = x => {
          const p = $('.pay > .err', st) || Object.assign(document.createElement('p'), { className: 'err' });
          p.setAttribute('role', 'alert');
          $('.pay > .tt', st).after(p);
          p.hidden = false;
          const q = x?.line && rowOf(x.line),
            it = q && T((q.e || F.pass).name) + (q.pass ? '' : ', ' + X.date(q.day));
          p.textContent = it
            ? two(
                `${it}: these tickets are not on sale yet. Remove them to buy the others, or write to ${F.mail}.`,
                `${it}: Diese Tickets gibt es noch nicht. Entfernen Sie sie, um die anderen zu kaufen, oder schreiben Sie an ${F.mail}.`
              )
            : two(
            `The ticket shop cannot be reached right now. Try again in a moment, or write to ${F.mail}.`,
            `Der Ticketshop ist gerade nicht erreichbar. Versuchen Sie es gleich noch einmal oder schreiben Sie an ${F.mail}.`
          );
        };
        V.boxNow = B;
        const told = $('.pay > .err', st);
        if (told) told.hidden = true;
        if (d.wallet) {
          b.classList.add('busy');
          B.busy = 1;
          if (P.shop) {
            try {
              await openShop(P.shop, lines(), B.who);
            } catch (x) {
              fail(x);
            }
            b.classList.remove('busy');
            B.busy = 0;
            return;
          }
          await new Promise(r => setTimeout(r, calm ? 0 : 700));
          await done('0000');
          B.busy = 0;
        }
        if (d.pay !== undefined) {
          if (!check($('section.on', st))) return;
          B.who = { name: $('[name=name]', st).value.trim(), email: $('[name=email]', st).value.trim() };
          B.busy = 1;
          if (!P.shop) {
            await done('0000');
            B.busy = 0;
            return;
          }
          b.disabled = true;
          try {
            await openShop(P.shop, lines(), B.who);
          } catch (x) {
            fail(x);
          }
          b.disabled = false;
          B.busy = 0;
        }
        if (d.demo !== undefined) {
          const w = b.textContent;
          b.textContent = two('Opening …', 'Wird geöffnet …');
          try {
            await openShop(P.demo, lines(), B.who, true);
          } catch (x) {
            fail(x);
          }
          b.textContent = w;
        }
      };
      host.onclick = click;
      st.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.matches('input')) {
          e.preventDefault();
          $('[data-pay]', st)?.click();
        }
      });
      draw();
      /* bought in the meantime, or just now in the window of the shop: one begins anew */
      const over = async () => {
        if (!(await settle()) || !host.isConnected) return;
        B.lines = [];
        B.cur = null;
        B.step = 1;
        draw();
      };
      if (B.lines.length) over();
      B.over = over;
      return B;
    };
    /* a ticket button anywhere opens the box office on the same page */
    let sheet1 = null;
    const buyHere = (V.buyHere = (id, day) => {
        if (!sheet1) {
          sheet1 = document.createElement('dialog');
          sheet1.className = 'buy black';
          sheet1.setAttribute('aria-label', 'Tickets');
          document.body.append(sheet1);
          sheet1.addEventListener('click', e => {
            if (e.target === sheet1) sheet1.close();
          });
          sheet1.addEventListener('close', () => {
            root.style.overflow = '';
            V.cover();
            $$('canvas', sheet1).forEach(c => {
              V.mem.drop(c);
              c.remove();
            });
          });
        }
        sheet1.innerHTML = `<div class="bar"><h2 class="big" tabindex="-1" autofocus>Tickets</h2><button type="button" class="shut">${two('Close', 'Schließen')}</button></div><div class="bx"></div>`;
        $('.shut', sheet1).onclick = () => sheet1.close();
        if (!sheet1.open) sheet1.showModal();
        root.style.overflow = 'hidden';
        V.cover(sheet1);
        V.box($('.bx', sheet1), { id, day });
        mountIn(sheet1);
      }),
      root = document.documentElement;
    const wants = href => {
      const m = href.match(/\?([\w-]+)(?:&(\d{4}-\d\d-\d\d))?#reserve/);
      return m && (m[1] === 'pass' || (m[2] && F.events.some(q => q.id === m[1] && !q.free))) ? [m[1], m[2]] : null;
    };
    document.addEventListener(
      'click',
      e => {
        const a = e.target.closest('a[href*="#reserve"]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const w = wants(a.href);
        if (!w) return;
        /* the browser inside an Android app (Messenger, Instagram) may keep the finger for itself while a window lies over a page that is held: there the way leads to the page of the tickets, which scrolls by itself */
        if (page !== 'tickets' && /Android.*(; wv\)|FB_IAB|FBAN|Instagram)/.test(navigator.userAgent)) return;
        e.preventDefault();
        if (page === 'tickets') {
          history.pushState({ box: 1 }, '');
          V.box($('#reserve'), { id: w[0], day: w[1] });
          mountIn($('#reserve'));
          scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
        } else buyHere(...w);
      },
      { signal: LIFE.signal }
    );

    /* ==== on a phone the way to the ticket stays at the bottom of the screen: what it is, what it costs, one button.
   It comes up when the first button of the page has gone, and leaves when the form or the end of the page is there ==== */
    const evBar = q =>
        q && {
          h: q.e.h,
          t: two(q.e.name),
          s: `${q.day === today ? two('Today', 'Heute') : wday(q.day) + ' ' + dnum(q.day)}, ${q.e.from}, ${q.e.free ? two('free entry', 'Eintritt frei') : eur(price(q.e.id))}`,
          n: `${two('Next event', 'Als Nächstes')}, ${q.day === today ? '' : wday(q.day).slice(0, two(3, 2)) + ' '}${q.e.from}, ${q.e.free ? two('free entry', 'Eintritt frei') : eur(price(q.e.id))}`,
          href: to('event', q.e.id, q.day),
          to: q.e.free ? to('event', q.e.id, q.day) : to('tickets', q.e.id, q.day, 'reserve'),
          b: q.e.free ? two('More', 'Mehr') : 'Ticket'
        },
      nextOf = f => {
        const l = ahead().filter(q => !q.e.free && !gone(q) && (!f || f(q)));
        return l.find(q => !begun(q)) || l[0];
      },
      passBar = () => ({
        h: 19,
        t: two(F.pass.name),
        s: `${eur(price('pass'))}, ${two('every event, all seven days', 'alle sieben Tage')}`,
        href: to('tickets', 'pass', '', 'reserve'),
        to: to('tickets', 'pass', '', 'reserve'),
        b: two('Buy', 'Kaufen')
      }),
      { ahead } = X;
    const nextBar = f => {
      const p = evBar(nextOf(f));
      if (p) p.s = p.n;
      return p;
    };
    const STICK = {
      home: () => nextBar(),
      programme: passBar,
      exhibitions: passBar,
      exhibition: passBar,
      event: () => {
        const e = F.events.find(q => q.id === slug) || F.events[9] || F.events[0],
          D = F.days.filter(d => e.on.includes(+d.slice(8))),
          day = D.includes(asked) ? asked : D.find(d => d >= today) || D.at(-1);
        return gone({ e, day }) ? nextBar() : evBar({ e, day });
      },
      discipline: () => nextBar(q => q.e.d === (F.disciplines[slug] ? slug : 'photography')) || passBar(),
      artists: () => nextBar(q => X.actOf(q.e, q.day) === slug) || passBar(),
      place: () => nextBar(q => q.e.place === slug) || nextBar(),
      visit: () => nextBar(),
      park: () => nextBar(),
      part: () => ({
        h: 11.5,
        t: 'Open Call 2027',
        s: two('For thirteen disciplines', 'Für dreizehn Sparten'),
        href: '#apply',
        to: '#apply',
        b: two('Apply', 'Bewerben')
      }),
      spaces: () => ({
        h: 14,
        t: two('Rent a space', 'Räume mieten'),
        s: two('Tell us what you plan', 'Erzählen Sie, was Sie vorhaben'),
        href: '#rent',
        to: '#rent',
        b: two('Ask', 'Anfragen')
      }),
      space: () => ({
        h: 14,
        t: two((F.spaces[slug] || Object.values(F.spaces)[0]).name),
        s: two('Tell us what you plan', 'Erzählen Sie, was Sie vorhaben'),
        href: '#rent',
        to: '#rent',
        b: two('Ask', 'Anfragen')
      }),
      students: () => ({
        h: 17,
        t: two('Student pass', 'Studierendenpass'),
        s: two('Half price on every ticket', 'Jedes Ticket zum halben Preis'),
        href: '#sign',
        to: '#sign',
        b: two('Sign up', 'Anmelden')
      })
    };
    const stick = () => {
      const shut = () => {
          try {
            return sessionStorage.getItem('bar') === 'shut';
          } catch (e) {
            return false;
          }
        },
        p = STICK[page]?.(),
        top = $('main>.first,main>.open,main>.inside,main>.duo,main>section');
      if (!p || !top || shut()) return;
      const e = document.createElement('div');
      e.className = 'stick';
      e.style.cssText = V.strip(p.h);
      e.classList.toggle('late', e.style.color === 'rgb(255, 255, 255)');
      e.innerHTML = `<a class="who" href="${p.href}"><span>${esc(p.s)}</span><b>${esc(p.t)}</b></a><a class="btn" href="${p.to}">${esc(p.b)}</a><button type="button" class="x" aria-label="${two('Hide', 'Ausblenden')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 17 17M17 3 3 17"/></svg></button>`;
      document.body.insertBefore(e, $('.choice'));
      root.classList.add('has-stick');
      $('.x', e).onclick = () => {
        try {
          sessionStorage.setItem('bar', 'shut');
        } catch (q) {}
        e.classList.remove('here');
        root.classList.remove('has-stick');
        setTimeout(() => e.remove(), 600);
      };
      const near = new Set(),
        first = (page === 'event' && $('.about .acts .btn')) || top;
      let gone1 = false;
      const set = () => e.classList.toggle('here', gone1 && !near.size);
      new IntersectionObserver(
        q => {
          for (const x of q) gone1 = !x.isIntersecting && x.boundingClientRect.top < innerHeight * 0.5;
          set();
        },
        { rootMargin: first === top ? '-140px 0px 0px' : '0px' }
      ).observe(first);
      const o = new IntersectionObserver(
        q => {
          for (const x of q) x.isIntersecting ? near.add(x.target) : near.delete(x.target);
          set();
        },
        { rootMargin: '0px 0px -30% 0px' }
      );
      $$('#apply,#rent,#sign,#news form,.end .legal,.days1 .day,.come').forEach(x => o.observe(x));
      /* at the foot the bar leaves: it never lies over the logo and the links */ const o2 = new IntersectionObserver(
        q => {
          for (const x of q) x.isIntersecting ? near.add(x.target) : near.delete(x.target);
          set();
        }
      );
      $$('.end .name1,.end .in').forEach(x => o2.observe(x));
    };

    /* ---- the back of a ticket with a name written on it: a ticket as a present ---- */
    V.piece('site.gift', {
      w: 2100,
      h: 800,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const h = o.h ?? 19,
          W = 2100,
          H = 800,
          M = 56,
          st = 520,
          x = st + M + 14,
          w = W - x - M,
          at = v => X.ink(h, v / H);
        s.ground('#000000');
        s.sky(h, { box: [st, 0, W - st, H] });
        s.flush();
        const k = 1.08,
          B = V.artsRing.box;
        V.artsRing(s, st / 2, H / 2 - ((B[1] + B[3]) / 2) * k, k, '#ffffff');
        const str = (two('for ', 'für ') + (o.name || two('you', 'dich'))).slice(0, 40),
          z = Math.min(300, (w * 0.94) / V.width(str, 1, 'h'));
        s.group([Math.cos(-0.05), Math.sin(-0.05), -Math.sin(-0.05), Math.cos(-0.05), x + 10, 330 + z * 0.22], () =>
          s.text(str, 0, 0, z, { f: 'h', c: at(300), opt: true })
        );
        const b = H - M;
        if (o.from)
          s.text(
            two('from ', 'von ') + o.from,
            x,
            b - 92,
            Math.min(74, (w * 0.7) / V.width('from ' + o.from, 1, 'h')),
            { f: 'h', c: at(b - 110) }
          );
        s.text(o.what || '', x, b, 34, { f: 'm', c: at(b - 10) });
        s.text('veritas-park.eu', x + w, b, 34, { f: 'm', al: 'r', c: at(b - 10) });
        s.flat(Array.from({ length: 41 }, (_, i) => V.S.disc(st, 20 + i * 19, 2.6)).join(''), '#a5a1ba');
        if (V.onto) V.onto._fps = 2;
      }
    });

    const was = { ...PAGE };
    PAGE.tickets = () => {
      const s = sold(),
        q = F.events.find(e => e.id === slug && !e.free),
        day = q && (asked || s.find(x => x.e === q)?.day);
      V.box($('#reserve'), slug === 'pass' ? { id: 'pass' } : q ? { id: q.id, day } : null);
      const fee = (a, k, i, say, more = '', pass) =>
          `<li class="${pass ? 'pass7 ' : ''}${k === 1 ? 'all1' : k ? 'part5' : 'free1'}" style="--k:${k};--i:${i}">${k ? `<span class="br" aria-hidden="true">${pass ? cv('site.seven', {}) : cv('site.bar', { part: k })}</span>` : ''}<span class="in"><span class="who"><b>${T(a.name)}</b><span>${T(a.who || a.text)}</span></span><span class="is"><span>${T(say)}</span>${more}</span></span>${pass ? `<span class="d7" aria-hidden="true">${F.days.map(d => `<span><i>${wday(d).slice(0, two(3, 2))}</i> ${+d.slice(8)}</span>`).join('')}</span>` : ''}</li>`,
        U1 = $('.fees ul');
      U1.innerHTML =
        RATES.map((r, i) =>
          fee(
            r,
            r.k,
            i,
            r.k === 1
              ? ['The price in the list', 'Preis laut Liste']
              : r.k
                ? ['Half of it', 'Halber Preis']
                : ['Free', 'Frei'],
            r.id === 'student'
              ? `<a class="link" href="${to('students')}">${two('Student pass', 'Studierendenpass')}</a>`
              : ''
          )
        ).join('') +
        fee(
          F.pass,
          1,
          RATES.length,
          [eur(price('pass')), eur(price('pass'))],
          `<a class="btn" href="${to('tickets', 'pass', '', 'reserve')}">${two('Buy', 'Kaufen')}</a>`,
          true
        );
      const P7 = $('.pass7', U1),
        hx = e => {
          const c = $('canvas', P7);
          c._hx = e && e.pointerType === 'mouse' ? e.clientX : null;
          c._fps = 60;
        };
      P7.addEventListener('pointermove', hx);
      P7.addEventListener('pointerleave', () => hx());
      /* on a phone the light of a price grows while it comes up, and the sun of the pass goes over the seven days with the scroll */
      {
        const bars = $$('li:not(.free1):not(.pass7)', U1),
          d7 = $('.d7', P7),
          c7 = $('canvas', P7);
        let q = 0;
        const roll = () => {
          q = 0;
          if (!one1.matches || calm) return;
          /* first everything is measured, then written: otherwise the page is worked out again for every line */
          const H = innerHeight,
            R = bars.map(li => li.getBoundingClientRect()),
            r = d7.getBoundingClientRect();
          bars.forEach((li, i) => {
            if (R[i].top < H * 1.3 && R[i].bottom > -H) {
              const v = clamp((H - R[i].top) / (H * 0.46)).toFixed(3);
              if (li._s9 !== v) li.style.setProperty('--s', (li._s9 = v));
            }
          });
          if (r.top > H * 1.4 || r.bottom < -H * 0.3) return;
          const X7 = c7._x7;
          if (!X7) return;
          c7._hx = lerp(X7[0], X7[6], X.smooth(clamp((H * 0.96 - r.top) / (H * 0.62))));
          c7._fps = 60;
          V.byHand(c7, 350);
        };
        addEventListener(
          'scroll',
          () => {
            if (!q) q = requestAnimationFrame(roll);
          },
          { passive: true }
        );
        roll();
      }
      new IntersectionObserver(
        (q, o) => {
          if (q.some(x => x.isIntersecting)) {
            U1.classList.add('shone');
            o.disconnect();
          }
        },
        { rootMargin: '0px 0px -22% 0px' }
      ).observe(U1);
      const g = $('form.gift');
      if (g) {
        const gc = $('.give canvas'),
          set = () => {
            const v = k => g.elements[k].value.trim(),
              o = {
                name: v('for'),
                from: v('name'),
                what: g.elements.what.options[g.elements.what.selectedIndex].text,
                h: 19
              };
            if (gc._o) {
              gc._o = o;
              again(gc);
            } else gc.dataset.o = JSON.stringify(o);
          };
        g.addEventListener('input', set);
        set();
      }
    };

    /* ==== a badge: who comes behind the scenes, the press, and everybody who helps ==== */
    /* ---- the light behind a pass or a ticket. It has the colours the pass does not have and goes out into the white of the page. When somebody chooses another badge, it goes back behind the pass and the new one comes out ---- */
    const GLOW = [
        ['#f3f1fd', '#ffe9e1', '#e4e2f6', '#8e7ffd'],
        ['#f1effc', '#dcd8fa', '#ffe9e1', '#ff6633']
      ].map(([a, b, c, d]) =>
        V.ramp([
          [0, W1],
          [0.085, W1],
          [0.17, a],
          [0.29, b],
          [0.43, c],
          [0.66, d],
          [1, d]
        ])
      ),
      halo = { i: 0, was: 0, t0: -9 };
    V.piece('site.halo', {
      fluid: true,
      w: 900,
      h: 760,
      dur: 3600,
      live: true,
      still: 0,
      draw(s, t, o) {
        const W = s.w,
          H = s.h,
          c = V.onto,
          own = o.i !== undefined;
        if (c && (!c._at || c._at.W !== W || c._at.H !== H)) {
          const a = c.getBoundingClientRect(),
            b = $(o.of, c.parentNode).getBoundingClientRect();
          c._at = { W, H, q: [(b.left + b.width / 2 - a.left) / W, (b.top + b.height / 2 - a.top) / H] };
        }
        const [x, y] = c ? c._at.q : [0.5, 0.5],
          n = own || calm || halo.i === halo.was ? 9 : now() - halo.t0,
          back = clamp(n / 0.42),
          out = clamp((n - 0.36) / 1.25),
          k = n < 0.42 && out < 0.06 ? 1 - 0.74 * back * back : 0.26 + 0.74 * (1 - (1 - out) ** 3),
          i = own ? o.i : back < 1 ? halo.was : halo.i,
          box = [0, 0, W, H];
        const l = {
          r: GLOW[i],
          q: 240,
          f: q =>
            V.LAMP.patch(q, {
              x: x + 0.008 * Math.sin(q * 0.5),
              y: y + 0.006 * Math.sin(q * 0.37 + 1),
              rx: k * 0.97 * x * (W < 620 ? 1.4 : 1),
              ry: k * 0.96 * (1 - y)
            })
        };
        V.glows(s, [{ box, see: box, l, t }], { foot: [H * 0.9, H, 'white'] });
        if (c) c._fps = n < 1.7 ? 60 : 30;
      }
    });
    const lit = i => {
      if (i === halo.i) return;
      halo.was = halo.i;
      halo.i = i;
      halo.t0 = now();
      const c = $('.halo');
      if (c && c._o) again(c);
    };

    PAGE.badge = () => {
      const f = $('form.badge'),
        c = $('.hang .front'),
        sets = $$('[data-for]', f),
        R = { visitor: 0, artist: 1, crew: 2, press: 3, student: 4 },
        set = () => {
          const r = f.elements.role.value,
            o = { i: R[r], name: f.elements.name.value.trim() };
          lit(r === 'artist' || r === 'crew' ? 1 : 0);
          sets.forEach(e => {
            e.hidden = !e.dataset.for.split(' ').includes(r);
          });
          $$('.hang canvas').forEach(q => {
            if (q._o) {
              q._o = o;
              again(q);
            } else q.dataset.o = JSON.stringify(o);
          });
        };
      const w = slug && f.elements.role && $(`input[name=role][value="${slug}"]`, f);
      if (w) w.checked = true;
      f.addEventListener('input', set);
      set();
      $$('.role canvas').forEach(q => {});
      const h = $('.hang');
      h.addEventListener('click', () => h.classList.toggle('turned'));
      $('[data-save]').addEventListener('click', () =>
        V.keep(
          'site.badge',
          { i: R[f.elements.role.value], name: f.elements.name.value.trim() || ' ' },
          1200,
          'veritas-badge.png'
        )
      );
    };

    /* ==== students and schools ==== */
    PAGE.students = () => {
      const f = $('form.pass5'),
        c = $('.pass6 canvas'),
        set = () => {
          const o = { i: 4, name: f.elements.name.value.trim() };
          if (c._o) {
            c._o = o;
            again(c);
          } else c.dataset.o = JSON.stringify(o);
        };
      f.addEventListener('input', set);
      set();
      const g = $('form.class1'),
        gc = $('.klass canvas');
      if (g) {
        const s = g.elements.what;
        s.innerHTML = F.events
          .filter(e => F.school.includes(e.id))
          .map(e => `<option value="${e.id}">${T(e.name)}</option>`)
          .join('');
        const st = () => {
          const e = F.events.find(q => q.id === s.value),
            o = {
              e: {
                ...shape(e),
                n: g.elements.group.value.trim() || two('Your class', 'Ihre Klasse'),
                day: g.elements.day.value ? date(g.elements.day.value) + ' 2027' : two('May 2027', 'Mai 2027')
              },
              no: '0000'
            };
          if (gc._o) {
            gc._o = o;
            again(gc);
          } else gc.dataset.o = JSON.stringify(o);
        };
        g.addEventListener('input', st);
        g.elements.day.innerHTML =
          `<option value="">${two('Any day', 'Beliebiger Tag')}</option>` +
          F.days.map(d => `<option value="${d}">${date(d)}</option>`).join('');
        st();
      }
    };

    /* ---- a space: the photograph beside the form is the kind of space that is chosen ---- */
    const rent = () => {
      const f = $('form.rent');
      if (!f) return;
      X.put;
      f.elements.kind.innerHTML = Object.entries(F.spaces)
        .map(([k, s]) => `<option value="${k}">${T(s.name)}</option>`)
        .join('');
      f.elements.place.innerHTML =
        `<option value="">${two('You suggest one', 'Bitte vorschlagen')}</option>` +
        X.spots(['4', '2', '7', '14', '110', 'court', 'river'], true)
          .map(k => `<option value="${k}">${[T(F.places[k].name), T(F.places[k].what)].filter(Boolean).join(', ')}</option>`)
          .join('');
      if (F.spaces[slug]) f.elements.kind.value = slug;
      if (F.places[slug]) f.elements.place.value = slug;
      const p = $('.seen1'),
        set = () => {
          const s = F.spaces[f.elements.kind.value],
            n = F.places[f.elements.place.value]?.pic || s.pic;
          if (p && p.dataset.n !== n + f.elements.place.value + f.elements.kind.value) {
            p.dataset.n = n + f.elements.place.value + f.elements.kind.value;
            p.innerHTML =
              X.pic(n, '', '(max-width:860px) 100vw,42vw', '', V.files) +
              `<p class="say">${T(F.places[f.elements.place.value]?.lead || s.lead)}</p>`;
            requestAnimationFrame(() => $('.lamp', p).classList.add('day'));
          }
        };
      f.addEventListener('input', set);
      set();
    };
    for (const k of ['spaces', 'space']) {
      const g = PAGE[k];
      PAGE[k] = () => {
        g();
        rent();
      };
    }

    /* what the shop needs from here */
    V.desk = { store, field, check, wallets, eur, mountIn };
    forms();
    V.start();
    stick();
  }
);
;window.VACV&&VACV('282236',document.currentScript);
